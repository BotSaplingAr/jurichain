import React, { useState } from "react";
import { Wallet } from "lucide-react";
import { akunLokal, connectMetaMask, kirimTx, pesanError } from "../chain.js";
import { AKUN_DEMO, PERAN_LABEL, SANDI_DEMO, daftar, keluar, masuk, masukMetaMask, simpanSesi } from "../akun.js";
import { useStore } from "../store.jsx";
import { JARINGAN, TESTNET } from "../jaringan.js";
import { Field, Link } from "../ui.jsx";
import { Gelembung, Kilau, Pipit, Rangkong, Uli } from "../maskot.jsx";

function MasukMetaMask({ peran, label, varian, onMasuk }) {
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);
  const klik = async () => {
    setGalat(""); setProses(true);
    try { onMasuk(masukMetaMask(await connectMetaMask(), peran)); }
    catch (x) { setGalat(pesanError(x)); }
    finally { setProses(false); }
  };
  return (
    <div className={`form-sisi ${varian}`}>
      <button type="button" className={`tombol besar penuh kilap ${varian === "gelap" ? "emas" : "utama"}`} onClick={klik} disabled={proses}>
        <Wallet size={18} /> {proses ? "Menunggu MetaMask…" : label}
      </button>
      {galat && <p className="galat-teks kecil" role="alert">{galat}</p>}
      <p className="kecil mm-catatan">Jaringan {JARINGAN.nama}. Pilih akun MetaMask yang dipakai untuk peran ini.</p>
    </div>
  );
}

function FormMasuk(props) {
  if (TESTNET) return <MasukMetaMask {...props} label={`${props.label} dengan MetaMask`} />;
  return <FormMasukLokal {...props} />;
}

function FormMasukLokal({ peran, label, varian, onMasuk }) {
  const { profilDari } = useStore();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);
  const demo = AKUN_DEMO.filter((a) => a.peran === peran);

  const kirim = async (e) => {
    e.preventDefault();
    setGalat(""); setProses(true);
    try {
      const s = await masuk(u, p);
      if (s.peran !== peran) {
        keluar();
        throw new Error(`Akun “${s.username}” adalah akun ${PERAN_LABEL[s.peran].toLowerCase()}. Gunakan sisi ${PERAN_LABEL[s.peran].toLowerCase()}.`);
      }
      onMasuk(s);
    } catch (x) { setGalat(x.message); } finally { setProses(false); }
  };

  return (
    <form className={`form-sisi ${varian}`} onSubmit={kirim}>
      <Field label="Nama pengguna"><input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required /></Field>
      <Field label="Kata sandi"><input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" required /></Field>
      {galat && <p className="galat-teks kecil" role="alert">{galat}</p>}
      <button className={`tombol besar penuh kilap ${varian === "gelap" ? "emas" : "utama"}`} disabled={proses}>{proses ? "Memeriksa…" : label}</button>
      <div className="chip-demo">
        <span className="kecil">Akun demo:</span>
        {demo.map((a) => (
          <button type="button" key={a.username} onClick={() => { setU(a.username); setP(SANDI_DEMO); }} title={profilDari(akunLokal(a.index).address)?.nama || a.username}>
            {a.username}
          </button>
        ))}
      </div>
    </form>
  );
}

export function Masuk() {
  const { setSesi } = useStore();
  const [org, setOrg] = useState(false);
  const [galat, setGalat] = useState("");
  const selesai = (s) => { setSesi(s); window.location.hash = "/portal"; };
  const mm = async () => {
    setGalat("");
    try { selesai(masukMetaMask(await connectMetaMask())); } catch (x) { setGalat(pesanError(x)); }
  };

  return (
    <div className="gerbang">
      <section className="sisi sisi-juri" aria-labelledby="judul-juri">
        <Kilau jumlah={10} />
        <div className="sisi-isi">
          <div className="sisi-maskot">
            <Uli ukuran={190} />
            <Gelembung sisi="kiri">Halo, Juri! Nilaimu akan kusegel rapat sampai semua juri selesai menilai.</Gelembung>
          </div>
          <h1 id="judul-juri">Ruang Juri</h1>
          <p className="sisi-sub">Nilai karya per kriteria, kirim nilai tersegel, lalu buka saat waktunya.</p>
          <FormMasuk peran="juri" label="Masuk sebagai juri" varian="gelap" onMasuk={selesai} />
        </div>
      </section>

      <div className="gerbang-tengah" aria-hidden>
        <span className="segel-tengah">
          <svg width="34" height="34" viewBox="0 0 32 32"><path d="M10.5 16.5l3.8 3.8 7.4-8.6" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>

      <section className="sisi sisi-peserta" aria-labelledby="judul-peserta">
        <Kilau jumlah={8} warna="#ffffff" />
        <div className="sisi-isi">
          <div className="sisi-maskot kanan">
            <Gelembung sisi="kanan">Ayo kumpulkan karyamu! Berkasmu dicap hash supaya tidak bisa ditukar.</Gelembung>
            <Pipit ukuran={170} />
          </div>
          <h1 id="judul-peserta">Ruang Peserta</h1>
          <p className="sisi-sub">Kumpulkan karya, pantau penilaian, dan rayakan hasilnya.</p>
          <FormMasuk peran="peserta" label="Masuk sebagai peserta" varian="terang" onMasuk={selesai} />
          <p className="kecil sisi-daftar">{TESTNET ? "Belum mengisi nama di blockchain?" : "Belum punya akun?"} <Link to="/daftar" className="tautan">{TESTNET ? "Isi profil" : "Daftar sekarang"}</Link></p>
        </div>
      </section>

      <section className={`pita-org ${org ? "buka" : ""}`}>
        <div className="pita-org-dalam">
          <Rangkong ukuran={96} />
          <div className="pita-org-teks">
            <h2>Penyelenggara lomba?</h2>
            <p className="redup">Buat lomba, tetapkan juri, dan pindahkan tahap penjurian.</p>
            {TESTNET && <div className="baris-aksi kiri"><MasukMetaMask peran="penyelenggara" label="Masuk sebagai penyelenggara dengan MetaMask" varian="terang" onMasuk={selesai} /></div>}
            {!org && !TESTNET && (
              <div className="baris-aksi kiri">
                <button className="tombol" onClick={() => setOrg(true)}>Masuk sebagai penyelenggara</button>
                <button className="tombol" onClick={mm}><Wallet size={16} /> Masuk dengan MetaMask</button>
              </div>
            )}
            {galat && <p className="galat-teks kecil">{galat}</p>}
          </div>
          {org && <div className="pita-org-form"><FormMasuk peran="penyelenggara" label="Masuk sebagai penyelenggara" varian="terang" onMasuk={selesai} /></div>}
        </div>
      </section>
    </div>
  );
}

