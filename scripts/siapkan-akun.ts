import "dotenv/config";
import fs from "fs";
import path from "path";
import { ethers } from "ethers";

/**
 * Menyiapkan akun MetaMask untuk demo: mengirim sedikit ETH untuk gas ke semua akun, lalu memberi
 * peran Panitia ke akun PERTAMA. Dijalankan setelah deploy.
 *
 *   Lokal  : npm run siapkan -- 0xPanitia 0xJuri1 0xJuri2 0xJuri3 0xPesertaA 0xPesertaB
 *   Testnet: npm run siapkan:base-sepolia -- 0xPanitia 0xJuri1 ...
 *
 * Alasan: MetaMask menolak tanda tangan dari akun uji bawaan Hardhat karena private key-nya publik,
 * jadi demo memakai akun MetaMask sendiri.
 */
const JARINGAN = {
  lokal: { berkas: "localhost.json", rpc: "http://127.0.0.1:8545", chainId: 31337n, eth: "10" },
  "base-sepolia": {
    berkas: "baseSepolia.json",
    rpc: process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
    chainId: 84532n,
    eth: "0.0001",
  },
} as const;

const ABI = ["function admin() view returns (address)", "function isPanitia(address) view returns (bool)", "function aturPanitia(address,bool)"];

async function main() {
  const [nama, ...argumen] = process.argv.slice(2);
  const j = JARINGAN[nama as keyof typeof JARINGAN];
  if (!j) throw new Error(`Jaringan "${nama}" tidak dikenal. Pakai: ${Object.keys(JARINGAN).join(" / ")}`);
  if (argumen.length === 0) throw new Error("Tulis minimal satu alamat akun MetaMask, dipisah spasi. Akun pertama menjadi Panitia.");
  const salah = argumen.filter((a) => !ethers.isAddress(a));
  if (salah.length) throw new Error(`Alamat tidak valid: ${salah.join(", ")}`);
  const akun = argumen.map((a) => ethers.getAddress(a));
  if (new Set(akun).size !== akun.length) throw new Error("Ada alamat ganda. Panitia, juri, dan peserta harus memakai akun berbeda.");

  const berkas = path.join(__dirname, "..", "deployments", j.berkas);
  if (!fs.existsSync(berkas)) throw new Error(`Kontrak belum di-deploy ke ${nama}. Jalankan deploy dulu.`);
  const { address } = JSON.parse(fs.readFileSync(berkas, "utf8"));

  const jaringan = ethers.Network.from(j.chainId);
  const provider = new ethers.JsonRpcProvider(j.rpc, jaringan, { staticNetwork: jaringan, cacheTimeout: -1 });
  const chainId = BigInt(await provider.send("eth_chainId", []));
  if (chainId !== j.chainId) throw new Error(`chainId RPC ${chainId}, seharusnya ${j.chainId}.`);
  if ((await provider.getCode(address)) === "0x") throw new Error(`Tidak ada kontrak di ${address}. Node di-restart? Jalankan deploy lagi.`);

  if (nama !== "lokal" && !process.env.PRIVATE_KEY) throw new Error("PRIVATE_KEY belum diisi di .env.");
  const admin = nama === "lokal" ? await provider.getSigner(0) : new ethers.Wallet(process.env.PRIVATE_KEY!, provider);
  const alamatAdmin = await admin.getAddress();
  const jc = new ethers.Contract(address, ABI, admin);
  if ((await jc.admin()) !== alamatAdmin) throw new Error(`Akun ${alamatAdmin} bukan admin kontrak ${address}.`);

  const target = ethers.parseEther(j.eth);
  for (const [i, a] of akun.entries()) {
    const saldo = await provider.getBalance(a);
    if (a !== alamatAdmin && saldo < target) await (await admin.sendTransaction({ to: a, value: target - saldo })).wait();
    if (i === 0 && !(await jc.isPanitia(a))) await (await jc.aturPanitia(a, true)).wait();
    console.log(`${a}  ${ethers.formatEther(await provider.getBalance(a))} ETH${i === 0 ? "  Panitia" : ""}`);
  }
  console.log(`\nSelesai. Kontrak: ${address}. Juri dan peserta ditetapkan panitia lewat halaman /panitia.`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(`Gagal: ${e.shortMessage ?? e.message}`);
    process.exit(1);
  });
