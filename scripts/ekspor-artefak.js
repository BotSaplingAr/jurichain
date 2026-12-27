// Simpan ABI + bytecode JuriChain ke web/src/artefak.json supaya web bisa deploy kontrak lewat MetaMask.
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");
async function main() {
  await hre.run("compile");
  const a = await hre.artifacts.readArtifact("JuriChain");
  fs.writeFileSync(path.join(__dirname, "..", "web", "src", "artefak.json"), JSON.stringify({ abi: a.abi, bytecode: a.bytecode }));
  console.log("artefak.json diperbarui");
}
main().catch((e) => { console.error(e); process.exit(1); });
