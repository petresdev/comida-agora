import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-fundo px-6 py-12 font-[family-name:var(--font-geist-sans)] text-texto">
      <main className="flex w-full flex-col items-center text-center">
        <h1 className="text-[clamp(2.25rem,13vw,6rem)] font-bold leading-none tracking-tight text-primaria">
          ComidaAgora
        </h1>
        <p className="mt-4 text-lg text-gray-500">
          Seu delivery, do pedido à entrega
        </p>

        <Link
          href="/restaurantes"
          className="mt-8 rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Ver restaurantes
        </Link>
      </main>

      <footer className="mt-10 text-center text-xs text-gray-500">
        Construído com Claude Code · P3 TECH
      </footer>
    </div>
  );
}
