import { bloodTypes, receiveMap, bloodTypingPatterns } from "../utils/bloodLogic.js";

const panelClass = "bg-[#fff7f7] dark:bg-[#2d1d26]/40 border border-border-light dark:border-[#503540] rounded-xl";
const mutedTextClass = "text-[#6b5962] dark:text-[#d3bfc7]";
const titleTextClass = "text-blood-primary dark:text-[#ff8f8f]";
const bodyTextClass = "text-[#2b1f25] dark:text-[#fff4f6]";
const tableShellClass = `w-full overflow-x-auto ${panelClass} text-xs`;
const tableHeadClass = "bg-blood-primary/10 text-[#6b2630] dark:text-[#ffdce1]";
const tableBorderClass = "border-border-light dark:border-[#503540]";

function BloodChips() {
  return (
    <div className="w-full grid grid-cols-4 gap-2">
      {bloodTypes.map(t => (
        <div key={t} className="aspect-square bg-gradient-to-br from-blood-primary to-[#7f1021] rounded-xl flex items-center justify-center font-extrabold text-[#fff4f6] text-sm shadow-sm">
          {t}
        </div>
      ))}
    </div>
  );
}

function Rbc({ visualProps }) {
  const { labels = [], rh = false } = visualProps || {};
  const labelText = labels.length ? labels.join(" + ") : "tanpa A/B";

  return (
    <div className={`${panelClass} p-4 w-full flex flex-col items-center justify-center min-h-[220px]`}>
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

function Antibody() {
  return (
    <div className={`${panelClass} p-4 w-full flex flex-col items-center justify-center min-h-[220px]`}>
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

function AboTable() {
  const rows = [
    ["A", "Antigen A", "Anti-B"],
    ["B", "Antigen B", "Anti-A"],
    ["AB", "Antigen A & B", "Tidak ada"],
    ["O", "Tidak ada", "Anti-A & Anti-B"]
  ];

  return (
    <div className={tableShellClass}>
      <table className="w-full min-w-[360px] border-collapse text-left">
        <caption className={`px-3 py-2 text-left font-extrabold ${titleTextClass}`}>
          Distribusi Sistem ABO
        </caption>
        <thead>
          <tr className={tableHeadClass}>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Golongan</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Antigen Eritrosit</th>
            <th className={`p-2.5 border-t ${tableBorderClass}`}>Antibodi Plasma</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([type, antigen, antibody]) => (
            <tr key={type} className="odd:bg-white/70 even:bg-[#fffafa] dark:odd:bg-white/[0.04] dark:even:bg-white/[0.02]">
              <th className={`p-2.5 border-t border-r ${tableBorderClass} text-base font-black ${titleTextClass}`}>
                {type}
              </th>
              <td className={`p-2.5 border-t border-r ${tableBorderClass} font-semibold ${bodyTextClass}`}>
                {antigen}
              </td>
              <td className={`p-2.5 border-t ${tableBorderClass} ${mutedTextClass}`}>
                {antibody}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FullBloodTable() {
  const rows = [
    ["O", "O−", "O+", "Tidak ada antigen A/B"],
    ["A", "A−", "A+", "Antigen A"],
    ["B", "B−", "B+", "Antigen B"],
    ["AB", "AB−", "AB+", "Antigen A & B"]
  ];

  return (
    <div className={tableShellClass}>
      <table className="w-full min-w-[390px] border-collapse text-left">
        <caption className={`px-3 py-2 text-left font-extrabold ${titleTextClass}`}>
          Delapan Golongan Darah Umum
        </caption>
        <thead>
          <tr className={tableHeadClass}>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>ABO</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Rh Negatif</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Rh Positif</th>
            <th className={`p-2.5 border-t ${tableBorderClass}`}>Penanda ABO</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([abo, negative, positive, marker]) => (
            <tr key={abo} className="odd:bg-white/70 even:bg-[#fffafa] dark:odd:bg-white/[0.04] dark:even:bg-white/[0.02]">
              <th className={`p-2.5 border-t border-r ${tableBorderClass} font-black ${bodyTextClass}`}>{abo}</th>
              <td className={`p-2.5 border-t border-r ${tableBorderClass}`}>
                <span className={`inline-flex min-w-12 justify-center rounded-md bg-white px-2 py-1 font-black ${titleTextClass} shadow-sm dark:bg-white/10`}>
                  {negative}
                </span>
              </td>
              <td className={`p-2.5 border-t border-r ${tableBorderClass}`}>
                <span className="inline-flex min-w-12 justify-center rounded-md bg-blood-primary px-2 py-1 font-black text-white shadow-sm">
                  {positive}
                </span>
              </td>
              <td className={`p-2.5 border-t ${tableBorderClass} ${mutedTextClass}`}>{marker}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GeneticsTable() {
  const rows = [
    {
      allele: <>I<sup>A</sup></>,
      relation: <>Kodominan terhadap I<sup>B</sup></>,
      expression: "Mengekspresikan antigen A"
    },
    {
      allele: <>I<sup>B</sup></>,
      relation: <>Kodominan terhadap I<sup>A</sup></>,
      expression: "Mengekspresikan antigen B"
    },
    {
      allele: "i",
      relation: <>Resesif terhadap I<sup>A</sup> / I<sup>B</sup></>,
      expression: "Tidak membentuk antigen A atau B"
    }
  ];

  return (
    <div className={tableShellClass}>
      <table className="w-full min-w-[420px] border-collapse text-left">
        <caption className={`px-3 py-2 text-left font-extrabold ${titleTextClass}`}>
          Hubungan Alel Sistem ABO
        </caption>
        <thead>
          <tr className={tableHeadClass}>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Alel</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Dominansi</th>
            <th className={`p-2.5 border-t ${tableBorderClass}`}>Ekspresi Antigen</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ allele, relation, expression }, rowIndex) => (
            <tr key={rowIndex} className="odd:bg-white/70 even:bg-[#fffafa] dark:odd:bg-white/[0.04] dark:even:bg-white/[0.02]">
              <th className={`p-2.5 border-t border-r ${tableBorderClass} text-base font-black ${bodyTextClass}`}>{allele}</th>
              <td className={`p-2.5 border-t border-r ${tableBorderClass} font-semibold ${mutedTextClass}`}>{relation}</td>
              <td className={`p-2.5 border-t ${tableBorderClass} ${mutedTextClass}`}>{expression}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RhesusTable() {
  const rows = [
    ["Rh Positif", "DD atau Dd", "Dominan Gen D", "Antigen RhD terdeteksi"],
    ["Rh Negatif", "dd", "Resesif Gen d", "Antigen RhD tidak terdeteksi"]
  ];

  return (
    <div className={tableShellClass}>
      <table className="w-full min-w-[420px] border-collapse text-left">
        <caption className={`px-3 py-2 text-left font-extrabold ${titleTextClass}`}>
          Ringkasan Faktor Rhesus
        </caption>
        <thead>
          <tr className={tableHeadClass}>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Status</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Genotipe</th>
            <th className={`p-2.5 border-t border-r ${tableBorderClass}`}>Pewarisan</th>
            <th className={`p-2.5 border-t ${tableBorderClass}`}>Hasil Sel Darah Merah</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([status, genotype, inheritance, result]) => (
            <tr key={status} className="odd:bg-white/70 even:bg-[#fffafa] dark:odd:bg-white/[0.04] dark:even:bg-white/[0.02]">
              <th className={`p-2.5 border-t border-r ${tableBorderClass} font-black ${titleTextClass}`}>{status}</th>
              <td className={`p-2.5 border-t border-r ${tableBorderClass} font-mono font-black ${bodyTextClass}`}>{genotype}</td>
              <td className={`p-2.5 border-t border-r ${tableBorderClass} font-semibold ${mutedTextClass}`}>{inheritance}</td>
              <td className={`p-2.5 border-t ${tableBorderClass} ${mutedTextClass}`}>{result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompatibilityTool({ compatibilityProps }) {
  const {
    recipient = "A+",
    setRecipient = () => {},
    donor = "O−",
    setDonor = () => {}
  } = compatibilityProps || {};
  const ok = receiveMap[recipient]?.includes(donor);

  return (
    <div className={`${panelClass} p-4 w-full text-xs`}>
      <h3 className={`font-bold ${titleTextClass} mb-2 text-center text-xs`}>Kecocokan Transfusi (RBC)</h3>
      <div className="space-y-3">
        <div>
          <label className={`block font-bold ${mutedTextClass} mb-1`}>Penerima / Pasien</label>
          <select
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className={`w-full p-2 border border-border-light dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] ${bodyTextClass}`}
          >
            {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={`block font-bold ${mutedTextClass} mb-1`}>Donor Darah</label>
          <select
            value={donor}
            onChange={(e) => setDonor(e.target.value)}
            className={`w-full p-2 border border-border-light dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] ${bodyTextClass}`}
          >
            {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="p-2.5 rounded-lg bg-white dark:bg-white/5 border border-border-light dark:border-[#503540]">
          {ok ? (
            <p className="text-[#147a4d] dark:text-[#8ffd3f] font-bold text-center">✓ Cocok dalam model sederhana</p>
          ) : (
            <p className={`font-bold text-center ${titleTextClass}`}>✗ Aglutinasi terjadi (Tidak Cocok)</p>
          )}
        </div>
      </div>
    </div>
  );
}

function BloodTypingSimulator({ simulatorProps }) {
  const {
    typingSample = "A+",
    setTypingSample = () => {}
  } = simulatorProps || {};
  const pattern = bloodTypingPatterns[typingSample] || bloodTypingPatterns["A+"];

  return (
    <div className={`${panelClass} p-4 w-full text-xs`}>
      <h3 className={`font-bold ${titleTextClass} mb-2 text-center text-xs`}>Simulasi Uji Serum</h3>
      <label className={`block font-bold ${mutedTextClass} mb-1`}>Sampel Uji</label>
      <select
        value={typingSample}
        onChange={(e) => setTypingSample(e.target.value)}
        className={`w-full p-2 border border-border-light dark:border-[#503540] rounded bg-white dark:bg-[#2d1d26] ${bodyTextClass} mb-3`}
      >
        {Object.keys(bloodTypingPatterns).map(t => <option key={t} value={t}>Sampel {t}</option>)}
      </select>
      <div className="grid grid-cols-3 gap-2">
        {["A", "B", "D"].map((key) => {
          const hasAgg = pattern[key.toLowerCase()];
          return (
            <div key={key} className="p-2 border border-border-light dark:border-[#503540] rounded-lg bg-white dark:bg-white/5 text-center">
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

function AgglutinationSvg() {
  return (
    <div className={`${panelClass} p-3 w-full flex flex-col items-center justify-center`}>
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

function PunnettTable() {
  return (
    <div className="w-full overflow-x-auto text-xs">
      <table className="w-full text-left border-collapse rounded-lg overflow-hidden border border-border-light dark:border-[#503540]">
        <thead>
          <tr className={`bg-blood-primary/10 ${titleTextClass} font-bold`}>
            <th className="p-2 border border-border-light dark:border-[#503540]"></th>
            <th className="p-2 border border-border-light dark:border-[#503540]">I<sup>B</sup></th>
            <th className="p-2 border border-border-light dark:border-[#503540]">i</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th className="p-2 bg-blood-primary/5 font-bold border border-border-light dark:border-[#503540]">I<sup>A</sup></th>
            <td className="p-2 border border-border-light dark:border-[#503540] font-medium">I<sup>A</sup>I<sup>B</sup> (Gol AB)</td>
            <td className="p-2 border border-border-light dark:border-[#503540] font-medium">I<sup>A</sup>i (Gol A)</td>
          </tr>
          <tr>
            <th className="p-2 bg-blood-primary/5 font-bold border border-border-light dark:border-[#503540]">i</th>
            <td className="p-2 border border-border-light dark:border-[#503540] font-medium">I<sup>B</sup>i (Gol B)</td>
            <td className="p-2 border border-border-light dark:border-[#503540] font-medium">ii (Gol O)</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function MaternalSvg() {
  return (
    <div className={`${panelClass} p-3 w-full flex flex-col items-center justify-center`}>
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

function MindmapSvg() {
  return (
    <div className={`${panelClass} p-3 w-full flex flex-col items-center justify-center`}>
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

function FinalQuiz() {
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
        <details key={i} className="group border border-border-light dark:border-[#503540] bg-slate-50 dark:bg-white/5 rounded-lg p-2.5">
          <summary className={`font-bold cursor-pointer ${bodyTextClass} focus:outline-none flex justify-between items-center`}>
            <span>{i + 1}. {q}</span>
            <span className="text-[10px] group-open:rotate-180 transition-transform">▼</span>
          </summary>
          <p className={`mt-2 ${mutedTextClass} border-t border-border-light/30 dark:border-[#503540]/30 pt-1.5 leading-relaxed`}>
            {a}
          </p>
        </details>
      ))}
    </div>
  );
}

function Glossary() {
  return (
    <div className="bg-slate-50 dark:bg-white/5 border border-border-light dark:border-[#503540] rounded-xl p-4 w-full text-xs">
      <h3 className={`font-bold ${titleTextClass} mb-3`}>Istilah Penting</h3>
      <ul className={`space-y-2 ${mutedTextClass} leading-relaxed`}>
        <li><strong>Eritrosit:</strong> Sel darah merah yang mengikat oksigen.</li>
        <li><strong>Antigen:</strong> Molekul penanda di permukaan sel darah merah.</li>
        <li><strong>Antibodi:</strong> Protein plasma darah yang mengenali antigen asing.</li>
        <li><strong>Aglutinasi:</strong> Reaksi penggumpalan akibat kecocokan antibodi-antigen.</li>
        <li><strong>Kodominan:</strong> Sifat di mana dua alel terekspresi bersama secara penuh.</li>
      </ul>
    </div>
  );
}

function DefaultVisual({ currentPage, pageData, idx }) {
  return (
    <div className={`bg-slate-50 dark:bg-white/5 border border-border-light dark:border-[#503540] rounded-xl p-4 w-full text-center text-xs ${mutedTextClass}`}>
      Visualisasi pendukung materi {pageData?.title || `halaman ${((idx ?? currentPage) ?? 0) + 1}`}.
    </div>
  );
}

const VISUAL_COMPONENTS = {
  "blood-chips": BloodChips,
  rbc: Rbc,
  antibody: Antibody,
  "abo-table": AboTable,
  "full-blood-table": FullBloodTable,
  "genetics-table": GeneticsTable,
  "rhesus-table": RhesusTable,
  "compatibility-tool": CompatibilityTool,
  "blood-typing-simulator": BloodTypingSimulator,
  "agglutination-svg": AgglutinationSvg,
  "punnett-table": PunnettTable,
  "maternal-svg": MaternalSvg,
  "mindmap-svg": MindmapSvg,
  "final-quiz": FinalQuiz,
  glossary: Glossary
};

export default function VisualCard(props) {
  const Component = VISUAL_COMPONENTS[props.visualType] || DefaultVisual;
  return <Component {...props} />;
}