export function Daftar() {
  const { setSesi, setToast } = useStore();
  const [f, setF] = useState({ nama: "", institusi: "", username: "", sandi: "", ulang: "", peran: "peserta" });
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState(false);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const kirim = async (e) => {
    e.preventDefault();
    setGalat("");
    if (TESTNET) {
      setProses(true);
      try {
        const sesi = masukMetaMask(await connectMetaMask(), f.peran);
        await kirimTx(sesi, "aturProfil", [f.nama.trim(), f.institusi.trim()]);
        setSesi(sesi);
        setToast({ ok: true, text: `Profil Anda tercatat di blockchain ${JARINGAN.nama}.` });
        window.location.hash = "/portal";
      } catch (x) { keluar(); setGalat(pesanError(x)); } finally { setProses(false); }
      return;
    }
    if (f.sandi !== f.ulang) { setGalat("Kedua kata sandi tidak sama."); return; }
    setProses(true);
    try {
      const sesi = await daftar(f);
      await kirimTx(sesi, "aturProfil", [f.nama.trim(), f.institusi.trim()]);
      simpanSesi(sesi);
      setSesi(sesi);
      setToast({ ok: true, text: `Akun ${sesi.username} dibuat. Profil Anda tercatat di blockchain.` });
      window.location.hash = "/portal";
    } catch (x) {
      setGalat(pesanError(x));
    } finally {
      setProses(false);
    }
  };
  const Maskot = f.peran === "juri" ? Uli : f.peran === "penyelenggara" ? Rangkong : Pipit;
  const sapa = { peserta: "Selamat datang, calon juara!", juri: "Senang ada juri baru. Penyelenggara akan menetapkanmu ke lomba.", penyelenggara: "Siap bikin lomba yang adil dan transparan?" }[f.peran];

  return (
    <div className="halaman auth">
      <form className="auth-kartu" onSubmit={kirim}>
        <h1>{TESTNET ? "Isi profil" : "Buat akun"}</h1>
        <p className="redup">Nama dan institusi akan tampil di halaman lomba dan tersimpan di blockchain.</p>
        <Field label="Daftar sebagai" wajib>
          <div className="pilih-peran">
            {["peserta", "juri", "penyelenggara"].map((r) => (
              <label key={r} className={f.peran === r ? "aktif" : ""}><input type="radio" name="peran" value={r} checked={f.peran === r} onChange={ubah("peran")} />{PERAN_LABEL[r]}</label>
            ))}
          </div>
        </Field>
        <Field label="Nama lengkap" wajib><input value={f.nama} onChange={ubah("nama")} required /></Field>
        <Field label="Institusi atau program studi" bantuan="Contoh: S1 Teknologi Informasi, Telkom University"><input value={f.institusi} onChange={ubah("institusi")} /></Field>
        {!TESTNET && <>
        <Field label="Nama pengguna" wajib bantuan="3–20 karakter: huruf kecil, angka, titik, atau garis bawah"><input value={f.username} onChange={ubah("username")} autoComplete="username" required /></Field>
        <Field label="Kata sandi" wajib bantuan="Minimal 6 karakter"><input type="password" value={f.sandi} onChange={ubah("sandi")} autoComplete="new-password" required /></Field>
        <Field label="Ulangi kata sandi" wajib><input type="password" value={f.ulang} onChange={ubah("ulang")} autoComplete="new-password" required /></Field>
        </>}
        {galat && <p className="galat-teks" role="alert">{galat}</p>}
        <button className="tombol utama penuh besar kilap" disabled={proses}>
          {TESTNET ? (proses ? "Menunggu MetaMask…" : <><Wallet size={18} /> Hubungkan MetaMask dan simpan profil</>) : (proses ? "Membuat akun…" : "Buat akun")}
        </button>
        <p className="kecil redup">Sudah punya akun? <Link to="/masuk" className="tautan">Masuk</Link></p>
      </form>
      <aside className="auth-demo daftar-maskot">
        <Gelembung sisi="kiri">{sapa}</Gelembung>
        <Maskot ukuran={190} />
        <ol className="langkah-kecil">
          <li>{TESTNET ? "Akun Anda adalah alamat dompet MetaMask yang sedang dipilih." : "Portal memberi Anda satu dompet di jaringan lokal."}</li>
          <li>Nama dan institusi dikirim ke fungsi <code>aturProfil</code> di smart contract.</li>
          <li>Juri baru perlu ditetapkan penyelenggara sebelum bisa menilai.</li>
        </ol>
      </aside>
    </div>
  );
}
