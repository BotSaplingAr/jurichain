import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

// Menyimpan alamat kontrak testnet ke web/src/<jaringan>.json setelah deploy dari halaman /pasang.
function simpanKontrak() {
  return {
    name: "jurichain-simpan-kontrak",
    configureServer(server) {
      server.middlewares.use("/api/simpan-kontrak", (req, res) => {
        if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
        let body = "";
        req.on("data", (c) => { body += c; if (body.length > 2000) req.destroy(); });
        req.on("end", () => {
          try {
            const d = JSON.parse(body);
            if (!/^0x[0-9a-fA-F]{40}$/.test(d.address)) throw new Error("alamat");
            const jaringan = d.jaringan === "base-sepolia" ? "base-sepolia" : "sepolia";
            const isi = { address: d.address, deployBlock: Number(d.deployBlock) || 0, jaringan, disimpan: new Date().toISOString() };
            fs.writeFileSync(path.resolve(`web/src/${jaringan}.json`), JSON.stringify(isi, null, 2) + "\n");
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ ok: true }));
          } catch { res.statusCode = 400; res.end(JSON.stringify({ ok: false })); }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  root: "web",
  plugins: [react(), simpanKontrak()],
  server: {
    port: 5173,
    // Mode testnet dibuka oleh launcher di Chrome (MetaMask), jadi Vite tidak membuka browser sendiri.
    open: mode !== "testnet" && mode !== "base",
    host: "127.0.0.1",
    // RPC blockchain lewat origin web yang sama, supaya browser apa pun bisa terhubung.
    proxy: { "/rpc": { target: "http://127.0.0.1:8545", changeOrigin: true, rewrite: () => "/" } },
    // sepolia.json ditulis oleh halaman /pasang; tidak perlu memuat ulang halaman saat berkas itu berubah.
    watch: { ignored: ["**/sepolia.json", "**/base-sepolia.json"] },
  },
  build: { outDir: "../dist", emptyOutDir: true },
}));
