import {
  createPublicClient, createWalletClient, custom, defineChain, encodePacked, fallback, http, keccak256, toBytes, toHex,
} from "viem";
import { mnemonicToAccount } from "viem/accounts";
import artefak from "./artefak.json";
import { CONTRACT, DEPLOY_BLOCK, JARINGAN, TESTNET } from "./jaringan.js";

export { CONTRACT, DEPLOY_BLOCK };
export const ABI = artefak.abi;
export const BYTECODE = artefak.bytecode;

export const rantai = defineChain({
  id: JARINGAN.id,
  name: JARINGAN.nama,
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: JARINGAN.rpc } },
  blockExplorers: JARINGAN.explorer ? { default: { name: JARINGAN.explorerNama || "Etherscan", url: JARINGAN.explorer } } : undefined,
});
export const localChain = rantai;

const transport = JARINGAN.rpc.length > 1
  ? fallback(JARINGAN.rpc.map((u) => http(u, { batch: { batchSize: 50, wait: 16 }, retryCount: 2 })))
  : http(JARINGAN.rpc[0], { batch: { batchSize: 200, wait: 8 } });

export const publicClient = createPublicClient({ chain: rantai, transport, pollingInterval: JARINGAN.poll });

// Akun bawaan Hardhat. Mnemonic ini publik dan HANYA untuk jaringan lokal.
const DEV_MNEMONIC = "test test test test test test test test test test test junk";
export const akunLokal = (index) => mnemonicToAccount(DEV_MNEMONIC, { addressIndex: index });

export function walletFor(sesi) {
  if (sesi.jenis === "metamask") {
    return createWalletClient({ account: sesi.alamat, chain: rantai, transport: custom(window.ethereum) });
  }
  return createWalletClient({ account: akunLokal(sesi.index), chain: rantai, transport: http(JARINGAN.rpc[0]) });
}

export const adaMetaMask = () => typeof window !== "undefined" && !!window.ethereum;

/** Pastikan MetaMask berada di jaringan yang benar (Sepolia, Base Sepolia, atau Hardhat lokal). */
export async function pastikanJaringan() {
  const id = await window.ethereum.request({ method: "eth_chainId" });
  if (parseInt(id, 16) === JARINGAN.id) return;
  try {
    await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: JARINGAN.hex }] });
  } catch (e) {
    if (e?.code === 4001) throw e;
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: JARINGAN.hex, chainName: JARINGAN.nama, rpcUrls: [JARINGAN.rpcMetaMask],
        nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
        ...(JARINGAN.explorer ? { blockExplorerUrls: [JARINGAN.explorer] } : {}),
      }],
    });
  }
}

export async function connectMetaMask() {
  if (!adaMetaMask()) throw new Error("MetaMask belum terpasang di browser ini. Pasang ekstensi MetaMask di Chrome, lalu muat ulang halaman.");
  const [alamat] = await window.ethereum.request({ method: "eth_requestAccounts" });
  await pastikanJaringan();
  return alamat;
}

/** Deploy kontrak JuriChain dari dompet MetaMask. Mengembalikan { address, blockNumber, hash }. */
export async function deployLewatMetaMask(alamat, onHash) {
  await pastikanJaringan();
  const w = createWalletClient({ account: alamat, chain: rantai, transport: custom(window.ethereum) });
  const hash = await w.deployContract({ abi: ABI, bytecode: BYTECODE, args: [] });
  onHash?.(hash);
  const rc = await publicClient.waitForTransactionReceipt({ hash, timeout: 300_000 });
  if (rc.status !== "success" || !rc.contractAddress) throw new Error("Deploy gagal di blockchain.");
  return { address: rc.contractAddress, blockNumber: rc.blockNumber, hash };
}

