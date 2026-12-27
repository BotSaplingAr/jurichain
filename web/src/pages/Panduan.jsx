import React from "react";
import { AKUN_DEMO, PERAN_LABEL, SANDI_DEMO } from "../akun.js";
import { Link } from "../ui.jsx";

const BAB = [
  {
    id: "mulai",
    judul: "Memulai",
    isi: (
      <>
        <p>JuriChain dipakai oleh tiga peran. Setiap orang masuk dengan akunnya sendiri, dan setiap aksi dikirim sebagai transaksi yang ditandatangani dompet akun tersebut.</p>
        <table className="tabel ringkas">
          <thead><tr><th>Peran</th><th>Yang dilakukan</th></tr></thead>
          <tbody>
            <tr><td>Penyelenggara</td><td>Membuat lomba, menulis aturan, menetapkan juri, memindahkan tahap, memutuskan sengketa.</td></tr>
            <tr><td>Juri</td><td>Menilai karya per kriteria, mengirim nilai tersegel, lalu membuka nilai.</td></tr>
            <tr><td>Peserta</td><td>Mengumpulkan karya, memantau penilaian, melihat skor, mengajukan sengketa.</td></tr>
          </tbody>
        </table>
        <p>Untuk masuk, buka <Link to="/masuk" className="tautan">halaman masuk</Link> dan pilih salah satu akun demo. Kata sandi semua akun demo adalah <code>{SANDI_DEMO}</code>.</p>
        <table className="tabel ringkas">
          <thead><tr><th>Nama pengguna</th><th>Peran</th></tr></thead>
          <tbody>{AKUN_DEMO.map((a) => <tr key={a.username}><td><code>{a.username}</code></td><td>{PERAN_LABEL[a.peran]}</td></tr>)}</tbody>
        </table>
      </>
    ),
  },
  {
    id: "tahap",
    judul: "Tahapan lomba",
    isi: (
      <ol>
        <li><strong>Persiapan.</strong> Penyelenggara menulis aturan dan menetapkan juri. Lomba belum terlihat bisa diikuti.</li>
        <li><strong>Pendaftaran.</strong> Aturan dikunci dengan hash. Peserta mengumpulkan karya.</li>
        <li><strong>Penilaian tertutup.</strong> Juri mengirim nilai dalam bentuk hash. Tidak ada yang bisa melihat angkanya.</li>
        <li><strong>Pembukaan nilai.</strong> Juri membuka nilainya. Kontrak menolak nilai yang tidak cocok dengan hash.</li>
        <li><strong>Diumumkan.</strong> Skor akhir dan peringkat terbuka. Peserta bisa mengajukan sengketa, yang mengubah status menjadi <em>Sengketa</em> sampai penyelenggara memutuskan.</li>
      </ol>
    ),
  },
  {
    id: "penyelenggara",
    judul: "Panduan penyelenggara",
    isi: (
      <ol>
        <li>Masuk sebagai <code>panitia</code>, lalu pilih <strong>Buat lomba</strong> di menu portal.</li>
        <li>Isi nama, kategori, ringkasan, jadwal, kuorum, kriteria dan bobot (total harus 100%), serta hadiah.</li>
        <li>Klik <strong>Isi dengan templat</strong> untuk membuat draf aturan, sesuaikan, lalu klik <strong>Buat lomba</strong>.</li>
        <li>Di halaman lomba, tetapkan juri dari daftar akun atau tempel alamat dompet. Jumlah juri minimal sama dengan kuorum.</li>
        <li>Klik <strong>Buka pendaftaran</strong>. Aturan terkunci dan juri tidak bisa ditambah lagi.</li>
        <li>Setelah batas pendaftaran, klik <strong>Tutup pendaftaran dan mulai penilaian</strong>.</li>
        <li>Pantau progres di tabel penilaian. Setelah semua juri mengirim nilai, klik <strong>Tutup penilaian dan buka nilai</strong>.</li>
        <li>Setelah nilai dibuka, klik <strong>Umumkan hasil</strong>.</li>
        <li>Jika ada sengketa, tulis keputusan di kolom yang muncul lalu klik <strong>Putuskan sengketa</strong>.</li>
      </ol>
    ),
  },
  {
    id: "juri",
    judul: "Panduan juri",
    isi: (
      <ol>
        <li>Masuk sebagai juri, misalnya <code>rina</code>. Dasbor menampilkan lomba yang perlu dinilai.</li>
        <li>Buka lomba, lalu isi nilai 0–100 untuk setiap kriteria di <strong>Lembar penilaian</strong>. Nilai akhir Anda dihitung otomatis dari bobot.</li>
        <li>Klik <strong>Kirim nilai tersegel</strong>. Yang dikirim hanya hash, kode rahasianya (salt) tersimpan di browser Anda.</li>
        <li>Klik <strong>Unduh cadangan</strong> setelah selesai menilai. Tanpa salt, nilai tidak bisa dibuka.</li>
        <li>Saat tahap pembukaan nilai, klik <strong>Buka nilai</strong> pada setiap karya, atau <strong>Buka semua nilai</strong>.</li>
        <li>Jika berganti browser atau perangkat, klik <strong>Pulihkan</strong> dan pilih berkas cadangan.</li>
      </ol>
    ),
  },
  {
    id: "peserta",
    judul: "Panduan peserta",
    isi: (
      <ol>
        <li>Masuk sebagai peserta, misalnya <code>laras</code>, atau <Link to="/daftar" className="tautan">buat akun baru</Link>.</li>
        <li>Pilih lomba yang membuka pendaftaran dari dasbor.</li>
        <li>Isi judul, deskripsi, dan tautan berkas. Pilih berkas karya agar hash-nya tercatat sebagai bukti keaslian.</li>
        <li>Centang persetujuan aturan, lalu klik <strong>Kumpulkan karya</strong>.</li>
        <li>Selama penilaian, ikon gembok menunjukkan juri sudah menilai tetapi nilainya masih tersegel.</li>
        <li>Setelah diumumkan, lihat skor dari tiap juri dan peringkat Anda. Jika ada keberatan, isi kolom <strong>Ajukan sengketa</strong>.</li>
      </ol>
    ),
  },
  {
    id: "faq",
    judul: "Pertanyaan umum",
    isi: (
      <dl className="faq">
        <dt>Apakah JuriChain memakai token?</dt>
        <dd>Tidak. Biaya yang muncul hanya gas transaksi. Di jaringan lokal, saldo ETH-nya palsu.</dd>
        <dt>Di mana berkas karya disimpan?</dt>
        <dd>Di luar blockchain, misalnya Google Drive atau IPFS. Yang dicatat di blockchain adalah tautan dan hash berkasnya.</dd>
        <dt>Kenapa juri tidak bisa langsung mengirim nilai?</dt>
        <dd>Kalau nilai langsung terlihat, juri yang menilai belakangan bisa terpengaruh nilai juri lain. Skema commit-reveal membuat semua nilai baru terlihat setelah semua juri selesai.</dd>
        <dt>Bagaimana kalau juri lupa membuka nilai?</dt>
        <dd>Nilainya tidak dihitung. Skor karya tetap sah selama jumlah juri yang membuka nilai memenuhi kuorum.</dd>
        <dt>Apakah penyelenggara bisa mengubah nilai?</dt>
        <dd>Tidak. Tidak ada fungsi di kontrak untuk mengubah nilai yang sudah dibuka, dan skor dihitung oleh kontrak.</dd>
      </dl>
    ),
  },
];

export function Panduan() {
  return (
    <div className="halaman panduan">
      <aside className="toc" aria-label="Daftar isi">
        <p className="toc-judul">Panduan</p>
        <ol>{BAB.map((b) => <li key={b.id}><a href={`#/panduan`} onClick={(e) => { e.preventDefault(); document.getElementById(b.id)?.scrollIntoView({ behavior: "smooth" }); }}>{b.judul}</a></li>)}</ol>
      </aside>
      <div className="dokumen">
        <header className="kepala-halaman">
          <h1>Panduan penggunaan</h1>
          <p>Langkah-langkah memakai portal JuriChain untuk setiap peran. Buku panduan lengkap dalam format PDF tersedia di folder project.</p>
        </header>
        {BAB.map((b) => <section key={b.id} id={b.id}><h2>{b.judul}</h2>{b.isi}</section>)}
      </div>
    </div>
  );
}
