// Optional local Gemma bridge for AI Tutor Mode.
// Usage example:
// 1) Install/run your preferred local model runtime that exposes an OpenAI-compatible chat endpoint.
// 2) Set MODEL_ENDPOINT and MODEL_NAME below or via environment variables.
// 3) Run: ALLOWED_ORIGIN=http://localhost:5173 node local-gemma-server.mjs
// 4) In the flipbook AI panel, set endpoint to: http://localhost:8787/api/tutor

import http from "node:http";
import { pagesData } from "./src/pages-data.js";

const PORT = Number(process.env.PORT || 8787);
const MODEL_ENDPOINT = process.env.MODEL_ENDPOINT || "http://localhost:11434/v1/chat/completions";
const MODEL_NAME = process.env.MODEL_NAME || "gemma3";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_STUDENT_CHARS = 900;
const MAX_CONTEXT_CHARS = 1800;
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
  "aglutinasi", "menggumpal", "cocok", "transfusi", "donor", "penerima",
  "plasma", "genetika", "alel", "ia", "ib", "kodominan", "resesif",
  "uji darah", "serum"
];

const MEDICAL_BOUNDARY_RE = /\b(diagnosis|diagnosa|obat|terapi|pengobatan|darurat|emergency|sakit|penyakit|gejala|pasien saya|hasil lab|hamil|kehamilan|janin|transfusi nyata|rumah sakit|dokter|dosis)\b/i;

class HttpConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "HttpConfigurationError";
    this.statusCode = 500;
  }
}

function getSecureHeaders(headers = {}) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const requestOrigin = headers.origin || headers.Origin;

  let responseOrigin = "";
  if (allowedOrigin && requestOrigin === allowedOrigin) {
    responseOrigin = allowedOrigin;
  } else if (!allowedOrigin) {
    throw new HttpConfigurationError("Configuration Error: ALLOWED_ORIGIN is missing.");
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

function json(res, status, data, secureHeaders = { "Content-Type": "application/json" }) {
  res.writeHead(status, secureHeaders);
  res.end(JSON.stringify(data));
}

function sendCorsDenied(res, secureHeaders) {
  res.writeHead(secureHeaders.statusCode, { "Content-Type": "application/json" });
  res.end(secureHeaders.body);
}

function sendConfigurationError(res, error) {
  json(res, error.statusCode, {
    error: "configuration_error",
    message: error.message
  });
}

function getClientIp(req) {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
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
  const actionInstruction = ACTION_INSTRUCTIONS[action] || "Jawab pertanyaan siswa berdasarkan halaman ini.";
  const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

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

  const serverController = new AbortController();
  const serverTimeoutId = setTimeout(() => serverController.abort(), 8000);

  let response;
  try {
    response = await fetch(MODEL_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL_NAME,
        temperature: 0.3,
        messages: buildMessages(payload),
        response_format: { type: "json_object" }
      }),
      signal: serverController.signal
    });
    clearTimeout(serverTimeoutId);
  } catch (fetchError) {
    clearTimeout(serverTimeoutId);
    throw fetchError;
  }

  if (!response.ok) {
    throw new Error(`Model endpoint status ${response.status}`);
  }

  const data = await response.json();
  let content = data.choices?.[0]?.message?.content || "{}";
  content = content.replace(/```json/i, "").replace(/```/g, "").trim();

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
      shortAnswer: truncate(content, 300),
      explanation: truncate(content, 1200),
      check: "Coba ringkas kembali dengan bahasamu sendiri.",
      boundary: "Gunakan untuk pembelajaran, bukan keputusan medis."
    };
  }
}

const server = http.createServer((req, res) => {
  let secureHeaders;
  try {
    secureHeaders = getSecureHeaders(req.headers || {});
  } catch (error) {
    if (error instanceof HttpConfigurationError) {
      return sendConfigurationError(res, error);
    }
    throw error;
  }

  if (secureHeaders.statusCode) {
    return sendCorsDenied(res, secureHeaders);
  }

  if (req.method === "OPTIONS") {
    return json(res, 200, { ok: true }, secureHeaders);
  }

  if (req.method !== "POST" || req.url !== "/api/tutor") {
    return json(res, 404, { error: "not_found" }, secureHeaders);
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return json(res, 429, {
      error: "rate_limit_exceeded",
      message: "Terlalu banyak permintaan. Silakan tunggu sebentar."
    }, secureHeaders);
  }

  let size = 0;
  let body = "";

  req.on("data", chunk => {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      json(res, 413, {
        error: "payload_too_large",
        message: "Request body terlalu besar."
      }, secureHeaders);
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
        message: error.name === "AbortError" ? "Model endpoint timeout." : (error.message || "Unknown error")
      }, secureHeaders);
    }
  });
});

server.listen(PORT, () => {
  console.log(`AI Tutor bridge listening on http://localhost:${PORT}/api/tutor`);
  console.log(`Forwarding to ${MODEL_ENDPOINT} with model ${MODEL_NAME}`);
});
