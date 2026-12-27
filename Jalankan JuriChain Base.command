#!/bin/bash
# Klik dua kali file ini untuk menjalankan JuriChain di Base Sepolia, testnet Layer 2 publik (pakai MetaMask).
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js belum terpasang. Install versi LTS dari https://nodejs.org lalu buka file ini lagi."
  read -p "Tekan Enter untuk menutup..."
  exit 1
fi
echo "Node $(node -v) · npm $(npm -v)"
# Hentikan JuriChain yang masih berjalan (mode lokal maupun testnet).
for port in 8545 5173; do
  pids=$(lsof -ti tcp:$port 2>/dev/null)
  [ -n "$pids" ] && echo "Menghentikan proses lama di port $port" && kill $pids 2>/dev/null
done
sleep 1
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Menginstall library (1-3 menit, hanya saat pertama kali atau setelah pembaruan)..."
  npm install || { read -p "npm install gagal. Tekan Enter..."; exit 1; }
fi
URL="http://127.0.0.1:5173/#/pasang"
# MetaMask berjalan di Chrome, Brave, Edge, atau Firefox (bukan Safari). Buka browser yang ada.
(
  npx wait-on -t 60000 tcp:127.0.0.1:5173 >/dev/null 2>&1
  for app in "Google Chrome" "Brave Browser" "Microsoft Edge" "Firefox"; do
    if [ -d "/Applications/$app.app" ] || [ -d "$HOME/Applications/$app.app" ]; then open -a "$app" "$URL"; exit 0; fi
  done
  open "$URL"
) &
echo ""
echo "JuriChain mode BASE SEPOLIA (Layer 2). Data tersimpan di blockchain publik, bisa dicek di sepolia.basescan.org."
echo "Biarkan jendela ini terbuka. Ctrl+C untuk berhenti."
npm run base
