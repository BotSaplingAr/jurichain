"use client";

import { useEffect, useRef } from "react";
import { useDaftarLomba, useLombaTerpilih } from "@/lib/hooks";
import { LABEL_STATUS, namaStatus } from "@/lib/status";
import { kelasInputDasar } from "./ui";

/**
 * Pilih otomatis lomba terbaru bila belum ada pilihan, atau bila pilihan tersimpan sudah tidak ada (mis. node lokal di-restart).
 * Pilihan tersimpan hanya diperiksa sekali per halaman, agar lomba yang baru dibuat tidak tertimpa daftar yang belum segar.
 */
export function usePilihOtomatis() {
  const { lomba } = useDaftarLomba();
  const [id, setId] = useLombaTerpilih();
  const sudahDiperiksa = useRef(false);
  useEffect(() => {
    if (lomba.length === 0) return;
    const basi = !sudahDiperiksa.current && !lomba.some((l) => l.id === id);
    sudahDiperiksa.current = true;
    if (!id || basi) setId(lomba[lomba.length - 1].id);
  }, [id, lomba, setId]);
}

/** Dropdown pemilih lomba; pilihan tersimpan dan dipakai bersama di semua halaman. */
export function PilihLomba({ saring }: { saring?: (status: number) => boolean }) {
  const { lomba, memuat } = useDaftarLomba();
  const [id, setId] = useLombaTerpilih();
  const daftar = saring ? lomba.filter((l) => saring(l.status)) : lomba;
  usePilihOtomatis();

  if (memuat) return <p className="text-sm text-redup">Memuat daftar lomba...</p>;
  if (lomba.length === 0) return <p className="text-sm text-redup">Belum ada lomba di kontrak ini.</p>;

  return (
    <label className="flex max-w-full items-center gap-2 text-sm sm:max-w-md">
      <span className="font-medium">Lomba</span>
      <select className={`${kelasInputDasar} min-w-0 flex-1`} value={id?.toString() ?? ""} onChange={(e) => setId(BigInt(e.target.value))}>
        {!daftar.some((l) => l.id === id) && id && <option value={id.toString()}>Lomba #{id.toString()}</option>}
        {daftar
          .slice()
          .reverse()
          .map((l) => (
            <option key={l.id.toString()} value={l.id.toString()}>
              #{l.id.toString()} {l.nama} ({LABEL_STATUS[namaStatus(l.status)]})
            </option>
          ))}
      </select>
    </label>
  );
}
