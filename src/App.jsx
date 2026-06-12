import React, { useEffect, useRef, useState } from 'react';
import VisualCard from './components/VisualCard';
import MiniQuizCard from './components/MiniQuizCard';
import { pagesData } from './pages-data';
import { useFlipbook } from './hooks/useFlipbook';
import { useTutor } from './hooks/useTutor';

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [mobileTab, setMobileTab] = useState('materi');
  const bookStageRef = useRef(null);
  const {
    currentPage,
    darkMode,
    quizAnswers,
    setQuizAnswers,
    recipient,
    setRecipient,
    donor,
    setDonor,
    typingSample,
    setTypingSample,
    toggleTheme,
    goToPage
  } = useFlipbook(bookStageRef);
  const {
    isAiActive,
    setIsAiActive,
    aiQuestion,
    setAiQuestion,
    aiAnswer,
    aiAnswerDetails,
    aiLoading,
    aiError,
    apiEndpoint,
    setApiEndpoint,
    getUiContext,
    handleAiAction,
    handleClearAi
  } = useTutor(currentPage);

  const focusVisibleClass = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-surface-dark";
  const secondaryButtonClass = `px-3 py-1.5 bg-white dark:bg-white/5 border border-border-light dark:border-[#503540] text-[#2b1f25] dark:text-[#fff4f6] rounded-lg text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/10 shadow-sm transition-all ${focusVisibleClass}`;
  const primaryNavButtonClass = `px-3 py-1.5 bg-blood-primary disabled:opacity-40 text-white rounded-lg text-xs font-semibold hover:bg-[#9f1239] transition-opacity ${focusVisibleClass}`;
  const quickActionButtonClass = `text-center bg-blood-primary/5 hover:bg-blood-primary/10 text-blood-primary dark:text-[#ff8f8f] text-[10px] py-2 px-1 border border-border-light dark:border-[#503540] rounded-lg font-bold transition-all ${focusVisibleClass}`;
  const uiContext = getUiContext();
  const safetyDisclaimer = "Simulasi edukatif saja. Ekosistem ini memakai model ABO/Rh sederhana. Bukan perangkat klinis, alat diagnosis, atau panduan transfusi nyata.";

  useEffect(() => {
    const topicPageMap = {
      abo: 4,
      rhesus: 10,
      compatibility: 12,
      typing: 18,
      "antigen-antibody": 3,
      genetics: 14
    };
    const params = new URLSearchParams(window.location.search);
    const topic = params.get("topic");

    if (Object.prototype.hasOwnProperty.call(topicPageMap, topic)) {
      goToPage(topicPageMap[topic]);
      setHasStarted(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [goToPage]);

  const mobileTabs = [
    { key: 'materi', label: 'Materi' },
    { key: 'visual', label: 'Visual' },
    { key: 'tutor', label: 'Tutor' },
    { key: 'lab', label: 'Lab' }
  ];

  if (!hasStarted) {
    return (
      <div className="min-h-screen bg-[#fff7f7] dark:bg-[#1b1115] text-[#2b1f25] dark:text-[#fff4f6] font-sans antialiased flex flex-col items-center justify-center p-4 transition-colors duration-300">
        <div className="max-w-md w-full bg-white dark:bg-surface-dark border border-border-light dark:border-[#503540] rounded-2xl p-8 shadow-xl text-center space-y-6 animate-fadeIn">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blood-primary to-[#7d1420] text-white font-bold text-3xl flex items-center justify-center shadow-lg">
            血
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-blood-primary dark:text-[#ff8f8f]">
              Modul Pembelajaran Interaktif
            </p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              Golongan Darah Manusia
            </h1>
            <p className="text-sm font-medium text-[#6b5962] dark:text-[#d3bfc7]">
              Biologi SMA Kelas XI
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-white/5 border border-border-light dark:border-[#503540] rounded-xl p-4 text-left space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6b5962] dark:text-[#d3bfc7] mb-2 border-b border-border-light/50 dark:border-[#503540]/50 pb-2">
              Fitur Aplikasi:
            </h2>
            <ul className="text-xs space-y-2 text-[#2b1f25] dark:text-[#fff4f6] font-medium">
              <li className="flex items-center gap-2">
                <span className="text-blood-primary dark:text-[#ff8f8f]">📖</span> Materi ABO, Rhesus & Genetika
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blood-primary dark:text-[#ff8f8f]">🤖</span> Asisten Tutor AI (Model Gemma)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-blood-primary dark:text-[#ff8f8f]">🔬</span> Simulasi Transfusi & Uji Serum
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setHasStarted(true)}
            className="w-full bg-blood-primary hover:bg-[#9f1239] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blood-primary focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-surface-dark transform hover:-translate-y-0.5"
          >
            Mulai Belajar &rarr;
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center space-y-2">
          <div className="text-[10px] text-[#6b5962] dark:text-[#d3bfc7] font-semibold tracking-wider uppercase">
            Bagian dari Ekosistem Pendidikan
          </div>
          <a
            href="https://immuno-lab-pro.pages.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blood-primary dark:text-[#ff8f8f] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood-primary rounded px-1"
          >
            <span>🧪</span> Menuju Praktikum Immuno Lab Pro &rarr;
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff7f7] dark:bg-[#1b1115] text-[#2b1f25] dark:text-[#fff4f6] font-sans antialiased flex flex-col justify-between transition-colors duration-300">
      
      {/* Topbar Header */}
      <header className="bg-white dark:bg-surface-dark border-b border-border-light dark:border-[#503540] w-full sticky top-0 z-40 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blood-primary to-[#7d1420] text-white font-bold text-lg flex items-center justify-center shadow-md" aria-hidden="true">
              血
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-blood-primary dark:text-[#ff8f8f]">Biologi SMA · E-Flipbook Interaktif</p>
              <h1 className="text-lg font-bold tracking-tight leading-tight">Golongan Darah Manusia</h1>
            </div>
          </div>
          <div className="flex space-x-2 no-print">
            <button 
              type="button" 
              onClick={toggleTheme}
              className={secondaryButtonClass}
            >
              Tema {darkMode ? "Terang" : "Gelap"}
            </button>
            <button 
              type="button" 
              onClick={() => window.print()}
              className={secondaryButtonClass}
            >
              Cetak / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Hero Intro Section */}
      <section className="bg-white/70 dark:bg-white/5 border-b border-border-light dark:border-[#503540] w-full no-print transition-colors duration-300" aria-label="Informasi program pembelajaran">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2">
            <span className="inline-block text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 bg-blood-primary/10 text-blood-primary dark:text-[#ff8f8f] rounded-md">
              ABO · Rhesus · Genetika · Transfusi
            </span>
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
              Identitas biologis di permukaan sel darah merah
            </h2>
            <p className="text-[#6b5962] dark:text-[#d3bfc7] text-sm max-w-2xl leading-relaxed">
              Pelajari cara antigen, antibodi, faktor Rh, pewarisan genetik, dan kecocokan transfusi saling berhubungan dalam sistem golongan darah manusia.
            </p>
          </div>
          <div className="hidden md:block bg-white dark:bg-[#2d1d26]/40 border border-border-light dark:border-[#503540] rounded-xl p-4 text-center">
            <span className="text-[10px] font-mono text-[#6b5962] dark:text-[#d3bfc7] block mb-1">METODE BELAJAR</span>
            <div className="text-lg font-bold">Simulasi &amp; Kuis Interaktif</div>
            <p className="text-[#6b5962] dark:text-[#d3bfc7] text-[11px] mt-1">Gunakan panel di sebelah kanan untuk panduan belajar AI.</p>
          </div>
        </div>
      </section>

      <nav className="block lg:hidden bg-white dark:bg-surface-dark border-b border-border-light dark:border-[#503540] no-print" aria-label="Navigasi bagian mobile">
        <div className="max-w-7xl mx-auto px-4 py-3 grid grid-cols-4 gap-2">
          {mobileTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMobileTab(tab.key)}
              className={`min-h-10 rounded-lg border px-2 text-[11px] font-bold transition-colors ${focusVisibleClass} ${
                mobileTab === tab.key
                  ? 'bg-blood-primary text-white border-blood-primary'
                  : 'bg-white dark:bg-white/5 border-border-light dark:border-[#503540] text-[#6b5962] dark:text-[#d3bfc7]'
              }`}
              aria-pressed={mobileTab === tab.key}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* App Workspace Shell */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sidebar Nav List (Left - 3 Cols) */}
        <nav className="hidden lg:block lg:col-span-3 bg-white dark:bg-surface-dark border border-border-light dark:border-[#503540] rounded-xl p-4 shadow-sm no-print" aria-label="Daftar halaman">
          <h2 className="text-xs font-bold uppercase tracking-wider text-blood-primary dark:text-[#ff8f8f] mb-3">Daftar Halaman</h2>
          <ol className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
            {pagesData.map((page, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={() => goToPage(index)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors duration-150 ${
                    currentPage === index 
                      ? 'bg-blood-primary/10 text-blood-primary font-semibold dark:bg-[#ff8f8f]/10 dark:text-[#ff8f8f]' 
                      : 'text-[#6b5962] dark:text-[#d3bfc7] hover:bg-slate-50 dark:hover:bg-white/5'
                  } ${focusVisibleClass}`}
                  aria-current={currentPage === index ? 'page' : undefined}
                >
                  <span className="block text-[10px] font-mono text-blood-primary/60 dark:text-[#ff8f8f]/60">{String(index + 1).padStart(2, '0')}.</span>
                  <span className="truncate block font-medium">{page.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-4 p-3 bg-blood-primary/5 border border-dashed border-border-light dark:border-[#503540] rounded-lg text-[11px] leading-relaxed text-[#6b5962] dark:text-[#d3bfc7]">
            Gunakan tombol panah <strong>Kiri/Kanan</strong> pada keyboard untuk membalik halaman flipbook.
          </div>

          <div className="mt-6 p-4 bg-blood-primary/5 border border-border-light dark:border-[#503540] rounded-xl text-center">
            <span className="text-xl mb-2 block" aria-hidden="true">🧪</span>
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-blood-primary dark:text-[#ff8f8f] mb-1.5">Ekosistem Lab Virtual</h3>
            <p className="text-[10px] text-[#6b5962] dark:text-[#d3bfc7] mb-3 leading-relaxed">
              Lanjutkan ke <strong>Immuno Lab Pro</strong> untuk latihan edukatif ABO/Rh sederhana.
            </p>
            <p className="text-[9px] text-[#6b5962] dark:text-[#d3bfc7] mb-3 leading-relaxed border-t border-border-light/40 dark:border-[#503540]/40 pt-2">
              {safetyDisclaimer}
            </p>
            <a
              href="https://immuno-lab-pro.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-full text-center bg-white dark:bg-white/5 border border-border-light dark:border-[#503540] text-blood-primary dark:text-[#ff8f8f] hover:bg-slate-50 dark:hover:bg-white/10 text-[10px] font-bold py-2 px-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood-primary focus-visible:ring-offset-1"
            >
              Buka Praktikum &rarr;
            </a>
          </div>
        </nav>

        {/* Reader Workspace Component (Center/Right - 6 Cols) */}
        <section className={`${mobileTab === 'materi' || mobileTab === 'visual' || mobileTab === 'lab' ? 'block' : 'hidden'} lg:block lg:col-span-6 space-y-4`} aria-label="Pembaca flipbook">
          
          <div className={`${mobileTab === 'materi' ? 'space-y-4' : 'hidden'} lg:block lg:space-y-4`}>
            {/* Reader toolbar navigation */}
            <div className="bg-white dark:bg-surface-dark border border-border-light dark:border-[#503540] rounded-xl p-3 shadow-sm flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  disabled={currentPage === 0}
                  onClick={() => goToPage(currentPage - 1)}
                  className={primaryNavButtonClass}
                  aria-label="Halaman sebelumnya"
                >
                  &larr; Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={currentPage === pagesData.length - 1}
                  onClick={() => goToPage(currentPage + 1)}
                  className={primaryNavButtonClass}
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
                  className="border border-border-light dark:border-[#503540] rounded-lg p-1.5 bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] font-medium"
                >
                  {pagesData.map((page, idx) => (
                    <option key={idx} value={idx}>
                      {String(idx + 1).padStart(2, '0')} — {page.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-blood-primary/10 rounded-full h-1.5 mt-1 overflow-hidden" aria-hidden="true">
                <div
                  className="bg-gradient-to-r from-blood-primary to-[#ff6b6b] h-full transition-all duration-300"
                  style={{ width: `${((currentPage + 1) / pagesData.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Book Stage content wrapper */}
            <article
              key={currentPage}
              ref={bookStageRef}
              id="bookStage"
              className="bg-white dark:bg-surface-dark border border-border-light dark:border-[#503540] rounded-2xl p-6 shadow-md min-h-[450px] lg:min-h-[580px] flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-blood-primary animate-fadeIn page-flip-anim"
              tabIndex={0}
              aria-live="polite"
            >
              <div>
                <div className="flex justify-between items-start border-b border-border-light/40 dark:border-[#503540]/40 pb-4 mb-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold tracking-tight text-[#2b1f25] dark:text-[#fff4f6]">
                      {pagesData[currentPage].title}
                    </h2>
                    <p className="text-xs font-semibold text-[#6b5962] dark:text-[#d3bfc7] mt-1">
                      {pagesData[currentPage].subtitle}
                    </p>
                  </div>
                  <div className="bg-blood-primary/10 text-blood-primary dark:text-[#ff8f8f] text-xs font-mono font-bold px-2.5 py-1 rounded-full border border-blood-primary/20">
                    {currentPage + 1}/{pagesData.length}
                  </div>
                </div>

                {/* Grid content mockup */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start my-4">
                  
                  {/* Content description text column */}
                  <div className="md:col-span-7 space-y-4 text-sm leading-relaxed">
                    {/* // Safe only because pagesData is trusted static local content. */}
                    {/* // Do not pass user-generated, remote, or AI-generated HTML here without sanitization. */}
                    <div
                      className="prose dark:prose-invert max-w-none text-[#2b1f25] dark:text-[#fff4f6]"
                      dangerouslySetInnerHTML={{ __html: pagesData[currentPage].content }}
                    />

                    {pagesData[currentPage].remember && (
                      <div className="p-3 bg-blood-primary/5 border border-border-light dark:border-[#503540] rounded-xl border-l-4 border-l-blood-primary dark:border-l-[#ff6b6b]">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-blood-primary dark:text-[#ff8f8f] mb-1">Ingat!</h3>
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
          </div>

          {/* Render layout simulation controls below reader on desktop */}
          <div className={`${mobileTab === 'visual' ? 'grid' : 'hidden'} lg:grid grid-cols-1 md:grid-cols-2 gap-4 no-print`}>
            <VisualCard
              visualType="compatibility-tool"
              compatibilityProps={{ recipient, setRecipient, donor, setDonor }}
            />
            <VisualCard
              visualType="blood-typing-simulator"
              simulatorProps={{ typingSample, setTypingSample }}
            />
          </div>

          {/* Ecosystem Bridge */}
          <div className={`${mobileTab === 'lab' ? 'flex' : 'hidden'} lg:flex bg-gradient-to-r from-blood-primary/5 to-transparent border border-border-light dark:border-[#503540] rounded-xl p-5 flex-col sm:flex-row items-center justify-between gap-5 no-print mt-6`}>
            <div className="flex items-start gap-4">
              <div className="text-2xl mt-0.5" aria-hidden="true">🧪</div>
              <div>
                <h3 className="text-sm font-bold text-blood-primary dark:text-[#ff8f8f] mb-1">Eksplorasi Lanjutan: Immuno Lab Pro</h3>
                <p className="text-xs text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed max-w-xl">
                  Lanjutkan ke lab virtual edukatif untuk melatih penentuan golongan darah, reaksi antigen-antibodi, dan kecocokan donor berdasarkan model ABO/Rh sederhana.
                </p>
                <p className="text-[10px] text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed max-w-xl mt-2 border-t border-border-light/40 dark:border-[#503540]/40 pt-2">
                  {safetyDisclaimer}
                </p>
              </div>
            </div>
            <a
              href="https://immuno-lab-pro.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-center bg-blood-primary hover:bg-[#9f1239] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood-primary focus-visible:ring-offset-2"
            >
              Buka Lab Virtual &rarr;
            </a>
          </div>
        </section>

        {/* AI Tutor Panel Sidebar (Right - 3 Cols) */}
        <aside className={`${mobileTab === 'tutor' ? 'block' : 'hidden'} lg:block lg:col-span-3 bg-white dark:bg-surface-dark border border-border-light dark:border-[#503540] rounded-xl p-4 shadow-sm space-y-4 no-print`} aria-label="Asisten Tutor AI">
          <div className="flex justify-between items-center border-b border-border-light/40 dark:border-[#503540]/40 pb-3">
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
                className="rounded border-border-light dark:border-[#503540] text-blood-primary focus:ring-blood-primary" 
              />
              <span className="text-xs font-semibold text-[#6b5962] dark:text-[#d3bfc7]">Aktif</span>
            </label>
          </div>

          <p className="text-xs text-[#6b5962] dark:text-[#d3bfc7] leading-relaxed">
            Menyediakan pertanyaan pemahaman dan pendalaman konsep biologi berdasarkan halaman yang sedang dibuka.
          </p>

          <div className="p-2.5 border border-border-light dark:border-[#503540] bg-blood-primary/5 rounded-lg text-[10px] leading-relaxed text-[#6b5962] dark:text-[#d3bfc7]">
            <span className="font-extrabold uppercase tracking-wider text-blood-primary dark:text-[#ff8f8f] block mb-0.5">Batas Aman:</span>
            {safetyDisclaimer}
          </div>

          {/* Quick Action Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={() => handleAiAction("simplify")} className={quickActionButtonClass}>
              Jelaskan Sederhana
            </button>
            <button type="button" onClick={() => handleAiAction("quiz")} className={quickActionButtonClass}>
              Tanya Saya
            </button>
            <button type="button" onClick={() => handleAiAction("case")} className={quickActionButtonClass}>
              Kasus Latihan
            </button>
            <button type="button" onClick={() => handleAiAction("check")} className={quickActionButtonClass}>
              Cek Jawabanku
            </button>
          </div>

          {/* Text Area */}
          <div className="space-y-1">
            <label htmlFor="student-textarea" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7]">
              {uiContext.inputLabel || "Tulis Input"}
            </label>
            <textarea
              id="student-textarea"
              rows={3}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder={uiContext.placeholder}
              className="w-full text-xs border border-border-light dark:border-[#503540] rounded-lg p-2 bg-white dark:bg-[#2d1d26] placeholder-[#6b5962]/50 text-[#2b1f25] dark:text-[#fff4f6] focus:outline-none focus:ring-1 focus:ring-blood-primary"
            />
          </div>

          {/* Endpoint Setup */}
          <details className="group border border-border-light dark:border-[#503540] rounded-lg bg-slate-50 dark:bg-white/5 overflow-hidden text-xs">
            <summary className={`p-2 cursor-pointer font-bold text-[#6b5962] dark:text-[#d3bfc7] select-none hover:bg-slate-100 dark:hover:bg-white/5 flex justify-between items-center ${focusVisibleClass}`}>
              <span>Pengaturan Lanjutan — Guru / Developer</span>
              <span className="text-[10px] group-open:rotate-180 transition-transform">▼</span>
            </summary>
            <div className="p-3 border-t border-border-light dark:border-[#503540] space-y-2 bg-white dark:bg-surface-dark">
              <label htmlFor="api-endpoint-field" className="block text-[10px] font-bold text-[#6b5962] dark:text-[#d3bfc7]">URL Proxy API</label>
              <input
                id="api-endpoint-field"
                type="url"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="http://localhost:8787/api/tutor"
                className="w-full p-2 border border-border-light dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] text-[#2b1f25] dark:text-[#fff4f6] font-mono text-[10px]"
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
              onClick={() => handleAiAction(uiContext.submitAction || "ask")}
              disabled={aiLoading}
              className={`flex-1 text-center bg-blood-primary hover:bg-[#9f1239] text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors disabled:opacity-50 ${focusVisibleClass}`}
            >
              {aiLoading ? "Memproses..." : (uiContext.buttonText || "Kirim")}
            </button>
            <button 
              type="button" 
              onClick={handleClearAi} 
              className={`text-center bg-white dark:bg-white/5 border border-border-light dark:border-[#503540] text-[#6b5962] dark:text-[#d3bfc7] hover:bg-slate-50 dark:hover:bg-white/10 text-xs py-2 px-3 rounded-lg transition-colors ${focusVisibleClass}`}
            >
              Reset
            </button>
          </div>

          {/* Render AI Output Area */}
          <div className={`border border-border-light dark:border-[#503540] rounded-lg p-3 bg-slate-50 dark:bg-white/5 min-h-[90px] text-xs space-y-1.5 transition-all ${aiError ? "border-red-400" : ""}`} aria-live="polite">
            {aiLoading ? (
              <p className="text-[#6b5962] dark:text-[#d3bfc7] animate-pulse">Menghubungi endpoint Tutor AI...</p>
            ) : aiAnswerDetails ? (
              <div className="space-y-2">
                <h4 className="font-extrabold text-blood-primary dark:text-[#ff8f8f] text-[11px]">{aiAnswerDetails.title}</h4>
                <p><strong>{uiContext.shortAnswerLabel}:</strong> {aiAnswerDetails.shortAnswer}</p>
                <p><strong>{uiContext.explanationLabel}:</strong> {aiAnswerDetails.explanation}</p>
                <p><strong>{uiContext.checkLabel}:</strong> {aiAnswerDetails.check}</p>
                <p className="text-[9px] text-[#6b5962] dark:text-[#d3bfc7] border-t border-border-light/30 dark:border-[#503540]/30 pt-1.5">
                  <strong>Batasan:</strong> {aiAnswerDetails.boundary}
                </p>
              </div>
            ) : (
              <p className="text-[#6b5962] dark:text-[#d3bfc7] italic">{aiAnswer}</p>
            )}
          </div>

          {/* Safety warnings */}
          <div className="p-2.5 border border-border-light dark:border-[#503540] bg-white dark:bg-[#2d1d26]/40 rounded-lg text-[10px] leading-relaxed">
            <span className="font-extrabold uppercase tracking-wider text-blood-primary dark:text-[#ff8f8f] block mb-0.5">Disclaimer Medis:</span>
            <p className="text-[#6b5962] dark:text-[#d3bfc7]">
              {safetyDisclaimer}
            </p>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-surface-dark border-t border-border-light dark:border-[#503540] w-full mt-12 py-6 transition-colors duration-300">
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
