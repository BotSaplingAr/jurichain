import { lokal } from "./i18n.js";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ABI, CONTRACT, DEPLOY_BLOCK, akunLokal, baca, kirimTx, pesanError, publicClient } from "./chain.js";
import { keluar as keluarAkun, sesiTersimpan } from "./akun.js";
import { TESTNET } from "./jaringan.js";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

async function ambilEvent() {
  const akhir = await publicClient.getBlockNumber();
  try {
    return await publicClient.getContractEvents({ address: CONTRACT, abi: ABI, fromBlock: DEPLOY_BLOCK, toBlock: akhir });
  } catch (e) {
    // Sebagian RPC publik membatasi rentang blok per permintaan: ambil bertahap.
    const out = [];
    for (let a = DEPLOY_BLOCK; a <= akhir; a += 10000n) {
      const b = a + 9999n > akhir ? akhir : a + 9999n;
      out.push(...await publicClient.getContractEvents({ address: CONTRACT, abi: ABI, fromBlock: a, toBlock: b }));
    }
    return out;
  }
}

async function muatSemua(alamatTambahan) {
  if (!CONTRACT) return { lomba: [], profil: {}, events: [], tanpaKontrak: true };
  const n = Number(await baca("jumlahLomba"));
  const lomba = await Promise.all(range(n).map(async (i) => {
    const id = BigInt(i);
    const [l, juri, [namaK, bobotK]] = await Promise.all([baca("getLomba", [id]), baca("getJuri", [id]), baca("getKriteria", [id])]);
    const karya = await Promise.all(range(Number(l.jumlahKarya)).map(async (k) => {
      const kid = BigInt(k);
      const [kr, skor] = await Promise.all([baca("getKarya", [id, kid]), baca("lihatSkor", [id, kid])]);
      const perJuri = await Promise.all(juri.map(async (j) => {
        const [commit, reveal, nilai] = await Promise.all([
          baca("commitNilai", [id, kid, j]), baca("sudahReveal", [id, kid, j]), baca("nilaiJuri", [id, kid, j]),
        ]);
        return { juri: j, commit, reveal, nilai: Number(nilai) };
      }));
      return {
        ...kr, no: k, rata: Number(skor[0]), jumlahReveal: Number(skor[1]), sah: skor[2], perJuri,
        dikumpulkanPada: Number(kr.dikumpulkanPada),
      };
    }));
    return {
      ...l, no: i, juri, karya,
      kriteria: namaK.map((nama, x) => ({ nama, bobot: Number(bobotK[x]) })),
      batasPendaftaran: Number(l.batasPendaftaran), tanggalPengumuman: Number(l.tanggalPengumuman),
      dibuatPada: Number(l.dibuatPada),
    };
  }));

  const events = await ambilEvent();
  const alamat = new Set(alamatTambahan.map((a) => a.toLowerCase()));
  // Semua akun yang pernah mengisi profil, supaya penyelenggara bisa memilihnya sebagai juri.
  events.forEach((g) => { if (g.eventName === "ProfilDiperbarui") alamat.add(g.args.akun.toLowerCase()); });
  for (const l of lomba) {
    alamat.add(l.penyelenggara.toLowerCase());
    l.juri.forEach((j) => alamat.add(j.toLowerCase()));
    l.karya.forEach((k) => alamat.add(k.peserta.toLowerCase()));
  }
  const daftarAlamat = [...alamat];
  const profilList = await Promise.all(daftarAlamat.map((a) => baca("getProfil", [a])));
  const profil = {};
  daftarAlamat.forEach((a, i) => { if (profilList[i].ada) profil[a] = profilList[i]; });

  return { lomba, profil, events };
}

const DOMPET_DEMO = TESTNET ? [] : range(20).map((i) => akunLokal(i - 1).address);

