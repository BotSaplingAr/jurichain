import { lokal } from "./i18n.js";
// Agenda lomba dari blockchain + pengingat pribadi (disimpan di browser) + ekspor .ics.

export const JENIS = {
  batas: { label: "Batas pendaftaran", warna: "biru" },
  umum: { label: "Pengumuman hasil", warna: "emas" },
  dibuat: { label: "Lomba dibuat", warna: "abu" },
  pengingat: { label: "Pengingat", warna: "merah" },
};

export const awalHari = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const kunciHari = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Semua tanggal penting dari data lomba on-chain. */
export function agendaLomba(lomba) {
  const out = [];
  for (const l of lomba || []) {
    if (l.batasPendaftaran) out.push({ id: `b-${l.no}`, jenis: "batas", waktu: new Date(l.batasPendaftaran * 1000), judul: `Batas pendaftaran: ${l.nama}`, lomba: l.no });
    if (l.tanggalPengumuman) out.push({ id: `u-${l.no}`, jenis: "umum", waktu: new Date(l.tanggalPengumuman * 1000), judul: `Pengumuman: ${l.nama}`, lomba: l.no });
    if (l.dibuatPada) out.push({ id: `d-${l.no}`, jenis: "dibuat", waktu: new Date(l.dibuatPada * 1000), judul: `Dibuat: ${l.nama}`, lomba: l.no });
  }
  return out.sort((a, b) => a.waktu - b.waktu);
}

// ---------------------------------------------------------------- pengingat
const kunci = (pemilik) => `jurichain:pengingat:${(pemilik || "tamu").toLowerCase()}`;

export function bacaPengingat(pemilik) {
  try {
    return JSON.parse(localStorage.getItem(kunci(pemilik)) || "[]").map((p) => ({ ...p, waktu: new Date(p.waktu), jenis: "pengingat" }));
  } catch { return []; }
}
function tulis(pemilik, list) {
  try { localStorage.setItem(kunci(pemilik), JSON.stringify(list.map(({ jenis, ...p }) => ({ ...p, waktu: p.waktu.toISOString() })))); } catch {}
  window.dispatchEvent(new Event("jurichain-pengingat"));
}
export function tambahPengingat(pemilik, { judul, waktu, catatan = "", lomba = null }) {
  const list = bacaPengingat(pemilik);
  const p = { id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, judul, waktu, catatan, lomba, diberitahu: false, selesai: false };
  tulis(pemilik, [...list, p]);
  return p;
}
export function ubahPengingat(pemilik, id, ubah) {
  tulis(pemilik, bacaPengingat(pemilik).map((p) => (p.id === id ? { ...p, ...ubah } : p)));
}
export function hapusPengingat(pemilik, id) {
  tulis(pemilik, bacaPengingat(pemilik).filter((p) => p.id !== id));
}

/** Pengingat 1 hari sebelum agenda, pukul 09.00. */
export function waktuSehariSebelum(tanggal) {
  const d = new Date(tanggal);
  d.setDate(d.getDate() - 1);
  d.setHours(9, 0, 0, 0);
  return d;
}

// ---------------------------------------------------------------- hitung mundur
export function sisaWaktu(target, kini = new Date()) {
  let ms = Math.max(0, target - kini);
  const hari = Math.floor(ms / 864e5); ms -= hari * 864e5;
  const jam = Math.floor(ms / 36e5); ms -= jam * 36e5;
  const menit = Math.floor(ms / 6e4); ms -= menit * 6e4;
  const detik = Math.floor(ms / 1000);
  return { hari, jam, menit, detik, lewat: target <= kini };
}
export function relatif(target, kini = new Date()) {
  const h = Math.round((awalHari(target) - awalHari(kini)) / 864e5);
  if (h === 0) return "hari ini";
  if (h === 1) return "besok";
  if (h === -1) return "kemarin";
  return h > 0 ? `${h} hari lagi` : `${-h} hari lalu`;
}

// ---------------------------------------------------------------- ekspor .ics
const icsTanggal = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsTeks = (s) => String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

export function buatIcs(items, nama = "JuriChain") {
  const baris = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JuriChain//Kalender Lomba//ID", `X-WR-CALNAME:${icsTeks(nama)}`, "CALSCALE:GREGORIAN"];
  const stamp = icsTanggal(new Date());
  for (const it of items) {
    const mulai = new Date(it.waktu);
    const selesai = new Date(mulai.getTime() + (it.jenis === "pengingat" ? 30 : 60) * 60000);
    baris.push(
      "BEGIN:VEVENT",
      `UID:${it.id}@jurichain.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsTanggal(mulai)}`,
      `DTEND:${icsTanggal(selesai)}`,
      `SUMMARY:${icsTeks(it.judul)}`,
      `DESCRIPTION:${icsTeks((JENIS[it.jenis]?.label || "") + (it.catatan ? `. ${it.catatan}` : "") + ". Dari portal JuriChain.")}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsTeks(it.judul)}`, `TRIGGER:${it.jenis === "pengingat" ? "PT0M" : "-P1D"}`, "END:VALARM",
      "END:VEVENT"
    );
  }
  baris.push("END:VCALENDAR");
  return baris.join("\r\n");
}

export function unduhIcs(items, namaBerkas = "jurichain-kalender.ics", nama) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([buatIcs(items, nama)], { type: "text/calendar;charset=utf-8" }));
  a.download = namaBerkas;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
export const fmtJam = (d) => d.toLocaleTimeString(lokal(), { hour: "2-digit", minute: "2-digit" });
export const fmtTgl = (d) => d.toLocaleDateString(lokal(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
