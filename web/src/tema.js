// Mode gelap/terang dan warna per peran.
const KUNCI = "jurichain:tema";
export function temaAwal() {
  try {
    const t = localStorage.getItem(KUNCI);
    if (t === "gelap" || t === "terang") return t;
  } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
}
export function aturTema(t) {
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem(KUNCI, t); } catch {}
}
export function aturPeran(p) {
  document.documentElement.dataset.peran = p || "tamu";
}
