import Link from "next/link";
import { LinkCarrinho } from "./LinkCarrinho";

export function Cabecalho() {
  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold text-primaria sm:text-2xl">
          ComidaAgora
        </Link>
        <LinkCarrinho />
      </div>
    </header>
  );
}
