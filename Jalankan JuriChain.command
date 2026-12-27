#!/bin/bash
# Klik dua kali file ini untuk menjalankan JuriChain.
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js belum terpasang. Install versi LTS dari https://nodejs.org lalu buka file ini lagi."
  read -p "Tekan Enter untuk menutup..."
  exit 1
fi
echo "Node $(node -v) · npm $(npm -v)"
# Hentikan JuriChain yang masih berjalan dari jendela lain (port 8545 dan 5173).
for port in 8545 5173; do
  pids=$(lsof -ti tcp:$port 2>/dev/null)
  [ -n "$pids" ] && echo "Menghentikan proses lama di port $port" && kill $pids 2>/dev/null
done
sleep 1
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Menginstall library (1-3 menit, hanya saat pertama kali atau setelah pembaruan)..."
  npm install || { read -p "npm install gagal. Tekan Enter..."; exit 1; }
fi
echo "Menjalankan blockchain lokal + web JuriChain. Biarkan jendela ini terbuka. Ctrl+C untuk berhenti."
npm start
