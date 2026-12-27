import { linkTx } from "../jaringan.js";
// Komponen yang dipakai halaman publik dan portal.
import React, { useMemo, useState } from "react";
import { CheckCircle2, FileCheck2, XCircle } from "lucide-react";
import { hashBerkas } from "../chain.js";
import { peringkat, useStore } from "../store.jsx";
import { Hash, Kosong, Orang, STATUS, Segel, fmtNilai, fmtTanggal } from "../ui.jsx";

export function PapanPeringkat({ l, tampilJuri = true }) {
  const terbuka = l.status >= 4;
  const baris = useMemo(() => (terbuka ? peringkat(l.karya) : l.karya.map((k) => ({ ...k, peringkat: null }))), [l, terbuka]);
  if (!l.karya.length) return <Kosong judul="Belum ada karya">Karya yang dikumpulkan peserta akan muncul di sini.</Kosong>;
  return (
    <div className="tabel-wrap">
      <table className="tabel">
        <thead>
          <tr>
            <th className="angka">{terbuka ? "Peringkat" : "No."}</th>
            <th>Karya</th>
            {tampilJuri && l.juri.map((j) => <th key={j}><Orang alamat={j} kecil /></th>)}
            <th className="angka">Skor akhir</th>
          </tr>
        </thead>
        <tbody>
          {baris.map((k) => (
            <tr key={k.no} className={k.peringkat === 1 ? "juara-1" : k.peringkat && k.peringkat <= 3 ? "juara" : ""}>
              <td className="angka">
                {terbuka ? (k.peringkat ? <span className={`medali m${Math.min(k.peringkat, 4)}`}>{k.peringkat}</span> : <span className="redup">–</span>) : k.no}
              </td>
              <td>
                <div className="karya-judul">{k.judul}</div>
                <Orang alamat={k.peserta} kecil />
              </td>
              {tampilJuri && k.perJuri.map((p) => <td key={p.juri}><Segel {...p} /></td>)}
              <td className="angka">
                {k.sah ? <strong className="skor">{fmtNilai(k.rata)}</strong> : <span className="redup kecil">{k.jumlahReveal}/{l.kuorum} juri</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="catatan">
        Ikon gembok berarti juri sudah mengirim hash nilai, tetapi nilainya belum dibuka. Skor sah jika minimal {l.kuorum} juri membuka nilai.
        Jika skor sama, karya yang dikumpulkan lebih awal berada di atas.
      </p>
    </div>
  );
}

const NAMA_EVENT = {
  ProfilDiperbarui: "Profil diperbarui",
  LombaDibuat: "Lomba dibuat",
  AturanDiubah: "Aturan diubah",
  JuriDitetapkan: "Juri ditetapkan",
  TahapBerubah: "Tahap berubah",
  KaryaDikumpulkan: "Karya dikumpulkan",
  NilaiDikomit: "Nilai tersegel dikirim",
  NilaiDiungkap: "Nilai dibuka",
  SengketaDiajukan: "Sengketa diajukan",
  SengketaSelesai: "Sengketa diputuskan",
};

function Ringkas({ g }) {
  const a = g.args;
  switch (g.eventName) {
    case "LombaDibuat": return <>“{a.nama}”, kuorum {a.kuorum} juri</>;
    case "AturanDiubah": return <>Hash aturan baru <Hash v={a.hashAturan} /></>;
    case "JuriDitetapkan": return <Orang alamat={a.juri} kecil />;
    case "TahapBerubah": return <>{STATUS[a.dari]} ke {STATUS[a.ke]}</>;
    case "KaryaDikumpulkan": return <>Karya #{a.idKarya.toString()} oleh <Orang alamat={a.peserta} kecil /></>;
    case "NilaiDikomit": return <><Orang alamat={a.juri} kecil /> untuk karya #{a.idKarya.toString()}, hash <Hash v={a.hashCommit} n={6} /></>;
    case "NilaiDiungkap": return <><Orang alamat={a.juri} kecil /> untuk karya #{a.idKarya.toString()}: <strong>{fmtNilai(a.nilai)}</strong></>;
    case "SengketaDiajukan": return <><Orang alamat={a.peserta} kecil />: “{a.alasan}”</>;
    case "SengketaSelesai": return <>“{a.catatan}”</>;
    default: return null;
  }
}

export function Riwayat({ idLomba, batas = 200 }) {
  const { data } = useStore();
  const list = (data?.events || []).filter((g) => g.args.idLomba === BigInt(idLomba)).reverse().slice(0, batas);
  if (!list.length) return <Kosong judul="Belum ada aktivitas" />;
  return (
    <ol className="riwayat">
      {list.map((g) => (
        <li key={`${g.transactionHash}-${g.logIndex}`}>
          <span className="riwayat-blok">Blok {g.blockNumber.toString()}</span>
          <span className="riwayat-jenis">{NAMA_EVENT[g.eventName]}</span>
          <span className="riwayat-isi"><Ringkas g={g} /></span>
          <Hash v={g.transactionHash} n={6} label="Hash transaksi" tautan={linkTx(g.transactionHash)} />
        </li>
      ))}
    </ol>
  );
}

export function VerifikasiBerkas({ l }) {
  const [no, setNo] = useState("");
  const [hasil, setHasil] = useState(null);
  const cek = async (file) => {
    const k = l.karya.find((x) => String(x.no) === no);
    if (!k || !file) return;
    const h = await hashBerkas(file);
    setHasil({ cocok: h === k.hashBerkas, h, tercatat: k.hashBerkas, nama: file.name });
  };
  if (!l.karya.length) return <Kosong judul="Belum ada karya untuk diverifikasi" />;
  return (
    <div className="verifikasi">
      <p>Pilih karya, lalu pilih berkasnya dari komputer Anda. Berkas tidak diunggah ke mana pun. Browser menghitung hash keccak256-nya dan membandingkannya dengan hash yang dicatat saat karya dikumpulkan.</p>
      <div className="baris-form">
        <select value={no} onChange={(e) => { setNo(e.target.value); setHasil(null); }} aria-label="Pilih karya">
          <option value="">Pilih karya</option>
          {l.karya.map((k) => <option key={k.no} value={k.no}>#{k.no} {k.judul}</option>)}
        </select>
        <input type="file" disabled={!no} onChange={(e) => cek(e.target.files[0])} aria-label="Pilih berkas" />
      </div>
      {hasil && (
        <div className={`hasil-verif ${hasil.cocok ? "ok" : "gagal"}`} role="status">
          {hasil.cocok ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <div>
            <strong>{hasil.cocok ? "Berkas asli" : "Berkas berbeda"}</strong>
            <p>{hasil.cocok ? `${hasil.nama} sama persis dengan berkas yang dikumpulkan.` : `${hasil.nama} tidak sama dengan berkas yang dikumpulkan peserta.`}</p>
            <p className="mono kecil">Hash berkas {hasil.h.slice(0, 18)}… · tercatat {hasil.tercatat.slice(0, 18)}…</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function InfoLomba({ l }) {
  return (
    <dl className="info-grid">
      <div><dt>Kategori</dt><dd>{l.kategori || "–"}</dd></div>
      <div><dt>Batas pendaftaran</dt><dd>{fmtTanggal(l.batasPendaftaran)}</dd></div>
      <div><dt>Pengumuman</dt><dd>{fmtTanggal(l.tanggalPengumuman)}</dd></div>
      <div><dt>Kuorum</dt><dd>{l.kuorum} dari {l.juri.length} juri</dd></div>
    </dl>
  );
}

export function Kriteria({ l }) {
  return (
    <ul className="kriteria">
      {l.kriteria.map((k) => (
        <li key={k.nama}>
          <span>{k.nama}</span>
          <span className="bar" aria-hidden><span style={{ width: `${k.bobot}%` }} /></span>
          <strong>{k.bobot}%</strong>
        </li>
      ))}
    </ul>
  );
}

export function IkonBerkas() {
  return <FileCheck2 size={16} />;
}
