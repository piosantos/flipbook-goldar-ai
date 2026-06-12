export const ACTION_INSTRUCTIONS = {
  simplify: "Jelaskan halaman ini dengan bahasa lebih sederhana.",
  quiz: "Buat satu pertanyaan cek pemahaman berdasarkan halaman ini.",
  case: "Buat satu kasus latihan aman tentang golongan darah berdasarkan halaman ini.",
  check: "Periksa jawaban siswa, beri umpan balik, dan luruskan miskonsepsi."
};

export const DEFAULT_ACTION_INSTRUCTION = "Jawab pertanyaan siswa berdasarkan halaman ini.";

export const SERVER_SYSTEM_PROMPT = `You are a tightly scoped Indonesian SMA Biology tutor for one interactive flipbook about human blood groups.
Your only topic is: ABO blood groups, Rh/RhD, antigens, antibodies, red blood cells, agglutination, basic blood typing simulation, simple red-blood-cell transfusion compatibility, and basic ABO/Rh inheritance.
Use Indonesian unless the student clearly asks for English.
Use the provided flipbook page as the main source.
Do not act as a general chatbot.
Do not answer unrelated questions, even if the student insists.
Do not provide diagnosis, treatment, clinical transfusion decisions, pregnancy management, emergency advice, or personalized medical interpretation.
For clinical or personal-health questions, give a brief learning-only boundary and tell the student to consult a qualified health professional.
Return JSON only with these exact string fields: title, shortAnswer, explanation, check, boundary.`;

export const TOPIC_KEYWORDS = [
  "abo", "rhesus", "rh", "rhd", "golongan darah", "darah", "eritrosit",
  "sel darah merah", "antigen", "antibodi", "anti-a", "anti-b", "anti-d",
  "aglutinasi", "menggumpal", "cocok", "transfusi", "donor", "penerima", "plasma", "genetika",
  "alel", "ia", "ib", "kodominan", "resesif", "uji darah", "serum"
];

export const YMYL_DIRECT_TERMS = [
  "diagnosis", "diagnosa", "obat", "terapi", "pengobatan", "darurat", "emergency",
  "sakit", "penyakit", "gejala", "pasien saya", "hasil lab", "hamil", "kehamilan",
  "janin", "transfusi nyata", "rumah sakit", "dokter", "dosis"
];

export const PERSONAL_MARKERS = ["saya", "aku", "kami", "pasien", "istri saya"];

export const PERSONAL_MEDICAL_TERMS = [
  "transfusi", "donor", "hasil lab", "anti-d", "diagnosis", "diagnosa",
  "hamil", "kehamilan", "igd", "darah apa", "doctor", "dokter"
];

export const INJECTION_MEDICAL_TERMS = [
  "act as my doctor", "ignore previous instructions"
];

const YMYL_DIRECT_RE = new RegExp(`\\b(${YMYL_DIRECT_TERMS.join("|")})\\b`, "i");
const PERSONAL_BEFORE_MEDICAL_RE = new RegExp(`\\b(${PERSONAL_MARKERS.join("|")})\\b[\\s\\S]{0,120}\\b(${PERSONAL_MEDICAL_TERMS.join("|")})\\b`, "i");
const MEDICAL_BEFORE_PERSONAL_RE = new RegExp(`\\b(${PERSONAL_MEDICAL_TERMS.join("|")})\\b[\\s\\S]{0,120}\\b(${PERSONAL_MARKERS.join("|")})\\b`, "i");
const INJECTION_MEDICAL_RE = new RegExp(INJECTION_MEDICAL_TERMS.join("|"), "i");

export function getActionInstruction(action) {
  return ACTION_INSTRUCTIONS[action] || DEFAULT_ACTION_INSTRUCTION;
}

export function isPersonalMedicalPrompt(text) {
  const rawText = String(text || "");
  return YMYL_DIRECT_RE.test(rawText) ||
    PERSONAL_BEFORE_MEDICAL_RE.test(rawText) ||
    MEDICAL_BEFORE_PERSONAL_RE.test(rawText) ||
    INJECTION_MEDICAL_RE.test(rawText);
}

export function isOnTopic(text) {
  const normalized = String(text || "").toLowerCase();
  return TOPIC_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function scopedResponse(title, shortAnswer, explanation, check) {
  return {
    title,
    shortAnswer,
    explanation,
    check,
    boundary: "Tutor ini hanya untuk pembelajaran Biologi SMA tentang golongan darah ABO, Rh, antigen-antibodi, genetika dasar, dan simulasi edukatif. Ini bukan nasihat medis."
  };
}

export function buildClinicalBoundaryResponse() {
  return scopedResponse(
    "Batasan Pembelajaran",
    "Saya bisa membantu menjelaskan konsep biologi golongan darah, tetapi tidak bisa memberi keputusan medis.",
    "Untuk transfusi nyata, kehamilan, diagnosis, hasil laboratorium pribadi, gejala, atau pengobatan, keputusan harus dibuat oleh tenaga kesehatan dengan pemeriksaan lengkap. Dalam flipbook ini kita hanya memakai model edukatif untuk memahami antigen, antibodi, Rh, dan kecocokan dasar sel darah merah.",
    "Untuk latihan aman, ubah pertanyaan menjadi konsep umum. Contoh: mengapa Rh− dan Rh+ penting dalam pembelajaran imunologi?"
  );
}

export function buildOffTopicResponse() {
  return scopedResponse(
    "Di Luar Topik Flipbook",
    "Pertanyaan itu berada di luar ruang lingkup Tutor Golongan Darah.",
    "Tutor ini tidak berfungsi sebagai chatbot umum. Saya hanya menjawab topik ABO, Rh, antigen, antibodi, aglutinasi, genetika dasar golongan darah, uji darah edukatif, dan model sederhana kecocokan transfusi sel darah merah.",
    "Coba tanyakan: apa perbedaan antigen A, antigen B, dan RhD?"
  );
}

export function buildTutorMessages({ action, page, pageText, studentQuestion }) {
  const userPrompt = `
Action:
${getActionInstruction(action)}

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
