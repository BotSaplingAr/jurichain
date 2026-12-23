"use client";

import Link from "next/link";
import { useLomba, useSekarang, useTx } from "@/lib/hooks";
import { LABEL_STATUS, STATUS, formatSisa, formatWaktu } from "@/lib/status";
import { Kartu, PesanTx, Tombol, kelasTautan } from "./ui";

/** Tenggat yang sedang berjalan untuk tiap status (indeks enum). */
function tenggatAktif(status: number, l: { batasDaftar: bigint; batasCommit: bigint; batasReveal: bigint }) {
  switch (STATUS[status]) {
    case "PENDAFTARAN":
      return { batas: Number(l.batasDaftar), berikut: "PENILAIAN_COMMIT" as const };
    case "PENILAIAN_COMMIT":
      return { batas: Number(l.batasCommit), berikut: "PENILAIAN_REVEAL" as const };
    case "PENILAIAN_REVEAL":
      return { batas: Number(l.batasReveal), berikut: null };
    default:
      return null;
  }
}

/** Jalur tahap lomba, tenggat, dan tombol "Majukan Tahap" (boleh diklik siapa saja). */
export function KartuTahap({ id, tautanHasil = true }: { id?: bigint; tautanHasil?: boolean }) {
  const { lomba, memuat } = useLomba(id);
  const sekarang = useSekarang();
  const tx = useTx();

  if (!id) return null;
  if (!lomba && !memuat) return null;
  if (!lomba) return <Kartu>Memuat lomba #{id.toString()}...</Kartu>;

  const status = STATUS[lomba.status];
  const aktif = tenggatAktif(lomba.status, lomba);
  const sisa = aktif && sekarang !== null ? aktif.batas - sekarang : null;
  const bisaMaju = sisa !== null && sisa < 0;
  const sisaDaftar = sekarang !== null ? Number(lomba.batasDaftar) - sekarang : null;

  const langkah = [
    { nama: "Pendaftaran", batas: lomba.batasDaftar },
    { nama: "Commit nilai", batas: lomba.batasCommit },
    { nama: "Reveal nilai", batas: lomba.batasReveal },
  ];
  // Indeks enum 1..3 = tiga tahap bertenggat, 4 = DIUMUMKAN, 5 = SENGKETA.
  const final = status === "DIUMUMKAN" || status === "SENGKETA";

  return (
    <Kartu
      judul={
        <>
          {lomba.nama} <span className="font-normal text-redup">#{lomba.id.toString()}</span>
        </>
      }
      aksi={
        tautanHasil && (
          <Link href={`/hasil/${lomba.id}`} className={`text-sm ${kelasTautan}`}>
            Lihat hasil dan detail
          </Link>
        )
      }
    >
      <ol className="grid gap-3 text-sm sm:grid-cols-4 sm:gap-1">
        {langkah.map((l, i) => {
          const posisi = lomba.status > i + 1 ? "selesai" : lomba.status === i + 1 ? "berjalan" : "nanti";
          return (
            <Langkah key={l.nama} nama={l.nama} posisi={posisi} keterangan={KETERANGAN[posisi]}>
              Batas {formatWaktu(l.batas)}
            </Langkah>
          );
        })}
        <Langkah
          nama="Hasil"
          posisi={status === "SENGKETA" ? "sengketa" : final ? "berjalan" : "nanti"}
          keterangan={final ? LABEL_STATUS[status] : KETERANGAN.nanti}
        >
          Kuorum {lomba.kuorum} juri per karya
        </Langkah>
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {aktif ? (
          <>
            <Tombol
              onClick={() => tx.kirim("majukanTahap", [lomba.id], "Tahap lomba berhasil dimajukan.")}
              disabled={tx.sedang || !bisaMaju}
              title="Siapa saja boleh memajukan tahap setelah tenggat lewat"
            >
              Majukan Tahap
            </Tombol>
            <span className="text-sm text-redup tabular-nums">
              {bisaMaju
                ? `Tenggat sudah lewat. Siapa pun bisa memajukan ke tahap ${aktif.berikut ? LABEL_STATUS[aktif.berikut] : "hasil akhir"}.`
                : sisa !== null
                  ? `Bisa dimajukan siapa saja dalam ${formatSisa(Math.max(sisa, 1))}.`
                  : ""}
            </span>
          </>
        ) : (
          <p className="text-sm text-redup tabular-nums">
            {final
              ? "Lomba sudah final. Tidak ada tahap berikutnya."
              : sisaDaftar !== null && sisaDaftar <= 0
                ? "Batas pendaftaran lewat sebelum pendaftaran dibuka, jadi lomba ini tidak bisa dilanjutkan."
                : `Menunggu panitia menetapkan juri dan membuka pendaftaran${sisaDaftar !== null ? `. Sisa waktu ${formatSisa(sisaDaftar)}` : ""}.`}
          </p>
        )}
      </div>
      <PesanTx tx={tx} className="mt-3" />
    </Kartu>
  );
}

type Posisi = "selesai" | "berjalan" | "nanti" | "sengketa";

const KETERANGAN = { selesai: "Selesai", berjalan: "Sedang berjalan", nanti: "Belum dimulai" };

function Langkah({ nama, posisi, keterangan, children }: { nama: string; posisi: Posisi; keterangan: string; children: React.ReactNode }) {
  const garis = {
    selesai: "border-utama",
    berjalan: "border-utama bg-utama-muda",
    nanti: "border-garis",
    sengketa: "border-rose-700 bg-rose-50",
  }[posisi];
  const teks = { selesai: "text-redup", berjalan: "text-utama-tua", nanti: "text-redup", sengketa: "text-rose-800" }[posisi];
  return (
    <li
      aria-current={posisi === "berjalan" || posisi === "sengketa" ? "step" : undefined}
      className={`border-l-3 py-1.5 pl-3 sm:border-t-3 sm:border-l-0 sm:px-3 sm:py-2.5 ${garis}`}
    >
      <div className="font-semibold">{nama}</div>
      <div className={`font-medium ${teks}`}>{keterangan}</div>
      <div className="text-xs text-redup">{children}</div>
    </li>
  );
}
