import type { ItemCardapio } from "@/lib/data/types";
import { formatarPreco } from "@/lib/formatadores";
import { BotaoAdicionar } from "./BotaoAdicionar";

type ItemCardapioCardProps = {
  item: ItemCardapio;
  restauranteId: string;
  /** Falso quando o restaurante está fechado. */
  podeAdicionar: boolean;
};

export function ItemCardapioCard({
  item,
  restauranteId,
  podeAdicionar,
}: ItemCardapioCardProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-3 rounded-2xl bg-white p-4 shadow-md">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{item.nome}</h3>
          <p className="mt-1 text-sm text-gray-500">{item.descricao}</p>
        </div>
        <div
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-primaria/15 text-4xl"
        >
          {item.emoji}
        </div>
      </div>
      <div className="flex min-h-9 items-center justify-between gap-3">
        <p className="font-semibold">{formatarPreco(item.precoCentavos)}</p>
        {podeAdicionar && (
          <BotaoAdicionar
            restauranteId={restauranteId}
            itemId={item.id}
            nomeItem={item.nome}
          />
        )}
      </div>
    </article>
  );
}
