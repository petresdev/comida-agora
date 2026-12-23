"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { salvarTexto, useTextoSalvo } from "@/lib/armazenamento";
import {
  definirQuantidade,
  lerCarrinhoSalvo,
  type Carrinho,
} from "@/lib/carrinho";

const CHAVE_STORAGE = "comida-agora:carrinho";

type CarrinhoContexto = {
  carrinho: Carrinho | null;
  /** Falso até o carrinho salvo no navegador ser lido. */
  carregado: boolean;
  mudarQuantidade: (
    restauranteId: string,
    itemId: string,
    quantidade: number,
  ) => void;
  esvaziar: () => void;
};

const Contexto = createContext<CarrinhoContexto | null>(null);

function salvarCarrinho(carrinho: Carrinho | null) {
  salvarTexto(CHAVE_STORAGE, carrinho && JSON.stringify(carrinho), {
    memoriaSeFalhar: true,
  });
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const texto = useTextoSalvo(CHAVE_STORAGE);
  const carrinho = useMemo(() => lerCarrinhoSalvo(texto ?? null), [texto]);

  return (
    <Contexto.Provider
      value={{
        carrinho,
        carregado: texto !== undefined,
        mudarQuantidade: (restauranteId, itemId, quantidade) =>
          salvarCarrinho(
            definirQuantidade(carrinho, restauranteId, itemId, quantidade),
          ),
        esvaziar: () => salvarCarrinho(null),
      }}
    >
      {children}
    </Contexto.Provider>
  );
}

export function useCarrinho(): CarrinhoContexto {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useCarrinho deve ser usado dentro de CarrinhoProvider");
  }
  return contexto;
}
