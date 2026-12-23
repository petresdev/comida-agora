import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecalho } from "@/components/Cabecalho";
import { ItemCardapioCard } from "@/components/ItemCardapioCard";
import { restaurantes } from "@/lib/data/restaurantes";
import {
  formatarNota,
  formatarTaxaEntrega,
  formatarTempoEntrega,
} from "@/lib/formatadores";
import { buscarCardapio, buscarRestaurante } from "@/lib/restaurantes";

type CardapioPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return restaurantes.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: CardapioPageProps): Promise<Metadata> {
  const { id } = await params;
  const restaurante = buscarRestaurante(id);
  if (!restaurante) {
    return { title: "Restaurante não encontrado · ComidaAgora" };
  }
  return {
    title: `${restaurante.nome} · ComidaAgora`,
    description: `Cardápio do restaurante ${restaurante.nome}`,
  };
}

export default async function CardapioPage({ params }: CardapioPageProps) {
  const { id } = await params;
  const restaurante = buscarRestaurante(id);
  if (!restaurante) {
    notFound();
  }
  const cardapio = buscarCardapio(restaurante.id);

  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Link
          href="/restaurantes"
          className="text-sm font-medium text-gray-600 hover:underline"
        >
          ← Todos os restaurantes
        </Link>

        <div className="mt-4 flex items-center gap-4 sm:gap-6">
          <div
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primaria/15 text-5xl sm:h-24 sm:w-24"
          >
            {restaurante.emoji}
          </div>
          <div>
            <h1 className="text-3xl font-bold">{restaurante.nome}</h1>
            <p className="mt-1 text-gray-500">{restaurante.categoria}</p>
            <p className="mt-2 flex flex-wrap gap-x-2 text-sm text-gray-600">
              <span className="font-semibold text-texto">
                <span aria-hidden="true" className="text-primaria">
                  ★
                </span>{" "}
                <span className="sr-only">Nota </span>
                {formatarNota(restaurante.nota)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatarTempoEntrega(restaurante.tempoEntregaMin)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {restaurante.taxaEntregaCentavos > 0 && "Entrega "}
                {formatarTaxaEntrega(restaurante.taxaEntregaCentavos)}
              </span>
            </p>
          </div>
        </div>

        {!restaurante.aberto && (
          <p className="mt-6 rounded-2xl bg-texto px-4 py-3 text-sm text-white">
            <strong>Fechado no momento.</strong> Você pode ver o cardápio, mas o
            restaurante não está recebendo pedidos.
          </p>
        )}

        {cardapio.map((secao) => (
          <section key={secao.titulo} className="mt-10">
            <h2 className="text-xl font-bold">{secao.titulo}</h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {secao.itens.map((item) => (
                <li key={item.id}>
                  <ItemCardapioCard
                    item={item}
                    restauranteId={restaurante.id}
                    podeAdicionar={restaurante.aberto}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
