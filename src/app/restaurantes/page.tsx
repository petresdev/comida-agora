import type { Metadata } from "next";
import { Cabecalho } from "@/components/Cabecalho";
import { RestauranteCard } from "@/components/RestauranteCard";
import { restaurantes } from "@/lib/data/restaurantes";

export const metadata: Metadata = {
  title: "Restaurantes · ComidaAgora",
  description: "Escolha um restaurante para pedir",
};

export default function RestaurantesPage() {
  const abertosPrimeiro = [...restaurantes].sort(
    (a, b) => Number(b.aberto) - Number(a.aberto),
  );
  const totalAbertos = restaurantes.filter((r) => r.aberto).length;

  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-3xl font-bold">Restaurantes</h1>
        <p className="mt-1 text-gray-500">
          {totalAbertos} de {restaurantes.length} abertos agora
        </p>

        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {abertosPrimeiro.map((restaurante) => (
            <li key={restaurante.id}>
              <RestauranteCard restaurante={restaurante} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
