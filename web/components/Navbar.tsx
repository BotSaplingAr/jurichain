"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useConnect, useConnectors, useDisconnect, useSwitchChain } from "wagmi";
import { ALAMAT_VALID, CHAIN, PAKAI_LOKAL } from "@/lib/config";
import { useDompet, useKondisiRpc } from "@/lib/hooks";
import { singkat } from "@/lib/status";
import { pesanError } from "@/lib/errors";
import { Tombol } from "./ui";

const MENU = [
  { href: "/", label: "Beranda" },
  { href: "/panitia", label: "Panitia" },
  { href: "/peserta", label: "Peserta" },
  { href: "/juri", label: "Juri" },
];

export function Navbar() {
  const path = usePathname();
  return (
    <header className="border-b border-garis bg-permukaan">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <Link href="/" className="text-lg font-bold text-utama-tua">
            JuriChain
          </Link>
          <nav className="flex flex-wrap gap-5 text-sm">
            {MENU.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                aria-current={path === m.href ? "page" : undefined}
                className={`border-b-2 py-1 ${path === m.href ? "border-utama font-semibold text-teks" : "border-transparent text-redup hover:text-teks"}`}
              >
                {m.label}
              </Link>
            ))}
          </nav>
        </div>
        <HubungkanDompet />
      </div>
      <PeringatanRpc />
      <PeringatanJaringan />
    </header>
  );
}

function HubungkanDompet() {
  const { address, isConnected } = useDompet();
  const connectors = useConnectors();
  const connect = useConnect();
  const disconnect = useDisconnect();

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-redup" title={address}>
          {singkat(address)}
        </span>
        <Tombol varian="kedua" onClick={() => disconnect.mutate()}>
          Putuskan
        </Tombol>
      </div>
    );
  }
  const injected = connectors[0];
  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Tombol
        disabled={!injected || connect.isPending}
        onClick={() => injected && connect.mutate({ connector: injected, chainId: CHAIN.id })}
      >
        {connect.isPending ? "Menghubungkan..." : "Hubungkan MetaMask"}
      </Tombol>
      {connect.error && <span className="text-xs text-rose-700">{pesanError(connect.error)}</span>}
    </div>
  );
}

function PeringatanRpc() {
  const kondisi = useKondisiRpc();
  if (kondisi === "baik") return null;
  return (
    <div role="alert" className="bg-rose-50 px-4 py-2 text-center text-sm text-rose-800">
      {kondisi === "putus" ? (
        <>
          Blockchain {CHAIN.name} tidak bisa dihubungi, jadi data belum bisa dimuat atau diperbarui.{" "}
          {PAKAI_LOKAL && (
            <>
              Pastikan <code>npm run node</code> masih berjalan.{" "}
            </>
          )}
          Dicoba lagi otomatis.
        </>
      ) : (
        <>
          Kontrak tidak ditemukan di {CHAIN.name}.{" "}
          {PAKAI_LOKAL ? (
            <>
              Node mungkin baru di-restart. Jalankan <code>npm run deploy:local</code>.
            </>
          ) : (
            "Periksa alamat kontrak di web/.env.local."
          )}
        </>
      )}
    </div>
  );
}

function PeringatanJaringan() {
  const { isConnected, chainId } = useDompet();
  const sw = useSwitchChain();
  if (!ALAMAT_VALID) {
    return (
      <div className="bg-rose-50 px-4 py-2 text-center text-sm text-rose-800">
        Alamat kontrak belum diatur. Isi <code>NEXT_PUBLIC_JURICHAIN_ADDRESS</code> di <code>web/.env.local</code> lalu restart{" "}
        <code>npm run dev</code>.
      </div>
    );
  }
  if (!isConnected || chainId === CHAIN.id) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      <span>
        Dompet terhubung ke jaringan lain. Aplikasi ini memakai <b>{CHAIN.name}</b> (chainId {CHAIN.id}).
      </span>
      <Tombol varian="kedua" onClick={() => sw.mutate({ chainId: CHAIN.id })} disabled={sw.isPending}>
        Ganti jaringan
      </Tombol>
      {sw.error && <span className="text-rose-700">{pesanError(sw.error)}</span>}
    </div>
  );
}
