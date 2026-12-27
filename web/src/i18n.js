// Bahasa Indonesia / English. Teks antarmuka ditulis dalam bahasa Indonesia di komponen;
// saat bahasa Inggris dipilih, penerjemah ini mengganti teks yang tampil memakai kamus di bawah.
// Isi yang tersimpan di blockchain (nama lomba, aturan, profil) tidak diterjemahkan.

const KUNCI = "jurichain:bahasa";
export const bahasa = () => { try { return localStorage.getItem(KUNCI) === "en" ? "en" : "id"; } catch { return "id"; } };
export const lokal = () => (bahasa() === "en" ? "en-GB" : "id-ID");
export function aturBahasa(b) {
  try { localStorage.setItem(KUNCI, b); } catch {}
  document.documentElement.lang = b;
  terapkan();
}

const EN = {
  // ---- tambahan
  "Halo,": "Hi,", "karya,": "entries,", "juri": "judges", "dari": "of", "ke": "to", "untuk karya #": "for entry #", "Karya #": "Entry #",
  "belum menilai": "not scored yet", "belum dibuka": "not revealed yet", "Peran Anda:": "Your role:", "Langkah ini tidak bisa dibatalkan.": "This step can't be undone.",
  "tutup pendaftaran dan mulai penilaian": "close registration and start judging", "buka pendaftaran": "open registration", "tutup penilaian dan buka nilai": "close judging and reveal scores",
  "umumkan hasil": "announce results", ". Jangan sampai terlewat!": ". Don't miss it!", "Penilaian selesai. Hasil sudah diumumkan": "Judging finished. Results are announced",
  ". Skor akhir karya:": ". Entry's final score:",
  "Selama penilaian, yang tersimpan di blockchain hanya sidik jari (hash) nilai. Tidak ada yang bisa membaca angkanya.": "During judging, only a fingerprint (hash) of each score is on-chain. Nobody can read the numbers.",
  "Peserta mengumpulkan karya. Hash berkas dicatat di blockchain.": "Participants submit entries. File hashes are recorded on-chain.",
  "Buat lomba, atur kriteria dan bobot, tetapkan juri, dan pindahkan tahap lomba. Semua langkah tercatat di riwayat publik.": "Create competitions, set criteria and weights, assign judges and move stages. Every step is in the public history.",
  "Nilai setiap karya per kriteria dari lembar penilaian. Nilai disegel sampai tahap commit ditutup, lalu dibuka dengan satu klik.": "Score each entry per criterion on the scoring sheet. Scores stay sealed until the commit stage closes, then you reveal them in one click.",
  "Kumpulkan karya, pantau tahap lomba, lihat skor dari tiap juri, dan ajukan sengketa jika ada keberatan.": "Submit your entry, follow the stages, see each judge's score, and file a dispute if you object.",
  "Ikon gembok berarti juri sudah mengirim hash nilai, tetapi nilainya belum dibuka. Skor sah jika minimal": "A lock means the judge sent a score hash that isn't revealed yet. A score is valid if at least",
  "juri membuka nilai. Jika skor sama, karya yang dikumpulkan lebih awal berada di atas.": "judges reveal. On a tie, the entry submitted earlier ranks higher.",
  "Yang dilakukan": "What they do", "Untuk masuk, buka": "To sign in, open", "halaman masuk": "the sign-in page",
  "dan pilih salah satu akun demo. Kata sandi semua akun demo adalah": "and pick a demo account. Every demo account's password is",
  "Penyelenggara menulis aturan dan menetapkan juri. Lomba belum terlihat bisa diikuti.": "The organizer writes rules and assigns judges. The competition isn't open to join yet.",
  "Aturan dikunci dengan hash. Peserta mengumpulkan karya.": "Rules are hash-locked. Participants submit entries.",
  "Juri mengirim nilai dalam bentuk hash. Tidak ada yang bisa melihat angkanya.": "Judges send scores as hashes. Nobody can see the numbers.",
  "Juri membuka nilainya. Kontrak menolak nilai yang tidak cocok dengan hash.": "Judges reveal their scores. The contract rejects scores that don't match the hash.",
  "Skor akhir dan peringkat terbuka. Peserta bisa mengajukan sengketa, yang mengubah status menjadi": "Final scores and rankings are public. Participants can file a dispute, which changes the status to",
  "sampai penyelenggara memutuskan.": "until the organizer decides.", "Masuk sebagai": "Sign in as", ", lalu pilih": ", then choose", "di menu portal.": "in the portal menu.",
  "Isi nama, kategori, ringkasan, jadwal, kuorum, kriteria dan bobot (total harus 100%), serta hadiah.": "Fill in the name, category, summary, schedule, quorum, criteria and weights (must total 100%), and prizes.",
  "untuk membuat draf aturan, sesuaikan, lalu klik": "to draft the rules, adjust them, then click",
  "Di halaman lomba, tetapkan juri dari daftar akun atau tempel alamat dompet. Jumlah juri minimal sama dengan kuorum.": "On the competition page, assign judges from the account list or paste a wallet address. You need at least as many judges as the quorum.",
  ". Aturan terkunci dan juri tidak bisa ditambah lagi.": ". The rules lock and no more judges can be added.", "Setelah batas pendaftaran, klik": "After the registration deadline, click",
  "Pantau progres di tabel penilaian. Setelah semua juri mengirim nilai, klik": "Watch progress in the judging table. Once every judge has sent scores, click",
  "Setelah nilai dibuka, klik": "After scores are revealed, click", "Jika ada sengketa, tulis keputusan di kolom yang muncul lalu klik": "If there's a dispute, write your decision in the box that appears, then click",
  "Masuk sebagai juri, misalnya": "Sign in as a judge, for example", ". Dasbor menampilkan lomba yang perlu dinilai.": ". The dashboard shows what needs scoring.",
  "Buka lomba, lalu isi nilai 0–100 untuk setiap kriteria di": "Open the competition and enter 0–100 for each criterion in the",
  ". Nilai akhir Anda dihitung otomatis dari bobot.": ". Your final score is computed from the weights.",
  ". Yang dikirim hanya hash, kode rahasianya (salt) tersimpan di browser Anda.": ". Only the hash is sent; the secret code (salt) stays in your browser.",
  "setelah selesai menilai. Tanpa salt, nilai tidak bisa dibuka.": "when you finish scoring. Without the salt, scores can't be revealed.",
  "Saat tahap pembukaan nilai, klik": "During the reveal stage, click", "pada setiap karya, atau": "on each entry, or", "Jika berganti browser atau perangkat, klik": "If you switch browser or device, click",
  "dan pilih berkas cadangan.": "and choose the backup file.", "Masuk sebagai peserta, misalnya": "Sign in as a participant, for example", ", atau": ", or",
  "Isi judul, deskripsi, dan tautan berkas. Pilih berkas karya agar hash-nya tercatat sebagai bukti keaslian.": "Fill in the title, description and file link. Choose the file so its hash is recorded as proof of originality.",
  "Centang persetujuan aturan, lalu klik": "Tick the rules agreement, then click",
  "Setelah diumumkan, lihat skor dari tiap juri dan peringkat Anda. Jika ada keberatan, isi kolom": "After the announcement, see each judge's score and your rank. If you object, fill in",
  "Portal sedang berjalan di jaringan lokal Hardhat. Kontrak sudah dipasang otomatis saat": "The portal is running on the local Hardhat network. The contract was deployed automatically by",
  ". Untuk memasang di testnet publik, jalankan": ". To deploy on a public testnet, run", "(Base Sepolia) atau": "(Base Sepolia) or",
  "Penyelenggara menyusun aturan dan menetapkan juri.": "The organizer drafts the rules and assigns judges.",
  "Klik": "Click", ", lalu": ", then", "(atau": "(or", "Penilaian dimulai": "Judging starts", "Tenggat terdekat": "Next deadline",

  // ---- navigasi & umum
  "Lomba": "Competitions", "Kalender": "Calendar", "Panduan": "Guide", "Tentang": "About", "Masuk": "Sign in", "Portal saya": "My portal",
  "Lompat ke konten": "Skip to content", "Terputus": "Disconnected", "Keluar": "Sign out", "Dasbor": "Dashboard", "Buat lomba": "Create competition",
  "Profil": "Profile", "Lomba saya": "My competitions", "Belum ada": "None yet", "Navigasi portal": "Portal navigation", "Batal": "Cancel", "Tutup": "Close",
  "Hapus": "Delete", "Semua": "All", "Selesai": "Done", "Lanjutkan?": "Continue?", "Catatan": "Notes", "Jam": "Time", "Lokasi": "Location", "Peran": "Role",
  "Penjurian lomba yang bisa diperiksa siapa saja.": "Competition judging anyone can verify.",
  "Tugas besar Kelompok 3, CTJ483 Pengembangan Aplikasi Blockchain": "Group 3 final project, CTJ483 Blockchain Application Development",
  "S1 Teknologi Informasi, Telkom University Jakarta": "B.Sc. Information Technology, Telkom University Jakarta",
  "Jaringan lokal Hardhat, chain ID 31337": "Local Hardhat network, chain ID 31337",
  "Halaman tidak ditemukan": "Page not found", "Kembali ke beranda": "Back to home",
  "Memuat data dari blockchain…": "Loading data from the blockchain…",
  "Mode gelap": "Dark mode", "Mode terang": "Light mode", "Bahasa": "Language",

  // ---- status & tahap
  "Persiapan": "Preparation", "Pendaftaran": "Registration", "Penilaian tertutup": "Sealed judging", "Pembukaan nilai": "Score reveal",
  "Diumumkan": "Announced", "Sengketa": "Dispute", "Persiapan.": "Preparation.", "Pendaftaran.": "Registration.", "Penilaian tertutup.": "Sealed judging.",
  "Pembukaan nilai.": "Score reveal.", "Diumumkan.": "Announced.", "Tahapan lomba": "Competition stages", "Sedang dinilai": "Being judged",
  "Penyelenggara": "Organizer", "Juri": "Judge", "Peserta": "Participant", "Calon peserta": "Prospective participant",

  // ---- beranda
  "Nilai juri disegel sampai penilaian ditutup.": "Judges' scores stay sealed until judging closes.",
  "JuriChain mencatat penjurian lomba di blockchain Ethereum. Juri tidak bisa saling melihat nilai, panitia tidak bisa mengubah hasil, dan peserta bisa memeriksa setiap angka sendiri.":
    "JuriChain records competition judging on the Ethereum blockchain. Judges can't see each other's scores, organizers can't change results, and participants can check every number themselves.",
  "Lihat lomba": "View competitions", "Masuk ke portal": "Go to portal", "Buka segel": "Unseal", "Tutup segel": "Seal again",
  "Lembar nilai": "Score sheet", "Tenggat terdekat": "Next deadline", "Statistik on-chain": "On-chain statistics", "Cara penjurian berjalan": "How judging works",
  "lomba tercatat": "competitions recorded", "karya dikumpulkan": "entries submitted", "nilai tersegel dikirim": "sealed scores sent", "transaksi on-chain": "on-chain transactions",
  "Penyelenggara menulis aturan, kriteria, dan bobot penilaian, lalu menetapkan juri. Aturan dikunci saat pendaftaran dibuka.":
    "The organizer writes the rules, criteria and weights, then assigns judges. The rules are locked when registration opens.",
  "Peserta masuk ke portal dan mengumpulkan karya. Sidik jari berkasnya dicatat sehingga berkas tidak bisa ditukar.":
    "Participants sign in and submit their entries. Each file's fingerprint is recorded so it can't be swapped.",
  "Juri mengisi nilai per kriteria. Yang dikirim ke blockchain hanya hash dari nilai dan kode rahasia (salt).":
    "Judges score each criterion. Only a hash of the score and a secret code (salt) goes on-chain.",
  "Juri membuka nilai. Kontrak menolak nilai yang tidak cocok dengan hash, jadi juri tidak bisa mengganti nilai diam-diam.":
    "Judges reveal their scores. The contract rejects any score that doesn't match its hash, so nobody can quietly change a score.",
  "Skor akhir dihitung otomatis dari rata-rata juri. Peserta bisa mengajukan sengketa, dan keputusannya ikut tercatat.":
    "The final score is the judges' average, computed automatically. Participants can file a dispute, and the decision is recorded too.",
  "Pengumuman": "Announcement", "Penilaian": "Judging", "Lomba yang sedang berjalan": "Running competitions", "Semua lomba": "All competitions",
  "Belum ada lomba yang berjalan": "No competitions running yet", "Kenalan dengan teman-teman JuriChain": "Meet the JuriChain friends",
  "Uli si Burung Hantu": "Uli the Owl", "Pipit si Peserta": "Pipit the Participant", "Kak Rangkong": "Big Bro Hornbill",
  "Maskot juri": "Judge mascot", "Maskot peserta": "Participant mascot", "Maskot penyelenggara": "Organizer mascot",
  "Teliti dan tidak pernah mengintip. Uli menyegel nilai setiap juri sampai tahap penilaian ditutup, lalu mengetuk palunya saat nilai dibuka.":
    "Careful and never peeks. Uli seals every judge's score until judging closes, then taps the gavel when scores are revealed.",
  "Lincah dan penuh semangat. Pipit membawa gulungan karya dengan cap hash merah, tanda karyanya asli dan tidak bisa ditukar.":
    "Quick and full of spirit. Pipit carries a scroll stamped with a red hash seal, proof the entry is original and can't be swapped.",
  "Burung rangkong dari hutan Indonesia yang rapi mencatat. Kak Rangkong memegang papan jalan berisi aturan, juri, dan jadwal lomba.":
    "A hornbill from Indonesia's forests who keeps tidy records. He holds a clipboard with the rules, judges and schedule.",
  "Uli, burung hantu juri": "Uli, the judge owl", "Pipit, burung pipit peserta": "Pipit, the participant sparrow", "Rangkong, burung rangkong penyelenggara": "Hornbill, the organizer",
  "Batas pendaftaran": "Registration deadline", "Pengumuman hasil": "Results announcement", "Lomba dibuat": "Competition created", "Pengingat": "Reminder",

  // ---- daftar & detail lomba
  "Semua lomba yang tercatat di kontrak JuriChain, beserta tahapnya saat ini.": "Every competition recorded in the JuriChain contract, with its current stage.",
  "Tidak ada lomba di kelompok ini": "No competitions in this group", "Lomba tidak ditemukan": "Competition not found", "Lomba tidak ditemukan.": "Competition not found.",
  "Kembali ke daftar lomba": "Back to competitions", "Ringkasan": "Overview", "Aturan": "Rules", "Hasil": "Results", "Riwayat on-chain": "On-chain history",
  "Verifikasi berkas": "Verify a file", "Informasi lomba": "Competition info", "Kriteria penilaian": "Judging criteria", "Kriteria": "Criteria",
  "Dewan juri": "Judging panel", "Hadiah": "Prizes", "Jadwal": "Schedule", "Kuorum": "Quorum", "Kuorum juri": "Judge quorum", "Kategori": "Category",
  "Diselenggarakan oleh": "Organized by", "Tanggal pengumuman": "Announcement date", "Belum ditentukan": "Not set", "Juri belum ditetapkan.": "No judges assigned yet.",
  "Aturan lomba": "Competition rules", "Aturan belum ditulis.": "Rules not written yet.", "Sidik jari aturan": "Rules fingerprint", "Hash aturan": "Rules hash",
  "Teks aturan di halaman ini cocok dengan hash yang dikunci.": "The rules on this page match the locked hash.",
  "Teks aturan tidak cocok dengan hash yang dikunci.": "The rules on this page do NOT match the locked hash.",
  "Aturan masih bisa diubah penyelenggara. Hash akan dikunci saat pendaftaran dibuka.": "The organizer can still edit the rules. The hash is locked when registration opens.",
  "Hash keccak256 aturan dikunci di blockchain saat pendaftaran dibuka.": "The keccak256 hash of the rules is locked on-chain when registration opens.",
  "Peringkat": "Rank", "Karya": "Entry", "Skor": "Score", "Skor akhir": "Final score", "Hasil akhir": "Final results", "Juara": "Winner", "Belum sah": "Not valid yet",
  "Belum diumumkan.": "Not announced yet.", "Belum ada karya": "No entries yet", "Karya yang dikumpulkan peserta akan muncul di sini.": "Submitted entries will appear here.",
  "Selama penilaian, ikon gembok menunjukkan juri sudah menilai tetapi nilainya masih tersegel.": "During judging, a lock icon means the judge has scored but the score is still sealed.",
  "Nilai dibuka setelah tahap penilaian ditutup. Setiap angka cocok dengan hash yang dikirim juri sebelumnya.": "Scores are revealed after judging closes. Every number matches the hash the judge sent earlier.",
  "Belum ada aktivitas": "No activity yet", "Hash transaksi": "Transaction hash", "Profil diperbarui": "Profile updated", "Aturan diubah": "Rules changed",
  "Juri ditetapkan": "Judge assigned", "Tahap berubah": "Stage changed", "Karya dikumpulkan": "Entry submitted", "Nilai tersegel dikirim": "Sealed score sent",
  "Nilai dibuka": "Score revealed", "Sengketa diajukan": "Dispute filed", "Sengketa diputuskan": "Dispute resolved",
  "Pilih karya, lalu pilih berkasnya dari komputer Anda. Berkas tidak diunggah ke mana pun. Browser menghitung hash keccak256-nya dan membandingkannya dengan hash yang dicatat saat karya dikumpulkan.":
    "Choose an entry, then pick its file from your computer. The file isn't uploaded anywhere. Your browser computes its keccak256 hash and compares it with the hash recorded at submission.",
  "Pilih karya": "Choose entry", "Pilih berkas": "Choose file", "Berkas asli": "Original file", "Berkas berbeda": "Different file",
  "Belum ada karya untuk diverifikasi": "No entries to verify yet", "Hash berkas": "File hash", "Berkas karya": "Entry file", "Buka berkas karya": "Open entry file",
  "Ikuti lomba": "Join competition", "Buka di portal": "Open in portal", "Kelola lomba": "Manage competition", "Lihat halaman publik": "View public page",
  "Tambahkan ke kalender": "Add to calendar", "Dikumpulkan": "Submitted", "Judul": "Title", "Tersegel di blockchain:": "Sealed on-chain:",

  // ---- masuk & daftar
  "Ruang Juri": "Judges' Room", "Ruang Peserta": "Participants' Room",
  "Halo, Juri! Nilaimu akan kusegel rapat sampai semua juri selesai menilai.": "Hi, Judge! I'll keep your scores sealed until every judge is done.",
  "Ayo kumpulkan karyamu! Berkasmu dicap hash supaya tidak bisa ditukar.": "Go submit your entry! Your file gets a hash stamp so it can't be swapped.",
  "Nilai karya per kriteria, kirim nilai tersegel, lalu buka saat waktunya.": "Score entries per criterion, send sealed scores, then reveal them when it's time.",
  "Kumpulkan karya, pantau penilaian, dan rayakan hasilnya.": "Submit entries, follow the judging, and celebrate the results.",
  "Masuk sebagai juri": "Sign in as judge", "Masuk sebagai peserta": "Sign in as participant", "Masuk sebagai penyelenggara": "Sign in as organizer",
  "Masuk sebagai penyelenggara dengan MetaMask": "Sign in as organizer with MetaMask", "Masuk dengan MetaMask": "Sign in with MetaMask",
  "Masuk sebagai juri dengan MetaMask": "Sign in as judge with MetaMask", "Masuk sebagai peserta dengan MetaMask": "Sign in as participant with MetaMask",
  "Penyelenggara lomba?": "Running a competition?", "Buat lomba, tetapkan juri, dan pindahkan tahap penjurian.": "Create competitions, assign judges and move the judging stages.",
  "Nama pengguna": "Username", "Kata sandi": "Password", "Akun demo:": "Demo accounts:", "Memeriksa…": "Checking…", "Menunggu MetaMask…": "Waiting for MetaMask…",
  "Belum punya akun?": "No account yet?", "Daftar sekarang": "Sign up", "Belum mengisi nama di blockchain?": "Haven't set your name on-chain?", "Isi profil": "Set up profile",
  "Kata sandi salah.": "Wrong password.", "Nama pengguna belum terdaftar.": "Username not registered.", "Nama pengguna sudah dipakai.": "Username already taken.",
  "Kata sandi minimal 6 karakter.": "Password must be at least 6 characters.", "Kedua kata sandi tidak sama.": "The passwords don't match.",
  "Nama pengguna 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.": "Username 3–20 characters: lowercase letters, numbers, dots or underscores.",
  "Buat akun": "Create account", "Membuat akun…": "Creating account…", "Sudah punya akun?": "Already have an account?", "Daftar sebagai": "Sign up as",
  "Nama dan institusi akan tampil di halaman lomba dan tersimpan di blockchain.": "Your name and institution appear on competition pages and are stored on-chain.",
  "Nama lengkap": "Full name", "Institusi atau program studi": "Institution or study program", "Institusi atau jabatan": "Institution or position",
  "Contoh: S1 Teknologi Informasi, Telkom University": "Example: B.Sc. Information Technology, Telkom University",
  "3–20 karakter: huruf kecil, angka, titik, atau garis bawah": "3–20 characters: lowercase letters, numbers, dots or underscores",
  "Minimal 6 karakter": "At least 6 characters", "Ulangi kata sandi": "Repeat password",
  "Hubungkan MetaMask dan simpan profil": "Connect MetaMask and save profile",
  "Selamat datang, calon juara!": "Welcome, future champion!", "Senang ada juri baru. Penyelenggara akan menetapkanmu ke lomba.": "Glad to have a new judge. An organizer will assign you to a competition.",
  "Siap bikin lomba yang adil dan transparan?": "Ready to run a fair, transparent competition?",
  "Portal memberi Anda satu dompet di jaringan lokal.": "The portal gives you one wallet on the local network.",
  "Akun Anda adalah alamat dompet MetaMask yang sedang dipilih.": "Your account is the MetaMask wallet address currently selected.",
  "Nama dan institusi dikirim ke fungsi": "Your name and institution are sent to the function", "di smart contract.": "in the smart contract.",
  "Juri baru perlu ditetapkan penyelenggara sebelum bisa menilai.": "New judges must be assigned by an organizer before they can score.",
  "Akun MetaMask berganti. Silakan masuk lagi dengan akun yang dipilih.": "Your MetaMask account changed. Please sign in again with the selected account.",
  "Masuk ke portal dulu untuk melakukan aksi ini.": "Sign in to the portal first to do this.",

  // ---- portal
  "Anda belum masuk": "You're not signed in", "Portal hanya untuk penyelenggara, juri, dan peserta yang sudah punya akun.": "The portal is for organizers, judges and participants with an account.",
  "Ringkasan lomba yang Anda kelola, nilai, atau ikuti.": "Overview of the competitions you run, judge or join.", "Agenda dan tenggat": "Agenda and deadlines",
  "Belum ada agenda mendatang.": "No upcoming events.", "Belum ada agenda mendatang": "No upcoming events", "Lihat kalender lengkap": "See full calendar", "Perlu perhatian": "Needs attention",
  "Belum ada lomba untuk akun ini": "No competitions for this account yet", "Mulai dengan membuat lomba baru.": "Start by creating a new competition.",
  "Semua lomba aman. Mau buat lomba baru?": "All competitions are on track. Create a new one?", "Belum ada karya yang perlu dinilai. Istirahat dulu, Juri!": "Nothing to score yet. Take a break, Judge!",
  "Semangat! Pantau terus perkembangan karyamu di sini.": "Go for it! Keep an eye on your entry here.", "Selamat datang di portal JuriChain.": "Welcome to the JuriChain portal.",
  "Pilih lomba yang membuka pendaftaran dari dasbor.": "Pick a competition that's open for registration from the dashboard.",
  "Pilih lomba yang membuka pendaftaran di bawah.": "Pick a competition that's open for registration below.",
  "Penyelenggara perlu menetapkan Anda sebagai juri lebih dulu.": "An organizer needs to assign you as a judge first.",
  "Anda tidak terlibat di lomba ini": "You're not involved in this competition", "Tidak terkait": "Not involved",
  "Periksa aturan, lalu buka pendaftaran": "Review the rules, then open registration", "Tinjau dan putuskan sengketa peserta": "Review and resolve the participant's dispute",
  "Semua karya sudah mencapai kuorum": "Every entry has reached quorum", "Penilaian belum dibuka": "Judging hasn't opened yet",
  "Semua nilai Anda sudah dibuka": "All your scores are revealed", "Skor Anda belum sah": "Your score isn't valid yet",
  "Tetapkan juri": "Assign judge", "Tambah juri": "Add judge", "Pilih akun": "Choose account", "Alamat juri": "Judge address", "Belum ada juri.": "No judges yet.",
  "Pilih akun yang sudah punya profil, atau tempel alamat dompet.": "Choose an account with a profile, or paste a wallet address.",
  "Simpan aturan": "Save rules", "Aturan baru tersimpan di blockchain.": "New rules saved on-chain.",
  "Format: baris diawali “## ” menjadi judul bagian, “1. ” daftar bernomor, “- ” butir. Aturan dikunci saat pendaftaran dibuka.":
    "Format: lines starting with “## ” become headings, “1. ” numbered items, “- ” bullets. Rules are locked when registration opens.",
  "Format: “## ” judul bagian, “1. ” daftar bernomor, “- ” butir.": "Format: “## ” heading, “1. ” numbered item, “- ” bullet.",
  "Buka pendaftaran": "Open registration", "Tutup pendaftaran dan mulai penilaian": "Close registration and start judging",
  "Tutup penilaian dan buka nilai": "Close judging and reveal scores", "Umumkan hasil": "Announce results",
  "Aturan akan dikunci dan juri tidak bisa ditambah lagi.": "The rules will be locked and no more judges can be added.",
  "Peserta tidak bisa lagi mengumpulkan karya.": "Participants can no longer submit entries.",
  "Juri tidak bisa lagi mengirim atau mengubah nilai tersegel.": "Judges can no longer send or change sealed scores.",
  "Skor final dan peringkat akan terbuka untuk umum.": "Final scores and rankings will be public.", "Skor final dan peringkat terbuka untuk umum.": "Final scores and rankings are public.",
  "Aturan lomba sudah ditulis": "Competition rules are written", "Progres penilaian": "Judging progress", "Juri yang sudah menilai": "Judges who have scored",
  "Sengketa dari peserta": "Participant dispute", "Keputusan penyelenggara": "Organizer's decision", "Putuskan sengketa": "Resolve dispute",
  "Keputusan ini tersimpan permanen dan tampil di riwayat publik.": "This decision is stored permanently and shown in the public history.",
  "Contoh: Cek ulang berkas poster": "Example: Re-checked the poster file",
  "Keputusan sengketa tercatat. Status lomba kembali ke Diumumkan.": "Dispute decision recorded. The competition is back to Announced.",
  "Sengketa sedang ditinjau penyelenggara.": "The organizer is reviewing the dispute.",
  "Lembar penilaian": "Scoring sheet", "Lembar penilaian aktif setelah penyelenggara menutup pendaftaran.": "The scoring sheet opens after the organizer closes registration.",
  "Isi nilai 0–100 untuk setiap kriteria, lalu kirim. Yang tersimpan di blockchain hanya hash nilai Anda. Kode rahasia (salt) disimpan di browser ini, jadi unduh cadangannya setelah selesai menilai.":
    "Enter 0–100 for each criterion, then send. Only a hash of your score is stored on-chain. The secret code (salt) stays in this browser, so download a backup when you're done.",
  "Kirim nilai tersegel": "Send sealed score", "Kirim ulang nilai": "Resend score", "Nilai tersegel": "Sealed score", "Nilai Anda": "Your score", "Nilai Anda:": "Your score:",
  "Nilai diubah, kirim ulang agar tersimpan.": "Score changed. Resend it to save.", "Unduh cadangan": "Download backup", "Pulihkan": "Restore",
  "Buka nilai": "Reveal score", "Buka semua nilai": "Reveal all scores",
  "Buka nilai Anda. Kontrak mencocokkan nilai dan salt dengan hash yang Anda kirim sebelumnya.": "Reveal your scores. The contract checks each score and salt against the hash you sent earlier.",
  "Salt untuk karya ini tidak ada di browser. Pulihkan dari berkas cadangan, atau isi manual.": "The salt for this entry isn't in this browser. Restore it from the backup file, or enter it manually.",
  "Anda tidak mengirim nilai untuk karya ini pada tahap penilaian.": "You didn't send a score for this entry during judging.",
  "Berkas cadangan tidak bisa dibaca.": "The backup file can't be read.", "Nilai dibuka:": "Score revealed:",
  "Kumpulkan karya": "Submit entry", "Judul karya": "Entry title", "Deskripsi singkat": "Short description", "Tautan berkas": "File link",
  "Google Drive, IPFS, GitHub, atau Figma. Pastikan bisa dibuka juri.": "Google Drive, IPFS, GitHub or Figma. Make sure judges can open it.",
  "Browser menghitung hash berkas sebagai bukti keaslian. Berkas tidak diunggah ke mana pun.": "Your browser hashes the file as proof of originality. The file isn't uploaded anywhere.",
  "Saya sudah membaca dan menyetujui": "I have read and agree to the", ", dan karya ini adalah karya orisinal saya.": ", and this entry is my original work.",
  "Karya terkumpul. Hash berkas sudah tercatat di blockchain.": "Entry submitted. The file hash is recorded on-chain.", "Karya saya": "My entry",
  "Ajukan sengketa": "File a dispute", "Jelaskan keberatan Anda dan bagian aturan yang dilanggar": "Explain your objection and which rule was broken",
  "Gunakan jika Anda menemukan pelanggaran aturan dalam penilaian. Status lomba akan berubah menjadi Sengketa sampai penyelenggara memutuskan.":
    "Use this if you find a rule violation in the judging. The competition moves to Dispute until the organizer decides.",
  "Sengketa diajukan dan tercatat di blockchain.": "Dispute filed and recorded on-chain.",
  "Nama lomba": "Competition name", "Contoh: Desain Grafis, Karya Tulis, UI/UX": "Example: Graphic Design, Essay, UI/UX", "Tampil di daftar lomba dan halaman publik": "Shown on the competition list and public page",
  "Isi dengan templat": "Fill with template", "Tambah kriteria": "Add criterion", "Bobot (%)": "Weight (%)", "Daftar hadiah": "Prize list", "Satu hadiah per baris": "One prize per line",
  "Jumlah minimal juri yang harus membuka nilai agar skor karya sah": "Minimum number of judges who must reveal scores for an entry's score to be valid",
  "Jadwal bersifat informasi. Penyelenggara tetap memindahkan tahap lomba secara manual.": "The schedule is informational. The organizer still moves stages manually.",
  "Semua isian disimpan di smart contract. Kriteria dan bobot tidak bisa diubah setelah lomba dibuat, aturan masih bisa diubah sampai pendaftaran dibuka.":
    "Everything is stored in the smart contract. Criteria and weights can't change after creation; rules can be edited until registration opens.",
  "Lengkapi nama, kriteria dengan total bobot 100%, dan aturan.": "Fill in the name, criteria totalling 100%, and the rules.",
  "Lomba dibuat. Tetapkan juri, lalu buka pendaftaran.": "Competition created. Assign judges, then open registration.",
  "Kesesuaian Tema": "Theme fit", "Kreativitas": "Creativity", "Teknik": "Technique",
  "Nama dan institusi tersimpan di smart contract dan tampil di semua halaman lomba.": "Your name and institution are stored in the smart contract and shown on every competition page.",
  "Simpan profil": "Save profile", "Alamat dompet": "Wallet address", "Keterlibatan": "Involvement", "Belum terlibat di lomba mana pun.": "Not involved in any competition yet.",
  "Profil diperbarui di blockchain.": "Profile updated on-chain.", "Masuk dengan MetaMask ": "Signed in with MetaMask",

  // ---- kalender
  "Kalender lomba": "Competition calendar", "Kalender bulanan": "Monthly calendar", "Agenda mendatang": "Upcoming", "Agenda terdekat": "Next up",
  "Semua tenggat dari blockchain dan pengingat pribadi Anda di satu tempat. Ekspor ke Google Calendar, Apple Calendar, atau Outlook dengan satu klik.":
    "All on-chain deadlines and your personal reminders in one place. Export to Google Calendar, Apple Calendar or Outlook in one click.",
  "Unduh semua agenda (.ics)": "Download all events (.ics)", "Aktifkan notifikasi browser": "Turn on browser notifications", "Notifikasi browser aktif": "Browser notifications on",
  "Hari ini": "Today", "Bulan sebelumnya": "Previous month", "Bulan berikutnya": "Next month", "Ingatkan saya": "Remind me", "Pengingat saya": "My reminders",
  "Belum ada pengingat": "No reminders yet", "Simpan pengingat": "Save reminder", "Hapus pengingat": "Delete reminder", "Tandai selesai": "Mark done",
  "Pengingat disimpan.": "Reminder saved.", "Pengingat ditambahkan.": "Reminder added.", "Tambah pengingat di tanggal ini": "Add a reminder on this date",
  "Tidak ada agenda di tanggal ini.": "Nothing on this date.", "Tidak ada agenda dalam 30 hari ke depan.": "Nothing in the next 30 days.",
  "30 hari ke depan": "Next 30 days", "Belum ada tenggat. Santai dulu.": "No deadlines. Relax for now.", "Buka kalender": "Open calendar",
  "Buka kalender dan pasang pengingat": "Open the calendar and set reminders",
  "Klik “Ingatkan saya” pada agenda, atau tambahkan pengingat dari tanggal di kalender.": "Click “Remind me” on an event, or add a reminder from a calendar date.",
  "Anda belum masuk. Pengingat disimpan untuk tamu di browser ini.": "You're not signed in. Reminders are saved for guests in this browser.",
  "hari ini": "today", "besok": "tomorrow", "kemarin": "yesterday", "hari": "days", "jam": "hrs", "menit": "min", "detik": "sec",
  "Januari": "January", "Februari": "February", "Maret": "March", "April": "April", "Mei": "May", "Juni": "June", "Juli": "July", "Agustus": "August",
  "September": "September", "Oktober": "October", "November": "November", "Desember": "December",
  "Sen": "Mon", "Sel": "Tue", "Rab": "Wed", "Kam": "Thu", "Jum": "Fri", "Sab": "Sat", "Min": "Sun",

  // ---- panduan & tentang
  "Panduan penggunaan": "User guide", "Daftar isi": "Contents", "Panduan penyelenggara": "Organizer guide", "Panduan juri": "Judge guide", "Panduan peserta": "Participant guide",
  "Pertanyaan umum": "FAQ", "Langkah-langkah memakai portal JuriChain untuk setiap peran. Buku panduan lengkap dalam format PDF tersedia di folder project.":
    "Step-by-step use of the JuriChain portal for each role. The full PDF handbook is in the project folder.",
  "JuriChain dipakai oleh tiga peran. Setiap orang masuk dengan akunnya sendiri, dan setiap aksi dikirim sebagai transaksi yang ditandatangani dompet akun tersebut.":
    "JuriChain has three roles. Everyone signs in with their own account, and every action is a transaction signed by that account's wallet.",
  "Membuat lomba, menulis aturan, menetapkan juri, memindahkan tahap, memutuskan sengketa.": "Create competitions, write rules, assign judges, move stages, resolve disputes.",
  "Menilai karya per kriteria, mengirim nilai tersegel, lalu membuka nilai.": "Score entries per criterion, send sealed scores, then reveal them.",
  "Mengumpulkan karya, memantau penilaian, melihat skor, mengajukan sengketa.": "Submit entries, follow judging, see scores, file disputes.",
  "Akun demo untuk setiap peran tersedia di halaman masuk.": "Demo accounts for every role are on the sign-in page.",
  "Apakah JuriChain memakai token?": "Does JuriChain use a token?", "Tidak. Biaya yang muncul hanya gas transaksi. Di jaringan lokal, saldo ETH-nya palsu.": "No. The only cost is transaction gas. On the local network, the ETH balance is fake.",
  "Apakah penyelenggara bisa mengubah nilai?": "Can the organizer change scores?", "Tidak. Tidak ada fungsi di kontrak untuk mengubah nilai yang sudah dibuka, dan skor dihitung oleh kontrak.": "No. The contract has no function to change revealed scores, and scores are computed by the contract.",
  "Bagaimana kalau juri lupa membuka nilai?": "What if a judge forgets to reveal?", "Nilainya tidak dihitung. Skor karya tetap sah selama jumlah juri yang membuka nilai memenuhi kuorum.": "That score isn't counted. The entry's score stays valid as long as enough judges reveal to meet quorum.",
  "Kenapa juri tidak bisa langsung mengirim nilai?": "Why can't judges just send their scores?",
  "Kalau nilai langsung terlihat, juri yang menilai belakangan bisa terpengaruh nilai juri lain. Skema commit-reveal membuat semua nilai baru terlihat setelah semua juri selesai.":
    "If scores were visible right away, later judges could be swayed by earlier ones. Commit-reveal keeps every score hidden until all judges are done.",
  "Di mana berkas karya disimpan?": "Where are entry files stored?", "Di luar blockchain, misalnya Google Drive atau IPFS. Yang dicatat di blockchain adalah tautan dan hash berkasnya.": "Off-chain, for example Google Drive or IPFS. The blockchain records the link and the file hash.",
  "Tentang JuriChain": "About JuriChain", "Masalah yang diselesaikan": "The problem", "Pendekatan": "Approach", "Teknologi": "Technology", "Kelompok 3": "Group 3", "Anggota": "Member",
  "Koordinator dan arsitek desentralisasi": "Coordinator and decentralization architect", "Analis model bisnis dan token": "Business model and token analyst",
  "Pada lomba konvensional, nilai juri dikumpulkan panitia di lembar kertas atau spreadsheet. Peserta tidak bisa memastikan nilai tidak diubah setelah dikumpulkan, juri bisa terpengaruh nilai juri lain, dan aturan bisa diganti di tengah lomba tanpa jejak.":
    "In conventional competitions, organizers collect scores on paper or spreadsheets. Participants can't be sure scores weren't changed afterwards, judges can be swayed by each other, and rules can change mid-competition without a trace.",
  "JuriChain memindahkan bagian yang perlu dipercaya ke smart contract: aturan yang dikunci dengan hash, daftar juri, sidik jari berkas karya, nilai juri dengan skema commit-reveal, perhitungan skor, dan catatan sengketa. Berkas karya tetap disimpan di luar blockchain, cukup tautan dan hash-nya yang dicatat.":
    "JuriChain moves the parts that need trust into a smart contract: hash-locked rules, the judge list, entry file fingerprints, commit-reveal scores, score calculation and dispute records. Files stay off-chain; only their link and hash are recorded.",
  "Smart contract Solidity 0.8.24, diuji dengan Hardhat (8 unit test).": "Solidity 0.8.24 smart contract, tested with Hardhat (8 unit tests).",
  "Portal web React dan Vite, terhubung ke blockchain dengan pustaka viem.": "React and Vite web portal, connected to the blockchain with viem.",
  "Hash keccak256 untuk commit nilai, aturan, dan berkas karya. Tanda tangan transaksi ECDSA secp256k1.": "keccak256 hashes for score commits, rules and entry files. ECDSA secp256k1 transaction signatures.",
  "Tanpa token. Biaya yang muncul hanya gas transaksi.": "No token. The only cost is transaction gas.",
  "Dua mode jaringan: Ethereum lokal Hardhat untuk demo cepat dengan akun bawaan, dan testnet publik (Ethereum Sepolia atau Base Sepolia, L2) dengan MetaMask yang transaksinya bisa diperiksa di Etherscan atau BaseScan.":
    "Two network modes: local Hardhat Ethereum for quick demos with built-in accounts, and a public testnet (Ethereum Sepolia or Base Sepolia L2) with MetaMask, where transactions can be checked on Etherscan or BaseScan.",
  "Tugas besar mata kuliah CTJ483 Pengembangan Aplikasi Blockchain, Program Studi S1 Teknologi Informasi, Telkom University Jakarta.":
    "Final project for CTJ483 Blockchain Application Development, B.Sc. Information Technology, Telkom University Jakarta.",
  "Nama penyelenggara, juri, dan peserta pada data contoh adalah tokoh fiktif.": "Organizer, judge and participant names in the sample data are fictional.",

  // ---- pasang kontrak / testnet
  "Pasang JuriChain di testnet publik": "Deploy JuriChain to a public testnet", "Pasang kontrak": "Deploy contract", "Pasang kontrak sekarang": "Deploy contract now",
  "Pasang kontrak baru": "Deploy a new contract", "Kontrak yang sedang dipakai portal:": "Contract used by the portal:",
  "Kontrak sudah terpasang, jadi tidak perlu deploy lagi.": "The contract is already deployed, so there's no need to deploy again.",
  "Pasang MetaMask di browser": "Install MetaMask in your browser", "MetaMask terdeteksi di browser ini.": "MetaMask detected in this browser.",
  "Pasang ekstensi MetaMask dari situs resminya, buat dompet baru khusus tugas ini, lalu muat ulang halaman ini.": "Install MetaMask from its official site, create a new wallet just for this project, then reload this page.",
  "Buka metamask.io": "Open metamask.io", "Jangan pernah membagikan Secret Recovery Phrase ke siapa pun, termasuk ke dosen, teman, atau AI.": "Never share your Secret Recovery Phrase with anyone, including lecturers, friends or AI.",
  "Hubungkan MetaMask": "Connect MetaMask", "Terhubung:": "Connected:", "Saldo sekarang:": "Current balance:", "Deploy smart contract JuriChain": "Deploy the JuriChain smart contract",
  "Menunggu blok…": "Waiting for block…", "Menunggu konfirmasi di MetaMask…": "Waiting for confirmation in MetaMask…", "Transaksi deploy:": "Deploy transaction:",
  "Kontrak terpasang di": "Contract deployed at", "Mulai pakai portal": "Start using the portal", "Alamat kontrak sudah disimpan ke": "The contract address was saved to",
  ", jadi anggota kelompok yang memakai folder proyek yang sama langsung terhubung ke kontrak ini.": ", so teammates using the same project folder connect to this contract automatically.",
  "Kontrak sudah dipasang teman sekelompok? Tempel alamatnya": "Did a teammate already deploy? Paste the address", "Pakai kontrak ini": "Use this contract",
  "Kontrak di alamat itu bukan JuriChain.": "The contract at that address isn't JuriChain.", "Alamat kontrak tidak valid. Contoh: 0x1234…abcd (42 karakter).": "Invalid contract address. Example: 0x1234…abcd (42 characters).",
  "Aku temani sampai kontraknya terpasang, ya.": "I'll stay with you until the contract is deployed.",
  "Blok Sepolia terbentuk kira-kira setiap 12 detik.": "A Sepolia block is produced about every 12 seconds.", "Blok Base Sepolia terbentuk kira-kira setiap 2 detik.": "A Base Sepolia block is produced about every 2 seconds.",
  "Klik tombol di bawah, periksa jaringan": "Click the button below, check the network", "dan biaya gas di jendela MetaMask, lalu klik": "and the gas fee in the MetaMask window, then click",
  "· perkiraan biaya deploy:": "· estimated deploy cost:", "Deploy gagal di blockchain.": "Deployment failed on-chain.",
  "Transaksi dibatalkan di dompet.": "Transaction cancelled in the wallet.", "Hanya penyelenggara lomba ini yang bisa melakukan aksi tersebut.": "Only this competition's organizer can do that.",
  "Akun ini bukan juri di lomba ini.": "This account isn't a judge in this competition.", "Aksi ini tidak tersedia di tahap lomba saat ini.": "This action isn't available at the current stage.",
  "Karya tidak ditemukan.": "Entry not found.", "Kontrak JuriChain belum dipasang di jaringan ini. Buka halaman Pasang kontrak.": "JuriChain isn't deployed on this network yet. Open the Deploy contract page.",
  "MetaMask belum terpasang di browser ini. Pasang ekstensi MetaMask di Chrome, lalu muat ulang halaman.": "MetaMask isn't installed in this browser. Install the MetaMask extension in Chrome, then reload.",
  "Tidak bisa terhubung ke blockchain lokal. Pastikan jendela Terminal JuriChain masih berjalan.": "Can't reach the local blockchain. Make sure the JuriChain Terminal window is still running.",
  "Portal tidak bisa menghubungi blockchain lokal. Jalankan": "The portal can't reach the local blockchain. Run", "), lalu muat ulang halaman.": "), then reload the page.",
};

