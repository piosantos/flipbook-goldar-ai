// netlify/functions/tutor.js
import { pagesData } from "../../src/pages-data.js";
import {
  buildClinicalBoundaryResponse,
  buildOffTopicResponse,
  buildTutorMessages,
  isOnTopic,
  isPersonalMedicalPrompt
} from "../../src/tutor/tutorPolicy.js";
import {
  parseTutorResponseContent,
  stripHtml,
  truncate,
  tutorUnavailableResponse
} from "../../src/tutor/tutorResponse.js";

const MODEL_NAME = process.env.GEMMA_MODEL || "google/gemma-3-27b-it";
const HF_API_URL = "https://router.huggingface.co/v1/chat/completions";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_STUDENT_CHARS = 900;
const MAX_CONTEXT_CHARS = 1800;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const ipRateLimitStore = new Map();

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

function getClientIp(headers = {}) {
  return headers["x-nf-client-connection-ip"] || headers["X-Nf-Client-Connection-Ip"] || headers["client-ip"] || headers["Client-Ip"] || "unknown";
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

function json(statusCode, body, secureHeaders) {
  return {
    statusCode,
    headers: secureHeaders,
    body: JSON.stringify(body)
  };
}

function getPage(index) {
  const safeIndex = Number.isInteger(index) ? index : 0;
  return pagesData[Math.max(0, Math.min(pagesData.length - 1, safeIndex))] || pagesData[0];
}

export async function handler(event) {
  let secureHeaders;
  try {
    secureHeaders = getSecureHeaders(event.headers || {});
  } catch (error) {
    if (error instanceof HttpConfigurationError) {
      return {
        statusCode: error.statusCode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          error: "configuration_error",
          message: error.message
        })
      };
    }

    throw error;
  }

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

  const bodyLength = Buffer.byteLength(event.body || "", event.isBase64Encoded ? "base64" : "utf8");
  if (bodyLength > MAX_BODY_BYTES) {
    return json(413, {
      error: "payload_too_large",
      message: "Request body terlalu besar."
    }, secureHeaders);
  }

  const clientIp = getClientIp(event.headers || {});
  if (isRateLimited(clientIp)) {
    return json(429, {
      error: "rate_limit_exceeded",
      message: "Terlalu banyak permintaan. Silakan tunggu sebentar."
    }, secureHeaders);
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const page = getPage(Number(payload.page?.index));
    const rawStudentQuestion = String(payload.studentQuestion || "");
    const studentQuestion = truncate(rawStudentQuestion, MAX_STUDENT_CHARS);
    const action = truncate(payload.action, 40);
    const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

    if (isPersonalMedicalPrompt(rawStudentQuestion)) {
      return json(200, buildClinicalBoundaryResponse(), secureHeaders);
    }

    const quickActionWithoutQuestion = ["simplify", "quiz", "case"].includes(action) && !studentQuestion;
    if (!quickActionWithoutQuestion && studentQuestion && !isOnTopic(studentQuestion)) {
      return json(200, buildOffTopicResponse(), secureHeaders);
    }

    const messages = buildTutorMessages({ action, page, pageText, studentQuestion });

    const token = process.env.HF_TOKEN || "";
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
          model: MODEL_NAME,
          messages: messages,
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
    const content = data.choices?.[0]?.message?.content || "{}";

    return json(200, parseTutorResponseContent(content), secureHeaders);
  } catch (error) {
    return json(500, tutorUnavailableResponse(), secureHeaders);
  }
}
