"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { resumirCarrinho } from "@/lib/carrinho";
import { formatarPreco } from "@/lib/formatadores";
import { lerPedidos } from "@/lib/pedidos";
import { useCarrinho } from "./CarrinhoProvider";
import { ControleQuantidade } from "./ControleQuantidade";
import { ResumoValores } from "./ResumoValores";

export function ConteudoCarrinho() {
  const { carrinho, carregado, mudarQuantidade, esvaziar } = useCarrinho();
  const [ultimoPedidoId, setUltimoPedidoId] = useState<string>();

  useEffect(() => {
    setUltimoPedidoId(lerPedidos()[0]?.id);
  }, []);

  if (!carregado) {
    return <p className="mt-6 text-gray-500">Carregando…</p>;
  }

  const resumo = resumirCarrinho(carrinho);

  if (!resumo) {
    return (
      <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-md">
        <p className="font-semibold">Seu carrinho está vazio</p>
        <p className="mt-1 text-sm text-gray-500">
          Escolha um restaurante e adicione itens do cardápio.
        </p>
        <Link
          href="/restaurantes"
          className="mt-6 inline-block rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Ver restaurantes
        </Link>
        {ultimoPedidoId && (
          <Link
            href={`/pedidos/${ultimoPedidoId}`}
            className="mt-4 block text-sm font-medium text-gray-600 underline"
          >
            Acompanhar último pedido
          </Link>
        )}
      </div>
    );
  }

  const { restaurante, linhas } = resumo;

  return (
    <>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-gray-500">
          Pedido em{" "}
          <Link
            href={`/restaurantes/${restaurante.id}`}
            className="font-semibold text-texto underline"
          >
            {restaurante.nome}
          </Link>
        </p>
        <button
          type="button"
          onClick={esvaziar}
          className="text-sm font-medium text-gray-600 hover:underline"
        >
          Esvaziar carrinho
        </button>
      </div>

      {!restaurante.aberto && (
        <p className="mt-6 rounded-2xl bg-texto px-4 py-3 text-sm text-white">
          <strong>Fechado no momento.</strong> O restaurante não está recebendo
          pedidos.
        </p>
      )}

      <ul className="mt-6 divide-y divide-gray-100 rounded-2xl bg-white px-4 shadow-md">
        {linhas.map(({ item, quantidade, totalCentavos }) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4"
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="text-3xl">
                {item.emoji}
              </span>
              <div>
                <h2 className="font-semibold">{item.nome}</h2>
                <p className="text-sm text-gray-500">
                  {formatarPreco(item.precoCentavos)} cada
                </p>
              </div>
            </div>
            <div className="ml-auto flex items-center gap-4">
              <button
                type="button"
                aria-label={`Remover ${item.nome}`}
                onClick={() => mudarQuantidade(restaurante.id, item.id, 0)}
                className="text-sm text-gray-600 hover:underline"
              >
                Remover
              </button>
              <ControleQuantidade
                nomeItem={item.nome}
                quantidade={quantidade}
                onMudar={(nova) =>
                  mudarQuantidade(restaurante.id, item.id, nova)
                }
              />
              <p className="w-24 text-right font-semibold">
                {formatarPreco(totalCentavos)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-2xl bg-white p-4 shadow-md">
        <ResumoValores
          subtotalCentavos={resumo.subtotalCentavos}
          taxaEntregaCentavos={resumo.taxaEntregaCentavos}
          totalCentavos={resumo.totalCentavos}
        />
        {restaurante.aberto ? (
          <Link
            href="/checkout"
            className="mt-4 block rounded-full bg-primaria px-6 py-3 text-center font-semibold text-texto transition-opacity hover:opacity-90"
          >
            Finalizar pedido
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-4 w-full cursor-not-allowed rounded-full bg-gray-200 px-6 py-3 font-semibold text-gray-500"
          >
            Finalizar pedido
          </button>
        )}
      </div>
    </>
  );
}