// Teks dengan bagian yang berubah-ubah.
const POLA = [
  [/^(\d+) hari lagi$/, "in $1 days"], [/^(\d+) hari lalu$/, "$1 days ago"],
  [/^Halo, (.+)$/, "Hi, $1"], [/^Batas pendaftaran: (.+)$/, "Registration deadline: $1"], [/^Pengumuman: (.+)$/, "Announcement: $1"], [/^Dibuat: (.+)$/, "Created: $1"],
  [/^(.+) berhasil\. Lomba sekarang di tahap (.+)\.$/, (m, a, b) => `${tr(a)} succeeded. The competition is now in ${tr(b)}.`],
  [/^(.+) berhasil\.$/, (m, a) => `${tr(a)} succeeded.`], [/^(.+) gagal\. (.+)$/, (m, a, b) => `${tr(a)} failed. ${tr(b)}`],
  [/^Blok #(\d+), gas (.+)$/, "Block #$1, gas $2"], [/^Blok (\d+)$/, "Block $1"], [/^(.+) di (Etherscan|BaseScan)$/, "$1 on $2"],
  [/^Lihat di (.+)$/, "View on $1"], [/^Deploy JuriChain ke (.+)$/, "Deploy JuriChain to $1"], [/^Hubungkan dompet ke jaringan (.+)$/, "Connect your wallet to $1"],
  [/^Isi saldo (.+) \(gratis\)$/, "Get $1 (free)"], [/^Profil Anda tercatat di blockchain (.+)\.$/, "Your profile is recorded on the $1 blockchain."],
  [/^Mode testnet (.+) aktif, tetapi kontrak JuriChain belum dipasang\.$/, "$1 testnet mode is on, but the JuriChain contract isn't deployed yet."],
  [/^Portal tidak bisa menghubungi jaringan (.+)\. Periksa koneksi internet, lalu muat ulang halaman\.$/, "The portal can't reach $1. Check your internet connection, then reload."],
  [/^Tidak bisa terhubung ke (.+)\. Periksa koneksi internet, lalu coba lagi\.$/, "Can't reach $1. Check your internet connection and try again."],
  [/^Testnet publik (.+), chain ID (\d+)$/, "Public testnet $1, chain ID $2"],
  [/^Kontraknya sudah hidup di (.+)! Siapa pun bisa memeriksanya di (.+)\.$/, "The contract is live on $1! Anyone can check it on $2."],
  [/^Kontrak dipasang dari dompet MetaMask Anda\. Biaya gas dibayar dengan (.+) gratis dari faucet, bukan uang sungguhan\. Private key tidak pernah keluar dari MetaMask\.$/,
    "The contract is deployed from your MetaMask wallet. Gas is paid with free $1 from a faucet, not real money. Your private key never leaves MetaMask."],
  [/^Salin alamat dompet di atas, lalu minta (.+) di salah satu faucet ini\. Pilih faucet yang tidak meminta saldo ETH asli\. Saldo di halaman ini diperbarui otomatis setiap blok\.$/,
    "Copy the wallet address above, then request $1 from one of these faucets. Pick one that doesn't require real ETH. The balance here updates every block."],
  [/^MetaMask akan meminta izin menghubungkan akun, lalu meminta pindah ke jaringan (.+)\. Klik$/, "MetaMask will ask to connect your account, then to switch to $1. Click"],
  [/^Saldo \((.+)\)$/, "Balance ($1)"], [/^Saldo ETH di dompet ini tidak cukup untuk biaya gas\. Ambil (.+) gratis dari faucet, lalu coba lagi\.$/, "This wallet doesn't have enough ETH for gas. Get free $1 from a faucet and try again."],
  [/^(\d+) lomba sedang membuka pendaftaran\. Yuk ikut!$/, "$1 competitions are open for registration. Join in!"],
  [/^Ada (\d+) hal yang menunggumu\. Ingat, nilaimu kusegel sampai tahap penilaian ditutup\.$/, "$1 things are waiting for you. Remember, I keep your scores sealed until judging closes."],
  [/^(\d+) hal perlu kamu cek di lomba yang kamu kelola\.$/, "$1 things need checking in the competitions you run."],
  [/^Agenda dan pengingat, (\d+) dalam 30 hari$/, "Events and reminders, $1 in the next 30 days"],
  [/^(\d+) dari (\d+) nilai sudah dibuka$/, "$1 of $2 scores revealed"], [/^(\d+) dari (\d+) nilai tersegel sudah masuk$/, "$1 of $2 sealed scores received"],
  [/^(\d+) karya masuk\. Tutup pendaftaran setelah (.+)$/, "$1 entries in. Close registration after $2"],
  [/^Minimal (\d+) juri ditetapkan \((\d+) sekarang\)$/, "At least $1 judges assigned ($2 now)"], [/^Minimal satu karya masuk \((\d+) sekarang\)$/, "At least one entry ($1 now)"],
  [/^Tetapkan juri \((\d+) dari minimal (\d+)\)$/, "Assign judges ($1 of at least $2)"], [/^Pendaftaran sampai (.+)$/, "Registration until $1"],
  [/^Penilaian dimulai setelah pendaftaran ditutup \((\d+) karya masuk\)$/, "Judging starts after registration closes ($1 entries in)"],
  [/^Hasil diumumkan\. (\d+) karya mendapat skor sah$/, "Results announced. $1 entries got a valid score"],
  [/^(\d+) karya belum mencapai kuorum dan tidak akan mendapat skor sah$/, "$1 entries haven't reached quorum and won't get a valid score"],
  [/^Nilai (\d+) karya lagi$/, "Score $1 more entries"], [/^Buka (\d+) nilai tersegel$/, "Reveal $1 sealed scores"],
  [/^Kirim nilai karya #(\d+)$/, "Send score for entry #$1"], [/^Buka nilai karya #(\d+)$/, "Reveal score for entry #$1"],
  [/^Nilai karya #(\d+) tersegel di blockchain\.$/, "Score for entry #$1 sealed on-chain."], [/^Nilai karya #(\d+) dibuka dan cocok dengan hash\.$/, "Score for entry #$1 revealed and matches the hash."],
  [/^Karya “(.+)” sudah terkumpul$/, "Entry “$1” submitted"], [/^Skor akhir Anda (.+)$/, "Your final score is $1"],
  [/^(.+) ditetapkan sebagai juri\.$/, "$1 assigned as judge."], [/^(\d+) nilai dipulihkan dari cadangan\.$/, "$1 scores restored from backup."],
  [/^Cadangan (\d+) nilai tersegel diunduh\. Simpan berkas ini sampai tahap pembukaan nilai selesai\.$/, "Backup of $1 sealed scores downloaded. Keep this file until the reveal stage ends."],
  [/^Anda akan diingatkan (.+) pukul (.+)$/, "You'll be reminded on $1 at $2"], [/^Nama kriteria (\d+)$/, "Criterion name $1"], [/^Bobot kriteria (\d+)$/, "Criterion weight $1"],
  [/^(.+) sama persis dengan berkas yang dikumpulkan\.$/, "$1 is identical to the submitted file."], [/^(.+) tidak sama dengan berkas yang dikumpulkan peserta\.$/, "$1 doesn't match the participant's submitted file."],
  [/^Akun (.+) dibuat\. Profil Anda tercatat di blockchain\.$/, "Account $1 created. Your profile is recorded on-chain."],
  [/^(.+) \(klik untuk menyalin\)$/, "$1 (click to copy)"], [/^Tambahkan (.+) ke kalender$/, (m, a) => `Add ${tr(a)} to calendar`], [/^Total bobot (\d+)%$/, "Total weight $1%"],
];

function tr(s) {
  if (EN[s]) return EN[s];
  for (const [re, ganti] of POLA) if (re.test(s)) return s.replace(re, ganti);
  return s;
}

// ---- penerjemah DOM
const ASLI = new WeakMap();   // node teks -> teks Indonesia aslinya
const HASIL = new WeakMap();  // node teks -> teks terakhir yang kita tulis
const ATRIBUT = ["placeholder", "title", "aria-label"];
let pengamat = null;

function terjemahNode(n, en) {
  const kini = n.data;
  if (HASIL.get(n) !== kini) ASLI.set(n, kini); // React atau kode lain mengubah teks: itu teks aslinya yang baru
  const asli = ASLI.get(n) ?? kini;
  const inti = asli.trim();
  if (!inti || inti.length > 600) return;
  const kunci = inti.replace(/\s+/g, " ");
  const baru = en ? tr(kunci) : kunci;
  const hasil = baru === kunci ? asli : asli.replace(inti, baru);
  if (hasil !== kini) { HASIL.set(n, hasil); n.data = hasil; } else HASIL.set(n, kini);
}

function terjemahAtribut(el, en) {
  for (const a of ATRIBUT) {
    if (!el.hasAttribute(a)) continue;
    const simpan = `data-i18n-${a}`, tulis = `data-i18n-tulis-${a}`;
    if (!el.hasAttribute(simpan) || el.getAttribute(a) !== el.getAttribute(tulis)) el.setAttribute(simpan, el.getAttribute(a));
    const asli = el.getAttribute(simpan);
    const nilai = en ? tr(asli.trim().replace(/\s+/g, " ")) : asli;
    el.setAttribute(tulis, nilai);
    if (el.getAttribute(a) !== nilai) el.setAttribute(a, nilai);
  }
}

function jelajah(akar, en) {
  if (!akar) return;
  if (akar.nodeType === 3) { if (!lewati(akar.parentElement)) terjemahNode(akar, en); return; }
  if (akar.nodeType !== 1) return;
  if (!akar.closest("[data-tanpa-terjemah]")) terjemahAtribut(akar, en);
  if (lewati(akar)) return;
  const w = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n.nodeType === 1 ? (lewati(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT),
  });
  for (let el of akar.querySelectorAll("[placeholder],[title],[aria-label]")) if (!el.closest("[data-tanpa-terjemah]")) terjemahAtribut(el, en);
  let n; while ((n = w.nextNode())) terjemahNode(n, en);
}
const lewati = (el) => !!el && (el.closest?.("[data-tanpa-terjemah], script, style, textarea, code, .mono, .md, .aturan-teks") != null);

export function terapkan() {
  const en = bahasa() === "en";
  jelajah(document.body, en);
}

export function mulaiPenerjemah() {
  document.documentElement.lang = bahasa();
  if (pengamat) return;
  let antre = new Set(), jadwal = null;
  pengamat = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") antre.add(m.target);
      else if (m.type === "attributes") antre.add(m.target);
      else m.addedNodes.forEach((x) => antre.add(x));
    }
    if (jadwal) return;
    jadwal = requestAnimationFrame(() => {
      const en = bahasa() === "en";
      const daftar = [...antre]; antre = new Set(); jadwal = null;
      if (!en && !daftar.some((x) => x.nodeType === 3 ? ASLI.has(x) : true)) return;
      daftar.forEach((x) => x.isConnected && jelajah(x, en));
    });
  });
  pengamat.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUT });
  terapkan();
}
