export default function MiniQuizCard({ quiz, pageIndex, quizAnswers, setQuizAnswers }) {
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
