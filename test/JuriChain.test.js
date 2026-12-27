const { expect } = require("chai");
const { ethers } = require("hardhat");

const S = { DIBUAT: 0n, PENDAFTARAN: 1n, COMMIT: 2n, REVEAL: 3n, DIUMUMKAN: 4n, SENGKETA: 5n };

async function expectRevert(promise, text) {
  try {
    await promise;
  } catch (e) {
    if (text) expect(e.message).to.include(text);
    return;
  }
  throw new Error("transaksi seharusnya gagal");
}

function hashCommit(idLomba, idKarya, nilai, salt, juri) {
  return ethers.solidityPackedKeccak256(
    ["uint256", "uint256", "uint256", "bytes32", "address"],
    [idLomba, idKarya, nilai, salt, juri]
  );
}

function input(over = {}) {
  return {
    nama: "Lomba Poster", kategori: "Desain", ringkasan: "uji", aturan: "Aturan v1", hadiah: "Juara 1: sertifikat",
    kuorum: 2, batasPendaftaran: 0, tanggalPengumuman: 0,
    kriteria: ["Kreativitas", "Tema", "Teknik"], bobot: [40, 35, 25], ...over,
  };
}

describe("JuriChain", function () {
  let jc, org, jA, jB, jC, p1, p2, luar;

  beforeEach(async function () {
    [org, jA, jB, jC, p1, p2, luar] = await ethers.getSigners();
    jc = await (await ethers.getContractFactory("JuriChain")).deploy();
    await jc.buatLomba(input());
    for (const j of [jA, jB, jC]) await jc.tetapkanJuri(1, j.address);
  });

  it("menjalankan alur lengkap sampai skor diumumkan (contoh 81,75)", async function () {
    await jc.majukanTahap(1);
    await jc.connect(p1).kumpulkanKarya(1, "Karya P1", "desk", "https://drive/x", ethers.id("isi berkas"));
    await jc.majukanTahap(1);
    expect((await jc.getLomba(1)).status).to.equal(S.COMMIT);

    const nilai = { [jA.address]: 8100, [jB.address]: 7850, [jC.address]: 8575 };
    const salt = {};
    for (const j of [jA, jB, jC]) {
      salt[j.address] = ethers.hexlify(ethers.randomBytes(32));
      await jc.connect(j).kirimCommit(1, 1, hashCommit(1, 1, nilai[j.address], salt[j.address], j.address));
    }
    // nilai belum terlihat selama commit
    expect(await jc.nilaiJuri(1, 1, jA.address)).to.equal(0n);

    await jc.majukanTahap(1);
    for (const j of [jA, jB, jC]) await jc.connect(j).revealNilai(1, 1, nilai[j.address], salt[j.address]);
    await jc.majukanTahap(1);

    const [rata, n, sah] = await jc.lihatSkor(1, 1);
    expect(rata).to.equal(8175n); // 24.525 / 3 = 8.175 -> 81,75
    expect(n).to.equal(3n);
    expect(sah).to.equal(true);
  });

  it("menolak reveal yang tidak cocok dengan commit", async function () {
    await jc.majukanTahap(1);
    await jc.connect(p1).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash);
    await jc.majukanTahap(1);
    const salt = ethers.hexlify(ethers.randomBytes(32));
    await jc.connect(jA).kirimCommit(1, 1, hashCommit(1, 1, 7000, salt, jA.address));
    await jc.majukanTahap(1);
    await expectRevert(jc.connect(jA).revealNilai(1, 1, 9000, salt), "hash tidak cocok");
  });

  it("skor belum sah jika reveal kurang dari kuorum", async function () {
    await jc.majukanTahap(1);
    await jc.connect(p1).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash);
    await jc.majukanTahap(1);
    const salt = ethers.hexlify(ethers.randomBytes(32));
    await jc.connect(jA).kirimCommit(1, 1, hashCommit(1, 1, 8000, salt, jA.address));
    await jc.majukanTahap(1);
    await jc.connect(jA).revealNilai(1, 1, 8000, salt);
    const [rata, n, sah] = await jc.lihatSkor(1, 1);
    expect([rata, n, sah]).to.deep.equal([0n, 1n, false]);
  });

  it("menegakkan hak akses dan urutan tahap", async function () {
    await expectRevert(jc.connect(luar).majukanTahap(1), "BukanPenyelenggara");
    await expectRevert(jc.connect(p1).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash), "TahapSalah");
    await jc.majukanTahap(1);
    await expectRevert(jc.connect(jA).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash), "juri tidak boleh");
    await jc.connect(p1).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash);
    await expectRevert(jc.connect(p1).kumpulkanKarya(1, "K2", "", "", ethers.ZeroHash), "sudah mengumpulkan");
    await jc.majukanTahap(1);
    await expectRevert(jc.connect(luar).kirimCommit(1, 1, ethers.id("x")), "BukanJuri");
  });

  it("peserta bisa mengajukan sengketa dan penyelenggara menyelesaikannya", async function () {
    await jc.majukanTahap(1);
    await jc.connect(p1).kumpulkanKarya(1, "K", "", "", ethers.ZeroHash);
    await jc.majukanTahap(1);
    await jc.majukanTahap(1);
    await jc.majukanTahap(1);
    await expectRevert(jc.connect(luar).ajukanSengketa(1, "x"), "hanya peserta");
    await jc.connect(p1).ajukanSengketa(1, "nilai tidak wajar");
    expect((await jc.getLomba(1)).status).to.equal(S.SENGKETA);
    await jc.selesaikanSengketa(1, "sudah ditinjau");
    expect((await jc.getLomba(1)).status).to.equal(S.DIUMUMKAN);
  });

  it("memvalidasi kriteria: total bobot harus 100", async function () {
    await expectRevert(jc.buatLomba(input({ bobot: [40, 35, 20] })), "total bobot harus 100");
    await expectRevert(jc.buatLomba(input({ kriteria: ["A"], bobot: [60, 40] })), "tidak sepadan");
    const [nama, bobot] = await jc.getKriteria(1);
    expect(nama).to.deep.equal(["Kreativitas", "Tema", "Teknik"]);
    expect(bobot.map(Number)).to.deep.equal([40, 35, 25]);
  });

  it("mengunci aturan saat pendaftaran dibuka", async function () {
    await jc.ubahAturan(1, "Aturan v2");
    await jc.majukanTahap(1);
    const l = await jc.getLomba(1);
    expect(l.aturan).to.equal("Aturan v2");
    expect(l.hashAturan).to.equal(ethers.keccak256(ethers.toUtf8Bytes("Aturan v2")));
    await expectRevert(jc.ubahAturan(1, "Aturan v3"), "TahapSalah");
  });

  it("menyimpan profil akun di blockchain", async function () {
    await jc.connect(jA).aturProfil("Dr. Rina Kartika", "Universitas Contoh");
    const p = await jc.getProfil(jA.address);
    expect([p.nama, p.institusi, p.ada]).to.deep.equal(["Dr. Rina Kartika", "Universitas Contoh", true]);
  });
});
