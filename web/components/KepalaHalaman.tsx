import type { ReactNode } from "react";

/** Judul halaman, dengan pemilih lomba atau tautan di sisi kanan. */
export function KepalaHalaman({ judul, children }: { judul: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="text-2xl font-semibold">{judul}</h1>
      {children}
    </div>
  );
}
