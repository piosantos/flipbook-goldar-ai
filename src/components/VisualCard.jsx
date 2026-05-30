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

// Sub-component rendering dynamic visuals inside the card slot
export default function VisualCard({ visualType, visualProps, compatibilityProps, simulatorProps, currentPage, pageData, idx }) {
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
              <circle r="17" fill={l === "A" ? "#ffd86b" : "#8fd3ff"} stroke="#6b3d00" strokeWidth="3" />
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
            <circle r="17" fill="#ffd86b" stroke="#8d5e00" strokeWidth="3" />
            <text y="6" textAnchor="middle" fontWeight="900" fill="#2b1f25">A</text>
          </g>
          <g transform="translate(255 78)">
            <circle r="17" fill="#8fd3ff" stroke="#245b87" strokeWidth="3" />
            <text y="6" textAnchor="middle" fontWeight="900" fill="#2b1f25">B</text>
          </g>
          <g transform="translate(42 143) rotate(-18)">
            <path d="M20 12 L52 52 L84 12 M52 52 L52 98" stroke="#245b87" strokeWidth="10" fill="none" strokeLinecap="round" />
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
      Visualisasi pendukung materi {pageData?.title || `halaman ${((idx ?? currentPage) ?? 0) + 1}`}.
    </div>
  );
}
