import type { ButtonHTMLAttributes, ReactNode } from "react";
import { LABEL_STATUS, WARNA_STATUS, namaStatus } from "@/lib/status";
import { urlExplorer } from "@/lib/config";
import type { StatusTx } from "@/lib/hooks";

export function Kartu({ judul, children, aksi }: { judul?: ReactNode; children: ReactNode; aksi?: ReactNode }) {
  return (
    <section className="rounded-lg border border-garis bg-permukaan p-4 sm:p-5">
      {(judul || aksi) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {judul && <h2 className="min-w-0 text-lg font-semibold wrap-anywhere">{judul}</h2>}
          {aksi}
        </div>
      )}
      {children}
    </section>
  );
}

export function Tombol({
  varian = "utama",
  className = "",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { varian?: "utama" | "kedua" | "bahaya" }) {
  const gaya = {
    utama: "border-utama bg-utama text-white hover:bg-utama-tua",
    kedua: "border-slate-300 bg-permukaan text-teks hover:bg-latar",
    bahaya: "border-rose-700 bg-rose-700 text-white hover:bg-rose-800",
  }[varian];
  return (
    <button
      {...p}
      className={`cursor-pointer rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:border-garis disabled:bg-latar disabled:text-redup ${gaya} ${className}`}
    />
  );
}

export const kelasInputDasar =
  "rounded-md border border-slate-400 bg-permukaan px-3 py-2 text-sm text-teks placeholder:text-slate-500 focus:border-utama focus:outline-2 focus:outline-offset-0 focus:outline-utama";
export const kelasInput = `w-full ${kelasInputDasar}`;

export const kelasBerkas =
  "block w-full text-sm text-redup file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-slate-300 file:bg-permukaan file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-teks hover:file:bg-latar";

export const kelasTautan = "text-utama underline underline-offset-2 hover:text-utama-tua";

export function Label({ teks, children, catatan }: { teks: string; children: ReactNode; catatan?: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{teks}</span>
      {children}
      {catatan && <span className="block text-xs text-redup">{catatan}</span>}
    </label>
  );
}

export function Lencana({ status }: { status: number }) {
  const n = namaStatus(status);
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${WARNA_STATUS[n]}`}>{LABEL_STATUS[n]}</span>;
}

export function Info({ jenis = "info", children }: { jenis?: "info" | "sukses" | "galat" | "peringatan"; children: ReactNode }) {
  const gaya = {
    info: "border-garis bg-permukaan text-teks",
    sukses: "border-green-200 bg-green-50 text-green-900",
    galat: "border-rose-200 bg-rose-50 text-rose-900",
    peringatan: "border-amber-200 bg-amber-50 text-amber-900",
  }[jenis];
  return <div className={`rounded-md border px-3 py-2 text-sm ${gaya}`}>{children}</div>;
}

export function TautanTx({ hash }: { hash: string }) {
  const url = urlExplorer("tx", hash);
  const teks = `${hash.slice(0, 10)}…${hash.slice(-6)}`;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className="font-mono underline">
      {teks}
    </a>
  ) : (
    <span className="font-mono">{teks}</span>
  );
}

export function TautanAlamat({ alamat, pendek = true }: { alamat: string; pendek?: boolean }) {
  const url = urlExplorer("address", alamat);
  const teks = pendek ? `${alamat.slice(0, 6)}…${alamat.slice(-4)}` : alamat;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className={`font-mono underline decoration-dotted ${pendek ? "" : "break-all"}`} title={alamat}>
      {teks}
    </a>
  ) : (
    <span className={`font-mono ${pendek ? "" : "break-all"}`} title={alamat}>
      {teks}
    </span>
  );
}

/** Menampilkan progres / hasil / error dari useTx(). */
export function PesanTx({ tx, className = "" }: { tx: StatusTx; className?: string }) {
  if (tx.error)
    return (
      <div role="alert" className={className}>
        <Info jenis="galat">
          <b>Gagal.</b> {tx.error}
        </Info>
      </div>
    );
  if (!tx.pesan) return null;
  return (
    <div role="status" className={className}>
      <Info jenis={tx.sedang ? "info" : "sukses"}>
        {tx.pesan}
        {tx.hash && (
          <>
            {" "}
            Tx: <TautanTx hash={tx.hash} />
          </>
        )}
      </Info>
    </div>
  );
}
