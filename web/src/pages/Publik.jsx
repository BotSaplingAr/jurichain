import { lokal } from "../i18n.js";
import React, { useMemo, useState } from "react";
import { ExternalLink, Gavel, Lock, Unlock, UserRound, Users } from "lucide-react";
import { hashTeks } from "../chain.js";
import { peringkat, useStore } from "../store.jsx";
import {
  Hash, Kosong, Link, Markdown, Orang, STATUS_KET, Segel, StatusBadge, Tabs, Tahapan, ZERO, fmtNilai, fmtTanggal,
} from "../ui.jsx";
import { InfoLomba, Kriteria, PapanPeringkat, Riwayat, VerifikasiBerkas } from "./Bersama.jsx";
import { Gelembung, Kilau, Pipit, Rangkong, Uli } from "../maskot.jsx";
import { HitungMundur, useAgenda } from "./Kalender.jsx";

function Memuat() {
  return <div className="halaman"><p className="redup">Memuat data dari blockchain…</p></div>;
}

/* ------------------------------------------------------------------ Beranda */

function LembarSegel({ l }) {
  const [buka, setBuka] = useState(false);
  const urut = useMemo(() => peringkat(l.karya), [l]);
  const bisaBuka = l.status >= 3;
  return (
    <figure className="lembar">
      <figcaption className="lembar-kepala">
        <span className="lembar-judul">Lembar nilai</span>
        <span className="lembar-lomba">{l.nama}</span>
      </figcaption>
      <div className="lembar-gulir"><table>
        <thead>
          <tr>
            <th>Karya</th>
            {l.juri.map((j, i) => <th key={j}>Juri {i + 1}</th>)}
            <th className="angka">Skor</th>
          </tr>
        </thead>
        <tbody>
          {urut.map((k) => (
            <tr key={k.no}>
              <td className="lembar-karya">{k.judul}</td>
              {k.perJuri.map((p) => (
                <td key={p.juri} className={`sel ${buka && p.reveal ? "terbuka" : ""}`}>
                  {buka && p.reveal ? fmtNilai(p.nilai) : p.commit !== ZERO ? <span className="sel-hash"><Lock size={11} />{p.commit.slice(2, 9)}</span> : "–"}
                </td>
              ))}
              <td className="angka sel-skor">{buka && k.sah ? fmtNilai(k.rata) : "··,··"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div className="lembar-kaki">
        <p>{buka ? "Nilai dibuka setelah tahap penilaian ditutup. Setiap angka cocok dengan hash yang dikirim juri sebelumnya." : "Selama penilaian, yang tersimpan di blockchain hanya sidik jari (hash) nilai. Tidak ada yang bisa membaca angkanya."}</p>
        {bisaBuka && (
          <button className="tombol segel-btn" onClick={() => setBuka(!buka)} aria-pressed={buka}>
            {buka ? <><Lock size={15} /> Tutup segel</> : <><Unlock size={15} /> Buka segel</>}
          </button>
        )}
      </div>
    </figure>
  );
}

export function Beranda() {
  const { data } = useStore();
  const agenda = useAgenda();
  if (!data) return <Memuat />;
  const tenggat = agenda.find((a) => a.waktu > new Date() && (a.jenis === "batas" || a.jenis === "umum"));
  const contoh = data.lomba.find((l) => l.status >= 4 && l.karya.length) || data.lomba.find((l) => l.karya.length);
  const ev = data.events;
  const statistik = [
    [data.lomba.length, "lomba tercatat"],
    [data.lomba.reduce((s, l) => s + l.karya.length, 0), "karya dikumpulkan"],
    [ev.filter((g) => g.eventName === "NilaiDikomit").length, "nilai tersegel dikirim"],
    [new Set(ev.map((g) => g.transactionHash)).size, "transaksi on-chain"],
  ];
  const aktif = data.lomba.filter((l) => l.status <= 3 || l.status === 5);

  return (
    <>
      <section className="hero">
        <Kilau />
        <div className="hero-teks">
          <h1>Nilai juri disegel sampai penilaian ditutup.</h1>
          <p className="hero-sub">
            JuriChain mencatat penjurian lomba di blockchain Ethereum. Juri tidak bisa saling melihat nilai, panitia tidak bisa mengubah hasil,
            dan peserta bisa memeriksa setiap angka sendiri.
          </p>
          <div className="hero-aksi">
            <Link to="/lomba" className="tombol utama besar">Lihat lomba</Link>
            <Link to="/masuk" className="tombol besar">Masuk ke portal</Link>
          </div>
        </div>
        <div className="hero-visual">
          <Uli ukuran={150} className="hero-uli" />
          {contoh && <LembarSegel l={contoh} />}
          <Pipit ukuran={120} className="hero-pipit" />
        </div>
      </section>

      {tenggat && (
        <section className="pita-tenggat">
          <div>
            <p className="pita-tenggat-label">Tenggat terdekat</p>
            <p className="pita-tenggat-judul">{tenggat.judul}</p>
            <Link to="/kalender" className="tautan">Buka kalender dan pasang pengingat</Link>
          </div>
          <HitungMundur target={tenggat.waktu} />
        </section>
      )}

      <section className="pita-statistik" aria-label="Statistik on-chain">
        {statistik.map(([n, t]) => <div key={t}><strong>{n.toLocaleString(lokal())}</strong><span>{t}</span></div>)}
      </section>

      <section className="bagian">
        <h2>Cara penjurian berjalan</h2>
        <ol className="alur">
          {[
            ["Persiapan", "Penyelenggara menulis aturan, kriteria, dan bobot penilaian, lalu menetapkan juri. Aturan dikunci saat pendaftaran dibuka."],
            ["Pendaftaran", "Peserta masuk ke portal dan mengumpulkan karya. Sidik jari berkasnya dicatat sehingga berkas tidak bisa ditukar."],
            ["Penilaian tertutup", "Juri mengisi nilai per kriteria. Yang dikirim ke blockchain hanya hash dari nilai dan kode rahasia (salt)."],
            ["Pembukaan nilai", "Juri membuka nilai. Kontrak menolak nilai yang tidak cocok dengan hash, jadi juri tidak bisa mengganti nilai diam-diam."],
            ["Pengumuman", "Skor akhir dihitung otomatis dari rata-rata juri. Peserta bisa mengajukan sengketa, dan keputusannya ikut tercatat."],
          ].map(([j, t]) => <li key={j}><h3>{j}</h3><p>{t}</p></li>)}
        </ol>
      </section>

      <section className="bagian kenalan">
        <h2>Kenalan dengan teman-teman JuriChain</h2>
        <div className="kenalan-grid">
          <article className="kenalan-kartu juri">
            <Kilau jumlah={6} />
            <Uli ukuran={150} />
            <h3>Uli si Burung Hantu</h3>
            <p className="kenalan-peran">Maskot juri</p>
            <p>Teliti dan tidak pernah mengintip. Uli menyegel nilai setiap juri sampai tahap penilaian ditutup, lalu mengetuk palunya saat nilai dibuka.</p>
          </article>
          <article className="kenalan-kartu peserta">
            <Kilau jumlah={6} warna="#fff" />
            <Pipit ukuran={140} />
            <h3>Pipit si Peserta</h3>
            <p className="kenalan-peran">Maskot peserta</p>
            <p>Lincah dan penuh semangat. Pipit membawa gulungan karya dengan cap hash merah, tanda karyanya asli dan tidak bisa ditukar.</p>
          </article>
          <article className="kenalan-kartu org">
            <Kilau jumlah={6} />
            <Rangkong ukuran={140} />
            <h3>Kak Rangkong</h3>
            <p className="kenalan-peran">Maskot penyelenggara</p>
            <p>Burung rangkong dari hutan Indonesia yang rapi mencatat. Kak Rangkong memegang papan jalan berisi aturan, juri, dan jadwal lomba.</p>
          </article>
        </div>
      </section>

      <section className="bagian">
        <div className="bagian-kepala">
          <h2>Lomba yang sedang berjalan</h2>
          <Link to="/lomba" className="tautan">Semua lomba</Link>
        </div>
        {aktif.length ? <DaftarBaris list={aktif} /> : <Kosong judul="Belum ada lomba yang berjalan" />}
      </section>

      <section className="bagian peran-grid">
        {[
          [Gavel, "Penyelenggara", "Buat lomba, atur kriteria dan bobot, tetapkan juri, dan pindahkan tahap lomba. Semua langkah tercatat di riwayat publik."],
          [Users, "Juri", "Nilai setiap karya per kriteria dari lembar penilaian. Nilai disegel sampai tahap commit ditutup, lalu dibuka dengan satu klik."],
          [UserRound, "Peserta", "Kumpulkan karya, pantau tahap lomba, lihat skor dari tiap juri, dan ajukan sengketa jika ada keberatan."],
        ].map(([Ikon, j, t]) => (
          <div key={j} className="peran-item">
            <Ikon size={22} />
            <h3>{j}</h3>
            <p>{t}</p>
          </div>
        ))}
        <div className="peran-cta">
          <p>Akun demo untuk setiap peran tersedia di halaman masuk.</p>
          <Link to="/masuk" className="tombol utama">Masuk ke portal</Link>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Daftar lomba */

function DaftarBaris({ list }) {
  return (
    <ul className="daftar-lomba">
      {list.map((l) => (
        <li key={l.no}>
          <Link to={`/lomba/${l.no}`} className="baris-lomba">
            <div className="bl-utama">
              <span className="bl-kategori">{l.kategori}</span>
              <span className="bl-nama">{l.nama}</span>
              <span className="bl-ringkas">{l.ringkasan}</span>
            </div>
            <div className="bl-meta">
              <StatusBadge status={l.status} />
              <span>{l.karya.length} karya, {l.juri.length} juri</span>
              <span className="redup">{l.status <= 1 ? `Pendaftaran sampai ${fmtTanggal(l.batasPendaftaran)}` : `Pengumuman ${fmtTanggal(l.tanggalPengumuman)}`}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DaftarLomba() {
  const { data } = useStore();
  const [filter, setFilter] = useState("semua");
  if (!data) return <Memuat />;
  const grup = {
    semua: data.lomba,
    buka: data.lomba.filter((l) => l.status === 1),
    nilai: data.lomba.filter((l) => l.status === 2 || l.status === 3),
    selesai: data.lomba.filter((l) => l.status >= 4),
    siap: data.lomba.filter((l) => l.status === 0),
  };
  return (
    <div className="halaman">
      <header className="kepala-halaman">
        <h1>Lomba</h1>
        <p>Semua lomba yang tercatat di kontrak JuriChain, beserta tahapnya saat ini.</p>
      </header>
      <Tabs
        aktif={filter}
        onPilih={setFilter}
        tabs={[
          { id: "semua", label: "Semua", jumlah: grup.semua.length },
          { id: "buka", label: "Pendaftaran dibuka", jumlah: grup.buka.length },
          { id: "nilai", label: "Sedang dinilai", jumlah: grup.nilai.length },
          { id: "selesai", label: "Selesai", jumlah: grup.selesai.length },
          { id: "siap", label: "Persiapan", jumlah: grup.siap.length },
        ]}
      />
      {grup[filter].length ? <DaftarBaris list={grup[filter]} /> : <Kosong judul="Tidak ada lomba di kelompok ini" />}
    </div>
  );
}

/* ------------------------------------------------------------------ Detail lomba */

export function DetailLomba({ id, tab = "ringkasan" }) {
  const { data, sesi } = useStore();
  if (!data) return <Memuat />;
  const l = data.lomba.find((x) => x.no === Number(id));
  if (!l) return <div className="halaman"><Kosong judul="Lomba tidak ditemukan" aksi={<Link to="/lomba" className="tombol">Kembali ke daftar lomba</Link>} /></div>;
  const pilih = (t) => { window.location.hash = `/lomba/${l.no}${t === "ringkasan" ? "" : "/" + t}`; };
  const hadiah = l.hadiah ? l.hadiah.split("\n").filter(Boolean) : [];
  const aturanCocok = l.hashAturan === ZERO || hashTeks(l.aturan) === l.hashAturan;

  return (
    <div className="halaman">
      <nav className="remah" aria-label="Lokasi"><Link to="/lomba">Lomba</Link> / <span>{l.kategori}</span></nav>
      <header className="kepala-lomba">
        <div>
          <h1>{l.nama}</h1>
          <p className="kepala-ringkas">{l.ringkasan}</p>
          <div className="kepala-meta">
            <StatusBadge status={l.status} />
            <span>Diselenggarakan oleh</span> <Orang alamat={l.penyelenggara} kecil />
          </div>
        </div>
        <div className="kepala-aksi">
          {l.status === 1 && <Link to={sesi ? `/portal/lomba/${l.no}` : "/masuk"} className="tombol utama">Ikuti lomba</Link>}
          {sesi && <Link to={`/portal/lomba/${l.no}`} className="tombol">Buka di portal</Link>}
        </div>
      </header>
      <Tahapan status={l.status} />
      <p className="ket-tahap">{STATUS_KET[l.status]}</p>

      <Tabs
        aktif={tab}
        onPilih={pilih}
        tabs={[
          { id: "ringkasan", label: "Ringkasan" },
          { id: "aturan", label: "Aturan" },
          { id: "hasil", label: l.status >= 4 ? "Hasil" : "Karya", jumlah: l.karya.length },
          { id: "verifikasi", label: "Verifikasi berkas" },
          { id: "riwayat", label: "Riwayat on-chain" },
        ]}
      />

      {tab === "ringkasan" && (
        <div className="dua-kolom">
          <div>
            <InfoLomba l={l} />
            <h2 className="sub">Kriteria penilaian</h2>
            <Kriteria l={l} />
            <h2 className="sub">Hadiah</h2>
            {hadiah.length ? <ul className="daftar-hadiah">{hadiah.map((h) => <li key={h}>{h}</li>)}</ul> : <p className="redup">Belum diumumkan.</p>}
          </div>
          <aside>
            <h2 className="sub">Dewan juri</h2>
            {l.juri.length ? <ul className="daftar-orang">{l.juri.map((j) => <li key={j}><Orang alamat={j} tanpaAlamat /></li>)}</ul> : <p className="redup">Juri belum ditetapkan.</p>}
            {l.status >= 4 && l.karya.some((k) => k.sah) && (
              <>
                <h2 className="sub">Juara</h2>
                <ol className="podium">
                  {peringkat(l.karya).filter((k) => k.peringkat && k.peringkat <= 3).map((k) => (
                    <li key={k.no}><span className={`medali m${k.peringkat}`}>{k.peringkat}</span><div><strong>{k.judul}</strong><Orang alamat={k.peserta} kecil /></div><span className="skor">{fmtNilai(k.rata)}</span></li>
                  ))}
                </ol>
              </>
            )}
          </aside>
        </div>
      )}

      {tab === "aturan" && (
        <div className="dua-kolom aturan-layout">
          <article className="dokumen"><Markdown teks={l.aturan || "Aturan belum ditulis."} /></article>
          <aside className="kotak-hash">
            <h2 className="sub">Sidik jari aturan</h2>
            {l.hashAturan === ZERO ? (
              <p>Aturan masih bisa diubah penyelenggara. Hash akan dikunci saat pendaftaran dibuka.</p>
            ) : (
              <>
                <p>Hash keccak256 aturan dikunci di blockchain saat pendaftaran dibuka.</p>
                <Hash v={l.hashAturan} n={14} label="Hash aturan" />
                <p className={aturanCocok ? "ok-teks" : "galat-teks"}>
                  {aturanCocok ? "Teks aturan di halaman ini cocok dengan hash yang dikunci." : "Teks aturan tidak cocok dengan hash yang dikunci."}
                </p>
              </>
            )}
          </aside>
        </div>
      )}

      {tab === "hasil" && <PapanPeringkat l={l} />}
      {tab === "verifikasi" && <VerifikasiBerkas l={l} />}
      {tab === "riwayat" && <Riwayat idLomba={l.no} />}
    </div>
  );
}

/* ------------------------------------------------------------------ Tentang */

const TIM = [
  ["Elsa Melisa Silaen", "103062300075", "Koordinator dan arsitek desentralisasi"],
  ["Muhammad Farid Irham", "103062300040", "Anggota"],
  ["Azka Dhaffinanda Rahman", "103062300106", "Anggota"],
  ["Patrick Nicholas Hasiholan Sinaga", "103062330105", "Anggota"],
  ["Adha Rahmadani Putra", "103062300073", "Analis model bisnis dan token"],
  ["Naufal Saefullah Yusuf", "103062300091", "Anggota"],
];

export function Tentang() {
  return (
    <div className="halaman sempit">
      <header className="kepala-halaman">
        <h1>Tentang JuriChain</h1>
        <p>Tugas besar mata kuliah CTJ483 Pengembangan Aplikasi Blockchain, Program Studi S1 Teknologi Informasi, Telkom University Jakarta.</p>
      </header>
      <article className="dokumen">
        <h3>Masalah yang diselesaikan</h3>
        <p>Pada lomba konvensional, nilai juri dikumpulkan panitia di lembar kertas atau spreadsheet. Peserta tidak bisa memastikan nilai tidak diubah setelah dikumpulkan, juri bisa terpengaruh nilai juri lain, dan aturan bisa diganti di tengah lomba tanpa jejak.</p>
        <h3>Pendekatan</h3>
        <p>JuriChain memindahkan bagian yang perlu dipercaya ke smart contract: aturan yang dikunci dengan hash, daftar juri, sidik jari berkas karya, nilai juri dengan skema commit-reveal, perhitungan skor, dan catatan sengketa. Berkas karya tetap disimpan di luar blockchain, cukup tautan dan hash-nya yang dicatat.</p>
        <h3>Teknologi</h3>
        <ul>
          <li>Smart contract Solidity 0.8.24, diuji dengan Hardhat (8 unit test).</li>
          <li>Dua mode jaringan: Ethereum lokal Hardhat untuk demo cepat dengan akun bawaan, dan testnet publik (Ethereum Sepolia atau Base Sepolia, L2) dengan MetaMask yang transaksinya bisa diperiksa di Etherscan atau BaseScan.</li>
          <li>Portal web React dan Vite, terhubung ke blockchain dengan pustaka viem.</li>
          <li>Hash keccak256 untuk commit nilai, aturan, dan berkas karya. Tanda tangan transaksi ECDSA secp256k1.</li>
          <li>Tanpa token. Biaya yang muncul hanya gas transaksi.</li>
        </ul>
      </article>
      <h2 className="sub">Kelompok 3</h2>
      <ul className="tim">
        {TIM.map(([n, nim, r]) => <li key={nim}><strong>{n}</strong><span>{nim}</span><span className="redup">{r}</span></li>)}
      </ul>
      <p className="redup kecil">Nama penyelenggara, juri, dan peserta pada data contoh adalah tokoh fiktif.</p>
    </div>
  );
}

export function TautanLuar({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer" className="tautan">{children} <ExternalLink size={13} /></a>;
}

export { Segel };
