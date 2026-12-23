"use client";

import Link from "next/link";
import { ALAMAT_KONTRAK, ALAMAT_VALID, CHAIN } from "@/lib/config";
import { useDaftarLomba, useDompet, useLombaTerpilih, usePeran } from "@/lib/hooks";
import { formatWaktu } from "@/lib/status";
import { usePilihOtomatis } from "@/components/PilihLomba";
import { KartuTahap } from "@/components/KartuTahap";
import { KepalaHalaman } from "@/components/KepalaHalaman";
import { Info, Kartu, Lencana, TautanAlamat, kelasTautan } from "@/components/ui";

export default function Beranda() {
  const { isConnected } = useDompet();
  const [id, setId] = useLombaTerpilih();
  const { lomba, memuat } = useDaftarLomba();
  usePilihOtomatis();

  return (
    <>
      <div className="space-y-2">
        <KepalaHalaman judul="Daftar lomba" />
        <p className="max-w-3xl text-sm text-redup">
          Juri mengunci nilainya dulu (commit), lalu membukanya setelah tenggat (reveal). Setelah dikirim, nilai tidak bisa diubah atau
          dihapus siapa pun.
          {ALAMAT_VALID && (
            <>
              {" "}
              Kontrak di {CHAIN.name}: <TautanAlamat alamat={ALAMAT_KONTRAK} />
            </>
          )}
        </p>
      </div>

      {isConnected ? <Peran id={id} /> : <Info>Hubungkan MetaMask untuk melihat peran akun Anda dan mengirim transaksi.</Info>}

      <Kartu>
        {memuat ? (
          <p className="text-sm text-redup">Memuat...</p>
        ) : lomba.length === 0 ? (
          <p className="text-sm text-redup">
            Belum ada lomba. Panitia dapat membuatnya di halaman{" "}
            <Link href="/panitia" className={kelasTautan}>
              Panitia
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-garis text-redup">
                <tr>
                  <th className="px-2 py-2 font-medium">No.</th>
                  <th className="px-2 py-2 font-medium">Nama</th>
                  <th className="hidden px-2 py-2 font-medium sm:table-cell">Status</th>
                  <th className="hidden px-2 py-2 text-right font-medium sm:table-cell">Karya</th>
                  <th className="hidden px-2 py-2 font-medium sm:table-cell">Batas daftar</th>
                  <th className="px-2 py-2">
                    <span className="sr-only">Tautan hasil</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lomba
                  .slice()
                  .reverse()
                  .map((l) => (
                    <tr key={l.id.toString()} className={`border-b border-garis last:border-0 ${l.id === id ? "bg-utama-muda" : ""}`}>
                      <td className="px-2 py-2.5 tabular-nums">{l.id.toString()}</td>
                      <td className="px-2 py-2.5">
                        <button
                          className="cursor-pointer py-1 text-left font-medium wrap-anywhere hover:underline"
                          aria-pressed={l.id === id}
                          title="Tampilkan tahap lomba ini"
                          onClick={() => setId(l.id)}
                        >
                          {l.nama}
                        </button>
                        <div className="mt-0.5 sm:hidden">
                          <Lencana status={l.status} />
                        </div>
                      </td>
                      <td className="hidden px-2 py-2.5 sm:table-cell">
                        <Lencana status={l.status} />
                      </td>
                      <td className="hidden px-2 py-2.5 text-right tabular-nums sm:table-cell">{l.jumlahKarya.toString()}</td>
                      <td className="hidden px-2 py-2.5 whitespace-nowrap tabular-nums sm:table-cell">{formatWaktu(l.batasDaftar)}</td>
                      <td className="px-2 py-2.5 text-right">
                        <Link href={`/hasil/${l.id}`} className={kelasTautan}>
                          Hasil
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </Kartu>

      <KartuTahap id={id} />
    </>
  );
}

function Peran({ id }: { id?: bigint }) {
  const p = usePeran(id);

  const peran: { teks: string; href: string }[] = [];
  if (p.isAdmin) peran.push({ teks: "Admin kontrak", href: "/panitia" });
  if (p.isPanitiaLomba) peran.push({ teks: "Panitia lomba ini", href: "/panitia" });
  else if (p.isPanitiaGlobal) peran.push({ teks: "Panitia (bisa membuat lomba)", href: "/panitia" });
  if (p.isJuri) peran.push({ teks: "Juri lomba ini", href: "/juri" });
  if (p.isPeserta) peran.push({ teks: "Peserta lomba ini", href: "/peserta" });

  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
      <span className="font-medium">Peran akun Anda</span>
      {p.memuat ? (
        <span className="text-redup">Memeriksa peran...</span>
      ) : peran.length === 0 ? (
        <span className="text-redup">Pengamat. Anda tetap bisa melihat hasil dan memajukan tahap.</span>
      ) : (
        peran.map((r) => (
          <Link key={r.teks} href={r.href} className={kelasTautan}>
            {r.teks}
          </Link>
        ))
      )}
    </div>
  );
}
