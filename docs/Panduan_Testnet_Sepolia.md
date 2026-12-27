# JuriChain di testnet publik Sepolia dengan MetaMask

Mode ini memakai blockchain Ethereum **Sepolia** yang publik. Semua transaksi bisa dilihat siapa saja di
https://sepolia.etherscan.io. Biaya gas dibayar dengan **ETH Sepolia gratis** dari faucet, jadi **tidak ada uang sungguhan yang keluar**.

## Aturan aman
- Buat dompet MetaMask **baru khusus tugas ini**. Jangan pakai dompet yang berisi aset asli.
- **Jangan pernah membagikan Secret Recovery Phrase atau private key** ke siapa pun.
- Pastikan jaringan di MetaMask **Sepolia**, bukan Ethereum Mainnet.
- Jangan membeli ETH untuk syarat faucet. Pilih faucet yang cukup login.

## 1. Siapkan MetaMask (sekali saja)
1. Buka Chrome, pasang MetaMask dari https://metamask.io/download/.
2. Pilih **Create a new wallet**, buat kata sandi, lalu simpan Secret Recovery Phrase di kertas.
3. Di MetaMask, aktifkan jaringan uji: menu jaringan, nyalakan **Show test networks**, pilih **Sepolia**.
4. Buat 3–4 akun lewat **Add account**, misalnya:
   - Akun 1: Penyelenggara
   - Akun 2: Juri 1
   - Akun 3: Juri 2
   - Akun 4: Peserta
   Penyelenggara tidak boleh menjadi juri atau peserta, dan juri tidak boleh ikut lomba. Aturan ini dijaga smart contract.

## 2. Ambil ETH Sepolia gratis
1. Salin alamat Akun 1 dari MetaMask.
2. Minta ETH Sepolia di salah satu faucet:
   - Google Cloud Web3 Faucet: https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   - Sepolia PoW Faucet: https://sepolia-faucet.pk910.de/
   - Alchemy Sepolia Faucet: https://www.alchemy.com/faucets/ethereum-sepolia
3. Kirim sebagian kecil (misalnya 0,01 ETH) dari Akun 1 ke akun juri dan peserta lewat tombol **Send** di MetaMask,
   supaya mereka bisa membayar gas. Satu transaksi JuriChain hanya memakai sepersekian dari itu.

## 3. Jalankan JuriChain mode testnet
1. Klik dua kali **Jalankan JuriChain Testnet.command** di folder `jurichain`.
2. Browser terbuka di halaman **Pasang kontrak**. Ikuti langkahnya:
   Hubungkan MetaMask → cek saldo → **Deploy JuriChain ke Sepolia** → klik **Confirm** di MetaMask.
3. Setelah terpasang, alamat kontrak disimpan otomatis di `web/src/sepolia.json`.
   Anggota kelompok lain cukup memakai folder ini, atau menempelkan alamat kontrak di halaman Pasang kontrak.
4. Lihat kontraknya di Etherscan lewat tombol **Lihat di Etherscan**.

## 4. Jalankan alur penjurian
1. **Isi profil** untuk setiap akun (Masuk → Isi profil). Pilih akun yang sesuai di MetaMask terlebih dulu.
2. Akun 1 masuk lewat pita **Penyelenggara** → Buat lomba → tetapkan juri (Akun 2 dan 3) → Buka pendaftaran.
3. Akun 4 masuk di sisi **Peserta** → kumpulkan karya.
4. Penyelenggara menutup pendaftaran. Juri masuk di sisi **Juri** → kirim nilai tersegel.
   **Unduh cadangan salt** setelah menilai.
5. Penyelenggara membuka tahap pembukaan nilai. Juri klik **Buka nilai**.
6. Penyelenggara **Umumkan hasil**. Semua transaksi tampil di tab Riwayat dengan tautan Etherscan.

Setiap kali mengganti akun di MetaMask, portal otomatis keluar. Masuk lagi di sisi yang sesuai dengan peran akun itu.
Blok Sepolia terbentuk sekitar setiap 12 detik, jadi setiap aksi butuh beberapa detik sampai terkonfirmasi.

## Kembali ke mode lokal
Klik dua kali **Jalankan JuriChain.command**. Mode lokal memakai akun demo (panitia, rina, ahmad, …) tanpa MetaMask.
