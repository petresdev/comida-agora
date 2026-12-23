import Link from "next/link";
import type { Restaurante } from "@/lib/data/types";
import {
  formatarNota,
  formatarTaxaEntrega,
  formatarTempoEntrega,
} from "@/lib/formatadores";

type RestauranteCardProps = {
  restaurante: Restaurante;
};

export function RestauranteCard({ restaurante }: RestauranteCardProps) {
  const {
    id,
    nome,
    categoria,
    nota,
    tempoEntregaMin,
    taxaEntregaCentavos,
    aberto,
    emoji,
  } = restaurante;
  const entregaGratis = taxaEntregaCentavos === 0;

  return (
    <article className="relative h-full overflow-hidden rounded-2xl bg-white shadow-md transition-shadow hover:shadow-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-texto">
      {!aberto && (
        <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-texto px-3 py-1 text-xs font-semibold text-white">
          Fechado
        </span>
      )}

      <div className={aberto ? "h-full" : "h-full opacity-60 grayscale"}>
        <div
          aria-hidden="true"
          className="flex h-32 items-center justify-center bg-primaria/15 text-6xl"
        >
          {emoji}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-semibold">
              {/* O after: estende a área de clique para o cartão inteiro. */}
              <Link
                href={`/restaurantes/${id}`}
                className="outline-none after:absolute after:inset-0"
              >
                {nome}
              </Link>
            </h2>
            <p className="shrink-0 text-sm font-semibold">
              <span aria-hidden="true" className="text-primaria">
                ★
              </span>{" "}
              <span className="sr-only">Nota </span>
              {formatarNota(nota)}
            </p>
          </div>
          <p className="mt-1 text-sm text-gray-500">{categoria}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>{formatarTempoEntrega(tempoEntregaMin)}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                entregaGratis
                  ? "rounded-full bg-secundaria/20 px-2 py-0.5 font-medium text-texto"
                  : undefined
              }
            >
              {formatarTaxaEntrega(taxaEntregaCentavos)}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
