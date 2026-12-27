import React, { useEffect, useMemo, useState } from "react";
import { Bell, BellRing, CalendarPlus, ChevronLeft, ChevronRight, Download, Trash2 } from "lucide-react";
import { useStore } from "../store.jsx";
import { Link, Tombol, Field, Kosong } from "../ui.jsx";
import { Gelembung, Kilau, Rangkong } from "../maskot.jsx";
import {
  BULAN, HARI, JENIS, agendaLomba, awalHari, bacaPengingat, fmtJam, fmtTgl, hapusPengingat, kunciHari, relatif, sisaWaktu,
  tambahPengingat, ubahPengingat, unduhIcs, waktuSehariSebelum,
} from "../kalender.js";

/* ------------------------------------------------------------------ hook bersama */

export function usePengingat() {
  const { sesi } = useStore();
  const pemilik = sesi?.alamat || "tamu";
  const [list, setList] = useState(() => bacaPengingat(pemilik));
  useEffect(() => {
    const muat = () => setList(bacaPengingat(pemilik));
    muat();
    window.addEventListener("jurichain-pengingat", muat);
    window.addEventListener("storage", muat);
    return () => { window.removeEventListener("jurichain-pengingat", muat); window.removeEventListener("storage", muat); };
  }, [pemilik]);
  return { pemilik, list };
}

export function useAgenda() {
  const { data } = useStore();
  const { list } = usePengingat();
  return useMemo(() => [...agendaLomba(data?.lomba), ...list].sort((a, b) => a.waktu - b.waktu), [data, list]);
}

function useDetik() {
  const [kini, setKini] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setKini(new Date()), 1000); return () => clearInterval(t); }, []);
  return kini;
}

/* ------------------------------------------------------------------ hitung mundur */