export function StoreProvider({ children }) {
  const [block, setBlock] = useState(null);
  const [online, setOnline] = useState(true);
  const [data, setData] = useState(null);
  const [sesi, setSesi] = useState(() => sesiTersimpan());
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(null);
  const memuat = useRef(false);
  const ulang = useRef(false);

  const refresh = useCallback(async () => {
    if (memuat.current) { ulang.current = true; return; }
    memuat.current = true;
    try {
      const extra = [...DOMPET_DEMO, ...(sesi?.alamat ? [sesi.alamat] : [])];
      setData(await muatSemua(extra));
      setOnline(true);
    } catch (e) {
      console.warn(e);
      setOnline(false);
    } finally {
      memuat.current = false;
      if (ulang.current) { ulang.current = false; refresh(); }
    }
  }, [sesi?.alamat]);

  useEffect(() => {
    const un = publicClient.watchBlockNumber({
      emitOnBegin: true,
      onBlockNumber: (b) => { setBlock(b); setOnline(true); },
      onError: () => setOnline(false),
    });
    return () => un();
  }, []);
  useEffect(() => { refresh(); }, [block, refresh]);

  // Kalau akun atau jaringan di MetaMask diganti, sesi MetaMask diakhiri supaya tidak salah akun.
  useEffect(() => {
    const eth = typeof window !== "undefined" ? window.ethereum : null;
    if (!eth?.on || sesi?.jenis !== "metamask") return;
    const ganti = (akun) => {
      if (akun?.[0]?.toLowerCase() === sesi.alamat.toLowerCase()) return;
      keluarAkun(); setSesi(null);
      setToast({ ok: false, text: "Akun MetaMask berganti. Silakan masuk lagi dengan akun yang dipilih." });
      window.location.hash = "/masuk";
    };
    eth.on("accountsChanged", ganti);
    return () => eth.removeListener?.("accountsChanged", ganti);
  }, [sesi]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.ok ? 6000 : 12000);
    return () => clearTimeout(t);
  }, [toast]);

  /** Jalankan transaksi atas nama sesi yang sedang masuk. Mengembalikan receipt atau null. */
  const jalankan = useCallback(async (label, fn, args, opsi = {}) => {
    if (!sesi) { setToast({ ok: false, text: "Masuk ke portal dulu untuk melakukan aksi ini." }); return null; }
    setBusy(label);
    try {
      const rc = await kirimTx(sesi, fn, args);
      setToast({ ok: true, text: opsi.pesan || `${label} berhasil.`, detail: `Blok #${rc.blockNumber}, gas ${rc.gasUsed.toLocaleString(lokal())}`, hash: rc.transactionHash });
      return rc;
    } catch (e) {
      setToast({ ok: false, text: `${label} gagal. ${pesanError(e)}` });
      return null;
    } finally {
      setBusy(null);
      refresh();
    }
  }, [sesi, refresh]);

  const profilDari = useCallback((a) => (a && data?.profil[a.toLowerCase()]) || null, [data]);

  return (
    <Ctx.Provider value={{ block, online, data, sesi, setSesi, toast, setToast, busy, jalankan, refresh, profilDari }}>
      {children}
    </Ctx.Provider>
  );
}

/** Urutkan karya untuk papan peringkat: sah dulu, skor tertinggi, lalu yang mengumpulkan lebih awal. */
export function peringkat(karya) {
  const urut = [...karya].sort((a, b) =>
    Number(b.sah) - Number(a.sah) || b.rata - a.rata || a.dikumpulkanPada - b.dikumpulkanPada || a.no - b.no
  );
  let r = 0;
  return urut.map((k) => ({ ...k, peringkat: k.sah ? ++r : null }));
}

export function peranDi(l, alamat) {
  if (!alamat || !l) return { penyelenggara: false, juri: false, peserta: false, karya: null };
  const a = alamat.toLowerCase();
  const karya = l.karya.find((k) => k.peserta.toLowerCase() === a) || null;
  return {
    penyelenggara: l.penyelenggara.toLowerCase() === a,
    juri: l.juri.some((j) => j.toLowerCase() === a),
    peserta: !!karya,
    karya,
  };
}
