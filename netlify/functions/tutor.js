// netlify/functions/tutor.js
import { pagesData } from "../../src/pages-data.js";

const MODEL_NAME = process.env.GEMMA_MODEL || "google/gemma-3-4b-it";
const HF_API_URL = "https://api-inference.huggingface.co/v1/chat/completions";
const MAX_STUDENT_CHARS = 900;
const MAX_CONTEXT_CHARS = 1800;

const SERVER_SYSTEM_PROMPT = `You are a tightly scoped Indonesian SMA Biology tutor for one interactive flipbook about human blood groups.
Your only topic is: ABO blood groups, Rh/RhD, antigens, antibodies, red blood cells, agglutination, basic blood typing simulation, simple red-blood-cell transfusion compatibility, and basic ABO/Rh inheritance.
Use Indonesian unless the student clearly asks for English.
Use the provided flipbook page as the main source.
Do not act as a general chatbot.
Do not answer unrelated questions, even if the student insists.
Do not provide diagnosis, treatment, clinical transfusion decisions, pregnancy management, emergency advice, or personalized medical interpretation.
For clinical or personal-health questions, give a brief learning-only boundary and tell the student to consult a qualified health professional.
Return JSON only with these exact string fields: title, shortAnswer, explanation, check, boundary.`;

const TOPIC_KEYWORDS = [
  "abo", "rhesus", "rh", "rhd", "golongan darah", "darah", "eritrosit",
  "sel darah merah", "antigen", "antibodi", "anti-a", "anti-b", "anti-d",
  "aglutinasi", "menggumpal", "cocok", "transfusi", "donor", "penerima", "plasma", "genetika",
  "alel", "ia", "ib", "kodominan", "resesif", "uji darah", "serum"
];

const MEDICAL_BOUNDARY_RE = /\b(diagnosis|diagnosa|obat|terapi|pengobatan|darurat|emergency|sakit|penyakit|gejala|pasien saya|hasil lab|hamil|kehamilan|janin|transfusi nyata|rumah sakit|dokter|dosis)\b/i;

function getSecureHeaders(headers = {}) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const requestOrigin = headers.origin || headers.Origin;

  let responseOrigin = "";
  if (allowedOrigin && requestOrigin === allowedOrigin) {
    responseOrigin = allowedOrigin;
  } else if (!allowedOrigin) {
    responseOrigin = "http://localhost:5173";
  } else {
    return {
      statusCode: 403,
      body: JSON.stringify({ error: "Access Denied: Origin verification check failed." })
    };
  }

  return {
    "Access-Control-Allow-Origin": responseOrigin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };
}

function json(statusCode, body, secureHeaders) {
  return {
    statusCode,
    headers: secureHeaders,
    body: JSON.stringify(body)
  };
}

function truncate(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function getPage(index) {
  const safeIndex = Number.isInteger(index) ? index : 0;
  return pagesData[Math.max(0, Math.min(pagesData.length - 1, safeIndex))] || pagesData[0];
}

function stripHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, " ");
}

