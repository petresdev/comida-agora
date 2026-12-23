import Link from "next/link";

const proximasParadas = [
  "Listagem de restaurantes",
  "Carrinho de compras",
  "Checkout e acompanhamento",
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-fundo px-6 py-12 font-[family-name:var(--font-geist-sans)] text-texto">
      <main className="flex w-full flex-col items-center text-center">
        <h1 className="text-7xl font-bold tracking-tight text-primaria sm:text-8xl">
          Mandaí
        </h1>
        <p className="mt-4 text-lg text-gray-500">
          O delivery em construção 🚧
        </p>

        <section className="mt-10 w-full max-w-sm rounded-2xl bg-white p-6 text-left shadow-md">
          <h2 className="font-semibold">Próximas paradas:</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-secundaria">
            {proximasParadas.map((parada) => (
              <li key={parada}>{parada}</li>
            ))}
          </ul>
        </section>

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
