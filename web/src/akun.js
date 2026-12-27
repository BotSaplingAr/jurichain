// Sistem akun portal untuk demo lokal.
// Setiap akun dipetakan ke satu dompet bawaan Hardhat (index 0-19). Transaksi tetap ditandatangani
// oleh dompet itu, jadi hak akses tetap ditegakkan oleh smart contract, bukan oleh halaman web.
// Kata sandi disimpan sebagai hash SHA-256 di browser. Untuk produksi, login diganti dompet (MetaMask)
// atau layanan autentikasi sungguhan.
import { akunLokal } from "./chain.js";

export const SANDI_DEMO = "jurichain";

export const AKUN_DEMO = [
  { username: "panitia", index: 0, peran: "penyelenggara" },
  { username: "rina", index: 1, peran: "juri" },
  { username: "bagas", index: 2, peran: "juri" },
  { username: "sinta", index: 3, peran: "juri" },
  { username: "ahmad", index: 4, peran: "peserta" },
  { username: "nadia", index: 5, peran: "peserta" },
  { username: "kevin", index: 6, peran: "peserta" },
  { username: "laras", index: 7, peran: "peserta" },
];

export const PERAN_LABEL = { penyelenggara: "Penyelenggara", juri: "Juri", peserta: "Peserta" };

const KUNCI_AKUN = "jurichain:akun";
const KUNCI_SESI = "jurichain:sesi";

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function bacaJSON(k, d) {
  try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; }
}
function tulisJSON(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}

export function akunTerdaftar() {
  return bacaJSON(KUNCI_AKUN, []);
}

function buatSesi(a) {
  return { jenis: "lokal", username: a.username, index: a.index, peran: a.peran, alamat: akunLokal(a.index).address };
}

export async function masuk(username, sandi) {
  const u = username.trim().toLowerCase();
  const demo = AKUN_DEMO.find((a) => a.username === u);
  if (demo) {
    if (sandi !== SANDI_DEMO) throw new Error("Kata sandi salah.");
    return simpanSesi(buatSesi(demo));
  }
  const a = akunTerdaftar().find((x) => x.username === u);
  if (!a) throw new Error("Nama pengguna belum terdaftar.");
  if ((await sha256(sandi)) !== a.sandi) throw new Error("Kata sandi salah.");
  return simpanSesi(buatSesi(a));
}

export async function daftar({ username, sandi, peran }) {
  const u = username.trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(u)) throw new Error("Nama pengguna 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.");
  if (sandi.length < 6) throw new Error("Kata sandi minimal 6 karakter.");
  const semua = akunTerdaftar();
  if (AKUN_DEMO.some((a) => a.username === u) || semua.some((a) => a.username === u)) throw new Error("Nama pengguna sudah dipakai.");
  const terpakai = new Set([...AKUN_DEMO, ...semua].map((a) => a.index));
  let index = 8;
  while (terpakai.has(index)) index++;
  if (index > 19) throw new Error("Semua 20 dompet demo sudah terpakai. Hapus data browser untuk memulai ulang.");
  const a = { username: u, sandi: await sha256(sandi), index, peran };
  tulisJSON(KUNCI_AKUN, [...semua, a]);
  return buatSesi(a);
}

export function masukMetaMask(alamat, peran = "penyelenggara") {
  return simpanSesi({ jenis: "metamask", username: null, index: null, peran, alamat });
}

export function simpanSesi(s) {
  tulisJSON(KUNCI_SESI, s);
  return s;
}
export const sesiTersimpan = () => bacaJSON(KUNCI_SESI, null);
export function keluar() {
  try { localStorage.removeItem(KUNCI_SESI); } catch {}
}
