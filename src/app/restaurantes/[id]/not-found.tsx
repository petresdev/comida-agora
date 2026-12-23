import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";

export default function RestauranteNaoEncontrado() {
  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />
      <main className="mx-auto max-w-6xl px-6 py-16 text-center">
        <h1 className="text-3xl font-bold">Restaurante não encontrado</h1>
        <p className="mt-2 text-gray-500">
          Confira o endereço ou escolha outro restaurante na lista.
        </p>
        <Link
          href="/restaurantes"
          className="mt-8 inline-block rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Ver restaurantes
        </Link>
      </main>
    </div>
  );
}
