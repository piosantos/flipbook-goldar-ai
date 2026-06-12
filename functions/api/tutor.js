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

const DEFAULT_MODEL_NAME = "google/gemma-3-27b-it";
const HF_API_URL = "https://router.huggingface.co/v1/chat/completions";
const MAX_STUDENT_CHARS = 900;
const MAX_CONTEXT_CHARS = 1800;
const MAX_BODY_BYTES = 64 * 1024;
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

function getPage(index) {
  const safeIndex = Number.isInteger(index) ? index : 0;
  return pagesData[Math.max(0, Math.min(pagesData.length - 1, safeIndex))] || pagesData[0];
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
    const pageText = truncate(stripHtml(page.content), MAX_CONTEXT_CHARS);

    if (isPersonalMedicalPrompt(rawStudentQuestion)) {
      return json(200, buildClinicalBoundaryResponse(), secureHeaders);
    }

    const quickActionWithoutQuestion = ["simplify", "quiz", "case"].includes(action) && !studentQuestion;
    if (!quickActionWithoutQuestion && studentQuestion && !isOnTopic(studentQuestion)) {
      return json(200, buildOffTopicResponse(), secureHeaders);
    }

    const messages = buildTutorMessages({ action, page, pageText, studentQuestion });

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
    const content = data.choices?.[0]?.message?.content || "{}";

    return json(200, parseTutorResponseContent(content), secureHeaders);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return json(413, {
        error: "payload_too_large",
        message: "Request body terlalu besar."
      }, secureHeaders);
    }

    return json(500, tutorUnavailableResponse(), secureHeaders);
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
