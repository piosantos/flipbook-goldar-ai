import React, { useState, useEffect, useRef } from 'react';
import { pagesData } from './pages-data';

// Color map for blood types
const bloodTypes = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"];

const receiveMap = {
  "O−": ["O−"],
  "O+": ["O−", "O+"],
  "A−": ["O−", "A−"],
  "A+": ["O−", "O+", "A−", "A+"],
  "B−": ["O−", "B−"],
  "B+": ["O−", "O+", "B−", "B+"],
  "AB−": ["O−", "A−", "B−", "AB−"],
  "AB+": ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"]
};

const bloodTypingPatterns = {
  "A+": { a: true, b: false, d: true },
  "A−": { a: true, b: false, d: false },
  "B+": { a: false, b: true, d: true },
  "B−": { a: false, b: true, d: false },
  "AB+": { a: true, b: true, d: true },
  "AB−": { a: true, b: true, d: false },
  "O+": { a: false, b: false, d: true },
  "O−": { a: false, b: false, d: false }
};

const SYSTEM_PROMPT = `You are a Biology SMA learning tutor for an interactive flipbook about human blood groups.
Use Indonesian unless the student asks otherwise.
Answer only school-level biology learning questions.
Do not provide medical diagnosis, treatment, transfusion decisions, pregnancy advice, or emergency guidance.
Use the provided page context first.
If the answer is outside the flipbook scope, say so and give a safe learning-oriented response.`;