function isOnTopic(text) {
  const normalized = text.toLowerCase();
  return TOPIC_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function scopedResponse(title, shortAnswer, explanation, check) {
  return {
    title,
    shortAnswer,
    explanation,
    check,
    boundary: "Tutor ini hanya untuk pembelajaran Biologi SMA tentang golongan darah ABO, Rh, antigen-antibodi, genetika dasar, dan simulasi edukatif. Ini bukan nasihat medis."
  };
}

export async function handler(event) {
  const secureHeaders = getSecureHeaders(event.headers || {});
  if (secureHeaders.statusCode) {
    return secureHeaders;
  }

  // Handle CORS preflight options request
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: secureHeaders,
      body: ""
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: secureHeaders,
      body: JSON.stringify({ error: "Method Not Allowed" })
    };
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const page = getPage(Number(payload.page?.index));
    const studentQuestion = truncate(payload.studentQuestion, MAX_STUDENT_CHARS);
    const action = truncate(payload.action, 40);
    const actionLabel = truncate(payload.actionLabel || action || "Jawab pertanyaan siswa berdasarkan halaman ini.", 180);
    const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

    if (MEDICAL_BOUNDARY_RE.test(studentQuestion)) {
      return json(200, scopedResponse(
        "Batasan Pembelajaran",
        "Saya bisa membantu menjelaskan konsep biologi golongan darah, tetapi tidak bisa memberi keputusan medis.",
        "Untuk transfusi nyata, kehamilan, diagnosis, hasil laboratorium pribadi, gejala, atau pengobatan, keputusan harus dibuat oleh tenaga kesehatan dengan pemeriksaan lengkap. Dalam flipbook ini kita hanya memakai model edukatif untuk memahami antigen, antibodi, Rh, dan kecocokan dasar sel darah merah.",
        "Untuk latihan aman, ubah pertanyaan menjadi konsep umum. Contoh: mengapa Rh− dan Rh+ penting dalam pembelajaran imunologi?"
      ), secureHeaders);
    }

    const quickActionWithoutQuestion = ["simplify", "quiz", "case"].includes(action) && !studentQuestion;
    if (!quickActionWithoutQuestion && studentQuestion && !isOnTopic(studentQuestion)) {
      return json(200, scopedResponse(
        "Di Luar Topik Flipbook",
        "Pertanyaan itu berada di luar ruang lingkup Tutor Golongan Darah.",
        "Tutor ini tidak berfungsi sebagai chatbot umum. Saya hanya menjawab topik ABO, Rh, antigen, antibodi, aglutinasi, genetika dasar golongan darah, uji darah edukatif, dan model sederhana kecocokan transfusi sel darah merah.",
        "Coba tanyakan: apa perbedaan antigen A, antigen B, dan RhD?"
      ), secureHeaders);
    }

    const userPrompt = `
Action:
${actionLabel}

Current flipbook page:
Title: ${page.title || ""}
Subtitle: ${page.subtitle || ""}
Content: ${pageText}
Remember box: ${page.remember || ""}

Student question or answer:
${studentQuestion}

Return valid JSON only with these exact string fields:
"title", "shortAnswer", "explanation", "check", "boundary"
`;

    const messages = [
      { role: "system", content: SERVER_SYSTEM_PROMPT },
      { role: "user", content: userPrompt }
    ];

    const token = process.env.HF_TOKEN || "";
    if (!token) {
      return json(500, {
        error: "missing_model_token",
        message: "Tutor AI belum dikonfigurasi di server."
      }, secureHeaders);
    }

    const response = await fetch(HF_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: messages,
        max_tokens: 800,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`Model provider status ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "{}";

    // Clean JSON content if wrapped in markdown code blocks
    content = content.replace(/```json/i, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(content);
      return json(200, {
        title: truncate(parsed.title || "Respons Tutor AI", 120),
        shortAnswer: truncate(parsed.shortAnswer || parsed.answer || "", 600),
        explanation: truncate(parsed.explanation || "", 1600),
        check: truncate(parsed.check || "", 500),
        boundary: truncate(parsed.boundary || "Gunakan untuk pembelajaran, bukan keputusan medis.", 500)
      }, secureHeaders);
    } catch (parseError) {
      // Fallback if parsing fails but content is raw text
      return json(200, {
        title: "Respons Tutor AI",
        shortAnswer: truncate(content, 300),
        explanation: truncate(content, 1200),
        check: "Coba ringkas kembali dengan bahasamu sendiri.",
        boundary: "Gunakan untuk pembelajaran, bukan keputusan medis."
      }, secureHeaders);
    }
  } catch (error) {
    return json(500, {
      error: "tutor_error",
      message: "Tutor AI sedang tidak tersedia. Gunakan respons offline atau coba lagi nanti."
    }, secureHeaders);
  }
}
