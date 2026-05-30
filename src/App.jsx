import React, { useState, useEffect, useRef } from 'react';
import VisualCard from './components/VisualCard';
import MiniQuizCard from './components/MiniQuizCard';
import { pagesData } from './pages-data';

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
                    pageData={pagesData[currentPage]}
                    idx={currentPage}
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
            <VisualCard
              visualType="compatibility-tool"
              compatibilityProps={{ recipient, setRecipient, donor, setDonor }}
            />
            <VisualCard
              visualType="blood-typing-simulator"
              simulatorProps={{ typingSample, setTypingSample }}
            />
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
