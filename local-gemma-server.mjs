// Optional local Gemma bridge for AI Tutor Mode.
// Usage example:
// 1) Install/run your preferred local model runtime that exposes an OpenAI-compatible chat endpoint.
// 2) Set MODEL_ENDPOINT and MODEL_NAME below or via environment variables.
// 3) Run: node local-gemma-server.mjs
// 4) In the flipbook AI panel, set endpoint to: http://localhost:8787/api/tutor

import http from "node:http";
import { pagesData } from "./src/pages-data.js";

const PORT = Number(process.env.PORT || 8787);
const MODEL_ENDPOINT = process.env.MODEL_ENDPOINT || "http://localhost:11434/v1/chat/completions";
const MODEL_NAME = process.env.MODEL_NAME || "gemma3";
const MAX_BODY_BYTES = 64 * 1024;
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
  "aglutinasi", "menggumpal", "cocok", "transfusi", "donor", "penerima",
  "plasma", "genetika", "alel", "ia", "ib", "kodominan", "resesif",
  "uji darah", "serum"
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

function json(res, status, data, secureHeaders) {
  res.writeHead(status, secureHeaders);
  res.end(JSON.stringify(data));
}

function sendCorsDenied(res, secureHeaders) {
  res.writeHead(secureHeaders.statusCode, { "Content-Type": "application/json" });
  res.end(secureHeaders.body);
}

function truncate(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function stripHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, " ");
}

function getPage(index) {
  const safeIndex = Number.isInteger(index) ? index : 0;
  return pagesData[Math.max(0, Math.min(pagesData.length - 1, safeIndex))] || pagesData[0];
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

function buildMessages(payload) {
  const page = getPage(Number(payload.page?.index));
  const studentQuestion = truncate(payload.studentQuestion, MAX_STUDENT_CHARS);
  const action = truncate(payload.action, 40);
  const actionLabel = truncate(payload.actionLabel || action || "Jawab pertanyaan siswa berdasarkan halaman ini.", 180);
  const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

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

Return valid JSON only with these string fields:
title, shortAnswer, explanation, check, boundary
`;

  return [
    { role: "system", content: SERVER_SYSTEM_PROMPT },
    { role: "user", content: userPrompt }
  ];
}

async function handleTutor(payload) {
  const studentQuestion = truncate(payload.studentQuestion, MAX_STUDENT_CHARS);
  const action = truncate(payload.action, 40);
  const quickActionWithoutQuestion = ["simplify", "quiz", "case"].includes(action) && !studentQuestion;

  if (MEDICAL_BOUNDARY_RE.test(studentQuestion)) {
    return scopedResponse(
      "Batasan Pembelajaran",
      "Saya bisa membantu menjelaskan konsep biologi golongan darah, tetapi tidak bisa memberi keputusan medis.",
      "Untuk transfusi nyata, kehamilan, diagnosis, hasil laboratorium pribadi, gejala, atau pengobatan, keputusan harus dibuat oleh tenaga kesehatan dengan pemeriksaan lengkap. Dalam flipbook ini kita hanya memakai model edukatif untuk memahami antigen, antibodi, Rh, dan kecocokan dasar sel darah merah.",
      "Untuk latihan aman, ubah pertanyaan menjadi konsep umum. Contoh: mengapa Rh− dan Rh+ penting dalam pembelajaran imunologi?"
    );
  }

  if (!quickActionWithoutQuestion && studentQuestion && !isOnTopic(studentQuestion)) {
    return scopedResponse(
      "Di Luar Topik Flipbook",
      "Pertanyaan itu berada di luar ruang lingkup Tutor Golongan Darah.",
      "Tutor ini tidak berfungsi sebagai chatbot umum. Saya hanya menjawab topik ABO, Rh, antigen, antibodi, aglutinasi, genetika dasar golongan darah, uji darah edukatif, dan model sederhana kecocokan transfusi sel darah merah.",
      "Coba tanyakan: apa perbedaan antigen A, antigen B, dan RhD?"
    );
  }

  const response = await fetch(MODEL_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL_NAME,
      temperature: 0.3,
      messages: buildMessages(payload),
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    throw new Error(`Model endpoint status ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "{}";

  try {
    const parsed = JSON.parse(content);
    return {
      title: truncate(parsed.title || "Respons Tutor AI", 120),
      shortAnswer: truncate(parsed.shortAnswer || parsed.answer || "", 600),
      explanation: truncate(parsed.explanation || "", 1600),
      check: truncate(parsed.check || "", 500),
      boundary: truncate(parsed.boundary || "Gunakan untuk pembelajaran, bukan keputusan medis.", 500)
    };
  } catch {
    return {
      title: "Respons Tutor AI",
      shortAnswer: content.slice(0, 800),
      explanation: "",
      check: "Coba ringkas kembali dengan bahasamu sendiri.",
      boundary: "Gunakan untuk pembelajaran, bukan keputusan medis."
    };
  }
}

const server = http.createServer((req, res) => {
  const secureHeaders = getSecureHeaders(req.headers || {});
  if (secureHeaders.statusCode) {
    return sendCorsDenied(res, secureHeaders);
  }

  if (req.method === "OPTIONS") return json(res, 200, { ok: true }, secureHeaders);

  if (req.method !== "POST" || req.url !== "/api/tutor") {
    return json(res, 404, { error: "not_found" }, secureHeaders);
  }

  let size = 0;
  let body = "";

  req.on("data", chunk => {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      req.destroy();
      return;
    }
    body += chunk;
  });

  req.on("end", async () => {
    try {
      const payload = JSON.parse(body || "{}");
      const result = await handleTutor(payload);
      json(res, 200, result, secureHeaders);
    } catch (error) {
      json(res, 500, {
        error: "tutor_error",
        message: error.message || "Unknown error"
      }, secureHeaders);
    }
  });
});

server.listen(PORT, () => {
  console.log(`AI Tutor bridge listening on http://localhost:${PORT}/api/tutor`);
  console.log(`Forwarding to ${MODEL_ENDPOINT} with model ${MODEL_NAME}`);
});