export function HitungMundur({ target, judul, kecil = false }) {
  const kini = useDetik();
  const s = sisaWaktu(target, kini);
  const kotak = [[s.hari, "hari"], [s.jam, "jam"], [s.menit, "menit"], [s.detik, "detik"]];
  return (
    <div className={`hitung ${kecil ? "kecil" : ""}`} aria-live="off">
      {judul && <p className="hitung-judul">{judul}</p>}
      <div className="hitung-angka">
        {kotak.map(([n, l]) => (
          <div key={l}><strong key={`${l}-${n}`} className="flip">{String(n).padStart(2, "0")}</strong><span>{l}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ pemantau notifikasi */

export function PemantauPengingat() {
  const { setToast } = useStore();
  const { pemilik, list } = usePengingat();
  useEffect(() => {
    const cek = () => {
      const kini = new Date();
      for (const p of list) {
        if (!p.diberitahu && !p.selesai && p.waktu <= kini) {
          ubahPengingat(pemilik, p.id, { diberitahu: true });
          setToast({ ok: true, text: `Pengingat: ${p.judul}`, detail: p.catatan || fmtTgl(p.waktu) });
          try { if ("Notification" in window && Notification.permission === "granted") new Notification("JuriChain", { body: p.judul }); } catch {}
        }
      }
    };
    cek();
    const t = setInterval(cek, 15000);
    return () => clearInterval(t);
  }, [list, pemilik, setToast]);
  return null;
}

/* ------------------------------------------------------------------ lonceng di kepala situs */

export function Lonceng() {
  const agenda = useAgenda();
  const [buka, setBuka] = useState(false);
  const kini = new Date();
  const batas = new Date(kini.getTime() + 30 * 864e5);
  const dekat = agenda.filter((a) => a.waktu >= awalHari(kini) && a.waktu <= batas && a.jenis !== "dibuat" && !a.selesai).slice(0, 6);
  const jatuhTempo = agenda.filter((a) => a.jenis === "pengingat" && !a.selesai && a.waktu <= kini).length;
  return (
    <div className="lonceng">
      <button className={`lonceng-btn ${dekat.length ? "ada" : ""}`} aria-label={`Agenda dan pengingat, ${dekat.length} dalam 30 hari`} aria-expanded={buka} onClick={() => setBuka(!buka)}>
        {jatuhTempo ? <BellRing size={18} /> : <Bell size={18} />}
        {dekat.length > 0 && <span className="lonceng-jml">{dekat.length}</span>}
      </button>
      {buka && (
        <div className="lonceng-panel" role="dialog" aria-label="Agenda terdekat">
          <p className="lonceng-judul">30 hari ke depan</p>
          {dekat.length === 0 ? <p className="redup kecil">Tidak ada agenda dalam 30 hari ke depan.</p> : (
            <ul>
              {dekat.map((a) => (
                <li key={a.id}>
                  <span className={`titik-jenis ${JENIS[a.jenis].warna}`} />
                  <div><strong>{a.judul}</strong><span className="redup kecil">{relatif(a.waktu)}, {fmtJam(a.waktu)}</span></div>
                </li>
              ))}
            </ul>
          )}
          <Link to="/kalender" className="tombol kecil penuh" onClick={() => setBuka(false)}>Buka kalender</Link>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ mini agenda (dasbor) */

export function MiniAgenda({ hanyaLomba }) {
  const agenda = useAgenda();
  const kini = new Date();
  const depan = agenda.filter((a) => a.waktu >= kini && a.jenis !== "dibuat" && !a.selesai && (!hanyaLomba || !a.lomba || hanyaLomba.includes(a.lomba)));
  const berikut = depan[0];
  return (
    <div className="mini-agenda">
      {berikut ? <HitungMundur target={berikut.waktu} judul={berikut.judul} kecil /> : <p className="redup">Belum ada agenda mendatang.</p>}
      <ul>
        {depan.slice(1, 4).map((a) => (
          <li key={a.id}><span className={`titik-jenis ${JENIS[a.jenis].warna}`} /><span>{a.judul}</span><span className="redup kecil">{relatif(a.waktu)}</span></li>
        ))}
      </ul>
      <Link to="/kalender" className="tautan kecil">Lihat kalender lengkap</Link>
    </div>
  );
}

/* ------------------------------------------------------------------ halaman kalender */

function gridBulan(tahun, bulan) {
  const awal = new Date(tahun, bulan, 1);
  const geser = (awal.getDay() + 6) % 7; // Senin = 0
  const mulai = new Date(tahun, bulan, 1 - geser);
  return Array.from({ length: 42 }, (_, i) => new Date(mulai.getFullYear(), mulai.getMonth(), mulai.getDate() + i));
}

export function Kalender() {
  const { data, sesi, setToast } = useStore();
  const { pemilik, list } = usePengingat();
  const agenda = useAgenda();
  const kini = new Date();
  const [bulan, setBulan] = useState(() => ({ t: kini.getFullYear(), b: kini.getMonth() }));
  const [pilih, setPilih] = useState(() => awalHari(kini));
  const [f, setF] = useState({ judul: "", jam: "09:00", catatan: "", lomba: "" });
  const [izin, setIzin] = useState(() => ("Notification" in window ? Notification.permission : "unsupported"));

  const perHari = useMemo(() => {
    const m = {};
    for (const a of agenda) (m[kunciHari(a.waktu)] ||= []).push(a);
    return m;
  }, [agenda]);
  const sel = gridBulan(bulan.t, bulan.b);
  const pindah = (n) => setBulan(({ t, b }) => { const d = new Date(t, b + n, 1); return { t: d.getFullYear(), b: d.getMonth() }; });
  const hariIni = () => { setBulan({ t: kini.getFullYear(), b: kini.getMonth() }); setPilih(awalHari(kini)); };

  const depan = agenda.filter((a) => a.waktu >= awalHari(kini) && a.jenis !== "dibuat");
  const lombaBerikut = depan.find((a) => a.jenis !== "pengingat");
  const agendaPilih = perHari[kunciHari(pilih)] || [];

  const ingatkan = (a) => {
    const w = waktuSehariSebelum(a.waktu);
    const waktu = w > kini ? w : new Date(kini.getTime() + 60000);
    tambahPengingat(pemilik, { judul: a.judul, waktu, lomba: a.lomba, catatan: `Agenda: ${fmtTgl(a.waktu)}` });
    setToast({ ok: true, text: "Pengingat ditambahkan.", detail: `Anda akan diingatkan ${fmtTgl(waktu)} pukul ${fmtJam(waktu)}` });
  };
  const simpan = (e) => {
    e.preventDefault();
    const [h, m] = f.jam.split(":").map(Number);
    const waktu = new Date(pilih.getFullYear(), pilih.getMonth(), pilih.getDate(), h, m);
    tambahPengingat(pemilik, { judul: f.judul.trim(), waktu, catatan: f.catatan.trim(), lomba: f.lomba ? Number(f.lomba) : null });
    setF({ judul: "", jam: "09:00", catatan: "", lomba: "" });
    setToast({ ok: true, text: "Pengingat disimpan.", detail: `${fmtTgl(waktu)} pukul ${fmtJam(waktu)}` });
  };
  const mintaIzin = async () => { try { setIzin(await Notification.requestPermission()); } catch {} };
  const pengingatSaya = [...list].sort((a, b) => a.waktu - b.waktu);

  return (
    <div className="halaman kalender-hal">
      <section className="kal-hero">
        <Kilau />
        <div className="kal-hero-teks">
          <h1>Kalender lomba</h1>
          <p>Semua tenggat dari blockchain dan pengingat pribadi Anda di satu tempat. Ekspor ke Google Calendar, Apple Calendar, atau Outlook dengan satu klik.</p>
          <div className="hero-aksi">
            <Tombol varian="utama" onClick={() => unduhIcs(agenda.filter((a) => a.jenis !== "dibuat"), "jurichain-kalender.ics", "JuriChain")}><Download size={16} /> Unduh semua agenda (.ics)</Tombol>
            {izin === "default" && <Tombol onClick={mintaIzin}><Bell size={16} /> Aktifkan notifikasi browser</Tombol>}
            {izin === "granted" && <span className="ok-teks kecil">Notifikasi browser aktif</span>}
          </div>
        </div>
        <div className="kal-hero-maskot">
          <Gelembung sisi="kanan">{lombaBerikut ? <>Tenggat terdekat {relatif(lombaBerikut.waktu)}. Jangan sampai terlewat!</> : "Belum ada tenggat. Santai dulu."}</Gelembung>
          <Rangkong ukuran={150} />
        </div>
        {lombaBerikut && <div className="kal-hero-hitung"><HitungMundur target={lombaBerikut.waktu} judul={lombaBerikut.judul} /></div>}
      </section>

      <div className="kal-layout">
        <section className="kal-bulan" aria-label="Kalender bulanan">
          <header className="kal-kepala">
            <h2>{BULAN[bulan.b]} {bulan.t}</h2>
            <div className="kal-nav">
              <button className="tombol kecil" onClick={() => pindah(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
              <button className="tombol kecil" onClick={hariIni}>Hari ini</button>
              <button className="tombol kecil" onClick={() => pindah(1)} aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
            </div>
          </header>
          <div className="kal-grid" role="grid">
            {HARI.map((h) => <div key={h} className="kal-hari" role="columnheader">{h}</div>)}
            {sel.map((d) => {
              const k = kunciHari(d);
              const isi = perHari[k] || [];
              const luar = d.getMonth() !== bulan.b;
              const hi = k === kunciHari(kini);
              const dipilih = k === kunciHari(pilih);
              return (
                <button key={k} role="gridcell" aria-selected={dipilih} className={`kal-sel ${luar ? "luar" : ""} ${hi ? "kini" : ""} ${dipilih ? "dipilih" : ""}`} onClick={() => setPilih(awalHari(d))}>
                  <span className="kal-tgl">{d.getDate()}</span>
                  <span className="kal-isi">
                    {isi.slice(0, 3).map((a) => <span key={a.id} className={`kal-chip ${JENIS[a.jenis].warna}`}>{a.judul.replace(/^(Batas pendaftaran|Pengumuman|Dibuat): /, "")}</span>)}
                    {isi.length > 3 && <span className="kal-lagi">+{isi.length - 3} lagi</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="kal-legenda">
            {Object.entries(JENIS).map(([k, v]) => <span key={k}><span className={`titik-jenis ${v.warna}`} />{v.label}</span>)}
          </div>
        </section>

        <aside className="kal-samping">
          <div className="panel rapat-atas">
            <h2 className="sub">{fmtTgl(pilih)}</h2>
            {agendaPilih.length === 0 ? <p className="redup kecil">Tidak ada agenda di tanggal ini.</p> : (
              <ul className="agenda-list">
                {agendaPilih.map((a) => (
                  <li key={a.id}>
                    <span className={`titik-jenis ${JENIS[a.jenis].warna}`} />
                    <div>
                      <strong>{a.judul}</strong>
                      <span className="redup kecil">{JENIS[a.jenis].label}, {fmtJam(a.waktu)}</span>
                      {a.lomba && <Link to={`/lomba/${a.lomba}`} className="tautan kecil">Lihat lomba</Link>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form className="form-pengingat" onSubmit={simpan}>
              <h3><CalendarPlus size={16} /> Tambah pengingat di tanggal ini</h3>
              <Field label="Judul" wajib><input value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required placeholder="Contoh: Cek ulang berkas poster" /></Field>
              <div className="dua-kolom rapat">
                <Field label="Jam"><input type="time" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} required /></Field>
                <Field label="Lomba">
                  <select value={f.lomba} onChange={(e) => setF({ ...f, lomba: e.target.value })}>
                    <option value="">Tidak terkait</option>
                    {(data?.lomba || []).map((l) => <option key={l.no} value={l.no}>{l.nama}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Catatan"><textarea rows={2} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} /></Field>
              <Tombol type="submit" varian="utama" disabled={!f.judul.trim()}>Simpan pengingat</Tombol>
              {!sesi && <p className="redup kecil">Anda belum masuk. Pengingat disimpan untuk tamu di browser ini.</p>}
            </form>
          </div>
        </aside>
      </div>

      <div className="dua-kolom kal-bawah">
        <section>
          <h2 className="sub">Agenda mendatang</h2>
          {depan.filter((a) => a.jenis !== "pengingat").length === 0 ? <Kosong judul="Belum ada agenda mendatang" /> : (
            <ul className="agenda-baris">
              {depan.filter((a) => a.jenis !== "pengingat").map((a) => (
                <li key={a.id}>
                  <div className={`tgl-blok ${JENIS[a.jenis].warna}`}><strong>{a.waktu.getDate()}</strong><span>{BULAN[a.waktu.getMonth()].slice(0, 3)}</span></div>
                  <div className="agenda-teks">
                    <strong>{a.judul}</strong>
                    <span className="redup kecil">{fmtTgl(a.waktu)}, {relatif(a.waktu)}</span>
                  </div>
                  <div className="agenda-aksi">
                    <Tombol kecil onClick={() => ingatkan(a)}><Bell size={14} /> Ingatkan saya</Tombol>
                    <Tombol kecil onClick={() => unduhIcs([a], `${a.id}.ics`)} aria-label={`Tambahkan ${a.judul} ke kalender`}><CalendarPlus size={14} /> .ics</Tombol>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="sub">Pengingat saya</h2>
          {pengingatSaya.length === 0 ? <Kosong judul="Belum ada pengingat">Klik “Ingatkan saya” pada agenda, atau tambahkan pengingat dari tanggal di kalender.</Kosong> : (
            <ul className="agenda-baris">
              {pengingatSaya.map((p) => (
                <li key={p.id} className={p.selesai ? "selesai" : ""}>
                  <label className="centang-bulat"><input type="checkbox" checked={!!p.selesai} onChange={(e) => ubahPengingat(pemilik, p.id, { selesai: e.target.checked })} aria-label="Tandai selesai" /></label>
                  <div className="agenda-teks">
                    <strong>{p.judul}</strong>
                    <span className="redup kecil">{fmtTgl(p.waktu)}, {fmtJam(p.waktu)} ({relatif(p.waktu)})</span>
                    {p.catatan && <span className="kecil">{p.catatan}</span>}
                  </div>
                  <div className="agenda-aksi">
                    <Tombol kecil onClick={() => unduhIcs([p], `${p.id}.ics`)} aria-label="Tambahkan ke kalender"><CalendarPlus size={14} /></Tombol>
                    <Tombol kecil onClick={() => hapusPengingat(pemilik, p.id)} aria-label="Hapus pengingat"><Trash2 size={14} /></Tombol>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
