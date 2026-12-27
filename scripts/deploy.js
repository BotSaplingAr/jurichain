// Deploy JuriChain ke jaringan lokal, simpan alamat + ABI untuk web,
// lalu isi data contoh (bisa dimatikan dengan SEED=0).
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");
const { PROFIL, lomba, KARYA } = require("./data-contoh");

async function main() {
  const { ethers } = hre;
  const akun = await ethers.getSigners();

  const jc = await (await ethers.getContractFactory("JuriChain")).deploy();
  await jc.waitForDeployment();
  const address = await jc.getAddress();
  const rc = await jc.deploymentTransaction().wait();
  console.log(`JuriChain ter-deploy di ${address} (gasUsed deploy: ${rc.gasUsed})`);

  const artifact = await hre.artifacts.readArtifact("JuriChain");
  const out = path.join(__dirname, "..", "web", "src", "contract.json");
  fs.writeFileSync(out, JSON.stringify({ address, chainId: 31337, deployBlock: rc.blockNumber, abi: artifact.abi }, null, 2));
  console.log(`Alamat dan ABI disimpan ke ${path.relative(process.cwd(), out)}`);

  if (process.env.SEED === "0") return;

  const tx = async (p) => (await p).wait();
  const [org, j1, j2, j3, p1, p2, p3, p4] = akun;
  const juri = [j1, j2, j3];

  for (let i = 0; i < PROFIL.length; i++) await tx(jc.connect(akun[i]).aturProfil(...PROFIL[i]));

  const now = (await ethers.provider.getBlock("latest")).timestamp;
  const data = lomba(now);
  for (const l of data) {
    await tx(jc.buatLomba({
      nama: l.nama, kategori: l.kategori, ringkasan: l.ringkasan, aturan: l.aturan, hadiah: l.hadiah.join("\n"),
      kuorum: l.kuorum, batasPendaftaran: l.batas, tanggalPengumuman: l.umum,
      kriteria: l.kriteria.map((k) => k[0]), bobot: l.kriteria.map((k) => k[1]),
    }));
  }

  // Lomba 1: poster, berhenti di tahap pendaftaran dengan 3 karya (untuk demo utama).
  for (const j of juri) await tx(jc.tetapkanJuri(1, j.address));
  await tx(jc.majukanTahap(1));
  for (const [i, p] of [p1, p2, p3].entries()) {
    const [judul, desk] = KARYA.poster[i];
    await tx(jc.connect(p).kumpulkanKarya(1, judul, desk, `https://drive.google.com/contoh/poster-${i + 1}`, ethers.id(`berkas:${judul}`)));
  }

  // Lomba 2: esai, sudah selesai dinilai dan diumumkan.
  for (const j of juri) await tx(jc.tetapkanJuri(2, j.address));
  await tx(jc.majukanTahap(2));
  for (const [i, p] of [p1, p2, p4].entries()) {
    const [judul, desk] = KARYA.esai[i];
    await tx(jc.connect(p).kumpulkanKarya(2, judul, desk, `https://drive.google.com/contoh/esai-${i + 1}`, ethers.id(`berkas:${judul}`)));
  }
  await tx(jc.majukanTahap(2));
  const bobot = data[1].kriteria.map((k) => k[1]);
  const rahasia = [];
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 3; j++) {
      const nilai = KARYA.nilaiEsai[k][j].reduce((s, v, i) => s + v * bobot[i], 0);
      const salt = ethers.hexlify(ethers.randomBytes(32));
      rahasia.push({ k: k + 1, juri: juri[j], nilai, salt });
      const h = ethers.solidityPackedKeccak256(["uint256", "uint256", "uint256", "bytes32", "address"], [2, k + 1, nilai, salt, juri[j].address]);
      await tx(jc.connect(juri[j]).kirimCommit(2, k + 1, h));
    }
  }
  await tx(jc.majukanTahap(2));
  for (const r of rahasia) await tx(jc.connect(r.juri).revealNilai(2, r.k, r.nilai, r.salt));
  await tx(jc.majukanTahap(2));

  // Lomba 3: hackathon, masih tahap persiapan dengan 1 juri.
  await tx(jc.tetapkanJuri(3, j1.address));

  console.log("Data contoh dibuat: 3 lomba (pendaftaran, diumumkan, persiapan), 8 profil akun.");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
