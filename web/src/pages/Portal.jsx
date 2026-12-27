import { lokal } from "../i18n.js";
import { EXPLORER, JARINGAN, TESTNET, linkAlamat } from "../jaringan.js";
import React, { useMemo, useState } from "react";
import { formatEther } from "viem";
import { ClipboardList, Download, FilePlus2, LayoutDashboard, LogOut, Upload, UserCog } from "lucide-react";
import {
  akunLokal, ambilRahasia, baca, hashBerkas, hitungCommit, publicClient, saltBaru, semuaRahasia, simpanRahasia,
} from "../chain.js";
import { PERAN_LABEL, keluar } from "../akun.js";
import { peranDi, peringkat, useStore } from "../store.jsx";
import {
  Field, Hash, Kosong, Link, Markdown, Orang, STATUS, STATUS_KET, Segel, StatusBadge, Tahapan, Tombol, ZERO, fmtNilai, fmtTanggal, sama, singkat,
} from "../ui.jsx";
import { InfoLomba, Kriteria, PapanPeringkat, Riwayat } from "./Bersama.jsx";
import { Gelembung, Kilau, Pipit, Rangkong, Uli } from "../maskot.jsx";
import { MiniAgenda } from "./Kalender.jsx";

/* ------------------------------------------------------------------ Kerangka portal */

