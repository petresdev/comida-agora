"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formasPagamento } from "@/lib/checkout";
import { formatarPreco } from "@/lib/formatadores";
import {
  calcularEtapa,
  etapasPedido,
  lerPedidos,
  type Pedido,
} from "@/lib/pedidos";
import { ResumoValores } from "./ResumoValores";

const ULTIMA_ETAPA = etapasPedido.length - 1;

export function AcompanhamentoPedido({ id }: { id: string }) {
  // undefined = ainda não lido do navegador; null = não existe.
  const [pedido, setPedido] = useState<Pedido | null | undefined>();
  const [etapaAtual, setEtapaAtual] = useState(0);

  useEffect(() => {
    const encontrado = lerPedidos().find((p) => p.id === id) ?? null;
    setPedido(encontrado);
    if (!encontrado) return;

    const { criadoEm } = encontrado;
    const atualizar = () => {
      const etapa = calcularEtapa(criadoEm, Date.now());
      setEtapaAtual(etapa);
      if (etapa === ULTIMA_ETAPA) clearInterval(intervalo);
    };
    const intervalo = setInterval(atualizar, 1000);
    atualizar();
    return () => clearInterval(intervalo);
  }, [id]);

  if (pedido === undefined) {
    return <p className="text-gray-500">Carregando…</p>;
  }

  if (pedido === null) {
    return (
      <div className="py-8 text-center">
        <h1 className="text-3xl font-bold">Pedido não encontrado</h1>
        <p className="mt-2 text-gray-500">
          Os pedidos ficam salvos só no navegador em que foram feitos.
        </p>
        <Link
          href="/restaurantes"
          className="mt-8 inline-block rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Ver restaurantes
        </Link>
      </div>
    );
  }

  const { entrega, pagamento, restaurante } = pedido;

  return (
    <>
      <p className="text-gray-500">
        {restaurante.emoji} Pedido em {restaurante.nome}
      </p>
      <h1 role="status" className="mt-1 text-3xl font-bold">
        {etapasPedido[etapaAtual].titulo}
      </h1>

      <section
        aria-label="Andamento do pedido"
        className="mt-6 rounded-2xl bg-white p-6 shadow-md"
      >
        <ol className="space-y-5">
          {etapasPedido.map((etapa, indice) => {
            const iniciada = indice <= etapaAtual;
            return (
              <li
                key={etapa.titulo}
                aria-current={indice === etapaAtual ? "step" : undefined}
                className="flex gap-4"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    iniciada ? "bg-secundaria" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {iniciada ? "✓" : indice + 1}
                </span>
                <div>
                  <p
                    className={
                      indice === etapaAtual
                        ? "font-bold"
                        : iniciada
                          ? "font-medium"
                          : "text-gray-500"
                    }
                  >
                    {etapa.titulo}
                  </p>
                  {indice === etapaAtual && (
                    <p className="text-sm text-gray-600">{etapa.descricao}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-sm text-gray-500">
          Simulação: o pedido avança sozinho e termina em cerca de 1 minuto.
        </p>
      </section>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-md">
          <h2 className="font-bold">Entrega</h2>
          <div className="mt-2 break-words text-sm text-gray-600">
            <p>{entrega.nome}</p>
            <p>{entrega.telefone}</p>
            <p>
              {entrega.rua}, {entrega.numero}
              {entrega.complemento && ` · ${entrega.complemento}`}
            </p>
            <p>{entrega.bairro}</p>
          </div>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-md">
          <h2 className="font-bold">Pagamento (simulado)</h2>
          <div className="mt-2 text-sm text-gray-600">
            <p>{formasPagamento[pagamento.forma]}</p>
            {pagamento.trocoParaCentavos !== null && (
              <p>
                Troco para {formatarPreco(pagamento.trocoParaCentavos)}: levar{" "}
                {formatarPreco(
                  pagamento.trocoParaCentavos - pedido.totalCentavos,
                )}
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl bg-white p-6 shadow-md">
        <h2 className="font-bold">Itens</h2>
        <ul className="my-4 space-y-2 text-sm">
          {pedido.linhas.map((linha) => (
            <li key={linha.itemId} className="flex justify-between gap-4">
              <span>
                {linha.quantidade}× {linha.nome}
              </span>
              <span className="shrink-0">
                {formatarPreco(linha.totalCentavos)}
              </span>
            </li>
          ))}
        </ul>
        <ResumoValores
          subtotalCentavos={pedido.subtotalCentavos}
          taxaEntregaCentavos={pedido.taxaEntregaCentavos}
          totalCentavos={pedido.totalCentavos}
        />
      </section>

      <Link
        href="/restaurantes"
        className="mt-6 inline-block text-sm font-medium text-gray-600 hover:underline"
      >
        Fazer outro pedido
      </Link>
    </>
  );
}