export default function App() {
  const [currentPage, setCurrentPage] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [isAiActive, setIsAiActive] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("Aktifkan Tutor AI, pilih aksi cepat, atau tulis pertanyaan.");
  const [aiAnswerDetails, setAiAnswerDetails] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState("");

  // Quiz States
  const [quizAnswers, setQuizAnswers] = useState({}); // { pageIndex: selectedOptionIndex }

  // Simulator States
  const [recipient, setRecipient] = useState("A+");
  const [donor, setDonor] = useState("O−");
  const [typingSample, setTypingSample] = useState("A+");

  const bookStageRef = useRef(null);

  // Initialize Theme and Endpoint
  useEffect(() => {
    const savedTheme = localStorage.getItem("bloodFlipbookTheme");
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (savedTheme === "dark" || (!savedTheme && sysDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }

    const savedEndpoint = localStorage.getItem("gemmaTutorEndpoint");
    if (savedEndpoint) {
      setApiEndpoint(savedEndpoint);
    }
  }, []);

  // Sync dark class on change
  const toggleTheme = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("bloodFlipbookTheme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("bloodFlipbookTheme", "light");
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") {
        goToPage(currentPage + 1);
      }
      if (e.key === "ArrowLeft") {
        goToPage(currentPage - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage]);

  // Focus management when page changes
  const goToPage = (idx) => {
    const target = Math.max(0, Math.min(pagesData.length - 1, idx));
    setCurrentPage(target);
    if (bookStageRef.current) {
      bookStageRef.current.focus({ preventScroll: true });
    }
    // Update context statement for AI
    if (isAiActive) {
      setAiAnswerDetails(null);
      setAiAnswer(`Konteks Tutor AI diperbarui ke halaman ${target + 1}: ${pagesData[target].title}.`);
    }
  };

  // Offline Tutor responses mapping
  const getOfflineTutorResponse = (action, studentQuestion) => {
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
        explanation: hasKeyIdea
          ? "Perkuat dengan menyebutkan lokasi antigen di permukaan eritrosit dan peran antibodi di plasma."
          : "Untuk topik golongan darah, penjelasan yang baik biasanya menyebut antigen A/B/RhD, antibodi, dan konsekuensi kecocokan.",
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
      shortAnswer: studentQuestion
        ? "Jawaban perlu dikaitkan dengan isi halaman aktif dan konsep antigen-antibodi."
        : "Pilih aksi cepat atau tulis pertanyaan agar Tutor AI dapat membantu.",
      explanation: page.remember || page.content.replace(/<[^>]*>/g, '') || "Gunakan halaman aktif sebagai sumber utama.",
      check: "Tulis satu kalimat yang membedakan antigen dan antibodi.",
      boundary: medicalBoundary
    };
  };

  // Call API or Fallback Offline
  const handleAiAction = async (action) => {
    if (!isAiActive) {
      setIsAiActive(true);
    }

    setAiLoading(true);
    setAiError(false);
    setAiAnswerDetails(null);

    const page = pagesData[currentPage];
    const strippedContent = page.content.replace(/<[^>]*>/g, '');
    const actionLabel = {
      simplify: "Jelaskan halaman ini dengan bahasa lebih sederhana.",
      quiz: "Buat satu pertanyaan cek pemahaman berdasarkan halaman ini.",
      case: "Buat satu kasus latihan aman tentang golongan darah berdasarkan halaman ini.",
      check: "Periksa jawaban siswa, beri umpan balik, dan luruskan miskonsepsi.",
      ask: "Jawab pertanyaan siswa berdasarkan halaman ini."
    }[action] || "Jawab pertanyaan siswa berdasarkan halaman ini.";

    const payload = {
      system: SYSTEM_PROMPT,
      action,
      actionLabel,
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

    if (apiEndpoint) {
      localStorage.setItem("gemmaTutorEndpoint", apiEndpoint.trim());
    }

    let targetEndpoint = apiEndpoint.trim();
    const isFileProtocol = window.location.protocol === "file:";

    if (!targetEndpoint) {
      if (isFileProtocol) {
        setTimeout(() => {
          const response = getOfflineTutorResponse(action, aiQuestion.trim());
          setAiAnswerDetails(response);
          setAiLoading(false);
        }, 150);
        return;
      } else {
        targetEndpoint = "/api/tutor";
      }
    }

    try {
      const res = await fetch(targetEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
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
      if (!apiEndpoint.trim()) {
        const fallback = getOfflineTutorResponse(action, aiQuestion.trim());
        setAiAnswerDetails(fallback);
      } else {
        setAiError(true);
        const fallback = getOfflineTutorResponse(action, aiQuestion.trim());
        setAiAnswer(`Gagal menghubungi endpoint: ${e.message}. Menggunakan fallback offline:`);
        setAiAnswerDetails(fallback);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleClearAi = () => {
    setAiQuestion("");
    setAiAnswerDetails(null);
    setAiError(false);
    setAiAnswer("Pertanyaan dibersihkan. Pilih aksi cepat atau tulis pertanyaan baru.");
  };

  return (
    <div className="min-h-screen bg-[#fff7f7] dark:bg-[#1b1115] text-[#2b1f25] dark:text-[#fff4f6] font-sans antialiased flex flex-col justify-between transition-colors duration-300">
      
      {/* Topbar Header */}
      <header className="bg-white dark:bg-[#241820] border-b border-[#ead5d9] dark:border-[#503540] w-full sticky top-0 z-40 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#b91f2f] to-[#7d1420] text-white font-bold text-lg flex items-center justify-center shadow-md" aria-hidden="true">
              血
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#b91f2f] dark:text-[#ff8f8f]">Biologi SMA · E-Flipbook Interaktif</p>
              <h1 className="text-lg font-bold tracking-tight leading-tight">Golongan Darah Manusia</h1>
            </div>
          </div>
          <div className="flex space-x-2 no-print">
            <button 
              type="button" 
              onClick={toggleTheme}
              className="px-3 py-1.5 bg-white dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540] text-[#2b1f25] dark:text-[#fff4f6] rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/10 shadow-sm transition-all"
            >
              Tema {darkMode ? "Terang" : "Gelap"}
            </button>
            <button 
              type="button" 
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-white dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540] text-[#2b1f25] dark:text-[#fff4f6] rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/10 shadow-sm transition-all"
            >
              Cetak / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Hero Intro Section */}
      <section className="bg-white/70 dark:bg-white/5 border-b border-[#ead5d9] dark:border-[#503540] w-full no-print transition-colors duration-300" aria-label="Informasi program pembelajaran">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2">
            <span className="inline-block text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] rounded-md">
              ABO · Rhesus · Genetika · Transfusi
            </span>
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
              Identitas biologis di permukaan sel darah merah
            </h2>
            <p className="text-[#6b5962] dark:text-[#d3bfc7] text-sm max-w-2xl leading-relaxed">
              Pelajari cara antigen, antibodi, faktor Rh, pewarisan genetik, dan kecocokan transfusi saling berhubungan dalam sistem golongan darah manusia.
            </p>
          </div>
          <div className="hidden md:block bg-white dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono text-[#6b5962] dark:text-[#d3bfc7] block mb-1">METODE BELAJAR</span>
            <div className="text-lg font-bold">Simulasi &amp; Kuis Interaktif</div>
            <p className="text-[#6b5962] dark:text-[#d3bfc7] text-[11px] mt-1">Gunakan panel di sebelah kanan untuk panduan belajar AI.</p>
          </div>
        </div>
      </section>

      {/* App Workspace Shell */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sidebar Nav List (Left - 3 Cols) */}
        <nav className="lg:col-span-3 bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 shadow-sm no-print" aria-label="Daftar halaman">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#b91f2f] dark:text-[#ff8f8f] mb-3">Daftar Halaman</h2>
          <ol className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
            {pagesData.map((page, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => goToPage(index)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors duration-150 ${
                    currentPage === index 
                      ? 'bg-[#b91f2f]/10 text-[#b91f2f] font-semibold dark:bg-[#ff8f8f]/10 dark:text-[#ff8f8f]' 
                      : 'text-[#6b5962] dark:text-[#d3bfc7] hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                  aria-current={currentPage === index ? 'page' : undefined}
                >
                  <span className="block text-[10px] font-mono text-[#b91f2f]/60 dark:text-[#ff8f8f]/60">{String(index + 1).padStart(2, '0')}.</span>
                  <span className="truncate block font-medium">{page.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-4 p-3 bg-[#b91f2f]/5 border border-dashed border-[#ead5d9] dark:border-[#503540] rounded-lg text-[11px] leading-relaxed text-[#6b5962] dark:text-[#d3bfc7]">
            Gunakan tombol panah <strong>Kiri/Kanan</strong> pada keyboard untuk membalik halaman flipbook.
          </div>
        </nav>

        {/* Reader Workspace Component (Center/Right - 6 Cols) */}
        <section className="lg:col-span-6 space-y-4" aria-label="Pembaca flipbook">
          
          {/* Reader toolbar navigation */}
          <div className="bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={currentPage === 0}
                onClick={() => goToPage(currentPage - 1)}
                className="px-3 py-1.5 bg-[#b91f2f] disabled:opacity-40 text-white rounded-lg text-xs font-semibold hover:bg-[#9f1239] transition-opacity"
                aria-label="Halaman sebelumnya"
              >
                &larr; Sebelumnya
              </button>
              <button
                type="button"
                disabled={currentPage === pagesData.length - 1}
                onClick={() => goToPage(currentPage + 1)}
                className="px-3 py-1.5 bg-[#b91f2f] disabled:opacity-40 text-white rounded-lg text-xs font-semibold hover:bg-[#9f1239] transition-opacity"
                aria-label="Halaman berikutnya"
              >
                Berikutnya &rarr;
              </button>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <label htmlFor="reader-pageSelect" className="font-semibold text-[#6b5962] dark:text-[#d3bfc7]">Halaman:</label>
              <select
                id="reader-pageSelect"
                value={currentPage}
                onChange={(e) => goToPage(Number(e.target.value))}
                className="border border-[#ead5d9] dark:border-[#503540] rounded-lg p-1.5 bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] font-medium"
              >
                {pagesData.map((page, idx) => (
                  <option key={idx} value={idx}>
                    {String(idx + 1).padStart(2, '0')} — {page.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-[#b91f2f]/10 rounded-full h-1.5 mt-1 overflow-hidden" aria-hidden="true">
              <div 
                className="bg-gradient-to-r from-[#b91f2f] to-[#ff6b6b] h-full transition-all duration-300"
                style={{ width: `${((currentPage + 1) / pagesData.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Book Stage content wrapper */}
          <article 
            ref={bookStageRef}
            id="bookStage" 
            className="bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-2xl p-6 shadow-md min-h-[580px] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#b91f2f] page-flip-anim"
            tabIndex={0}
            aria-live="polite"
          >
            <div>
              <div className="flex justify-between items-start border-b border-[#ead5d9]/40 dark:border-[#503540]/40 pb-4 mb-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#2b1f25] dark:text-[#fff4f6]">
                    {pagesData[currentPage].title}
                  </h2>
                  <p className="text-xs font-semibold text-[#6b5962] dark:text-[#d3bfc7] mt-1">
                    {pagesData[currentPage].subtitle}
                  </p>
                </div>
                <div className="bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] text-xs font-mono font-bold px-2.5 py-1 rounded-full border border-[#b91f2f]/20">
                  {currentPage + 1}/{pagesData.length}
                </div>
              </div>

              {/* Grid content mockup */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start my-4">
                
                {/* Content description text column */}
                <div className="md:col-span-7 space-y-4 text-sm leading-relaxed">
                  <div 
                    className="prose dark:prose-invert max-w-none text-[#2b1f25] dark:text-[#fff4f6]"
                    dangerouslySetInnerHTML={{ __html: pagesData[currentPage].content }}
                  />
                  
                  {pagesData[currentPage].remember && (
                    <div className="p-3 bg-[#b91f2f]/5 border border-[#ead5d9] dark:border-[#503540] rounded-xl border-l-4 border-l-[#b91f2f] dark:border-l-[#ff6b6b]">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#b91f2f] dark:text-[#ff8f8f] mb-1">Ingat!</h3>
                      <p className="text-xs text-[#6b5962] dark:text-[#d3bfc7]">{pagesData[currentPage].remember}</p>
                    </div>
                  )}
                </div>

                {/* Visual card content column */}
                <div className="md:col-span-5 flex flex-col items-center justify-center">
                  <VisualCard 
                    visualType={pagesData[currentPage].visualType} 
                    visualProps={pagesData[currentPage].visualProps}
                    compatibilityProps={{ recipient, setRecipient, donor, setDonor }}
                    simulatorProps={{ typingSample, setTypingSample }}
                    currentPage={currentPage}
                  />
                </div>
              </div>
            </div>

            {/* Embedded Mini-Quiz Container if page has it */}
            {pagesData[currentPage].quiz && (
              <MiniQuizCard 
                quiz={pagesData[currentPage].quiz} 
                pageIndex={currentPage}
                quizAnswers={quizAnswers}
                setQuizAnswers={setQuizAnswers}
              />
            )}
          </article>

          {/* Render layout simulation controls below reader on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 no-print">
            <div className="bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-bold mb-1 text-[#b91f2f] dark:text-[#ff8f8f]">Kecocokan Transfusi</h3>
              <p className="text-[11px] text-[#6b5962] dark:text-[#d3bfc7] mb-3">Model sederhana kecocokan sel darah merah.</p>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="recipient-select-desk" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Penerima</label>
                    <select 
                      id="recipient-select-desk" 
                      value={recipient} 
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full text-xs border border-[#ead5d9] dark:border-[#503540] rounded-lg p-2 bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6]"
                    >
                      {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="donor-select-desk" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Donor</label>
                    <select 
                      id="donor-select-desk" 
                      value={donor} 
                      onChange={(e) => setDonor(e.target.value)}
                      className="w-full text-xs border border-[#ead5d9] dark:border-[#503540] rounded-lg p-2 bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6]"
                    >
                      {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="p-2 bg-[#b91f2f]/5 border border-[#ead5d9] dark:border-[#503540] rounded-lg text-xs leading-normal">
                  <span className="font-semibold text-xs block mb-0.5">Hasil Simulasi:</span> 
                  {receiveMap[recipient].includes(donor) ? (
                    <span className="text-[#147a4d] dark:text-[#8ffd3f] font-bold">Cocok (Model Sederhana)</span>
                  ) : (
                    <span className="text-[#b91f2f] dark:text-[#ff8f8f] font-bold">Tidak Cocok (Aglutinasi terjadi)</span>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 shadow-sm">
              <h3 className="text-sm font-bold mb-1 text-[#b91f2f] dark:text-[#ff8f8f]">Simulasi Uji Golongan Darah</h3>
              <p className="text-[11px] text-[#6b5962] dark:text-[#d3bfc7] mb-3">Reaksi penggumpalan antigen-serum penguji.</p>
              <div>
                <label htmlFor="typing-sample-desk" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Pilih Sampel Darah</label>
                <select 
                  id="typing-sample-desk" 
                  value={typingSample} 
                  onChange={(e) => setTypingSample(e.target.value)}
                  className="w-full text-xs border border-[#ead5d9] dark:border-[#503540] rounded-lg p-2 bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] mb-2"
                >
                  {Object.keys(bloodTypingPatterns).map(t => <option key={t} value={t}>Sampel {t}</option>)}
                </select>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[9px] font-mono font-bold">
                  <div className="p-1 border border-[#ead5d9] dark:border-[#503540] rounded bg-slate-50 dark:bg-white/5">
                    <div>Anti-A</div>
                    <div className={bloodTypingPatterns[typingSample].a ? "text-[#b91f2f] dark:text-[#ff8f8f]" : "text-slate-400"}>
                      {bloodTypingPatterns[typingSample].a ? "Menggumpal" : "Normal"}
                    </div>
                  </div>
                  <div className="p-1 border border-[#ead5d9] dark:border-[#503540] rounded bg-slate-50 dark:bg-white/5">
                    <div>Anti-B</div>
                    <div className={bloodTypingPatterns[typingSample].b ? "text-[#b91f2f] dark:text-[#ff8f8f]" : "text-slate-400"}>
                      {bloodTypingPatterns[typingSample].b ? "Menggumpal" : "Normal"}
                    </div>
                  </div>
                  <div className="p-1 border border-[#ead5d9] dark:border-[#503540] rounded bg-slate-50 dark:bg-white/5">
                    <div>Anti-D</div>
                    <div className={bloodTypingPatterns[typingSample].d ? "text-[#b91f2f] dark:text-[#ff8f8f]" : "text-slate-400"}>
                      {bloodTypingPatterns[typingSample].d ? "Menggumpal" : "Normal"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Tutor Panel Sidebar (Right - 3 Cols) */}
        <aside className="lg:col-span-3 bg-white dark:bg-[#241820] border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 shadow-sm space-y-4 no-print" aria-label="Asisten Tutor AI">
          <div className="flex justify-between items-center border-b border-[#ead5d9]/40 dark:border-[#503540]/40 pb-3">
            <div>
              <h2 className="text-sm font-bold">Tutor AI Opsional</h2>
              <p className="text-[10px] text-[#6b5962] dark:text-[#d3bfc7] font-extrabold uppercase tracking-widest">Model Gemma</p>
            </div>
            <label className="inline-flex items-center space-x-2 cursor-pointer">
              <input 
                id="ai-toggle-box" 
                type="checkbox" 
                checked={isAiActive} 
                onChange={(e) => setIsAiActive(e.target.checked)}
                className="rounded border-[#ead5d9] dark:border-[#503540] text-[#b91f2f] focus:ring-[#b91f2f]" 
              />
              <span className="text-xs font-semibold text-[#6b5962] dark:text-[#d3bfc7]">Aktif</span>
            </label>
          </div>

          <p className="text-xs text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed">
            Menyediakan pertanyaan pemahaman dan pendalaman konsep biologi berdasarkan halaman yang sedang dibuka.
          </p>

          {/* Quick Action Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => handleAiAction("simplify")} className="text-center bg-[#b91f2f]/5 hover:bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] text-[10px] py-2 px-1 border border-[#ead5d9] dark:border-[#503540] rounded-lg font-bold transition-all">
              Jelaskan Sederhana
            </button>
            <button type="button" onClick={() => handleAiAction("quiz")} className="text-center bg-[#b91f2f]/5 hover:bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] text-[10px] py-2 px-1 border border-[#ead5d9] dark:border-[#503540] rounded-lg font-bold transition-all">
              Tanya Saya
            </button>
            <button type="button" onClick={() => handleAiAction("case")} className="text-center bg-[#b91f2f]/5 hover:bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] text-[10px] py-2 px-1 border border-[#ead5d9] dark:border-[#503540] rounded-lg font-bold transition-all">
              Kasus Latihan
            </button>
            <button type="button" onClick={() => handleAiAction("check")} className="text-center bg-[#b91f2f]/5 hover:bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] text-[10px] py-2 px-1 border border-[#ead5d9] dark:border-[#503540] rounded-lg font-bold transition-all">
              Cek Jawabanku
            </button>
          </div>

          {/* Text Area */}
          <div className="space-y-1">
            <label htmlFor="student-textarea" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7]">
              Tulis Pertanyaan / Jawaban
            </label>
            <textarea
              id="student-textarea"
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Contoh: Mengapa golongan O memiliki anti-A dan anti-B?"
              className="w-full text-xs border border-[#ead5d9] dark:border-[#503540] rounded-lg p-2 bg-white dark:bg-[#2d1d26] placeholder-[#6b5962]/50 text-[#2b1f25] dark:text-[#fff4f6] focus:outline-none focus:ring-1 focus:ring-[#b91f2f]"
            />
          </div>

          {/* Endpoint Setup */}
          <details className="group border border-[#ead5d9] dark:border-[#503540] rounded-lg bg-slate-50 dark:bg-white/5 overflow-hidden text-xs">
            <summary className="p-2 cursor-pointer font-bold text-[#6b5962] dark:text-[#d3bfc7] select-none hover:bg-slate-100 dark:hover:bg-white/5 flex justify-between items-center">
              <span>Pengaturan Endpoint API</span>
              <span className="text-[10px] group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="p-3 border-t border-[#ead5d9] dark:border-[#503540] space-y-2 bg-white dark:bg-[#241820]">
              <label htmlFor="api-endpoint-field" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7]">URL Proxy API</label>
              <input
                id="api-endpoint-field"
                type="url"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="http://localhost:8787/api/tutor"
                className="w-full p-2 border border-[#ead5d9] dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] font-mono text-[10px]"
              />
              <p className="text-[9px] text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed">
                Kosongkan untuk simulasi respons offline bawaan.
              </p>
            </div>
          </details>

          {/* Submit Row */}
          <div className="flex space-x-2 pt-1">
            <button 
              type="button" 
              onClick={() => handleAiAction("ask")}
              disabled={aiLoading}
              className="flex-1 text-center bg-[#b91f2f] hover:bg-[#9f1239] text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {aiLoading ? "Memproses..." : "Tanya Tutor"}
            </button>
            <button 
              type="button" 
              onClick={handleClearAi} 
              className="text-center bg-white dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540] text-[#6b5962] dark:text-[#d3bfc7] hover:bg-slate-50 dark:hover:bg-white/10 text-xs py-2 px-3 rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Render AI Output Area */}
          <div className={`border border-[#ead5d9] dark:border-[#503540] rounded-lg p-3 bg-slate-50 dark:bg-white/5 min-h-[90px] text-xs space-y-1.5 transition-all ${aiError ? "border-red-400" : ""}`} aria-live="polite">
            {aiLoading ? (
              <p className="text-[#6b5962] dark:text-[#d3bfc7] animate-pulse">Menghubungi endpoint Tutor AI...</p>
            ) : aiAnswerDetails ? (
              <div className="space-y-2">
                <h4 className="font-extrabold text-[#b91f2f] dark:text-[#ff8f8f] text-[11px]">{aiAnswerDetails.title}</h4>
                <p><strong>Jawaban singkat:</strong> {aiAnswerDetails.shortAnswer}</p>
                <p><strong>Penjelasan:</strong> {aiAnswerDetails.explanation}</p>
                <p><strong>Cek pemahaman:</strong> {aiAnswerDetails.check}</p>
                <p className="text-[9px] text-[#6b5962] dark:text-[#d3bfc7] border-t border-[#ead5d9]/30 dark:border-[#503540]/30 pt-1.5">
                  <strong>Batasan:</strong> {aiAnswerDetails.boundary}
                </p>
              </div>
            ) : (
              <p className="text-[#6b5962] dark:text-[#d3bfc7] italic">{aiAnswer}</p>
            )}
          </div>

          {/* Safety warnings */}
          <div className="p-2.5 border border-[#ead5d9] dark:border-[#503540] bg-white dark:bg-[#2d1d26]/40 rounded-lg text-[10px] leading-relaxed">
            <span className="font-extrabold uppercase tracking-wider text-[#b91f2f] dark:text-[#ff8f8f] block mb-0.5">Disclaimer Medis:</span>
            <p className="text-[#6b5962] dark:text-[#d3bfc7]">
              Tutor AI hanya ditujukan untuk tujuan pembelajaran Kurikulum Biologi SMA. Ini bukan petunjuk medis klinis, diagnosis, atau rujukan penanganan inkompatibilitas rhesus kehamilan.
            </p>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#241820] border-t border-[#ead5d9] dark:border-[#503540] w-full mt-12 py-6 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-[#6b5962] dark:text-[#d3bfc7] space-y-2">
          <p className="font-semibold">
            Flipbook Digital Interaktif — Materi Golongan Darah Manusia SMA Kelas XI.
          </p>
          <p className="max-w-3xl mx-auto leading-relaxed">
            Tabel transfusi di dalam flipbook ini adalah model sederhana untuk transfusi sel darah merah. Praktik medis nyata tetap memerlukan pemeriksaan laboratorium komprehensif serta crossmatch sebelum tindakan transfusi.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Sub-component rendering dynamic visuals inside the card slot
function VisualCard({ visualType, visualProps, compatibilityProps, simulatorProps, currentPage }) {
  if (visualType === "blood-chips") {
    return (
      <div className="w-full grid grid-cols-4 gap-2">
        {bloodTypes.map(t => (
          <div key={t} className="aspect-square bg-gradient-to-br from-[#b91f2f] to-[#7f1021] rounded-xl flex items-center justify-center font-extrabold text-[#fff4f6] text-sm shadow-sm">
            {t}
          </div>
        ))}
      </div>
    );
  }

  if (visualType === "rbc") {
    const { labels = [], rh = false } = visualProps || {};
    const labelText = labels.length ? labels.join(" + ") : "tanpa A/B";
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full flex flex-col items-center justify-center min-h-[220px]">
        <svg viewBox="0 0 340 240" className="w-full max-w-[260px] h-auto" role="img" aria-label={`Ilustrasi eritrosit ${labelText}`}>
          <ellipse cx="170" cy="122" rx="118" ry="72" fill="#c82132" />
          <ellipse cx="170" cy="122" rx="60" ry="30" fill="#8f1720" opacity=".42" />
          {labels.map((l, i) => (
            <g key={i} transform={`translate(${105 + i * 55} 64)`}>
              <circle r="17" fill={l === "A" ? "#ffd86b" : "#8fd3ff"} stroke="#6b3d00" stroke-width="3" />
              <text y="6" textAnchor="middle" fontSize="17" fontWeight="900" fill="#2b1f25">{l}</text>
            </g>
          ))}
          {rh && (
            <g transform="translate(246 148)">
              <rect x="-28" y="-18" rx="12" width="56" height="36" fill="#fff" opacity=".92" />
              <text y="7" textAnchor="middle" fontSize="18" fontWeight="900" fill="#b91f2f">RhD</text>
            </g>
          )}
          <text x="170" y="218" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="800">
            {labelText}{rh ? " · Rh positif" : ""}
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === "antibody") {
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full flex flex-col items-center justify-center min-h-[220px]">
        <svg viewBox="0 0 360 240" className="w-full max-w-[260px] h-auto" role="img" aria-label="Antigen dan antibodi">
          <ellipse cx="180" cy="134" rx="105" ry="62" fill="#c82132" />
          <ellipse cx="180" cy="134" rx="52" ry="26" fill="#8f1720" opacity=".42" />
          <g transform="translate(92 58)">
            <circle r="17" fill="#ffd86b" stroke="#8d5e00" stroke-width="3" />
            <text y="6" textAnchor="middle" fontWeight="900" fill="#2b1f25">A</text>
          </g>
          <g transform="translate(255 78)">
            <circle r="17" fill="#8fd3ff" stroke="#245b87" stroke-width="3" />
            <text y="6" textAnchor="middle" fontWeight="900" fill="#2b1f25">B</text>
          </g>
          <g transform="translate(42 143) rotate(-18)">
            <path d="M20 12 L52 52 L84 12 M52 52 L52 98" stroke="#245b87" stroke-width="10" fill="none" strokeLinecap="round" />
            <text x="52" y="124" textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">antibodi</text>
          </g>
          <text x="180" y="28" textAnchor="middle" fill="currentColor" fontWeight="900" fontSize="13">
            Antigen = penanda permukaan
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === "compatibility-tool") {
    const { recipient, setRecipient, donor, setDonor } = compatibilityProps;
    const ok = receiveMap[recipient].includes(donor);
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full text-xs">
        <h3 className="font-bold text-[#b91f2f] dark:text-[#ff8f8f] mb-2 text-center text-xs">Kecocokan Transfusi (RBC)</h3>
        <div className="space-y-3">
          <div>
            <label className="block font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Penerima / Pasien</label>
            <select 
              value={recipient} 
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full p-2 border border-[#ead5d9] dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6]"
            >
              {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Donor Darah</label>
            <select 
              value={donor} 
              onChange={(e) => setDonor(e.target.value)}
              className="w-full p-2 border border-[#ead5d9] dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6]"
            >
              {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540]">
            {ok ? (
              <p className="text-[#147a4d] dark:text-[#8ffd3f] font-bold text-center">✓ Cocok dalam model sederhana</p>
            ) : (
              <p className="text-[#b91f2f] dark:text-[#ff8f8f] font-bold text-center">✗ Aglutinasi terjadi (Tidak Cocok)</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (visualType === "blood-typing-simulator") {
    const { typingSample, setTypingSample } = simulatorProps;
    const pattern = bloodTypingPatterns[typingSample];
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full text-xs">
        <h3 className="font-bold text-[#b91f2f] dark:text-[#ff8f8f] mb-2 text-center text-xs">Simulasi Uji Serum</h3>
        <label className="block font-bold text-[#6b5962] dark:text-[#d3bfc7] mb-1">Sampel Uji</label>
        <select 
          value={typingSample} 
          onChange={(e) => setTypingSample(e.target.value)}
          className="w-full p-2 border border-[#ead5d9] dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] mb-3"
        >
          {Object.keys(bloodTypingPatterns).map(t => <option key={t} value={t}>Sampel {t}</option>)}
        </select>
        <div className="grid grid-cols-3 gap-2">
          {["A", "B", "D"].map((key) => {
            const hasAgg = pattern[key.toLowerCase()];
            return (
              <div key={key} className="p-2 border border-[#ead5d9] dark:border-[#503540] rounded-lg bg-white dark:bg-white/5 text-center">
                <span className="font-bold block text-xs mb-1">Anti-{key}</span>
                <div className={`w-10 h-10 mx-auto my-1 rounded-full rotate-45 transition-all duration-300 ${hasAgg ? "drop-agglutinated" : "drop-red"}`} />
                <span className="text-[9px] font-semibold">{hasAgg ? "menggumpal" : "normal"}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visualType === "agglutination-svg") {
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-3 w-full flex flex-col items-center justify-center">
        <svg viewBox="0 0 360 250" className="w-full max-w-[260px] h-auto" role="img" aria-label="Aglutinasi darah">
          <g fill="#c82132">
            <circle cx="110" cy="98" r="42" />
            <circle cx="170" cy="126" r="42" />
            <circle cx="230" cy="98" r="42" />
            <circle cx="144" cy="178" r="38" />
            <circle cx="220" cy="176" r="38" />
          </g>
          <g stroke="#245b87" strokeWidth="8" fill="none" strokeLinecap="round">
            <path d="M124 112 L167 124 L213 111" />
            <path d="M158 144 L144 168" />
            <path d="M190 145 L220 166" />
          </g>
          <text x="180" y="232" textAnchor="middle" fill="currentColor" fontWeight="900" fontSize="13">
            Gumpalan akibat ikatan antibodi-antigen
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === "punnett-table") {
    return (
      <div className="w-full overflow-x-auto text-xs">
        <table className="w-full text-left border-collapse rounded-lg overflow-hidden border border-[#ead5d9] dark:border-[#503540]">
          <thead>
            <tr className="bg-[#b91f2f]/10 text-[#b91f2f] dark:text-[#ff8f8f] font-bold">
              <th className="p-2 border border-[#ead5d9] dark:border-[#503540]"></th>
              <th className="p-2 border border-[#ead5d9] dark:border-[#503540]">I<sup>B</sup></th>
              <th className="p-2 border border-[#ead5d9] dark:border-[#503540]">i</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th className="p-2 bg-[#b91f2f]/5 font-bold border border-[#ead5d9] dark:border-[#503540]">I<sup>A</sup></th>
              <td className="p-2 border border-[#ead5d9] dark:border-[#503540] font-medium">I<sup>A</sup>I<sup>B</sup> (Gol AB)</td>
              <td className="p-2 border border-[#ead5d9] dark:border-[#503540] font-medium">I<sup>A</sup>i (Gol A)</td>
            </tr>
            <tr>
              <th className="p-2 bg-[#b91f2f]/5 font-bold border border-[#ead5d9] dark:border-[#503540]">i</th>
              <td className="p-2 border border-[#ead5d9] dark:border-[#503540] font-medium">I<sup>B</sup>i (Gol B)</td>
              <td className="p-2 border border-[#ead5d9] dark:border-[#503540] font-medium">ii (Gol O)</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (visualType === "maternal-svg") {
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-3 w-full flex flex-col items-center justify-center">
        <svg viewBox="0 0 360 250" className="w-full max-w-[260px] h-auto" role="img" aria-label="Ibu dan Janin Rh">
          <path d="M184 32 C112 52 88 120 112 184 C132 238 225 238 248 184 C274 122 248 48 184 32Z" fill="#ffdce1" stroke="#b91f2f" strokeWidth="4" />
          <ellipse cx="184" cy="150" rx="54" ry="68" fill="#fffafa" stroke="#245b87" strokeWidth="4" />
          <circle cx="184" cy="138" r="22" fill="#ff8a8a" />
          <text x="184" y="224" textAnchor="middle" fill="currentColor" fontWeight="900" fontSize="13">
            Ibu Rh− · Janin Rh+
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === "mindmap-svg") {
    return (
      <div className="bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-3 w-full flex flex-col items-center justify-center">
        <svg viewBox="0 0 380 280" className="w-full max-w-[260px] h-auto" role="img" aria-label="Mind map golongan darah">
          <g fill="#fffafa" stroke="#b91f2f" strokeWidth="3">
            <rect x="130" y="100" width="120" height="56" rx="20" />
            <rect x="18" y="18" width="120" height="56" rx="20" />
            <rect x="242" y="18" width="120" height="56" rx="20" />
            <rect x="18" y="206" width="120" height="56" rx="20" />
            <rect x="242" y="206" width="120" height="56" rx="20" />
          </g>
          <g stroke="#245b87" strokeWidth="3">
            <path d="M130 112 L138 68" />
            <path d="M250 112 L242 68" />
            <path d="M130 146 L138 214" />
            <path d="M250 146 L242 214" />
          </g>
          <g fill="#2b1f25" fontWeight="900" textAnchor="middle" fontSize="13">
            <text x="190" y="133">Golongan Darah</text>
            <text x="78" y="52">ABO</text>
            <text x="302" y="52">Rh</text>
            <text x="78" y="240">Genetika</text>
            <text x="302" y="240">Transfusi</text>
          </g>
        </svg>
      </div>
    );
  }

  if (visualType === "final-quiz") {
    const qs = [
      ["Seseorang bergolongan darah A memiliki antibodi apa?", "Anti-B dalam plasmanya."],
      ["Golongan darah apa yang tidak memiliki antigen A maupun B?", "Golongan darah O."],
      ["Apa arti Rh positif?", "Eritrosit memiliki antigen RhD."],
      ["Mengapa darah tidak cocok bisa berbahaya?", "Antibodi penerima dapat bereaksi dengan antigen donor dan memicu aglutinasi/reaksi transfusi."],
      ["Alel apa yang menyebabkan golongan darah O?", "Alel i, dengan genotipe resesif homozigot ii."],
      ["IA dan IB disebut apa dalam genetika ABO?", "Kodominan (keduanya diekspresikan secara bersamaan)."],
      ["Dalam model sederhana, penerima AB+ dapat menerima dari siapa?", "Semua golongan darah utama (penerima universal sel darah merah)."],
      ["Apa catatan penting tentang tabel transfusi di flipbook ini?", "Tabel ini penyederhanaan; praktik medis tetap memerlukan crossmatch klinis."]
    ];
    return (
      <div className="w-full space-y-2.5 max-h-[380px] overflow-y-auto text-xs pr-1">
        {qs.map(([q, a], i) => (
          <details key={i} className="group border border-[#ead5d9] dark:border-[#503540] bg-slate-50 dark:bg-white/5 rounded-lg p-2.5">
            <summary className="font-bold cursor-pointer text-[#2b1f25] dark:text-[#fff4f6] focus:outline-none flex justify-between items-center">
              <span>{i + 1}. {q}</span>
              <span className="text-[10px] group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <p className="mt-2 text-[#6b5962] dark:text-[#d3bfc7] border-t border-[#ead5d9]/30 dark:border-[#503540]/30 pt-1.5 leading-relaxed">
              {a}
            </p>
          </details>
        ))}
      </div>
    );
  }

  if (visualType === "glossary") {
    return (
      <div className="bg-slate-50 dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full text-xs">
        <h3 className="font-bold text-[#b91f2f] dark:text-[#ff8f8f] mb-3">Istilah Penting</h3>
        <ul className="space-y-2 text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed">
          <li><strong>Eritrosit:</strong> Sel darah merah yang mengikat oksigen.</li>
          <li><strong>Antigen:</strong> Molekul penanda di permukaan sel darah merah.</li>
          <li><strong>Antibodi:</strong> Protein plasma darah yang mengenali antigen asing.</li>
          <li><strong>Aglutinasi:</strong> Reaksi penggumpalan akibat kecocokan antibodi-antigen.</li>
          <li><strong>Kodominan:</strong> Sifat di mana dua alel terekspresi bersama secara penuh.</li>
        </ul>
      </div>
    );
  }

  // Fallback / default visual cards
  return (
    <div className="bg-slate-50 dark:bg-white/5 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4 w-full text-center text-xs text-[#6b5962] dark:text-[#d3bfc7]">
      Visualisasi pendukung materi {pagesData[currentPage].title}.
    </div>
  );
}

// Mini Quiz Card Component
function MiniQuizCard({ quiz, pageIndex, quizAnswers, setQuizAnswers }) {
  const selectedOption = quizAnswers[pageIndex];
  const answered = selectedOption !== undefined;

  const handleSelect = (idx) => {
    if (answered) return; // Prevent changing answer
    setQuizAnswers(prev => ({ ...prev, [pageIndex]: idx }));
  };

  return (
    <div className="mt-6 pt-4 border-t border-[#ead5d9]/40 dark:border-[#503540]/40 text-xs">
      <div className="bg-[#b91f2f]/5 border border-[#ead5d9] dark:border-[#503540] rounded-xl p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#b91f2f] dark:text-[#ff8f8f] mb-2">Mini-Kuis</h3>
        <p className="font-semibold mb-3">{quiz.question}</p>
        <div className="grid grid-cols-1 gap-2">
          {quiz.options.map((opt, oIdx) => {
            let btnClass = "w-full text-left px-3 py-2 border rounded-lg transition-all ";
            if (answered) {
              if (oIdx === quiz.correctIndex) {
                btnClass += "bg-[#147a4d]/20 border-[#147a4d] text-[#147a4d] font-bold";
              } else if (oIdx === selectedOption) {
                btnClass += "bg-[#b91f2f]/20 border-[#b91f2f] text-[#b91f2f] font-bold";
              } else {
                btnClass += "bg-white dark:bg-white/5 border-[#ead5d9] dark:border-[#503540] text-slate-400 opacity-60";
              }
            } else {
              btnClass += "bg-white dark:bg-white/5 border-[#ead5d9] dark:border-[#503540] hover:bg-slate-50 dark:hover:bg-white/10";
            }

            return (
              <button 
                key={oIdx}
                type="button" 
                onClick={() => handleSelect(oIdx)}
                className={btnClass}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="mt-3 font-semibold text-center text-[#6b5962] dark:text-[#d3bfc7]">
            {selectedOption === quiz.correctIndex ? (
              <span className="text-[#147a4d]">Benar. Konsepnya sudah tepat!</span>
            ) : (
              <span className="text-[#b91f2f]">Belum tepat. Perhatikan lagi hubungan antigen dan antibodi.</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
