// Data contoh untuk demo. Semua nama orang dan organisasi di sini fiktif.

const PROFIL = [
  ["Panitia Festival Inovasi Mahasiswa", "Himpunan Mahasiswa Teknologi Informasi"],
  ["Dr. Rina Kartika, M.Kom.", "Dosen Interaksi Manusia dan Komputer"],
  ["Bagas Pratama, M.Ds.", "Praktisi Desain Grafis"],
  ["Sinta Maharani, S.Sn.", "Ilustrator dan Art Director"],
  ["Ahmad Fauzi", "S1 Teknologi Informasi"],
  ["Nadia Putri", "S1 Sistem Informasi"],
  ["Kevin Wijaya", "S1 Desain Komunikasi Visual"],
  ["Larasati Dewi", "S1 Informatika"],
];

function aturan({ nama, syaratKarya, kriteria, kuorum, jumlahJuri, hadiah }) {
  return `## Ketentuan umum
1. Lomba terbuka untuk mahasiswa aktif jenjang D3, D4, atau S1 dari perguruan tinggi mana pun di Indonesia.
2. Peserta mendaftar secara individu dan hanya boleh mengumpulkan satu karya.
3. Penyelenggara dan juri tidak boleh menjadi peserta. Sistem menolak pengumpulan karya dari akun mereka.
4. Dengan mengumpulkan karya, peserta menyatakan telah membaca dan menyetujui seluruh aturan ini.

## Ketentuan karya
${syaratKarya.map((s, i) => `${i + 1}. ${s}`).join("\n")}
${syaratKarya.length + 1}. Karya harus orisinal, belum pernah dipublikasikan, dan belum pernah menang di lomba lain.
${syaratKarya.length + 2}. Peserta mencantumkan tautan berkas yang bisa diakses juri. Hash berkas dicatat di blockchain sebagai bukti bahwa berkas tidak diubah setelah dikumpulkan.

## Penilaian
1. Penilaian dilakukan oleh ${jumlahJuri} juri yang ditetapkan penyelenggara sebelum pendaftaran dibuka.
2. Kriteria dan bobot penilaian:
${kriteria.map(([k, b]) => `   - ${k}: ${b}%`).join("\n")}
3. Setiap juri memberi nilai 0–100 untuk tiap kriteria. Nilai juri adalah jumlah nilai kriteria dikali bobotnya.
4. Penilaian memakai skema commit-reveal. Pada tahap commit, juri hanya mengirim hash nilai sehingga tidak ada juri yang bisa melihat nilai juri lain. Pada tahap reveal, juri membuka nilainya dan sistem mencocokkannya dengan hash tersebut.
5. Skor akhir karya adalah rata-rata nilai juri yang sudah membuka nilainya. Skor dinyatakan sah jika minimal ${kuorum} juri membuka nilai.
6. Peringkat diurutkan dari skor akhir tertinggi. Jika skor sama, karya yang dikumpulkan lebih awal berada di peringkat lebih tinggi.

## Kode etik juri
1. Juri menilai secara independen dan tidak berdiskusi tentang nilai dengan juri lain selama penilaian.
2. Juri yang memiliki hubungan keluarga, akademik langsung, atau kepentingan pribadi dengan peserta wajib melapor kepada penyelenggara.
3. Juri wajib menyimpan cadangan salt penilaian sampai tahap reveal selesai. Nilai yang tidak dibuka tidak dihitung.

## Hadiah
${hadiah.map((h) => `- ${h}`).join("\n")}

## Sengketa
1. Setelah hasil diumumkan, peserta dapat mengajukan sengketa melalui portal dengan menuliskan alasannya.
2. Selama sengketa, status lomba berubah menjadi Sengketa dan tercatat di blockchain.
3. Penyelenggara meninjau sengketa dan menuliskan keputusan. Keputusan penyelenggara bersifat final dan catatannya tersimpan permanen.

## Diskualifikasi
Peserta didiskualifikasi apabila terbukti melakukan plagiarisme, memalsukan identitas, atau berusaha memengaruhi juri. Keputusan diskualifikasi diumumkan melalui catatan sengketa.

Aturan ini dikunci saat pendaftaran ${nama} dibuka. Sidik jari (hash) aturan tercatat di blockchain sehingga siapa pun bisa memeriksa bahwa aturan tidak diubah di tengah lomba.`;
}

const HARI = 24 * 3600;

