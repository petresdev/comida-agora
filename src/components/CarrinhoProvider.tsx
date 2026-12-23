"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  definirQuantidade,
  lerCarrinhoSalvo,
  type Carrinho,
} from "@/lib/carrinho";

const CHAVE_STORAGE = "mandai:carrinho";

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

function lerDoNavegador(): Carrinho | null {
  try {
    return lerCarrinhoSalvo(localStorage.getItem(CHAVE_STORAGE));
  } catch {
    return null; // Armazenamento bloqueado pelo navegador.
  }
}

function salvarNoNavegador(carrinho: Carrinho | null) {
  try {
    if (carrinho) {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(carrinho));
    } else {
      localStorage.removeItem(CHAVE_STORAGE);
    }
  } catch {
    // Sem armazenamento, o carrinho vale só até a página ser recarregada.
  }
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [carrinho, setCarrinho] = useState<Carrinho | null>(null);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    setCarrinho(lerDoNavegador());
    setCarregado(true);

    // Mantém o carrinho igual em todas as abas abertas.
    function aoMudarEmOutraAba(evento: StorageEvent) {
      if (evento.key === CHAVE_STORAGE || evento.key === null) {
        setCarrinho(lerDoNavegador());
      }
    }
    window.addEventListener("storage", aoMudarEmOutraAba);
    return () => window.removeEventListener("storage", aoMudarEmOutraAba);
  }, []);

  function atualizar(novo: Carrinho | null) {
    setCarrinho(novo);
    salvarNoNavegador(novo);
  }

  return (
    <Contexto.Provider
      value={{
        carrinho,
        carregado,
        mudarQuantidade: (restauranteId, itemId, quantidade) =>
          atualizar(
            definirQuantidade(carrinho, restauranteId, itemId, quantidade),
          ),
        esvaziar: () => atualizar(null),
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