/** Simulasi dulu supaya alasan gagal (require / custom error) terbaca, lalu kirim dan tunggu receipt. */
export async function kirimTx(sesi, functionName, args) {
  if (!CONTRACT) throw new Error("Kontrak JuriChain belum dipasang di jaringan ini. Buka halaman Pasang kontrak.");
  const account = sesi.jenis === "metamask" ? sesi.alamat : akunLokal(sesi.index);
  if (sesi.jenis === "metamask") await pastikanJaringan();
  const { request } = await publicClient.simulateContract({ address: CONTRACT, abi: ABI, functionName, args, account });
  const hash = await walletFor(sesi).writeContract(request);
  return publicClient.waitForTransactionReceipt({ hash, timeout: 300_000 });
}

export const baca = (functionName, args = []) =>
  publicClient.readContract({ address: CONTRACT, abi: ABI, functionName, args });

export function hitungCommit(idLomba, idKarya, nilai, salt, juri) {
  return keccak256(
    encodePacked(["uint256", "uint256", "uint256", "bytes32", "address"], [BigInt(idLomba), BigInt(idKarya), BigInt(nilai), salt, juri])
  );
}

export const hashTeks = (s) => keccak256(toBytes(s));
export const saltBaru = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
export async function hashBerkas(file) {
  return keccak256(new Uint8Array(await file.arrayBuffer()));
}

// Salt juri disimpan di browser juri. Wajib ada saat reveal.
const kunci = (l, k, j) => `jurichain:salt:${String(CONTRACT).toLowerCase()}:${l}:${k}:${j.toLowerCase()}`;
export function simpanRahasia(l, k, j, data) {
  try { localStorage.setItem(kunci(l, k, j), JSON.stringify(data)); } catch {}
}
export function ambilRahasia(l, k, j) {
  try { return JSON.parse(localStorage.getItem(kunci(l, k, j)) || "null"); } catch { return null; }
}
export function semuaRahasia(juri) {
  const out = [];
  try {
    const awal = `jurichain:salt:${String(CONTRACT).toLowerCase()}:`;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(awal) && key.endsWith(juri.toLowerCase())) out.push(JSON.parse(localStorage.getItem(key)));
    }
  } catch {}
  return out;
}

const PESAN_ERROR = {
  BukanPenyelenggara: "Hanya penyelenggara lomba ini yang bisa melakukan aksi tersebut.",
  BukanJuri: "Akun ini bukan juri di lomba ini.",
  TahapSalah: "Aksi ini tidak tersedia di tahap lomba saat ini.",
  LombaTidakAda: "Lomba tidak ditemukan.",
  KaryaTidakAda: "Karya tidak ditemukan.",
};

export function pesanError(e) {
  const teks = [e?.shortMessage, e?.message, e?.cause?.shortMessage, ...(e?.metaMessages || [])].filter(Boolean).join(" ");
  if (/fetch|ECONNREFUSED|HTTP request failed|Failed to fetch/i.test(teks)) {
    return TESTNET
      ? `Tidak bisa terhubung ke ${JARINGAN.nama}. Periksa koneksi internet, lalu coba lagi.`
      : "Tidak bisa terhubung ke blockchain lokal. Pastikan jendela Terminal JuriChain masih berjalan.";
  }
  if (/insufficient funds|exceeds the balance|gas required exceeds/i.test(teks)) {
    return `Saldo ETH di dompet ini tidak cukup untuk biaya gas. Ambil ${JARINGAN.mataUang || "ETH testnet"} gratis dari faucet, lalu coba lagi.`;
  }
  if (/User rejected|denied/i.test(teks)) return "Transaksi dibatalkan di dompet.";
  const nama = e?.cause?.data?.errorName || Object.keys(PESAN_ERROR).find((n) => teks.includes(n));
  if (nama && PESAN_ERROR[nama]) return PESAN_ERROR[nama];
  const m = teks.match(/reverted with the following reason:\s*([^\n]+?)(?:\s+Contract Call:|$)/) || teks.match(/reason:\s*([^\n]+)/);
  if (m) return kapital(m[1].trim()) + ".";
  return e?.shortMessage || e?.message || String(e);
}
const kapital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
