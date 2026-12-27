import { lokal } from "../i18n.js";
import React, { useEffect, useState } from "react";
import { formatEther, isAddress } from "viem";
import { CheckCircle2, Circle, ExternalLink, Wallet } from "lucide-react";
import { ABI, BYTECODE, adaMetaMask, connectMetaMask, deployLewatMetaMask, pesanError, publicClient } from "../chain.js";
import { CONTRACT, EXPLORER, FILE_KONTRAK, JARINGAN, TESTNET, linkAlamat, linkTx, pakaiKontrak } from "../jaringan.js";

const FAUCET = JARINGAN.faucet || [];
const MU = JARINGAN.mataUang || "ETH testnet";
import { useStore } from "../store.jsx";
import { Hash, Link } from "../ui.jsx";
import { Gelembung, Rangkong } from "../maskot.jsx";


const eth = (v) => (v == null ? "…" : `${Number(formatEther(v)).toLocaleString(lokal(), { maximumFractionDigits: 5 })} ETH`);

function Langkah({ no, judul, selesai, aktif, children }) {
  return (
    <li className={`pasang-langkah ${selesai ? "selesai" : ""} ${aktif ? "aktif" : ""}`}>
      <span className="pasang-ikon" aria-hidden>{selesai ? <CheckCircle2 size={24} /> : <Circle size={24} />}</span>
      <div>
        <h3><span className="redup">Langkah {no}.</span> {judul}</h3>
        {(aktif || selesai) && <div className="pasang-isi">{children}</div>}
      </div>
    </li>
  );
}

