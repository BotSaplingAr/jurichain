# JuriChain di Base Sepolia (testnet Layer 2) dengan MetaMask

Base adalah jaringan Layer 2 di atas Ethereum. **Base Sepolia** adalah testnet-nya: gratis, transaksinya cepat (blok sekitar 2 detik),
dan semua transaksi bisa diperiksa di https://sepolia.basescan.org. Gas dibayar dengan **ETH Base Sepolia gratis** dari faucet.

## Langkah
1. Klik dua kali **Jalankan JuriChain Base.command** di folder `jurichain`. Chrome terbuka di halaman **Pasang kontrak**.
2. Klik **Hubungkan MetaMask**, lalu di MetaMask klik **Connect**. Setelah itu MetaMask meminta menambah atau pindah ke jaringan
   **Base Sepolia** (chain ID 84532). Periksa namanya, lalu klik **Approve** / **Switch network**.
3. Ambil ETH Base Sepolia gratis. Salin alamat dompet, lalu pakai salah satu faucet:
   - Coinbase Developer Platform Faucet: https://portal.cdp.coinbase.com/products/faucet (login akun Coinbase/CDP)
   - thirdweb Base Sepolia Faucet: https://thirdweb.com/base-sepolia-testnet
   - QuickNode Base Sepolia Faucet: https://faucet.quicknode.com/base/sepolia
   Jangan membeli ETH apa pun. Jangan klik Beli, Swap, Dana, atau iklan di MetaMask.
4. Klik **Deploy JuriChain ke Base Sepolia**, periksa jaringan **Base Sepolia** di MetaMask, lalu **Confirm**.
5. Alamat kontrak tersimpan otomatis di `web/src/base-sepolia.json`. Klik **Lihat di BaseScan** untuk bukti.
6. Jalankan alur penjurian seperti di `Panduan_Testnet_Sepolia.md` bagian 4 (isi profil, buat lomba, juri, peserta, commit, reveal, umumkan).

Saldo ETH Ethereum Sepolia dan ETH Base Sepolia terpisah. ETH dari faucet Sepolia biasa tidak otomatis ada di Base Sepolia.
