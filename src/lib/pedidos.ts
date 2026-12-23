import { useMemo } from "react";
import { lerTexto, salvarTexto, useTextoSalvo } from "./armazenamento";
import type { ResumoCarrinho } from "./carrinho";
import {
  formasPagamento,
  lerValorEmCentavos,
  type DadosCheckout,
  type DadosEntrega,
  type FormaPagamento,
} from "./checkout";

const CHAVE_STORAGE = "comida-agora:pedidos";
const MAXIMO_PEDIDOS = 10;

/**
 * Cópia do que foi comprado: nomes e preços ficam como estavam na hora do
 * pedido, mesmo que o cardápio mude depois.
 */
export type Pedido = {
  id: string;
  /** Data e hora em milissegundos. */
  criadoEm: number;
  restaurante: { id: string; nome: string; emoji: string };
  linhas: {
    itemId: string;
    nome: string;
    quantidade: number;
    totalCentavos: number;
  }[];
  subtotalCentavos: number;
  taxaEntregaCentavos: number;
  totalCentavos: number;
  entrega: DadosEntrega;
  pagamento: { forma: FormaPagamento; trocoParaCentavos: number | null };
};

/** Tempos curtos de propósito, para ver o pedido avançar na simulação. */
export const etapasPedido = [
  {
    titulo: "Pedido recebido",
    descricao: "O restaurante recebeu seu pedido.",
    aposSegundos: 0,
  },
  {
    titulo: "Em preparo",
    descricao: "Sua comida está sendo preparada.",
    aposSegundos: 10,
  },
  {
    titulo: "A caminho",
    descricao: "O entregador saiu com seu pedido.",
    aposSegundos: 30,
  },
  {
    titulo: "Entregue",
    descricao: "Bom apetite!",
    aposSegundos: 60,
  },
];

/** Posição da etapa atual em etapasPedido. */
export function calcularEtapa(criadoEm: number, agora: number): number {
  const segundos = (agora - criadoEm) / 1000;
  const iniciadas = etapasPedido.filter(
    (etapa) => segundos >= etapa.aposSegundos,
  ).length;
  return Math.max(iniciadas - 1, 0);
}

export function criarPedido(
  resumo: ResumoCarrinho,
  dados: DadosCheckout,
): Pedido {
  const criadoEm = Date.now();
  const { id, nome, emoji } = resumo.restaurante;

  return {
    id: `${criadoEm.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    criadoEm,
    restaurante: { id, nome, emoji },
    linhas: resumo.linhas.map(({ item, quantidade, totalCentavos }) => ({
      itemId: item.id,
      nome: item.nome,
      quantidade,
      totalCentavos,
    })),
    subtotalCentavos: resumo.subtotalCentavos,
    taxaEntregaCentavos: resumo.taxaEntregaCentavos,
    totalCentavos: resumo.totalCentavos,
    entrega: {
      nome: dados.nome,
      telefone: dados.telefone,
      rua: dados.rua,
      numero: dados.numero,
      bairro: dados.bairro,
      complemento: dados.complemento,
    },
    pagamento: {
      forma: dados.formaPagamento,
      trocoParaCentavos:
        dados.formaPagamento === "dinheiro" && dados.trocoPara
          ? lerValorEmCentavos(dados.trocoPara)
          : null,
    },
  };
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function temCampos(
  valor: unknown,
  tipo: "string" | "number",
  campos: string[],
): valor is Record<string, unknown> {
  return (
    ehObjeto(valor) && campos.every((campo) => typeof valor[campo] === tipo)
  );
}

function ehPedido(valor: unknown): valor is Pedido {
  return (
    temCampos(valor, "string", ["id"]) &&
    temCampos(valor, "number", [
      "criadoEm",
      "subtotalCentavos",
      "taxaEntregaCentavos",
      "totalCentavos",
    ]) &&
    temCampos(valor.restaurante, "string", ["id", "nome", "emoji"]) &&
    temCampos(valor.entrega, "string", [
      "nome",
      "telefone",
      "rua",
      "numero",
      "bairro",
      "complemento",
    ]) &&
    Array.isArray(valor.linhas) &&
    valor.linhas.every(
      (linha) =>
        temCampos(linha, "string", ["itemId", "nome"]) &&
        temCampos(linha, "number", ["quantidade", "totalCentavos"]),
    ) &&
    temCampos(valor.pagamento, "string", ["forma"]) &&
    Object.keys(formasPagamento).includes(String(valor.pagamento.forma)) &&
    (valor.pagamento.trocoParaCentavos === null ||
      typeof valor.pagamento.trocoParaCentavos === "number")
  );
}

function interpretarPedidos(json: string | null): Pedido[] {
  try {
    const dados: unknown = JSON.parse(json ?? "[]");
    return Array.isArray(dados) ? dados.filter(ehPedido) : [];
  } catch {
    return [];
  }
}

/**
 * Pedidos salvos neste navegador, do mais recente para o mais antigo.
 * Retorna undefined enquanto não foram lidos.
 */
export function usePedidos(): Pedido[] | undefined {
  const texto = useTextoSalvo(CHAVE_STORAGE);
  return useMemo(
    () => (texto === undefined ? undefined : interpretarPedidos(texto)),
    [texto],
  );
}

/** Retorna falso se o navegador não permitir salvar. */
export function salvarPedido(pedido: Pedido): boolean {
  const anteriores = interpretarPedidos(lerTexto(CHAVE_STORAGE));
  const pedidos = [pedido, ...anteriores].slice(0, MAXIMO_PEDIDOS);
  return salvarTexto(CHAVE_STORAGE, JSON.stringify(pedidos));
}
