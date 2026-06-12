export function truncate(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function stripHtml(value) {
  return String(value || "").replace(/<[^>]*>/g, " ");
}

export function parseTutorResponseContent(content) {
  const cleanContent = String(content || "{}").replace(/```json/i, "").replace(/```/g, "").trim();

  try {
    const parsed = JSON.parse(cleanContent);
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
      shortAnswer: truncate(cleanContent, 300),
      explanation: truncate(cleanContent, 1200),
      check: "Coba ringkas kembali dengan bahasamu sendiri.",
      boundary: "Gunakan untuk pembelajaran, bukan keputusan medis."
    };
  }
}

export function tutorUnavailableResponse() {
  return {
    error: "tutor_error",
    message: "Tutor AI sedang tidak tersedia. Gunakan respons offline atau coba lagi nanti."
  };
}
