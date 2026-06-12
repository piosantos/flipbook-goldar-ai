import { useCallback, useEffect, useState } from 'react';
import { pagesData } from '../pages-data';

const LOCAL_TUTOR_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function isSafeTutorEndpoint(value) {
  try {
    const endpoint = new URL(value);
    const isAllowedProtocol = endpoint.protocol === "http:" || endpoint.protocol === "https:";
    const isLocalHost = LOCAL_TUTOR_HOSTS.has(endpoint.hostname);
    return isAllowedProtocol && isLocalHost && endpoint.pathname === "/api/tutor";
  } catch {
    return false;
  }
}

export function useTutor(currentPage) {
  const [isAiActive, setIsAiActive] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("Aktifkan Tutor AI, pilih aksi cepat, atau tulis pertanyaan.");
  const [aiAnswerDetails, setAiAnswerDetails] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState("");
  const [activeAction, setActiveAction] = useState("ask");

  useEffect(() => {
    const savedEndpoint = localStorage.getItem("gemmaTutorEndpoint");
    if (savedEndpoint) setApiEndpoint(savedEndpoint);
  }, []);

  useEffect(() => {
    if (isAiActive) {
      setAiAnswerDetails(null);
      setAiAnswer(`Konteks Tutor AI diperbarui ke halaman ${currentPage + 1}: ${pagesData[currentPage].title}.`);
    }
  }, [currentPage, isAiActive]);

  const getOfflineTutorResponse = useCallback((action, studentQuestion) => {
    const page = pagesData[currentPage];
    const lowerQuestion = (studentQuestion || "").toLowerCase();
    const medicalBoundary = "Gunakan ini untuk belajar Biologi SMA saja; keputusan transfusi, kehamilan, diagnosis, atau tindakan medis harus ditangani tenaga kesehatan.";

    if (action === "simplify") {
      return {
        title: `Penjelasan sederhana: ${page.title}`,
        shortAnswer: `${page.title} membahas hubungan penanda pada eritrosit dengan respons antibodi.`,
        explanation: `${page.content.replace(/<[^>]*>/g, '')} ${page.remember ? "Inti pentingnya: " + page.remember : ""}`.slice(0, 520),
        check: "Coba jelaskan kembali: antigen berada di mana, dan antibodi berperan sebagai apa?",
        boundary: medicalBoundary
      };
    }
    if (action === "quiz") {
      return {
        title: "Pertanyaan cek pemahaman",
        shortAnswer: `Berdasarkan halaman “${page.title}”, jawab dengan 1–2 kalimat.`,
        explanation: `Pertanyaan: Apa hubungan antara ${page.title.toLowerCase()} dengan keamanan transfusi sel darah merah?`,
        check: "Setelah menjawab, bandingkan dengan kotak “Ingat!” pada halaman.",
        boundary: medicalBoundary
      };
    }
    if (action === "case") {
      return {
        title: "Kasus latihan",
        shortAnswer: "Seorang pasien A+ membutuhkan transfusi sel darah merah. Donor mana yang mungkin cocok dalam model sederhana: O−, B+, atau AB+?",
        explanation: "Latihan ini menguji prinsip antigen A/B dan RhD. Ingat bahwa penerima tidak boleh menerima antigen yang dapat mengenali antibodinya sebagai asing.",
        check: "Jawaban yang paling aman dari pilihan itu adalah O− dalam model sederhana RBC.",
        boundary: medicalBoundary
      };
    }
    if (action === "check") {
      const hasKeyIdea = /(antigen|antibodi|anti|eritrosit|rh|abo|donor|penerima|aglutinasi)/i.test(studentQuestion || "");
      return {
        title: "Umpan balik jawaban",
        shortAnswer: hasKeyIdea ? "Jawabanmu sudah menyentuh konsep kunci." : "Jawabanmu perlu ditautkan lagi ke antigen, antibodi, atau eritrosit.",
        explanation: hasKeyIdea ? "Perkuat dengan menyebutkan lokasi antigen di permukaan eritrosit dan peran antibodi di plasma." : "Untuk topik golongan darah, penjelasan yang baik biasanya menyebut antigen A/B/RhD, antibodi, dan konsekuensi kecocokan.",
        check: "Tambahkan satu contoh: misalnya golongan A memiliki antigen A dan antibodi anti-B.",
        boundary: medicalBoundary
      };
    }
    if (/transfusi|hamil|kehamilan|penyakit|diagnosis|obat|darurat|pasien/.test(lowerQuestion)) {
      return {
        title: "Jawaban aman",
        shortAnswer: "Untuk konteks belajar, prinsipnya adalah antigen dan antibodi menentukan kecocokan dasar.",
        explanation: "Namun praktik medis nyata memiliki pemeriksaan laboratorium, crossmatch, kondisi pasien, dan keputusan klinis yang tidak bisa ditentukan dari flipbook ini.",
        check: "Untuk belajar, identifikasi antigen donor dan antibodi penerima terlebih dahulu.",
        boundary: medicalBoundary
      };
    }
    return {
      title: `Tutor halaman: ${page.title}`,
      shortAnswer: studentQuestion ? "Jawaban perlu dikaitkan dengan isi halaman aktif dan konsep antigen-antibodi." : "Pilih aksi cepat atau tulis pertanyaan agar Tutor AI dapat membantu.",
      explanation: page.remember || page.content.replace(/<[^>]*>/g, '') || "Gunakan halaman aktif sebagai sumber utama.",
      check: "Tulis satu kalimat yang membedakan antigen dan antibodi.",
      boundary: medicalBoundary
    };
  }, [currentPage]);

  const handleAiAction = useCallback(async (action) => {
    setActiveAction(action);
    if (!isAiActive) setIsAiActive(true);
    setAiLoading(true);
    setAiError(false);
    setAiAnswerDetails(null);

    const trimmedEndpoint = apiEndpoint.trim();
    if (trimmedEndpoint && !isSafeTutorEndpoint(trimmedEndpoint)) {
      setAiLoading(false);
      setAiError(true);
      setAiAnswer("Format URL Endpoint tidak valid. Kosongkan untuk /api/tutor atau gunakan endpoint lokal http://localhost:8787/api/tutor.");
      return;
    }

    const page = pagesData[currentPage];
    const strippedContent = page.content.replace(/<[^>]*>/g, '');

    const payload = {
      action,
      page: {
        index: currentPage,
        total: pagesData.length,
        title: page.title,
        subtitle: page.subtitle,
        content: strippedContent,
        remember: page.remember || ""
      },
      studentQuestion: aiQuestion.trim()
    };

    if (trimmedEndpoint) localStorage.setItem("gemmaTutorEndpoint", trimmedEndpoint);

    let targetEndpoint = trimmedEndpoint;
    const isFileProtocol = window.location.protocol === "file:";

    if (!targetEndpoint) {
      if (isFileProtocol) {
        setTimeout(() => {
          setAiAnswerDetails(getOfflineTutorResponse(action, aiQuestion.trim()));
          setAiLoading(false);
        }, 150);
        return;
      }
      targetEndpoint = "/api/tutor";
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(targetEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP Error Status ${res.status}`);
      const data = await res.json();

      setAiAnswerDetails({
        title: data.title || "Respons Tutor AI",
        shortAnswer: data.shortAnswer || data.answer || "Tidak ada jawaban singkat.",
        explanation: data.explanation || "Tidak ada penjelasan tambahan.",
        check: data.check || "Coba ringkas kembali.",
        boundary: data.boundary || "Gunakan untuk pembelajaran, bukan keputusan medis."
      });
    } catch (e) {
      clearTimeout(timeoutId);
      setAiError(true);
      const fallback = getOfflineTutorResponse(action, aiQuestion.trim());
      const errMsg = e.name === "AbortError" ? "Terjadi batas waktu koneksi (Timeout 10s)." : e.message;
      if (e.name === "AbortError") {
        console.error("Tutor request timed out after 10 seconds.", e);
      }
      setAiAnswer(`Gagal menghubungi endpoint: ${errMsg}. Menggunakan fallback offline:`);
      setAiAnswerDetails(fallback);
    } finally {
      setAiLoading(false);
    }
  }, [aiQuestion, apiEndpoint, currentPage, getOfflineTutorResponse, isAiActive]);

  const handleClearAi = useCallback(() => {
    setAiQuestion("");
    setAiAnswerDetails(null);
    setAiError(false);
    setActiveAction("ask");
    setAiAnswer("Pertanyaan dibersihkan. Pilih aksi cepat atau tulis pertanyaan baru.");
  }, []);

  const getUiContext = useCallback(() => {
    switch (activeAction) {
      case "case":
        return {
          placeholder: "Ketik hasil analisis kasus atau jawaban Anda di sini...",
          shortAnswerLabel: "Skenario Kasus",
          explanationLabel: "Parameter Analisis",
          checkLabel: "Instruksi",
          inputLabel: "Tulis Analisis Kasus",
          buttonText: "Evaluasi Kasus",
          submitAction: "check"
        };
      case "quiz":
        return {
          placeholder: "Ketik jawaban Anda untuk pertanyaan kuis di atas di sini...",
          shortAnswerLabel: "Pertanyaan Kuis",
          explanationLabel: "Petunjuk Belajar",
          checkLabel: "Instruksi",
          inputLabel: "Tulis Jawaban Kuis",
          buttonText: "Kirim Jawaban",
          submitAction: "check"
        };
      case "check":
        return {
          placeholder: "Tanya lebih lanjut atau minta soal baru...",
          shortAnswerLabel: "Hasil Evaluasi",
          explanationLabel: "Analisis Konsep",
          checkLabel: "Tantangan Lanjutan",
          inputLabel: "Diskusi & Pertanyaan Lanjutan",
          buttonText: "Diskusikan",
          submitAction: "ask"
        };
      case "simplify":
        return {
          placeholder: "Tuliskan bagian materi spesifik yang membingungkan Anda (opsional)...",
          shortAnswerLabel: "Ringkasan",
          explanationLabel: "Penjelasan",
          checkLabel: "Cek Pemahaman",
          inputLabel: "Pertanyaan Spesifik (Opsional)",
          buttonText: "Tanya Tutor",
          submitAction: "ask"
        };
      case "ask":
      default:
        return {
          placeholder: "Contoh: Mengapa golongan O memiliki anti-A dan anti-B?",
          shortAnswerLabel: "Jawaban",
          explanationLabel: "Penjelasan Lengkap",
          checkLabel: "Cek Pemahaman",
          inputLabel: "Tulis Pertanyaan",
          buttonText: "Tanya Tutor",
          submitAction: "ask"
        };
    }
  }, [activeAction]);

  return {
    isAiActive,
    setIsAiActive,
    activeAction,
    aiQuestion,
    setAiQuestion,
    aiAnswer,
    setAiAnswer,
    aiAnswerDetails,
    setAiAnswerDetails,
    aiLoading,
    aiError,
    apiEndpoint,
    setApiEndpoint,
    getUiContext,
    handleAiAction,
    handleClearAi
  };
}
