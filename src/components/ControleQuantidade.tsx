"use client";

import { QUANTIDADE_MAXIMA } from "@/lib/carrinho";

type ControleQuantidadeProps = {
  nomeItem: string;
  quantidade: number;
  onMudar: (quantidade: number) => void;
};

const estiloBotao =
  "flex h-9 w-9 items-center justify-center rounded-full bg-primaria/15 text-lg font-semibold hover:bg-primaria/30 disabled:cursor-not-allowed disabled:opacity-40";

export function ControleQuantidade({
  nomeItem,
  quantidade,
  onMudar,
}: ControleQuantidadeProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`Diminuir quantidade de ${nomeItem}`}
        onClick={() => onMudar(quantidade - 1)}
        className={estiloBotao}
      >
        −
      </button>
      <span aria-live="polite" className="w-8 text-center font-semibold">
        {quantidade}
      </span>
      <button
        type="button"
        aria-label={`Aumentar quantidade de ${nomeItem}`}
        onClick={() => onMudar(quantidade + 1)}
        disabled={quantidade >= QUANTIDADE_MAXIMA}
        className={estiloBotao}
      >
        +
      </button>
    </div>
  );
}
