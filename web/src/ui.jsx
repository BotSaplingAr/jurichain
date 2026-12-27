import { lokal } from "./i18n.js";
import { EXPLORER } from "./jaringan.js";
import React, { useState } from "react";
import { Check, Copy, ExternalLink, Lock } from "lucide-react";
import { useStore } from "./store.jsx";

export const STATUS = ["Persiapan", "Pendaftaran", "Penilaian tertutup", "Pembukaan nilai", "Diumumkan", "Sengketa"];
export const STATUS_KET = [
  "Penyelenggara menyusun aturan dan menetapkan juri.",
  "Peserta mengumpulkan karya. Hash berkas dicatat di blockchain.",
  "Juri mengirim nilai dalam bentuk hash. Nilai asli belum bisa dilihat siapa pun.",
  "Juri membuka nilainya. Kontrak mencocokkan setiap nilai dengan hash yang dikirim sebelumnya.",
  "Skor final dan peringkat terbuka untuk umum.",
  "Peserta mengajukan keberatan. Penyelenggara sedang meninjau.",
];
export const TAHAP_UTAMA = STATUS.slice(0, 5);

export const fmtNilai = (n) => (Number(n) / 100).toLocaleString(lokal(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtTanggal = (t, jam = false) =>
  t ? new Date(Number(t) * 1000).toLocaleDateString(lokal(), { day: "numeric", month: "long", year: "numeric", ...(jam ? { hour: "2-digit", minute: "2-digit" } : {}) }) : "Belum ditentukan";
export const singkat = (a, n = 6) => (a ? `${a.slice(0, n)}…${a.slice(-4)}` : "");
export const sama = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
export const ZERO = "0x0000000000000000000000000000000000000000000000000000000000000000";

export function StatusBadge({ status }) {
  return <span className={`status s${status}`}>{STATUS[status]}</span>;
}

export function Tahapan({ status, ringkas = false }) {
  const aktif = status === 5 ? 4 : status;
  return (
    <ol className={`tahapan ${ringkas ? "ringkas" : ""}`} aria-label="Tahapan lomba">
      {TAHAP_UTAMA.map((s, i) => (
        <li key={s} className={i < aktif ? "lewat" : i === aktif ? "kini" : ""} aria-current={i === aktif ? "step" : undefined}>
          <span className="tanda">{i < aktif ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
          <span className="nama">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Hash({ v, n = 8, label, tautan }) {
  const [ok, setOk] = useState(false);
  if (!v || v === ZERO) return <span className="redup">–</span>;
  const salin = async () => {
    try { await navigator.clipboard.writeText(v); setOk(true); setTimeout(() => setOk(false), 1200); } catch {}
  };
  return (
    <span className="hash-bungkus">
      <button type="button" className="hash" title={`${label ? label + ": " : ""}${v} (klik untuk menyalin)`} onClick={salin}>
        {singkat(v, n)} {ok ? <Check size={12} /> : <Copy size={12} />}
      </button>
      {tautan && <a className="hash-etherscan" href={tautan} target="_blank" rel="noreferrer" title={`Lihat di ${EXPLORER}`}><ExternalLink size={12} /></a>}
    </span>
  );
}

export function Segel({ commit, reveal, nilai }) {
  if (reveal) return <span className="segel buka"><Check size={13} /> {fmtNilai(nilai)}</span>;
  if (commit && commit !== ZERO) return <span className="segel tutup" title={commit}><Lock size={13} /> {commit.slice(2, 8)}</span>;
  return <span className="segel kosong">belum menilai</span>;
}

export function Orang({ alamat, kecil = false, tanpaAlamat = false }) {
  const { profilDari } = useStore();
  const p = profilDari(alamat);
  return (
    <span className={`orang ${kecil ? "kecil" : ""}`}>
      <span className="avatar" aria-hidden>{(p?.nama || "?").replace(/^(Dr\.|Prof\.)\s*/, "").charAt(0)}</span>
      <span className="orang-teks">
        <span className="orang-nama">{p?.nama || singkat(alamat)}</span>
        {!kecil && <span className="orang-sub">{p?.institusi || ""}{!tanpaAlamat && <> <span className="mono redup">{singkat(alamat)}</span></>}</span>}
      </span>
    </span>
  );
}

export function Kosong({ judul, children, aksi }) {
  return (
    <div className="kosong">
      <p className="kosong-judul">{judul}</p>
      {children && <p className="redup">{children}</p>}
      {aksi}
    </div>
  );
}

export function Tombol({ varian = "biasa", kecil, children, ...p }) {
  const { busy } = useStore();
  return (
    <button type={p.type || "button"} {...p} className={`tombol ${varian} ${kecil ? "kecil" : ""} ${p.className || ""}`} disabled={p.disabled || !!busy}>
      {children}
    </button>
  );
}

export function Field({ label, bantuan, children, wajib }) {
  return (
    <label className="field">
      <span className="field-label">{label}{wajib && <span className="wajib" aria-hidden> *</span>}</span>
      {children}
      {bantuan && <span className="field-bantuan">{bantuan}</span>}
    </label>
  );
}

/** Markdown sederhana untuk teks aturan: ## judul, daftar bernomor, daftar butir, paragraf. */
export function Markdown({ teks }) {
  const blok = [];
  let daftar = null;
  const tutup = () => { if (daftar) { blok.push(daftar); daftar = null; } };
  teks.split("\n").forEach((baris, i) => {
    const t = baris.trimEnd();
    if (!t.trim()) { tutup(); return; }
    if (t.startsWith("## ")) { tutup(); blok.push({ jenis: "h", isi: t.slice(3), i }); return; }
    const num = t.match(/^(\d+)\.\s+(.*)/);
    const butir = t.match(/^(\s*)-\s+(.*)/);
    if (num) {
      if (!daftar || daftar.jenis !== "ol") { tutup(); daftar = { jenis: "ol", isi: [], i }; }
      daftar.isi.push({ teks: num[2], anak: [] });
    } else if (butir && butir[1].length > 0 && daftar?.jenis === "ol") {
      daftar.isi[daftar.isi.length - 1].anak.push(butir[2]);
    } else if (butir) {
      if (!daftar || daftar.jenis !== "ul") { tutup(); daftar = { jenis: "ul", isi: [], i }; }
      daftar.isi.push({ teks: butir[2], anak: [] });
    } else {
      tutup();
      blok.push({ jenis: "p", isi: t, i });
    }
  });
  tutup();
  return (
    <div className="markdown">
      {blok.map((b) => {
        if (b.jenis === "h") return <h3 key={b.i}>{b.isi}</h3>;
        if (b.jenis === "p") return <p key={b.i}>{b.isi}</p>;
        const Tag = b.jenis;
        return (
          <Tag key={b.i}>
            {b.isi.map((x, j) => (
              <li key={j}>{x.teks}{x.anak.length > 0 && <ul>{x.anak.map((a) => <li key={a}>{a}</li>)}</ul>}</li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

export function Tabs({ tabs, aktif, onPilih }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={aktif === t.id} className={aktif === t.id ? "aktif" : ""} onClick={() => onPilih(t.id)}>
          {t.label}{t.jumlah != null && <span className="tab-jumlah">{t.jumlah}</span>}
        </button>
      ))}
    </div>
  );
}

export function Link({ to, children, className, ...p }) {
  return <a href={`#${to}`} className={className} {...p}>{children}</a>;
}
