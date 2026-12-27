import React, { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { StoreProvider, useStore } from "./store.jsx";
import { Link, singkat } from "./ui.jsx";
import { CONTRACT } from "./chain.js";
import { EXPLORER, JARINGAN, TESTNET, linkAlamat, linkTx } from "./jaringan.js";
import { Pasang } from "./pages/Pasang.jsx";
import { Moon, Sun } from "lucide-react";
import { aturPeran, aturTema, temaAwal } from "./tema.js";
import { aturBahasa, bahasa } from "./i18n.js";
import { PERAN_LABEL } from "./akun.js";

function Pengaturan() {
  const [tema, setTema] = useState(temaAwal);
  const [bhs, setBhs] = useState(bahasa);
  const gantiTema = () => { const t = tema === "gelap" ? "terang" : "gelap"; aturTema(t); setTema(t); };
  const gantiBahasa = (b) => { aturBahasa(b); setBhs(b); window.dispatchEvent(new Event("jurichain:bahasa")); };
  return (
    <div className="pengaturan" data-tanpa-terjemah>
      <div className="pilih-bahasa" role="group" aria-label={bhs === "en" ? "Language" : "Bahasa"}>
        <button type="button" aria-pressed={bhs === "id"} onClick={() => gantiBahasa("id")} title="Bahasa Indonesia">ID</button>
        <button type="button" aria-pressed={bhs === "en"} onClick={() => gantiBahasa("en")} title="English">EN</button>
      </div>
      <button type="button" className="tombol-tema" onClick={gantiTema} aria-pressed={tema === "gelap"}
        aria-label={tema === "gelap" ? (bhs === "en" ? "Switch to light mode" : "Ganti ke mode terang") : (bhs === "en" ? "Switch to dark mode" : "Ganti ke mode gelap")}>
        <span className="bintang-kecil" style={{ left: 10, top: 8 }} /><span className="bintang-kecil" style={{ left: 18, top: 18 }} /><span className="bintang-kecil" style={{ left: 7, top: 19 }} />
        <span className="kenop">{tema === "gelap" ? <Moon size={13} /> : <Sun size={14} />}</span>
      </button>
    </div>
  );
}
import { Beranda, DaftarLomba, DetailLomba, Tentang } from "./pages/Publik.jsx";
import { Daftar, Masuk } from "./pages/Masuk.jsx";
import { Portal } from "./pages/Portal.jsx";
import { Panduan } from "./pages/Panduan.jsx";
import { Kalender, Lonceng, PemantauPengingat } from "./pages/Kalender.jsx";

function useRute() {
  const baca = () => (window.location.hash.replace(/^#/, "") || "/").split("/").filter(Boolean);
  const [r, setR] = useState(baca);
  useEffect(() => {
    const on = () => { setR(baca()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return r;
}

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="var(--segel)" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M10.5 16.5l3.8 3.8 7.4-8.6" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Kepala({ rute }) {
  const { sesi, online, block } = useStore();
  const [buka, setBuka] = useState(false);
  const aktif = (p) => (rute[0] || "") === p;
  useEffect(() => setBuka(false), [rute.join("/")]);
  return (
    <header className="kepala">
      <div className="kepala-dalam">
        <Link to="/" className="merek"><Logo /><span>JuriChain</span></Link>
        <button className="menu-btn" aria-expanded={buka} aria-controls="nav-utama" onClick={() => setBuka(!buka)}>Menu</button>
        <nav id="nav-utama" className={buka ? "buka" : ""}>
          <Link to="/lomba" className={aktif("lomba") ? "aktif" : ""}>Lomba</Link>
          <Link to="/kalender" className={aktif("kalender") ? "aktif" : ""}>Kalender</Link>
          <Link to="/panduan" className={aktif("panduan") ? "aktif" : ""}>Panduan</Link>
          <Link to="/tentang" className={aktif("tentang") ? "aktif" : ""}>Tentang</Link>
          <Link to="/pasang" className={`jaringan ${TESTNET ? "testnet" : ""} ${JARINGAN.id === 84532 ? "base" : ""}`} title={`${JARINGAN.nama}. Kontrak ${CONTRACT || "belum dipasang"}`}>
            <span className={`titik ${online ? "on" : "off"}`} />{TESTNET && <b>{JARINGAN.singkat}</b>}{online ? `Blok ${block?.toString() ?? "…"}` : "Terputus"}
          </Link>
          <Lonceng />
          <Pengaturan />
          {sesi && <span className="lencana-peran">{PERAN_LABEL[sesi.peran]}</span>}
          {sesi ? (
            <Link to="/portal" className="tombol utama kecil">Portal saya</Link>
          ) : (
            <Link to="/masuk" className="tombol utama kecil">Masuk</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

function Toast() {
  const { toast, setToast, busy } = useStore();
  return (
    <>
      {busy && <div className="sibuk" role="status"><span className="putar" /> {busy}: menunggu konfirmasi blok…</div>}
      {toast && (
        <div className={`toast ${toast.ok ? "ok" : "galat"}`} role={toast.ok ? "status" : "alert"}>
          {toast.ok ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
          <div>
            <p>{toast.text}</p>
            {toast.detail && <p className="kecil redup">{toast.detail}{toast.hash && <> · tx {linkTx(toast.hash)
              ? <a className="mono tautan" href={linkTx(toast.hash)} target="_blank" rel="noreferrer">{singkat(toast.hash)} di {EXPLORER}</a>
              : <span className="mono">{singkat(toast.hash)}</span>}</>}</p>}
          </div>
          <button aria-label="Tutup" onClick={() => setToast(null)}><X size={16} /></button>
        </div>
      )}
    </>
  );
}

function Isi() {
  const rute = useRute();
  const { online } = useStore();
  const [a, b, c] = rute;
  let halaman;
  if (!a) halaman = <Beranda />;
  else if (a === "lomba" && b) halaman = <DetailLomba id={b} tab={c || "ringkasan"} />;
  else if (a === "lomba") halaman = <DaftarLomba />;
  else if (a === "panduan") halaman = <Panduan />;
  else if (a === "kalender") halaman = <Kalender />;
  else if (a === "tentang") halaman = <Tentang />;
  else if (a === "masuk") halaman = <Masuk />;
  else if (a === "daftar") halaman = <Daftar />;
  else if (a === "portal") halaman = <Portal rute={rute.slice(1)} />;
  else if (a === "pasang") halaman = <Pasang />;
  else halaman = <div className="halaman"><h1>Halaman tidak ditemukan</h1><Link to="/" className="tautan">Kembali ke beranda</Link></div>;

  return (
    <>
      <a href="#utama" className="lompat" onClick={(e) => { e.preventDefault(); document.getElementById("utama")?.focus(); }}>Lompat ke konten</a>
      <Kepala rute={rute} />
      {!online && (
        <div className="banner-putus" role="alert">
          {TESTNET
            ? <>Portal tidak bisa menghubungi jaringan {JARINGAN.nama}. Periksa koneksi internet, lalu muat ulang halaman.</>
            : <>Portal tidak bisa menghubungi blockchain lokal. Jalankan <strong>Jalankan JuriChain.command</strong> (atau <code>npm start</code>), lalu muat ulang halaman.</>}
        </div>
      )}
      {online && TESTNET && !CONTRACT && a !== "pasang" && (
        <div className="banner-pasang" role="status">
          Mode testnet {JARINGAN.nama} aktif, tetapi kontrak JuriChain belum dipasang. <Link to="/pasang" className="tombol kecil utama">Pasang kontrak sekarang</Link>
        </div>
      )}
      <main id="utama" tabIndex={-1} className={a === "masuk" ? "penuh" : ""}>{halaman}</main>
      <footer className="kaki">
        <div className="kaki-dalam">
          <div>
            <Link to="/" className="merek"><Logo /><span>JuriChain</span></Link>
            <p>Penjurian lomba yang bisa diperiksa siapa saja.</p>
          </div>
          <div>
            <p>Tugas besar Kelompok 3, CTJ483 Pengembangan Aplikasi Blockchain</p>
            <p>S1 Teknologi Informasi, Telkom University Jakarta</p>
          </div>
          <div>
            <p>Kontrak {CONTRACT ? (linkAlamat(CONTRACT)
              ? <a className="mono tautan-terang" href={linkAlamat(CONTRACT)} target="_blank" rel="noreferrer">{singkat(CONTRACT)}</a>
              : <span className="mono">{singkat(CONTRACT)}</span>) : "belum dipasang"}</p>
            <p>{TESTNET ? `Testnet publik ${JARINGAN.nama}, chain ID ${JARINGAN.id}` : "Jaringan lokal Hardhat, chain ID 31337"}</p>
          </div>
        </div>
      </footer>
      <Toast />
      <PemantauPengingat />
    </>
  );
}

function PenjagaPeran() {
  const { sesi } = useStore();
  useEffect(() => { aturPeran(sesi?.peran); }, [sesi?.peran]);
  return null;
}

export default function App() {
  // Ganti bahasa: pasang ulang komponen supaya tanggal dan angka ikut format bahasanya.
  const [kunci, setKunci] = useState(0);
  useEffect(() => {
    const f = () => setKunci((k) => k + 1);
    window.addEventListener("jurichain:bahasa", f);
    return () => window.removeEventListener("jurichain:bahasa", f);
  }, []);
  return <StoreProvider><PenjagaPeran /><Isi key={kunci} /></StoreProvider>;
}
