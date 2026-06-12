import { pagesData } from "../../src/pages-data.js";

const DEFAULT_MODEL_NAME = "google/gemma-3-27b-it";
const HF_API_URL = "https://router.huggingface.co/v1/chat/completions";
const MAX_STUDENT_CHARS = 900;
const MAX_CONTEXT_CHARS = 1800;
const MAX_BODY_BYTES = 64 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const ipRateLimitStore = new Map();

const ACTION_INSTRUCTIONS = {
  simplify: "Jelaskan halaman ini dengan bahasa lebih sederhana.",
  quiz: "Buat satu pertanyaan cek pemahaman berdasarkan halaman ini.",
  case: "Buat satu kasus latihan aman tentang golongan darah berdasarkan halaman ini.",
  check: "Periksa jawaban siswa, beri umpan balik, dan luruskan miskonsepsi."
};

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

const MEDICAL_BOUNDARY_RE = /\b(diagnosis|diagnosa|obat|terapi|pengobatan|darurat|emergency|sakit|penyakit|gejala|pasien saya|hasil lab|hamil|kehamilan|janin|transfusi nyata|rumah sakit|dokter|dosis)\b|\b(saya|aku|kami|pasien)\b[\s\S]{0,120}\b(transfusi|donor|hasil lab|anti-d|diagnosis|diagnosa)\b|\b(transfusi|donor|hasil lab|anti-d)\b[\s\S]{0,120}\b(saya|aku|kami|pasien)\b/i;

class HttpConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "HttpConfigurationError";
    this.statusCode = 500;
  }
}

class PayloadTooLargeError extends Error {
  constructor(message) {
    super(message);
    this.name = "PayloadTooLargeError";
  }
}

function getSecureHeaders(request, env) {
  const allowedOrigin = env.ALLOWED_ORIGIN;
  const requestOrigin = request.headers.get("Origin");

  if (!allowedOrigin) {
    throw new HttpConfigurationError("Configuration Error: ALLOWED_ORIGIN is missing.");
  }

  if (requestOrigin !== allowedOrigin) {
    return {
      statusCode: 403,
      body: { error: "Access Denied: Origin verification check failed." }
    };
  }

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json"
  };
}

function getClientIp(request) {
  return request.headers.get("CF-Connecting-IP") ||
    request.headers.get("client-ip") ||
    request.headers.get("x-real-ip") ||
    "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  for (const [storedIp, timestamps] of ipRateLimitStore.entries()) {
    const activeTimestamps = timestamps.filter((timestamp) => timestamp > windowStart);
    if (activeTimestamps.length) {
      ipRateLimitStore.set(storedIp, activeTimestamps);
    } else {
      ipRateLimitStore.delete(storedIp);
    }
  }

  const recentRequests = (ipRateLimitStore.get(ip) || []).filter((timestamp) => timestamp > windowStart);

  if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRateLimitStore.set(ip, recentRequests);
    return true;
  }

  recentRequests.push(now);
  ipRateLimitStore.set(ip, recentRequests);
  return false;
}

function json(status, body, secureHeaders = { "Content-Type": "application/json" }) {
  return new Response(JSON.stringify(body), {
    status,
    headers: secureHeaders
  });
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

async function parseJsonBody(request) {
  const body = await request.text();
  const bodyBytes = new TextEncoder().encode(body).length;
  if (bodyBytes > MAX_BODY_BYTES) {
    throw new PayloadTooLargeError("Request body terlalu besar.");
  }

  try {
    return JSON.parse(body || "{}");
  } catch {
    return {};
  }
}

async function handleTutorRequest(request, env, secureHeaders) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return json(413, {
      error: "payload_too_large",
      message: "Request body terlalu besar."
    }, secureHeaders);
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return json(429, {
      error: "rate_limit_exceeded",
      message: "Terlalu banyak permintaan. Silakan tunggu sebentar."
    }, secureHeaders);
  }

  try {
    const payload = await parseJsonBody(request);
    const page = getPage(Number(payload.page?.index));
    const rawStudentQuestion = String(payload.studentQuestion || "");
    const studentQuestion = truncate(rawStudentQuestion, MAX_STUDENT_CHARS);
    const action = truncate(payload.action, 40);
    const actionInstruction = ACTION_INSTRUCTIONS[action] || "Jawab pertanyaan siswa berdasarkan halaman ini.";
    const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

    if (MEDICAL_BOUNDARY_RE.test(rawStudentQuestion)) {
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
${actionInstruction}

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

    const token = env.HF_TOKEN || "";
    if (!token) {
      return json(500, {
        error: "missing_model_token",
        message: "Tutor AI belum dikonfigurasi di server."
      }, secureHeaders);
    }

    const serverController = new AbortController();
    const serverTimeoutId = setTimeout(() => serverController.abort(), 8000);

    let response;
    try {
      response = await fetch(HF_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          model: env.GEMMA_MODEL || DEFAULT_MODEL_NAME,
          messages,
          max_tokens: 800,
          temperature: 0.3
        }),
        signal: serverController.signal
      });
      clearTimeout(serverTimeoutId);
    } catch (fetchError) {
      clearTimeout(serverTimeoutId);
      throw fetchError;
    }

    if (!response.ok) {
      throw new Error(`Model provider status ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "{}";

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
    } catch {
      return json(200, {
        title: "Respons Tutor AI",
        shortAnswer: truncate(content, 300),
        explanation: truncate(content, 1200),
        check: "Coba ringkas kembali dengan bahasamu sendiri.",
        boundary: "Gunakan untuk pembelajaran, bukan keputusan medis."
      }, secureHeaders);
    }
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return json(413, {
        error: "payload_too_large",
        message: "Request body terlalu besar."
      }, secureHeaders);
    }

    return json(500, {
      error: "tutor_error",
      message: "Tutor AI sedang tidak tersedia. Gunakan respons offline atau coba lagi nanti."
    }, secureHeaders);
  }
}

export async function onRequest(context) {
  let secureHeaders;
  try {
    secureHeaders = getSecureHeaders(context.request, context.env);
  } catch (error) {
    if (error instanceof HttpConfigurationError) {
      return json(error.statusCode, {
        error: "configuration_error",
        message: error.message
      });
    }

    throw error;
  }

  if (secureHeaders.statusCode) {
    return json(secureHeaders.statusCode, secureHeaders.body);
  }

  if (context.request.method === "OPTIONS") {
    return new Response("", {
      status: 200,
      headers: secureHeaders
    });
  }

  if (context.request.method !== "POST") {
    return json(405, { error: "Method Not Allowed" }, secureHeaders);
  }

  return handleTutorRequest(context.request, context.env, secureHeaders);
}
