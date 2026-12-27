// Pengaturan jaringan. Mode dipilih saat web dijalankan:
//   npm start          -> jaringan lokal Hardhat (akun demo)
//   npm run testnet    -> Ethereum Sepolia testnet publik (MetaMask)
//   npm run base       -> Base Sepolia, testnet L2 publik (MetaMask)
import lokal from "./contract.json";
import sepoliaFile from "./sepolia.json";
import baseFile from "./base-sepolia.json";

const env = import.meta.env || {};
export const MODE = ["sepolia", "base-sepolia"].includes(env.VITE_JARINGAN) ? env.VITE_JARINGAN : "lokal";
export const TESTNET = MODE !== "lokal";

const asal = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:5173";

export const JARINGAN = {
  lokal: {
    id: 31337, hex: "0x7a69", nama: "Hardhat Lokal", singkat: "Lokal",
    rpc: [`${asal}/rpc`], rpcMetaMask: "http://127.0.0.1:8545", explorer: null, poll: 1000,
  },
  sepolia: {
    id: 11155111, hex: "0xaa36a7", nama: "Sepolia Testnet", singkat: "Sepolia",
    rpc: env.VITE_SEPOLIA_RPC
      ? [env.VITE_SEPOLIA_RPC.startsWith("/") ? asal + env.VITE_SEPOLIA_RPC : env.VITE_SEPOLIA_RPC]
      : ["https://ethereum-sepolia-rpc.publicnode.com", "https://sepolia.drpc.org", "https://rpc.sepolia.org"],
    rpcMetaMask: "https://ethereum-sepolia-rpc.publicnode.com",
    explorer: "https://sepolia.etherscan.io", explorerNama: "Etherscan", poll: 4000, mataUang: "ETH Sepolia",
    faucet: [
      ["Google Cloud Web3 Faucet", "https://cloud.google.com/application/web3/faucet/ethereum/sepolia"],
      ["Sepolia PoW Faucet (pk910)", "https://sepolia-faucet.pk910.de/"],
      ["Alchemy Sepolia Faucet", "https://www.alchemy.com/faucets/ethereum-sepolia"],
    ],
  },
  "base-sepolia": {
    id: 84532, hex: "0x14a34", nama: "Base Sepolia", singkat: "Base",
    rpc: env.VITE_BASE_RPC
      ? [env.VITE_BASE_RPC.startsWith("/") ? asal + env.VITE_BASE_RPC : env.VITE_BASE_RPC]
      : ["https://sepolia.base.org", "https://base-sepolia-rpc.publicnode.com"],
    rpcMetaMask: "https://sepolia.base.org",
    explorer: "https://sepolia.basescan.org", explorerNama: "BaseScan", poll: 2000, mataUang: "ETH Base Sepolia",
    faucet: [
      ["Coinbase Developer Platform Faucet", "https://portal.cdp.coinbase.com/products/faucet"],
      ["thirdweb Base Sepolia Faucet", "https://thirdweb.com/base-sepolia-testnet"],
      ["QuickNode Base Sepolia Faucet", "https://faucet.quicknode.com/base/sepolia"],
    ],
  },
}[MODE];
export const EXPLORER = JARINGAN.explorerNama || "Etherscan";

// Alamat kontrak di testnet: dari <jaringan>.json (dibagikan lewat folder proyek) atau dari browser ini.
const KUNCI_KONTRAK = `jurichain:kontrak:${MODE}`;
function kontrakTestnet() {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI_KONTRAK) || "null");
    if (s?.address) return s;
  } catch {}
  const f = MODE === "base-sepolia" ? baseFile : sepoliaFile;
  return f?.address ? f : null;
}
const k = TESTNET ? kontrakTestnet() : lokal;
export const CONTRACT = k?.address || null;
export const DEPLOY_BLOCK = BigInt(k?.deployBlock ?? 0);

/** Simpan alamat kontrak baru di browser dan (kalau bisa) di file web/src/<jaringan>.json. */
export async function pakaiKontrak(address, deployBlock) {
  const data = { address, deployBlock: Number(deployBlock || 0), jaringan: MODE, disimpan: new Date().toISOString() };
  try { localStorage.setItem(KUNCI_KONTRAK, JSON.stringify(data)); } catch {}
  try {
    await fetch("/api/simpan-kontrak", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
  } catch {}
}
export function lupakanKontrak() {
  try { localStorage.removeItem(KUNCI_KONTRAK); } catch {}
}

export const linkTx = (h) => (JARINGAN.explorer && h ? `${JARINGAN.explorer}/tx/${h}` : null);
export const linkAlamat = (a) => (JARINGAN.explorer && a ? `${JARINGAN.explorer}/address/${a}` : null);
export const linkBlok = (b) => (JARINGAN.explorer && b != null ? `${JARINGAN.explorer}/block/${b}` : null);
export const FILE_KONTRAK = `web/src/${MODE}.json`;
