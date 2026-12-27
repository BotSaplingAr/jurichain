// Maskot JuriChain. Semua digambar sebagai SVG asli dan dianimasikan dengan CSS (lihat maskot.css).
//  - Uli, burung hantu berkacamata yang memegang palu juri: maskot juri.
//  - Pipit, burung pipit kecil yang membawa gulungan karya: maskot peserta.
//  - Rangkong, burung rangkong (enggang) yang memegang papan jalan: maskot penyelenggara.
import React from "react";
import "./maskot.css";

export function Uli({ ukuran = 200, className = "", diam = false }) {
  return (
    <svg className={`maskot uli ${diam ? "diam" : ""} ${className}`} width={ukuran} height={ukuran * 1.1} viewBox="0 0 200 220" role="img" aria-label="Uli, burung hantu juri">
      <ellipse className="bayang" cx="100" cy="212" rx="52" ry="7" />
      <g className="uli-badan">
        {/* jumbai telinga */}
        <path d="M46 58 L36 18 L70 44 Z" fill="#6a4430" />
        <path d="M154 58 L164 18 L130 44 Z" fill="#6a4430" />
        {/* badan */}
        <ellipse cx="100" cy="128" rx="72" ry="80" fill="#82573a" />
        <ellipse cx="100" cy="150" rx="46" ry="54" fill="#f4e7c9" />
        <g fill="none" stroke="#e2cfa3" strokeWidth="3" strokeLinecap="round">
          <path d="M80 132 q6 6 12 0 M108 132 q6 6 12 0" />
          <path d="M72 150 q6 6 12 0 M94 150 q6 6 12 0 M116 150 q6 6 12 0" />
          <path d="M80 168 q6 6 12 0 M108 168 q6 6 12 0" />
        </g>
        {/* segel merah di dada */}
        <g className="uli-segel">
          <circle cx="100" cy="190" r="13" fill="#b3262e" />
          <path d="M94 190 l4 4 8-9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* piringan wajah */}
        <circle cx="72" cy="92" r="32" fill="#fff8ea" />
        <circle cx="128" cy="92" r="32" fill="#fff8ea" />
        {/* mata */}
        <g className="uli-mata">
          <circle cx="72" cy="92" r="17" fill="#14213d" />
          <circle cx="128" cy="92" r="17" fill="#14213d" />
          <circle cx="78" cy="86" r="6" fill="#fff" />
          <circle cx="134" cy="86" r="6" fill="#fff" />
          <circle cx="68" cy="98" r="2.5" fill="#fff" opacity=".7" />
          <circle cx="124" cy="98" r="2.5" fill="#fff" opacity=".7" />
        </g>
        <g className="uli-kelopak">
          <rect x="52" y="72" width="40" height="40" rx="20" fill="#82573a" />
          <rect x="108" y="72" width="40" height="40" rx="20" fill="#82573a" />
        </g>
        {/* kacamata emas */}
        <g fill="none" stroke="#e0aa2f" strokeWidth="4">
          <circle cx="72" cy="92" r="24" />
          <circle cx="128" cy="92" r="24" />
          <path d="M96 90 q4 -5 8 0" />
        </g>
        {/* paruh & pipi */}
        <path d="M92 112 L108 112 L100 128 Z" fill="#f08c2a" />
        <ellipse cx="54" cy="122" rx="9" ry="5" fill="#f2a2a6" opacity=".7" />
        <ellipse cx="146" cy="122" rx="9" ry="5" fill="#f2a2a6" opacity=".7" />
        {/* sayap kiri melambai */}
        <path className="uli-sayap-kiri" d="M30 120 q-18 34 6 66 q14 -30 10 -62 Z" fill="#5e3c28" />
        {/* sayap kanan + palu */}
        <g className="uli-palu">
          <path d="M170 120 q20 30 -2 64 q-12 -28 -10 -60 Z" fill="#5e3c28" />
          <rect x="166" y="104" width="7" height="58" rx="3" fill="#8a5a2b" transform="rotate(-35 170 150)" />
          <rect x="176" y="86" width="34" height="18" rx="5" fill="#a96b34" transform="rotate(-35 170 150)" />
          <rect x="178" y="90" width="30" height="4" rx="2" fill="#e0aa2f" transform="rotate(-35 170 150)" />
        </g>
        {/* kaki */}
        <path d="M80 204 l-6 8 M86 204 v9 M92 204 l6 8" stroke="#f08c2a" strokeWidth="4" strokeLinecap="round" />
        <path d="M108 204 l-6 8 M114 204 v9 M120 204 l6 8" stroke="#f08c2a" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Pipit({ ukuran = 180, className = "", diam = false }) {
  return (
    <svg className={`maskot pipit ${diam ? "diam" : ""} ${className}`} width={ukuran} height={ukuran} viewBox="0 0 200 200" role="img" aria-label="Pipit, burung pipit peserta">
      <ellipse className="bayang" cx="100" cy="190" rx="46" ry="6" />
      <g className="pipit-badan">
        {/* ekor */}
        <path d="M150 120 l40 -18 l-8 18 l12 10 l-40 6 Z" fill="#a9622b" />
        {/* badan bulat */}
        <circle cx="96" cy="112" r="66" fill="#e9a23b" />
        <path d="M40 118 a58 52 0 0 0 112 6 q-20 46 -58 46 q-40 0 -54 -52 Z" fill="#fbe7c3" />
        {/* topi bulu */}
        <path d="M60 60 q36 -40 76 0 q-38 -14 -76 0 Z" fill="#a9622b" />
        <path className="pipit-jambul" d="M94 48 q-4 -22 12 -26 q-2 14 4 24 Z" fill="#a9622b" />
        {/* mata */}
        <g className="pipit-mata">
          <ellipse cx="76" cy="96" rx="11" ry="13" fill="#14213d" />
          <ellipse cx="120" cy="96" rx="11" ry="13" fill="#14213d" />
          <circle cx="80" cy="91" r="4.5" fill="#fff" />
          <circle cx="124" cy="91" r="4.5" fill="#fff" />
        </g>
        <g className="pipit-kelopak">
          <ellipse cx="76" cy="96" rx="12" ry="14" fill="#e9a23b" />
          <ellipse cx="120" cy="96" rx="12" ry="14" fill="#e9a23b" />
        </g>
        <ellipse cx="62" cy="116" rx="9" ry="5" fill="#f28c8c" opacity=".75" />
        <ellipse cx="134" cy="116" rx="9" ry="5" fill="#f28c8c" opacity=".75" />
        <path d="M90 108 L106 108 L98 120 Z" fill="#f07a2a" />
        {/* nomor dada */}
        <g>
          <rect x="80" y="134" width="34" height="24" rx="4" fill="#fff" stroke="#14213d" strokeWidth="2" />
          <text x="97" y="151" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b3262e" fontFamily="Plus Jakarta Sans, sans-serif">#1</text>
        </g>
        {/* sayap kiri membawa gulungan karya */}
        <g className="pipit-sayap">
          <path d="M34 112 q-26 4 -24 30 q20 6 34 -10 Z" fill="#c97f2e" />
          <g transform="rotate(-18 24 132)">
            <rect x="2" y="118" width="40" height="26" rx="3" fill="#fff" stroke="#14213d" strokeWidth="2" />
            <path d="M8 126 h28 M8 132 h22 M8 138 h16" stroke="#9aa3b5" strokeWidth="2" />
            <circle cx="36" cy="140" r="6" fill="#b3262e" />
          </g>
        </g>
        <path className="pipit-sayap-kanan" d="M158 108 q24 8 18 34 q-20 2 -30 -16 Z" fill="#c97f2e" />
        {/* kaki */}
        <path d="M84 176 v12 M80 188 h10 M108 176 v12 M104 188 h10" stroke="#f07a2a" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Rangkong({ ukuran = 170, className = "", diam = false }) {
  return (
    <svg className={`maskot rangkong ${diam ? "diam" : ""} ${className}`} width={ukuran} height={ukuran} viewBox="0 0 200 200" role="img" aria-label="Rangkong, burung rangkong penyelenggara">
      <ellipse className="bayang" cx="96" cy="192" rx="44" ry="6" />
      <g className="rangkong-badan">
        <path d="M60 150 l-20 34 l26 -12 Z" fill="#14213d" />
        <ellipse cx="90" cy="122" rx="52" ry="62" fill="#1b2846" />
        <ellipse cx="94" cy="140" rx="30" ry="38" fill="#f6f2ea" />
        {/* kepala */}
        <circle cx="96" cy="64" r="36" fill="#1b2846" />
        {/* tanduk (casque) dan paruh besar */}
        <g className="rangkong-paruh">
          <path d="M112 40 q40 -16 66 4 q-24 2 -58 16 Z" fill="#f0b429" />
          <path d="M118 56 q44 -6 70 18 q-36 -2 -70 6 Z" fill="#f59e2a" />
          <path d="M118 72 q34 8 62 6 q-30 10 -62 2 Z" fill="#e8721f" />
        </g>
        <circle cx="104" cy="58" r="9" fill="#fff" />
        <circle className="rangkong-pupil" cx="106" cy="58" r="5" fill="#14213d" />
        <circle cx="108" cy="55" r="1.8" fill="#fff" />
        {/* papan jalan */}
        <g className="rangkong-papan">
          <rect x="44" y="116" width="44" height="56" rx="4" fill="#c58b4a" />
          <rect x="49" y="124" width="34" height="44" rx="2" fill="#fff" />
          <rect x="58" y="112" width="16" height="8" rx="2" fill="#8e98ab" />
          <path d="M54 134 l3 3 5-6 M54 146 l3 3 5-6 M54 158 l3 3 5-6" stroke="#1b6e4c" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M66 135 h12 M66 147 h12 M66 159 h9" stroke="#9aa3b5" strokeWidth="2" />
          <path d="M32 128 q14 -4 18 10 q-8 12 -18 6 Z" fill="#101a31" />
        </g>
        <path d="M84 182 v10 M100 182 v10" stroke="#f0b429" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Taburan bintang berkilau. Posisi tetap supaya tidak berubah tiap render. */
const BINTANG = [
  [8, 14, 14, 0], [22, 70, 9, 1.1], [38, 30, 7, 2.2], [62, 10, 11, 0.6], [78, 62, 8, 1.6],
  [90, 22, 13, 2.8], [52, 84, 7, 0.3], [14, 46, 6, 1.9], [70, 40, 6, 3.3], [94, 80, 9, 2.4],
];
export function Kilau({ jumlah = 10, warna = "#f5cf63" }) {
  return (
    <span className="kilau" aria-hidden>
      {BINTANG.slice(0, jumlah).map(([x, y, s, d], i) => (
        <svg key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }} viewBox="0 0 20 20">
          <path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0 Z" fill={warna} />
        </svg>
      ))}
    </span>
  );
}

/** Gelembung kata di samping maskot. */
export function Gelembung({ children, sisi = "kiri" }) {
  return <div className={`gelembung ${sisi}`}>{children}</div>;
}