export function Portal({ rute }) {
  const { sesi, setSesi, data, profilDari } = useStore();
  if (!sesi) {
    return (
      <div className="halaman sempit">
        <Kosong judul="Anda belum masuk" aksi={<Link to="/masuk" className="tombol utama">Masuk ke portal</Link>}>Portal hanya untuk penyelenggara, juri, dan peserta yang sudah punya akun.</Kosong>
      </div>
    );
  }
  const p = profilDari(sesi.alamat);
  const saya = (data?.lomba || []).filter((l) => { const r = peranDi(l, sesi.alamat); return r.penyelenggara || r.juri || r.peserta; });
  const bolehBuat = sesi.peran === "penyelenggara" || (sesi.jenis === "metamask" && !TESTNET);
  const [bagian, id] = rute;

  return (
    <div className="portal">
      <aside className="portal-nav" aria-label="Navigasi portal">
        <div className="pengguna">
          <Orang alamat={sesi.alamat} kecil />
          <span className="peran-tag">{PERAN_LABEL[sesi.peran]}{sesi.jenis === "metamask" ? " · MetaMask" : ""}</span>
        </div>
        <nav>
          <Link to="/portal" className={!bagian ? "aktif" : ""}><LayoutDashboard size={16} /> Dasbor</Link>
          {bolehBuat && <Link to="/portal/buat" className={bagian === "buat" ? "aktif" : ""}><FilePlus2 size={16} /> Buat lomba</Link>}
          <Link to="/portal/profil" className={bagian === "profil" ? "aktif" : ""}><UserCog size={16} /> Profil</Link>
          <span className="nav-judul">Lomba saya</span>
          {saya.length === 0 && <span className="redup kecil nav-kosong">Belum ada</span>}
          {saya.map((l) => (
            <Link key={l.no} to={`/portal/lomba/${l.no}`} className={bagian === "lomba" && Number(id) === l.no ? "aktif" : ""}>
              <ClipboardList size={16} /> <span className="nav-lomba">{l.nama}</span>
            </Link>
          ))}
        </nav>
        <button className="tombol kecil keluar" onClick={() => { keluar(); setSesi(null); window.location.hash = "/"; }}><LogOut size={14} /> Keluar</button>
      </aside>
      <div className="portal-isi">
        {!data ? <p className="redup">Memuat data dari blockchain…</p> :
          bagian === "buat" ? <BuatLomba /> :
          bagian === "profil" ? <Profil /> :
          bagian === "lomba" ? <RuangLomba id={Number(id)} /> :
          <Dasbor nama={p?.nama} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Dasbor */

function tugasUntuk(l, alamat) {
  const r = peranDi(l, alamat);
  const out = [];
  const nilaiTotal = l.karya.length * l.juri.length;
  const tersegel = l.karya.reduce((s, k) => s + k.perJuri.filter((p) => p.commit !== ZERO).length, 0);
  const dibuka = l.karya.reduce((s, k) => s + k.perJuri.filter((p) => p.reveal).length, 0);
  if (r.penyelenggara) {
    if (l.status === 0) out.push(l.juri.length < l.kuorum ? `Tetapkan juri (${l.juri.length} dari minimal ${l.kuorum})` : "Periksa aturan, lalu buka pendaftaran");
    if (l.status === 1) out.push(`${l.karya.length} karya masuk. Tutup pendaftaran setelah ${fmtTanggal(l.batasPendaftaran)}`);
    if (l.status === 2) out.push(`${tersegel} dari ${nilaiTotal} nilai tersegel sudah masuk`);
    if (l.status === 3) out.push(`${dibuka} dari ${nilaiTotal} nilai sudah dibuka`);
    if (l.status === 4) out.push(`Hasil diumumkan. ${l.karya.filter((k) => k.sah).length} karya mendapat skor sah`);
    if (l.status === 5) out.push("Tinjau dan putuskan sengketa peserta");
  }
  if (r.juri) {
    const blm = l.karya.filter((k) => k.perJuri.find((p) => sama(p.juri, alamat))?.commit === ZERO).length;
    const blmBuka = l.karya.filter((k) => { const p = k.perJuri.find((x) => sama(x.juri, alamat)); return p && p.commit !== ZERO && !p.reveal; }).length;
    if (l.status === 2) out.push(blm ? `Nilai ${blm} karya lagi` : "Semua karya sudah Anda nilai. Nilai masih bisa diubah sampai tahap ditutup");
    if (l.status === 3) out.push(blmBuka ? `Buka ${blmBuka} nilai tersegel` : "Semua nilai Anda sudah dibuka");
    if (l.status < 2) out.push(`Penilaian dimulai setelah pendaftaran ditutup (${l.karya.length} karya masuk)`);
    if (l.status >= 4) out.push("Penilaian selesai. Hasil sudah diumumkan");
  }
  if (r.peserta) {
    if (l.status >= 4) out.push(r.karya.sah ? `Skor akhir Anda ${fmtNilai(r.karya.rata)}` : "Skor Anda belum sah");
    else out.push(`Karya “${r.karya.judul}” sudah terkumpul`);
  }
  return { r, out };
}

function Dasbor({ nama }) {
  const { data, sesi } = useStore();
  const daftar = data.lomba.map((l) => ({ l, ...tugasUntuk(l, sesi.alamat) }));
  const terlibat = daftar.filter((x) => x.out.length);
  const bisaIkut = data.lomba.filter((l) => {
    const r = peranDi(l, sesi.alamat);
    return l.status === 1 && !r.penyelenggara && !r.juri && !r.peserta;
  });
  const Maskot = sesi.peran === "juri" ? Uli : sesi.peran === "peserta" ? Pipit : Rangkong;
  const jmlTugas = terlibat.reduce((s, x) => s + x.out.length, 0);
  const sapa = {
    juri: jmlTugas ? `Ada ${jmlTugas} hal yang menunggumu. Ingat, nilaimu kusegel sampai tahap penilaian ditutup.` : "Belum ada karya yang perlu dinilai. Istirahat dulu, Juri!",
    peserta: bisaIkut.length ? `${bisaIkut.length} lomba sedang membuka pendaftaran. Yuk ikut!` : "Semangat! Pantau terus perkembangan karyamu di sini.",
    penyelenggara: jmlTugas ? `${jmlTugas} hal perlu kamu cek di lomba yang kamu kelola.` : "Semua lomba aman. Mau buat lomba baru?",
  }[sesi.peran] || "Selamat datang di portal JuriChain.";
  return (
    <>
      <header className={`sambut sambut-${sesi.peran}`}>
        <Kilau jumlah={8} />
        <div className="sambut-teks">
          <h1>Halo, {nama || singkat(sesi.alamat)}</h1>
          <p>Ringkasan lomba yang Anda kelola, nilai, atau ikuti.</p>
        </div>
        <div className="sambut-maskot">
          <Gelembung sisi="kanan">{sapa}</Gelembung>
          <Maskot ukuran={130} />
        </div>
      </header>
      <section className="panel agenda-panel">
        <h2>Agenda dan tenggat</h2>
        <MiniAgenda />
      </section>
      <section>
        <h2 className="sub">Perlu perhatian</h2>
        {terlibat.length === 0 ? (
          <Kosong judul="Belum ada lomba untuk akun ini">
            {sesi.peran === "juri" ? "Penyelenggara perlu menetapkan Anda sebagai juri lebih dulu." : sesi.peran === "penyelenggara" ? "Mulai dengan membuat lomba baru." : "Pilih lomba yang membuka pendaftaran di bawah."}
          </Kosong>
        ) : (
          <ul className="tugas">
            {terlibat.map(({ l, r, out }) => (
              <li key={l.no}>
                <Link to={`/portal/lomba/${l.no}`} className="tugas-baris">
                  <div>
                    <span className="tugas-nama">{l.nama}</span>
                    <span className="tugas-peran">{[r.penyelenggara && "Penyelenggara", r.juri && "Juri", r.peserta && "Peserta"].filter(Boolean).join(", ")}</span>
                  </div>
                  <StatusBadge status={l.status} />
                  <ul className="tugas-isi">{out.map((t) => <li key={t}>{t}</li>)}</ul>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {bisaIkut.length > 0 && (
        <section>
          <h2 className="sub">Pendaftaran dibuka</h2>
          <ul className="tugas">
            {bisaIkut.map((l) => (
              <li key={l.no}>
                <Link to={`/portal/lomba/${l.no}`} className="tugas-baris">
                  <div><span className="tugas-nama">{l.nama}</span><span className="tugas-peran">{l.kategori}</span></div>
                  <StatusBadge status={l.status} />
                  <ul className="tugas-isi"><li>Batas pendaftaran {fmtTanggal(l.batasPendaftaran)}</li></ul>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Ruang lomba */

function RuangLomba({ id }) {
  const { data, sesi } = useStore();
  const l = data.lomba.find((x) => x.no === id);
  if (!l) return <Kosong judul="Lomba tidak ditemukan" />;
  const r = peranDi(l, sesi.alamat);
  const bolehIkut = !r.penyelenggara && !r.juri;
  return (
    <>
      <header className="kepala-portal">
        <nav className="remah"><Link to="/portal">Dasbor</Link> / <span>{l.kategori}</span></nav>
        <h1>{l.nama}</h1>
        <div className="kepala-meta">
          <StatusBadge status={l.status} />
          <span className="redup">Peran Anda: {[r.penyelenggara && "Penyelenggara", r.juri && "Juri", r.peserta && "Peserta"].filter(Boolean).join(", ") || (bolehIkut ? "Calon peserta" : "–")}</span>
          <Link to={`/lomba/${l.no}`} className="tautan">Lihat halaman publik</Link>
        </div>
      </header>
      <Tahapan status={l.status} />
      <p className="ket-tahap">{STATUS_KET[l.status]}</p>

      {r.penyelenggara && <PanelPenyelenggara l={l} />}
      {r.juri && <PanelJuri l={l} />}
      {(r.peserta || (bolehIkut && l.status === 1)) && <PanelPeserta l={l} karya={r.karya} />}
      {!r.penyelenggara && !r.juri && !r.peserta && l.status !== 1 && (
        <Kosong judul="Anda tidak terlibat di lomba ini">Pendaftaran {l.status === 0 ? "belum dibuka" : "sudah ditutup"}.</Kosong>
      )}

      {(r.penyelenggara || l.status >= 4) && (
        <section className="panel">
          <h2>{l.status >= 4 ? "Hasil akhir" : "Progres penilaian"}</h2>
          <PapanPeringkat l={l} />
        </section>
      )}
      {r.penyelenggara && (
        <section className="panel">
          <h2>Riwayat on-chain</h2>
          <Riwayat idLomba={l.no} batas={15} />
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ Penyelenggara */

const AKSI_MAJU = ["Buka pendaftaran", "Tutup pendaftaran dan mulai penilaian", "Tutup penilaian dan buka nilai", "Umumkan hasil"];
const PERINGATAN_MAJU = [
  "Aturan akan dikunci dan juri tidak bisa ditambah lagi.",
  "Peserta tidak bisa lagi mengumpulkan karya.",
  "Juri tidak bisa lagi mengirim atau mengubah nilai tersegel.",
  "Skor final dan peringkat akan terbuka untuk umum.",
];

function PanelPenyelenggara({ l }) {
  const { jalankan, data, profilDari, sesi } = useStore();
  const [yakin, setYakin] = useState(false);
  const [calon, setCalon] = useState("");
  const [aturan, setAturan] = useState(l.aturan);
  const [catatan, setCatatan] = useState("");
  const id = BigInt(l.no);
  const sengketa = (data.events || []).filter((g) => g.eventName === "SengketaDiajukan" && g.args.idLomba === id).at(-1);

  const syarat = [];
  if (l.status === 0) syarat.push([l.juri.length >= l.kuorum, `Minimal ${l.kuorum} juri ditetapkan (${l.juri.length} sekarang)`], [!!l.aturan.trim(), "Aturan lomba sudah ditulis"]);
  if (l.status === 1) syarat.push([l.karya.length > 0, `Minimal satu karya masuk (${l.karya.length} sekarang)`]);
  if (l.status === 3) {
    const kurang = l.karya.filter((k) => k.jumlahReveal < l.kuorum).length;
    syarat.push([kurang === 0, kurang ? `${kurang} karya belum mencapai kuorum dan tidak akan mendapat skor sah` : "Semua karya sudah mencapai kuorum"]);
  }
  const siap = syarat.every(([ok], i) => ok || (l.status === 3 && i === 0));

  const kandidat = Object.entries(data.profil)
    .filter(([a]) => !sama(a, l.penyelenggara) && !l.juri.some((j) => sama(j, a)) && !l.karya.some((k) => sama(k.peserta, a)));

  const maju = async () => {
    const ok = await jalankan(AKSI_MAJU[l.status], "majukanTahap", [id], { pesan: `${AKSI_MAJU[l.status]} berhasil. Lomba sekarang di tahap ${STATUS[l.status + 1]}.` });
    if (ok) setYakin(false);
  };

  return (
    <section className="panel aksen">
      <h2>Kelola lomba</h2>
      {l.status <= 3 && (
        <div className="langkah-berikut">
          <div>
            <h3>Langkah berikutnya: {AKSI_MAJU[l.status].toLowerCase()}</h3>
            <ul className="syarat">
              {syarat.map(([ok, t]) => <li key={t} className={ok ? "ok" : "belum"}>{t}</li>)}
            </ul>
            <p className="redup kecil">{PERINGATAN_MAJU[l.status]} Langkah ini tidak bisa dibatalkan.</p>
          </div>
          {!yakin ? (
            <Tombol varian="utama" disabled={!siap} onClick={() => setYakin(true)}>{AKSI_MAJU[l.status]}</Tombol>
          ) : (
            <div className="konfirmasi">
              <span>Lanjutkan?</span>
              <Tombol varian="utama" onClick={maju}>Ya, {AKSI_MAJU[l.status].toLowerCase()}</Tombol>
              <Tombol onClick={() => setYakin(false)}>Batal</Tombol>
            </div>
          )}
        </div>
      )}

      {l.status === 5 && (
        <div className="langkah-berikut">
          <div>
            <h3>Sengketa dari peserta</h3>
            {sengketa && <blockquote><Orang alamat={sengketa.args.peserta} kecil /> “{sengketa.args.alasan}”</blockquote>}
            <Field label="Keputusan penyelenggara" bantuan="Keputusan ini tersimpan permanen dan tampil di riwayat publik.">
              <textarea rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
            </Field>
          </div>
          <Tombol varian="utama" disabled={!catatan.trim()} onClick={() => jalankan("Putuskan sengketa", "selesaikanSengketa", [id, catatan.trim()], { pesan: "Keputusan sengketa tercatat. Status lomba kembali ke Diumumkan." })}>Putuskan sengketa</Tombol>
        </div>
      )}

      <div className="dua-kolom rapat">
        <div>
          <h3>Dewan juri</h3>
          {l.juri.length ? <ul className="daftar-orang">{l.juri.map((j) => <li key={j}><Orang alamat={j} /></li>)}</ul> : <p className="redup">Belum ada juri.</p>}
          {l.status === 0 && (
            <div className="tambah-juri">
              <Field label="Tambah juri" bantuan="Pilih akun yang sudah punya profil, atau tempel alamat dompet.">
                <select value={kandidat.some(([a]) => a === calon.toLowerCase()) ? calon.toLowerCase() : ""} onChange={(e) => setCalon(e.target.value)}>
                  <option value="">Pilih akun</option>
                  {kandidat.map(([a, p]) => <option key={a} value={a}>{p.nama} ({p.institusi})</option>)}
                </select>
              </Field>
              <input className="mono" placeholder="0x…" value={calon} onChange={(e) => setCalon(e.target.value)} aria-label="Alamat juri" />
              <Tombol disabled={!/^0x[0-9a-fA-F]{40}$/.test(calon)} onClick={async () => { if (await jalankan("Tetapkan juri", "tetapkanJuri", [id, calon], { pesan: `${profilDari(calon)?.nama || "Juri"} ditetapkan sebagai juri.` })) setCalon(""); }}>Tetapkan juri</Tombol>
            </div>
          )}
        </div>
        <div>
          <h3>Ringkasan</h3>
          <InfoLomba l={l} />
          <Kriteria l={l} />
        </div>
      </div>

      {l.status === 0 && (
        <div className="edit-aturan">
          <h3>Aturan lomba</h3>
          <p className="redup kecil">Format: baris diawali “## ” menjadi judul bagian, “1. ” daftar bernomor, “- ” butir. Aturan dikunci saat pendaftaran dibuka.</p>
          <textarea rows={14} value={aturan} onChange={(e) => setAturan(e.target.value)} className="mono-ringan" />
          <Tombol disabled={aturan === l.aturan} onClick={() => jalankan("Simpan aturan", "ubahAturan", [id, aturan], { pesan: "Aturan baru tersimpan di blockchain." })}>Simpan aturan</Tombol>
        </div>
      )}
      {sesi && null}
    </section>
  );
}

/* ------------------------------------------------------------------ Juri */

function PanelJuri({ l }) {
  const { sesi, setToast, jalankan } = useStore();
  const id = l.no;
  const milikSaya = (k) => k.perJuri.find((p) => sama(p.juri, sesi.alamat));
  const siapBuka = l.karya.filter((k) => { const p = milikSaya(k); return p.commit !== ZERO && !p.reveal && ambilRahasia(id, k.no, sesi.alamat); });

  const unduh = () => {
    const isi = semuaRahasia(sesi.alamat);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(isi, null, 2)], { type: "application/json" }));
    a.download = `cadangan-nilai-${singkat(sesi.alamat, 6).replace("…", "-")}.json`;
    a.click();
    setToast({ ok: true, text: `Cadangan ${isi.length} nilai tersegel diunduh. Simpan berkas ini sampai tahap pembukaan nilai selesai.` });
  };
  const pulihkan = async (file) => {
    try {
      const isi = JSON.parse(await file.text());
      isi.forEach((r) => simpanRahasia(r.idLomba, r.idKarya, sesi.alamat, r));
      setToast({ ok: true, text: `${isi.length} nilai dipulihkan dari cadangan.` });
    } catch { setToast({ ok: false, text: "Berkas cadangan tidak bisa dibaca." }); }
  };
  const bukaSemua = async () => {
    for (const k of siapBuka) {
      const r = ambilRahasia(id, k.no, sesi.alamat);
      const ok = await jalankan(`Buka nilai karya #${k.no}`, "revealNilai", [BigInt(id), BigInt(k.no), BigInt(r.nilai), r.salt]);
      if (!ok) break;
    }
  };

  return (
    <section className="panel aksen">
      <div className="panel-kepala">
        <h2>Lembar penilaian</h2>
        <div className="aksi-kecil">
          <Tombol kecil onClick={unduh}><Download size={14} /> Unduh cadangan</Tombol>
          <label className="tombol kecil"><Upload size={14} /> Pulihkan<input type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && pulihkan(e.target.files[0])} /></label>
        </div>
      </div>
      {l.status < 2 && <Kosong judul="Penilaian belum dibuka">Lembar penilaian aktif setelah penyelenggara menutup pendaftaran.</Kosong>}
      {l.status === 2 && <p className="petunjuk">Isi nilai 0–100 untuk setiap kriteria, lalu kirim. Yang tersimpan di blockchain hanya hash nilai Anda. Kode rahasia (salt) disimpan di browser ini, jadi unduh cadangannya setelah selesai menilai.</p>}
      {l.status === 3 && (
        <div className="petunjuk baris-aksi">
          <span>Buka nilai Anda. Kontrak mencocokkan nilai dan salt dengan hash yang Anda kirim sebelumnya.</span>
          {siapBuka.length > 1 && <Tombol varian="utama" onClick={bukaSemua}>Buka semua nilai ({siapBuka.length})</Tombol>}
        </div>
      )}
      {l.status >= 2 && (
        <div className="lembar-juri">
          {l.karya.map((k) => <KartuNilai key={k.no} l={l} k={k} saya={milikSaya(k)} />)}
        </div>
      )}
    </section>
  );
}

function KartuNilai({ l, k, saya }) {
  const { sesi, jalankan } = useStore();
  const tersimpan = ambilRahasia(l.no, k.no, sesi.alamat);
  const awal = tersimpan?.kriteria || Object.fromEntries(l.kriteria.map((c) => [c.nama, ""]));
  const [skor, setSkor] = useState(awal);
  const [manual, setManual] = useState({ nilai: "", salt: "" });
  const valid = l.kriteria.every((c) => skor[c.nama] !== "" && +skor[c.nama] >= 0 && +skor[c.nama] <= 100);
  const nilai = valid ? Math.round(l.kriteria.reduce((s, c) => s + Number(skor[c.nama]) * c.bobot, 0)) : null;
  const sudah = saya.commit !== ZERO;
  const berubah = sudah && tersimpan && nilai !== tersimpan.nilai;

  const kirim = () => {
    const salt = saltBaru();
    const hash = hitungCommit(l.no, k.no, nilai, salt, sesi.alamat);
    simpanRahasia(l.no, k.no, sesi.alamat, { idLomba: l.no, idKarya: k.no, nilai, salt, kriteria: skor, hash });
    jalankan(`Kirim nilai karya #${k.no}`, "kirimCommit", [BigInt(l.no), BigInt(k.no), hash], { pesan: `Nilai karya #${k.no} tersegel di blockchain.` });
  };
  const buka = (n, s) => jalankan(`Buka nilai karya #${k.no}`, "revealNilai", [BigInt(l.no), BigInt(k.no), BigInt(n), s], { pesan: `Nilai karya #${k.no} dibuka dan cocok dengan hash.` });

  return (
    <article className={`kartu-nilai ${sudah ? "tersegel" : ""}`}>
      <header>
        <span className="kn-no">Karya #{k.no}</span>
        <h3>{k.judul}</h3>
        <p className="redup">{k.deskripsi}</p>
        {k.tautan && <a href={k.tautan} target="_blank" rel="noreferrer" className="tautan kecil">Buka berkas karya</a>}
      </header>

      {l.status === 2 && (
        <div className="kn-form">
          {l.kriteria.map((c) => (
            <label key={c.nama} className="kn-kriteria">
              <span>{c.nama} <span className="redup">{c.bobot}%</span></span>
              <input type="range" min={0} max={100} step={1} value={skor[c.nama] === "" ? 0 : skor[c.nama]} onChange={(e) => setSkor({ ...skor, [c.nama]: e.target.value })} aria-label={`${c.nama} (geser)`} />
              <input type="number" min={0} max={100} step="0.5" value={skor[c.nama]} onChange={(e) => setSkor({ ...skor, [c.nama]: e.target.value })} aria-label={c.nama} />
            </label>
          ))}
          <div className="kn-total">
            <div><span className="redup kecil">Nilai Anda</span><strong>{nilai != null ? fmtNilai(nilai) : "–"}</strong></div>
            <Tombol varian="utama" disabled={nilai == null || (sudah && !berubah)} onClick={kirim}>{sudah ? "Kirim ulang nilai" : "Kirim nilai tersegel"}</Tombol>
          </div>
          {sudah && <p className="ok-teks kecil">Tersegel di blockchain: <Hash v={saya.commit} /> {berubah && <span className="galat-teks">Nilai diubah, kirim ulang agar tersimpan.</span>}</p>}
        </div>
      )}

      {l.status === 3 && (
        <div className="kn-form">
          {saya.reveal ? <p className="ok-teks">Nilai dibuka: <strong>{fmtNilai(saya.nilai)}</strong></p>
            : !sudah ? <p className="redup">Anda tidak mengirim nilai untuk karya ini pada tahap penilaian.</p>
            : tersimpan ? (
              <div className="kn-total">
                <div><span className="redup kecil">Nilai tersegel</span><strong>{fmtNilai(tersimpan.nilai)}</strong></div>
                <Tombol varian="utama" onClick={() => buka(tersimpan.nilai, tersimpan.salt)}>Buka nilai</Tombol>
              </div>
            ) : (
              <div className="kn-manual">
                <p className="galat-teks kecil">Salt untuk karya ini tidak ada di browser. Pulihkan dari berkas cadangan, atau isi manual.</p>
                <input placeholder="Nilai (0–10000)" value={manual.nilai} onChange={(e) => setManual({ ...manual, nilai: e.target.value })} />
                <input className="mono" placeholder="Salt 0x…" value={manual.salt} onChange={(e) => setManual({ ...manual, salt: e.target.value })} />
                <Tombol disabled={!manual.nilai || !manual.salt} onClick={() => buka(manual.nilai, manual.salt)}>Buka nilai</Tombol>
              </div>
            )}
        </div>
      )}

      {l.status >= 4 && (
        <div className="kn-form">
          <p>Nilai Anda: <strong>{saya.reveal ? fmtNilai(saya.nilai) : "tidak dibuka"}</strong>. Skor akhir karya: <strong>{k.sah ? fmtNilai(k.rata) : "belum sah"}</strong></p>
        </div>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ Peserta */

function PanelPeserta({ l, karya }) {
  const { jalankan } = useStore();
  const [f, setF] = useState({ judul: "", deskripsi: "", tautan: "" });
  const [berkas, setBerkas] = useState(null);
  const [setuju, setSetuju] = useState(false);
  const [lihatAturan, setLihatAturan] = useState(false);
  const [alasan, setAlasan] = useState("");
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const urut = useMemo(() => peringkat(l.karya), [l]);

  if (!karya) {
    const kirim = async (e) => {
      e.preventDefault();
      const h = berkas ? await hashBerkas(berkas) : ZERO;
      await jalankan("Kumpulkan karya", "kumpulkanKarya", [BigInt(l.no), f.judul.trim(), f.deskripsi.trim(), f.tautan.trim(), h], { pesan: "Karya terkumpul. Hash berkas sudah tercatat di blockchain." });
    };
    return (
      <section className="panel aksen">
        <h2>Kumpulkan karya</h2>
        <form className="form-karya" onSubmit={kirim}>
          <Field label="Judul karya" wajib><input value={f.judul} onChange={ubah("judul")} required maxLength={120} /></Field>
          <Field label="Deskripsi singkat" bantuan="Maksimal 300 karakter"><textarea rows={3} value={f.deskripsi} onChange={ubah("deskripsi")} maxLength={300} /></Field>
          <Field label="Tautan berkas" wajib bantuan="Google Drive, IPFS, GitHub, atau Figma. Pastikan bisa dibuka juri."><input type="url" value={f.tautan} onChange={ubah("tautan")} required placeholder="https://" /></Field>
          <Field label="Berkas karya" bantuan="Browser menghitung hash berkas sebagai bukti keaslian. Berkas tidak diunggah ke mana pun.">
            <input type="file" onChange={(e) => setBerkas(e.target.files[0] || null)} />
          </Field>
          <label className="centang">
            <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
            <span>Saya sudah membaca dan menyetujui <button type="button" className="tautan" onClick={() => setLihatAturan(!lihatAturan)}>aturan lomba</button>, dan karya ini adalah karya orisinal saya.</span>
          </label>
          {lihatAturan && <div className="aturan-mini dokumen"><Markdown teks={l.aturan} /></div>}
          <Tombol type="submit" varian="utama" disabled={!setuju}>Kumpulkan karya</Tombol>
        </form>
      </section>
    );
  }

  const posisi = urut.find((k) => k.no === karya.no);
  return (
    <section className="panel aksen">
      <h2>Karya saya</h2>
      <div className="karya-saya">
        <div>
          <span className="kn-no">Karya #{karya.no}</span>
          <h3>{karya.judul}</h3>
          <p className="redup">{karya.deskripsi}</p>
          <dl className="info-grid">
            <div><dt>Dikumpulkan</dt><dd>{fmtTanggal(karya.dikumpulkanPada, true)}</dd></div>
            <div><dt>Hash berkas</dt><dd><Hash v={karya.hashBerkas} /></dd></div>
            <div><dt>Juri yang sudah menilai</dt><dd>{karya.perJuri.filter((p) => p.commit !== ZERO).length} dari {l.juri.length}</dd></div>
            <div><dt>Nilai dibuka</dt><dd>{karya.jumlahReveal} dari {l.juri.length}</dd></div>
          </dl>
        </div>
        {l.status >= 4 && (
          <div className="skor-saya">
            <span className="redup kecil">Skor akhir</span>
            <strong>{karya.sah ? fmtNilai(karya.rata) : "Belum sah"}</strong>
            {posisi?.peringkat && <span>Peringkat {posisi.peringkat} dari {l.karya.length}</span>}
          </div>
        )}
      </div>
      {l.status >= 2 && (
        <ul className="nilai-per-juri">
          {karya.perJuri.map((p) => <li key={p.juri}><Orang alamat={p.juri} kecil /><Segel {...p} /></li>)}
        </ul>
      )}
      {l.status === 4 && (
        <div className="sengketa">
          <h3>Ajukan sengketa</h3>
          <p className="redup kecil">Gunakan jika Anda menemukan pelanggaran aturan dalam penilaian. Status lomba akan berubah menjadi Sengketa sampai penyelenggara memutuskan.</p>
          <textarea rows={3} value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="Jelaskan keberatan Anda dan bagian aturan yang dilanggar" />
          <Tombol disabled={!alasan.trim()} onClick={() => jalankan("Ajukan sengketa", "ajukanSengketa", [BigInt(l.no), alasan.trim()], { pesan: "Sengketa diajukan dan tercatat di blockchain." })}>Ajukan sengketa</Tombol>
        </div>
      )}
      {l.status === 5 && <p className="petunjuk">Sengketa sedang ditinjau penyelenggara.</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ Buat lomba */

function templatAturan({ nama, kriteria, kuorum }) {
  return `## Ketentuan umum
1. Lomba terbuka untuk mahasiswa aktif dari perguruan tinggi mana pun di Indonesia.
2. Peserta mendaftar secara individu dan hanya boleh mengumpulkan satu karya.
3. Penyelenggara dan juri tidak boleh menjadi peserta.

## Ketentuan karya
1. Karya harus orisinal dan belum pernah dipublikasikan atau memenangkan lomba lain.
2. Peserta mencantumkan tautan berkas yang bisa diakses juri. Hash berkas dicatat di blockchain.

## Penilaian
1. Kriteria dan bobot penilaian:
${kriteria.map((k) => `   - ${k.nama || "Kriteria"}: ${k.bobot || 0}%`).join("\n")}
2. Juri memberi nilai 0–100 untuk tiap kriteria. Penilaian memakai skema commit-reveal.
3. Skor akhir adalah rata-rata nilai juri yang membuka nilai, sah jika minimal ${kuorum} juri membuka nilai.
4. Jika skor sama, karya yang dikumpulkan lebih awal berada di peringkat lebih tinggi.

## Sengketa
1. Peserta dapat mengajukan sengketa melalui portal setelah hasil diumumkan.
2. Keputusan penyelenggara bersifat final dan tercatat di blockchain.

Aturan ${nama || "lomba ini"} dikunci saat pendaftaran dibuka.`;
}

const keUnix = (d) => (d ? Math.floor(new Date(`${d}T23:59:00`).getTime() / 1000) : 0);

function BuatLomba() {
  const { jalankan } = useStore();
  const [f, setF] = useState({ nama: "", kategori: "", ringkasan: "", hadiah: "Juara 1: \nJuara 2: \nJuara 3: ", batas: "", umum: "", kuorum: 2 });
  const [kriteria, setKriteria] = useState([{ nama: "Kreativitas", bobot: 40 }, { nama: "Kesesuaian Tema", bobot: 35 }, { nama: "Teknik", bobot: 25 }]);
  const [aturan, setAturan] = useState("");
  const total = kriteria.reduce((s, k) => s + Number(k.bobot || 0), 0);
  const ubah = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ubahK = (i, k, v) => setKriteria(kriteria.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const valid = f.nama.trim() && total === 100 && kriteria.every((k) => k.nama.trim() && Number(k.bobot) > 0) && aturan.trim();

  const kirim = async (e) => {
    e.preventDefault();
    const rc = await jalankan("Buat lomba", "buatLomba", [{
      nama: f.nama.trim(), kategori: f.kategori.trim(), ringkasan: f.ringkasan.trim(), aturan, hadiah: f.hadiah.split("\n").map((s) => s.trim()).filter(Boolean).join("\n"),
      kuorum: Number(f.kuorum), batasPendaftaran: BigInt(keUnix(f.batas)), tanggalPengumuman: BigInt(keUnix(f.umum)),
      kriteria: kriteria.map((k) => k.nama.trim()), bobot: kriteria.map((k) => Number(k.bobot)),
    }], { pesan: "Lomba dibuat. Tetapkan juri, lalu buka pendaftaran." });
    if (rc) window.location.hash = `/portal/lomba/${Number(await baca("jumlahLomba"))}`;
  };

  return (
    <>
      <header className="kepala-portal">
        <h1>Buat lomba</h1>
        <p className="redup">Semua isian disimpan di smart contract. Kriteria dan bobot tidak bisa diubah setelah lomba dibuat, aturan masih bisa diubah sampai pendaftaran dibuka.</p>
      </header>
      <form className="form-buat" onSubmit={kirim}>
        <fieldset>
          <legend>Informasi lomba</legend>
          <Field label="Nama lomba" wajib><input value={f.nama} onChange={ubah("nama")} required /></Field>
          <Field label="Kategori" bantuan="Contoh: Desain Grafis, Karya Tulis, UI/UX"><input value={f.kategori} onChange={ubah("kategori")} /></Field>
          <Field label="Ringkasan" bantuan="Tampil di daftar lomba dan halaman publik"><textarea rows={3} value={f.ringkasan} onChange={ubah("ringkasan")} /></Field>
        </fieldset>
        <fieldset>
          <legend>Jadwal</legend>
          <div className="dua-kolom rapat">
            <Field label="Batas pendaftaran"><input type="date" value={f.batas} onChange={ubah("batas")} /></Field>
            <Field label="Tanggal pengumuman"><input type="date" value={f.umum} onChange={ubah("umum")} /></Field>
          </div>
          <p className="redup kecil">Jadwal bersifat informasi. Penyelenggara tetap memindahkan tahap lomba secara manual.</p>
        </fieldset>
        <fieldset>
          <legend>Penilaian</legend>
          <Field label="Kuorum juri" bantuan="Jumlah minimal juri yang harus membuka nilai agar skor karya sah"><input type="number" min={1} max={20} value={f.kuorum} onChange={ubah("kuorum")} style={{ maxWidth: 120 }} /></Field>
          <div className="kriteria-edit">
            <div className="ke-kepala"><span>Kriteria</span><span>Bobot (%)</span><span /></div>
            {kriteria.map((k, i) => (
              <div key={i} className="ke-baris">
                <input value={k.nama} onChange={(e) => ubahK(i, "nama", e.target.value)} aria-label={`Nama kriteria ${i + 1}`} />
                <input type="number" min={1} max={100} value={k.bobot} onChange={(e) => ubahK(i, "bobot", e.target.value)} aria-label={`Bobot kriteria ${i + 1}`} />
                <button type="button" className="tombol kecil" onClick={() => setKriteria(kriteria.filter((_, j) => j !== i))} disabled={kriteria.length <= 1}>Hapus</button>
              </div>
            ))}
            <div className="ke-kaki">
              <button type="button" className="tombol kecil" onClick={() => setKriteria([...kriteria, { nama: "", bobot: 0 }])} disabled={kriteria.length >= 6}>Tambah kriteria</button>
              <span className={total === 100 ? "ok-teks" : "galat-teks"}>Total bobot {total}%{total !== 100 && ", harus 100%"}</span>
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Hadiah</legend>
          <Field label="Daftar hadiah" bantuan="Satu hadiah per baris"><textarea rows={4} value={f.hadiah} onChange={ubah("hadiah")} /></Field>
        </fieldset>
        <fieldset>
          <legend>Aturan lomba</legend>
          <div className="baris-aksi">
            <span className="redup kecil">Format: “## ” judul bagian, “1. ” daftar bernomor, “- ” butir.</span>
            <button type="button" className="tombol kecil" onClick={() => setAturan(templatAturan({ nama: f.nama, kriteria, kuorum: f.kuorum }))}>Isi dengan templat</button>
          </div>
          <textarea rows={16} value={aturan} onChange={(e) => setAturan(e.target.value)} className="mono-ringan" required />
        </fieldset>
        <div className="form-kaki">
          <Tombol type="submit" varian="utama" disabled={!valid}>Buat lomba</Tombol>
          {!valid && <span className="redup kecil">Lengkapi nama, kriteria dengan total bobot 100%, dan aturan.</span>}
        </div>
      </form>
    </>
  );
}

/* ------------------------------------------------------------------ Profil */

function Profil() {
  const { sesi, profilDari, jalankan, data, block } = useStore();
  const p = profilDari(sesi.alamat);
  const [nama, setNama] = useState(p?.nama || "");
  const [inst, setInst] = useState(p?.institusi || "");
  const [saldo, setSaldo] = useState(null);
  React.useEffect(() => { publicClient.getBalance({ address: sesi.alamat }).then(setSaldo).catch(() => {}); }, [sesi.alamat, block]);
  const keterlibatan = data.lomba.map((l) => ({ l, r: peranDi(l, sesi.alamat) })).filter(({ r }) => r.penyelenggara || r.juri || r.peserta);
  return (
    <>
      <header className="kepala-portal"><h1>Profil</h1><p className="redup">Nama dan institusi tersimpan di smart contract dan tampil di semua halaman lomba.</p></header>
      <div className="dua-kolom">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); jalankan("Simpan profil", "aturProfil", [nama.trim(), inst.trim()], { pesan: "Profil diperbarui di blockchain." }); }}>
          <Field label="Nama lengkap" wajib><input value={nama} onChange={(e) => setNama(e.target.value)} required /></Field>
          <Field label="Institusi atau jabatan"><input value={inst} onChange={(e) => setInst(e.target.value)} /></Field>
          <Tombol type="submit" varian="utama" disabled={!nama.trim() || (nama === p?.nama && inst === p?.institusi)}>Simpan profil</Tombol>
        </form>
        <div className="panel">
          <dl className="info-grid satu">
            <div><dt>Nama pengguna</dt><dd>{sesi.username || "Masuk dengan MetaMask"}</dd></div>
            <div><dt>Alamat dompet</dt><dd><Hash v={sesi.alamat} n={10} />{linkAlamat(sesi.alamat) && <> <a className="tautan kecil" href={linkAlamat(sesi.alamat)} target="_blank" rel="noreferrer">{EXPLORER}</a></>}</dd></div>
            <div><dt>Saldo ({JARINGAN.nama})</dt><dd>{saldo != null ? `${Number(formatEther(saldo)).toLocaleString(lokal(), { maximumFractionDigits: 4 })} ETH` : "…"}</dd></div>
          </dl>
          <h3>Keterlibatan</h3>
          {keterlibatan.length ? (
            <ul className="daftar-sederhana">
              {keterlibatan.map(({ l, r }) => <li key={l.no}><Link to={`/portal/lomba/${l.no}`} className="tautan">{l.nama}</Link> <span className="redup">{[r.penyelenggara && "Penyelenggara", r.juri && "Juri", r.peserta && "Peserta"].filter(Boolean).join(", ")}</span></li>)}
            </ul>
          ) : <p className="redup">Belum terlibat di lomba mana pun.</p>}
        </div>
      </div>
    </>
  );
}

export { akunLokal };