function lomba(now) {
  return [
    {
      nama: "Lomba Desain Poster Digital 2026",
      kategori: "Desain Grafis",
      ringkasan:
        "Rancang poster digital bertema Teknologi untuk Lingkungan. Poster terbaik akan dipamerkan di Festival Inovasi Mahasiswa dan dipakai sebagai materi kampanye kampus.",
      hadiah: ["Juara 1: Rp3.000.000 dan sertifikat", "Juara 2: Rp2.000.000 dan sertifikat", "Juara 3: Rp1.000.000 dan sertifikat", "Sertifikat finalis untuk seluruh peserta dengan skor sah"],
      kriteria: [["Kreativitas", 40], ["Kesesuaian Tema", 35], ["Teknik Visual", 25]],
      syaratKarya: [
        "Poster berukuran A3 (297 × 420 mm), orientasi potret, resolusi minimal 300 dpi.",
        "Format berkas PNG atau PDF dengan ukuran maksimal 20 MB.",
        "Poster tidak memuat nama atau identitas peserta agar penilaian tetap anonim.",
      ],
      kuorum: 2,
      batas: now + 17 * HARI,
      umum: now + 31 * HARI,
    },
    {
      nama: "Kompetisi Esai Inovasi Blockchain 2026",
      kategori: "Karya Tulis",
      ringkasan:
        "Tulis esai tentang pemanfaatan blockchain untuk layanan publik di Indonesia. Esai terpilih diterbitkan dalam prosiding Festival Inovasi Mahasiswa.",
      hadiah: ["Juara 1: Rp2.500.000 dan sertifikat", "Juara 2: Rp1.500.000 dan sertifikat", "Juara 3: Rp1.000.000 dan sertifikat"],
      kriteria: [["Orisinalitas Gagasan", 35], ["Kedalaman Analisis", 35], ["Kelayakan Solusi", 20], ["Bahasa dan Struktur", 10]],
      syaratKarya: [
        "Esai ditulis dalam bahasa Indonesia, 1.500–2.500 kata, di luar daftar pustaka.",
        "Format PDF, kertas A4, huruf Times New Roman 12, spasi 1,5.",
        "Kutipan memakai gaya APA edisi ke-7 dengan minimal 5 rujukan.",
      ],
      kuorum: 2,
      batas: now - 20 * HARI,
      umum: now - 2 * HARI,
    },
    {
      nama: "Hackathon UI/UX Aplikasi Kampus 2026",
      kategori: "UI/UX",
      ringkasan:
        "Rancang ulang alur pendaftaran mata kuliah di aplikasi kampus agar lebih cepat dan mudah dipakai mahasiswa baru. Karya berupa prototipe interaktif.",
      hadiah: ["Juara 1: Rp3.500.000 dan kesempatan magang", "Juara 2: Rp2.000.000", "Juara 3: Rp1.000.000"],
      kriteria: [["Riset Pengguna", 30], ["Alur dan Kemudahan", 40], ["Kualitas Visual", 30]],
      syaratKarya: [
        "Prototipe dibuat di Figma dan dapat diakses melalui tautan publik.",
        "Sertakan studi kasus singkat (maksimal 10 slide) berisi temuan riset pengguna.",
        "Desain mengikuti pedoman aksesibilitas WCAG 2.1 tingkat AA.",
      ],
      kuorum: 2,
      batas: now + 40 * HARI,
      umum: now + 60 * HARI,
    },
  ].map((l) => ({
    ...l,
    aturan: aturan({ nama: l.nama, syaratKarya: l.syaratKarya, kriteria: l.kriteria, kuorum: l.kuorum, jumlahJuri: 3, hadiah: l.hadiah }),
  }));
}

const KARYA = {
  poster: [
    ["Bumi Hijau di Layar", "Ilustrasi kota yang ditenagai panel surya dan taman vertikal, dengan palet hijau-biru."],
    ["Energi Bersih untuk Kampus", "Infografik poster tentang langkah kecil mahasiswa menghemat energi di kampus."],
    ["Daur Ulang Digital", "Poster tipografi tentang e-waste dan cara mendaur ulang perangkat lama."],
  ],
  esai: [
    ["Blockchain untuk Transparansi Dana Desa", "Mengusulkan pencatatan penyaluran dana desa di blockchain permissioned agar warga bisa menelusuri penggunaannya."],
    ["Sertifikat Tanah Digital Berbasis Blockchain", "Membahas risiko sertifikat ganda dan rancangan registri tanah dengan bukti kepemilikan on-chain."],
    ["Rantai Pasok Bantuan Sosial yang Dapat Diaudit", "Menganalisis kebocoran bansos dan menawarkan pelacakan distribusi berbasis token non-fungible."],
  ],
  // nilai kriteria (0-100) per juri untuk esai yang sudah selesai dinilai
  nilaiEsai: [
    [[88, 85, 80, 90], [84, 86, 78, 85], [90, 87, 82, 88]],
    [[80, 82, 85, 84], [83, 79, 80, 86], [78, 84, 83, 80]],
    [[76, 80, 78, 82], [79, 77, 81, 80], [74, 78, 80, 84]],
  ],
};

module.exports = { PROFIL, lomba, KARYA };