export function Pasang() {
  const { block } = useStore();
  const [alamat, setAlamat] = useState(null);
  const [saldo, setSaldo] = useState(null);
  const [biaya, setBiaya] = useState(null);
  const [galat, setGalat] = useState("");
  const [proses, setProses] = useState("");
  const [txDeploy, setTxDeploy] = useState(null);
  const [hasil, setHasil] = useState(null);
  const [tempel, setTempel] = useState("");
  const [baru, setBaru] = useState(!CONTRACT);

  useEffect(() => {
    if (!alamat) return;
    publicClient.getBalance({ address: alamat }).then(setSaldo).catch(() => {});
  }, [alamat, block]);

  useEffect(() => {
    if (!alamat) return;
    (async () => {
      try {
        const [gas, harga] = await Promise.all([
          publicClient.estimateGas({ account: alamat, data: BYTECODE }),
          publicClient.getGasPrice(),
        ]);
        setBiaya({ gas, wei: (gas * harga * 12n) / 10n });
      } catch { setBiaya(null); }
    })();
  }, [alamat]);

  if (!TESTNET) {
    return (
      <div className="halaman sempit">
        <h1>Pasang kontrak</h1>
        <p>Portal sedang berjalan di jaringan lokal Hardhat. Kontrak sudah dipasang otomatis saat <code>npm start</code>. Untuk memasang di testnet publik, jalankan <strong>Jalankan JuriChain Base.command</strong> (Base Sepolia) atau <strong>Jalankan JuriChain Testnet.command</strong> (Ethereum Sepolia).</p>
      </div>
    );
  }

  const hubungkan = async () => {
    setGalat(""); setProses("hubung");
    try { setAlamat(await connectMetaMask()); } catch (x) { setGalat(pesanError(x)); } finally { setProses(""); }
  };
  const deploy = async () => {
    setGalat(""); setProses("deploy");
    try {
      const r = await deployLewatMetaMask(alamat, setTxDeploy);
      await pakaiKontrak(r.address, r.blockNumber);
      setHasil(r);
    } catch (x) { setGalat(pesanError(x)); } finally { setProses(""); }
  };
  const pakaiTempel = async () => {
    setGalat("");
    const a = tempel.trim();
    if (!isAddress(a)) { setGalat("Alamat kontrak tidak valid. Contoh: 0x1234…abcd (42 karakter)."); return; }
    setProses("tempel");
    try {
      const kode = await publicClient.getCode({ address: a });
      if (!kode || kode === "0x") throw new Error(`Tidak ada smart contract di alamat itu pada jaringan ${JARINGAN.nama}.`);
      await publicClient.readContract({ address: a, abi: ABI, functionName: "jumlahLomba" });
      await pakaiKontrak(a, 0);
      window.location.hash = "/";
      window.location.reload();
    } catch (x) { setGalat(x.message?.includes("jumlahLomba") ? "Kontrak di alamat itu bukan JuriChain." : pesanError(x)); }
    finally { setProses(""); }
  };

  const adaMM = adaMetaMask();
  const cukup = saldo != null && (biaya ? saldo >= biaya.wei : saldo > 0n);

  return (
    <div className="halaman pasang">
      <header className="pasang-kepala">
        <div>
          <span className="chip-jaringan"><span className="titik on" /> {JARINGAN.nama} · chain ID {JARINGAN.id}</span>
          <h1>Pasang JuriChain di testnet publik</h1>
          <p className="redup">Kontrak dipasang dari dompet MetaMask Anda. Biaya gas dibayar dengan {MU} gratis dari faucet, bukan uang sungguhan. Private key tidak pernah keluar dari MetaMask.</p>
        </div>
        <div className="pasang-maskot">
          <Gelembung sisi="kanan">{hasil ? `Kontraknya sudah hidup di ${JARINGAN.nama}! Siapa pun bisa memeriksanya di ${EXPLORER}.` : "Aku temani sampai kontraknya terpasang, ya."}</Gelembung>
          <Rangkong ukuran={130} />
        </div>
      </header>

      {CONTRACT && !hasil && (
        <div className="panel pasang-ada">
          <p><strong>Kontrak yang sedang dipakai portal:</strong> <Hash v={CONTRACT} n={10} tautan={linkAlamat(CONTRACT)} /></p>
          <p className="redup kecil">Kontrak sudah terpasang, jadi tidak perlu deploy lagi.</p>
          <div className="baris-aksi kiri">
            <Link to="/masuk" className="tombol utama kilap">Masuk ke portal</Link>
            <a className="tombol" href={linkAlamat(CONTRACT)} target="_blank" rel="noreferrer">Lihat di {EXPLORER} <ExternalLink size={14} /></a>
            {!baru && <button className="tombol" onClick={() => setBaru(true)}>Pasang kontrak baru</button>}
          </div>
        </div>
      )}

      {baru && <ol className="pasang-daftar">
        <Langkah no={1} judul="Pasang MetaMask di browser" selesai={adaMM} aktif={!adaMM}>
          {adaMM ? <p>MetaMask terdeteksi di browser ini.</p> : (
            <>
              <p>Pasang ekstensi MetaMask dari situs resminya, buat dompet baru khusus tugas ini, lalu muat ulang halaman ini.</p>
              <a className="tombol utama" href="https://metamask.io/download/" target="_blank" rel="noreferrer">Buka metamask.io <ExternalLink size={14} /></a>
              <p className="kecil peringatan">Jangan pernah membagikan Secret Recovery Phrase ke siapa pun, termasuk ke dosen, teman, atau AI.</p>
            </>
          )}
        </Langkah>

        <Langkah no={2} judul={`Hubungkan dompet ke jaringan ${JARINGAN.nama}`} selesai={!!alamat} aktif={adaMM && !alamat}>
          {alamat ? <p>Terhubung: <Hash v={alamat} n={10} tautan={linkAlamat(alamat)} /></p> : (
            <>
              <p>MetaMask akan meminta izin menghubungkan akun, lalu meminta pindah ke jaringan {JARINGAN.nama}. Klik <strong>Connect</strong>, lalu <strong>Approve</strong> atau <strong>Switch network</strong>.</p>
              <button className="tombol utama kilap" onClick={hubungkan} disabled={proses === "hubung"}><Wallet size={16} /> {proses === "hubung" ? "Menunggu MetaMask…" : "Hubungkan MetaMask"}</button>
            </>
          )}
        </Langkah>

        <Langkah no={3} judul={`Isi saldo ${MU} (gratis)`} selesai={!!alamat && cukup} aktif={!!alamat && !cukup}>
          <p>Saldo sekarang: <strong>{eth(saldo)}</strong>{biaya && <> · perkiraan biaya deploy: <strong>{eth(biaya.wei)}</strong> ({biaya.gas.toLocaleString(lokal())} gas)</>}</p>
          {!cukup && (
            <>
              <p>Salin alamat dompet di atas, lalu minta {MU} di salah satu faucet ini. Pilih faucet yang tidak meminta saldo ETH asli. Saldo di halaman ini diperbarui otomatis setiap blok.</p>
              <ul className="daftar-faucet">
                {FAUCET.map(([n, u]) => <li key={u}><a className="tautan" href={u} target="_blank" rel="noreferrer">{n} <ExternalLink size={12} /></a></li>)}
              </ul>
            </>
          )}
        </Langkah>

        <Langkah no={4} judul="Deploy smart contract JuriChain" selesai={!!hasil} aktif={!!alamat && cukup && !hasil}>
          {hasil ? (
            <p>Kontrak terpasang di <Hash v={hasil.address} n={10} tautan={linkAlamat(hasil.address)} /> pada blok {hasil.blockNumber.toString()}.</p>
          ) : (
            <>
              <p>Klik tombol di bawah, periksa jaringan <strong>{JARINGAN.nama}</strong> dan biaya gas di jendela MetaMask, lalu klik <strong>Confirm</strong>. {JARINGAN.id === 84532 ? "Blok Base Sepolia terbentuk kira-kira setiap 2 detik." : "Blok Sepolia terbentuk kira-kira setiap 12 detik."}</p>
              <button className="tombol utama besar kilap" onClick={deploy} disabled={!!proses}>{proses === "deploy" ? (txDeploy ? "Menunggu blok…" : "Menunggu konfirmasi di MetaMask…") : `Deploy JuriChain ke ${JARINGAN.nama}`}</button>
              {txDeploy && <p className="kecil">Transaksi deploy: <Hash v={txDeploy} n={8} tautan={linkTx(txDeploy)} /></p>}
            </>
          )}
        </Langkah>

        <Langkah no={5} judul="Mulai pakai portal" selesai={false} aktif={!!hasil}>
          <p>Alamat kontrak sudah disimpan ke <code>{FILE_KONTRAK}</code>, jadi anggota kelompok yang memakai folder proyek yang sama langsung terhubung ke kontrak ini.</p>
          <div className="baris-aksi kiri">
            <a className="tombol" href={hasil ? linkAlamat(hasil.address) : "#"} target="_blank" rel="noreferrer">Lihat di {EXPLORER} <ExternalLink size={14} /></a>
            <button className="tombol utama kilap" onClick={() => { window.location.hash = "/masuk"; window.location.reload(); }}>Masuk ke portal</button>
          </div>
        </Langkah>
      </ol>}

      {galat && <p className="galat-teks" role="alert">{galat}</p>}

      <details className="panel pasang-tempel">
        <summary>Kontrak sudah dipasang teman sekelompok? Tempel alamatnya</summary>
        <div className="baris-aksi kiri">
          <input value={tempel} onChange={(e) => setTempel(e.target.value)} placeholder="0x…" className="mono" aria-label={`Alamat kontrak JuriChain di ${JARINGAN.nama}`} />
          <button className="tombol" onClick={pakaiTempel} disabled={proses === "tempel"}>{proses === "tempel" ? "Memeriksa…" : "Pakai kontrak ini"}</button>
        </div>
      </details>
    </div>
  );
}
