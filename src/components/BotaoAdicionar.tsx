"use client";

import { useEffect, useId, useRef, useState } from "react";
import { quantidadeDoItem } from "@/lib/carrinho";
import { buscarRestaurante } from "@/lib/restaurantes";
import { useCarrinho } from "./CarrinhoProvider";
import { ControleQuantidade } from "./ControleQuantidade";

type BotaoAdicionarProps = {
  restauranteId: string;
  itemId: string;
  nomeItem: string;
};

export function BotaoAdicionar({
  restauranteId,
  itemId,
  nomeItem,
}: BotaoAdicionarProps) {
  const { carrinho, mudarQuantidade } = useCarrinho();
  const [confirmandoTroca, setConfirmandoTroca] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const controlesRef = useRef<HTMLDivElement>(null);
  const devolverFoco = useRef(false);
  const tituloId = useId();

  const quantidade = quantidadeDoItem(carrinho, restauranteId, itemId);
  const noCarrinho = quantidade > 0;

  useEffect(() => {
    if (confirmandoTroca) dialogRef.current?.showModal();
  }, [confirmandoTroca]);

  // "Adicionar" e o controle − / + se substituem na tela; sem isto, quem
  // navega pelo teclado perderia o foco a cada troca.
  useEffect(() => {
    if (!devolverFoco.current) return;
    devolverFoco.current = false;
    controlesRef.current
      ?.querySelector<HTMLButtonElement>("button:last-of-type")
      ?.focus();
  }, [noCarrinho]);

  function mudar(novaQuantidade: number) {
    devolverFoco.current = novaQuantidade > 0 !== noCarrinho;
    mudarQuantidade(restauranteId, itemId, novaQuantidade);
  }

  function adicionar() {
    if (carrinho && carrinho.restauranteId !== restauranteId) {
      setConfirmandoTroca(true);
    } else {
      mudar(1);
    }
  }

  function confirmarTroca() {
    dialogRef.current?.close();
    mudar(1);
  }

  return (
    <>
      <div ref={controlesRef}>
        {noCarrinho ? (
          <ControleQuantidade
            nomeItem={nomeItem}
            quantidade={quantidade}
            onMudar={mudar}
          />
        ) : (
          <button
            type="button"
            aria-label={`Adicionar ${nomeItem}`}
            onClick={adicionar}
            className="h-9 rounded-full bg-primaria px-4 text-sm font-semibold text-texto transition-opacity hover:opacity-90"
          >
            Adicionar
          </button>
        )}
      </div>

      {confirmandoTroca && (
        <dialog
          ref={dialogRef}
          aria-labelledby={tituloId}
          onClose={() => setConfirmandoTroca(false)}
          className="w-[calc(100%-3rem)] max-w-md rounded-2xl bg-white p-6 text-texto shadow-xl backdrop:bg-black/50"
        >
          <h2 id={tituloId} className="text-lg font-bold">
            Esvaziar o carrinho e começar um novo pedido?
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Seu carrinho tem itens de{" "}
            {carrinho
              ? buscarRestaurante(carrinho.restauranteId)?.nome
              : "outro restaurante"}
            , e cada pedido só pode ter itens de um restaurante.
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-fundo"
            >
              Manter carrinho
            </button>
            <button
              type="button"
              onClick={confirmarTroca}
              className="rounded-full bg-primaria px-4 py-2 text-sm font-semibold text-texto transition-opacity hover:opacity-90"
            >
              Começar novo pedido
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
