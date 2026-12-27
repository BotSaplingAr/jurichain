# JuriChain

Portal penjurian lomba yang transparan dengan skema **commit-reveal** di blockchain Ethereum.
Tugas Besar Kelompok 3, CTJ483 Pengembangan Aplikasi Blockchain, Telkom University Jakarta.

Buku panduan lengkap ada di `docs/Buku_Panduan_JuriChain.pdf` (versi Word juga tersedia).

## Cara menjalankan

Butuh Node.js 18 atau lebih baru.

- **macOS:** klik dua kali **Jalankan JuriChain.command**. Pustaka diinstal otomatis saat pertama kali atau setelah ada pembaruan.
- **Semua sistem operasi:**

```bash
npm install      # sekali saja, atau setelah ada pembaruan
npm start        # blockchain lokal + deploy kontrak + data contoh + portal web
npm test         # 8 unit test smart contract
```

Portal terbuka di http://127.0.0.1:5173. Biarkan jendela Terminal terbuka selama dipakai.
Setiap `npm start` memulai blockchain baru dari nol. Jalankan `SEED=0 npm start` untuk mulai tanpa data contoh.

## Akun demo

Kata sandi semua akun demo: `jurichain`

| Nama pengguna | Nama tampilan | Peran |
|---|---|---|
| `panitia` | Panitia Festival Inovasi Mahasiswa | Penyelenggara |
| `rina`, `bagas`, `sinta` | Dr. Rina Kartika, Bagas Pratama, Sinta Maharani | Juri |
| `ahmad`, `nadia`, `kevin`, `laras` | Ahmad Fauzi, Nadia Putri, Kevin Wijaya, Larasati Dewi | Peserta |

Akun baru bisa dibuat di halaman **Daftar**. Semua nama pada data contoh fiktif.

## Isi portal

- **Maskot bergerak:** Uli si Burung Hantu (juri), Pipit (peserta), dan Kak Rangkong (penyelenggara), digambar sebagai SVG dengan animasi CSS.
- **Halaman masuk dua sisi:** Ruang Juri di kiri, Ruang Peserta di kanan, penyelenggara di pita bawah.
- **Kalender dan pengingat:** kalender bulanan dari tanggal on-chain, pengingat pribadi dengan notifikasi browser, lonceng agenda 30 hari, hitung mundur, dan ekspor .ics ke Google/Apple Calendar.

- **Halaman publik:** beranda dengan lembar nilai tersegel, daftar lomba, detail lomba (ringkasan, aturan dengan hash yang dikunci, hasil, verifikasi berkas, riwayat on-chain), panduan, tentang.
- **Portal penyelenggara:** buat lomba (kriteria dan bobot, aturan, hadiah, jadwal), tetapkan juri, pindahkan tahap dengan daftar syarat, putuskan sengketa.
- **Portal juri:** lembar penilaian per kriteria, kirim nilai tersegel, cadangkan dan pulihkan salt, buka nilai satu per satu atau sekaligus.
- **Portal peserta:** kumpulkan karya dengan hash berkas, pantau penilaian, lihat skor dan peringkat, ajukan sengketa.

## Data contoh

| Lomba | Tahap awal | Kegunaan |
|---|---|---|
| Lomba Desain Poster Digital 2026 | Pendaftaran, 3 juri, 3 karya | Demo utama alur penilaian |
| Kompetisi Esai Inovasi Blockchain 2026 | Diumumkan | Contoh hasil dan riwayat lengkap |
| Hackathon UI/UX Aplikasi Kampus 2026 | Persiapan, 1 juri | Demo menetapkan juri |

## Skenario demo singkat

1. Masuk sebagai `panitia` → Lomba Desain Poster → **Tutup pendaftaran dan mulai penilaian**.
2. Masuk sebagai `rina`, `bagas`, `sinta` → isi nilai tiap kriteria → **Kirim nilai tersegel**. Di halaman publik nilai tampil sebagai gembok.
3. `panitia` → **Tutup penilaian dan buka nilai**.
4. Setiap juri → **Buka semua nilai**.
5. `panitia` → **Umumkan hasil**. Peringkat dan skor tampil.
6. Opsional: `nadia` → **Ajukan sengketa**, lalu `panitia` → **Putuskan sengketa**.

## Struktur folder

```
contracts/JuriChain.sol      smart contract
test/JuriChain.test.js       unit test
scripts/deploy.js            deploy + data contoh, menulis web/src/contract.json
scripts/data-contoh.js       profil, lomba, aturan, dan karya contoh
web/src/pages/               halaman publik, masuk/daftar, portal, panduan
web/src/chain.js             koneksi blockchain (viem), hash commit, salt
web/src/akun.js              akun portal dan sesi
docs/                        buku panduan PDF dan Word
```

Teknologi: Solidity 0.8.24, Hardhat, React 18, Vite 5, viem, MetaMask (opsional). Tanpa token.

## Mode testnet publik (Sepolia + MetaMask)

Klik dua kali **Jalankan JuriChain Testnet.command** (atau `npm run testnet`). Portal terhubung ke jaringan Sepolia,
login memakai MetaMask, dan kontrak dipasang langsung dari browser di halaman **Pasang kontrak** (`#/pasang`),
jadi private key tidak pernah ditulis ke file. Alamat kontrak tersimpan di `web/src/sepolia.json`.
Langkah lengkap ada di `docs/Panduan_Testnet_Sepolia.md`.

## Mode Base Sepolia (testnet Layer 2)

Klik dua kali **Jalankan JuriChain Base.command** (atau `npm run base`). Sama seperti mode Sepolia, tetapi di jaringan Base Sepolia
(chain ID 84532, explorer sepolia.basescan.org). Alamat kontrak tersimpan di `web/src/base-sepolia.json`.
Langkah lengkap: `docs/Panduan_Base_Sepolia.md`.
