import type { ItemCardapio, Restaurante } from "./data/types";
import { buscarCardapio, buscarRestaurante } from "./restaurantes";

export const QUANTIDADE_MAXIMA = 99;

export type ItemCarrinho = {
  itemId: string;
  quantidade: number;
};

/**
 * Guarda só ids e quantidades: nomes e preços vêm sempre dos dados atuais.
 * Todos os itens são de um único restaurante.
 */
export type Carrinho = {
  restauranteId: string;
  itens: ItemCarrinho[];
};

export type LinhaCarrinho = {
  item: ItemCardapio;
  quantidade: number;
  totalCentavos: number;
};

export type ResumoCarrinho = {
  restaurante: Restaurante;
  linhas: LinhaCarrinho[];
  subtotalCentavos: number;
  taxaEntregaCentavos: number;
  totalCentavos: number;
};

function buscarItem(
  restauranteId: string,
  itemId: string,
): ItemCardapio | undefined {
  return buscarCardapio(restauranteId)
    .flatMap((secao) => secao.itens)
    .find((item) => item.id === itemId);
}

/**
 * Define a quantidade de um item; zero remove. Se o restaurante for outro, o
 * carrinho anterior é descartado: confirme com o cliente antes de chamar.
 */
export function definirQuantidade(
  carrinho: Carrinho | null,
  restauranteId: string,
  itemId: string,
  quantidade: number,
): Carrinho | null {
  const novaQuantidade = Math.min(Math.max(quantidade, 0), QUANTIDADE_MAXIMA);
  const itensAtuais =
    carrinho?.restauranteId === restauranteId ? carrinho.itens : [];
  const jaExiste = itensAtuais.some((item) => item.itemId === itemId);

  const itens = (
    jaExiste
      ? itensAtuais.map((item) =>
          item.itemId === itemId
            ? { itemId, quantidade: novaQuantidade }
            : item,
        )
      : [...itensAtuais, { itemId, quantidade: novaQuantidade }]
  ).filter((item) => item.quantidade > 0);

  return itens.length > 0 ? { restauranteId, itens } : null;
}

export function quantidadeDoItem(
  carrinho: Carrinho | null,
  restauranteId: string,
  itemId: string,
): number {
  if (carrinho?.restauranteId !== restauranteId) return 0;
  return carrinho.itens.find((item) => item.itemId === itemId)?.quantidade ?? 0;
}

export function contarItens(carrinho: Carrinho | null): number {
  return (
    carrinho?.itens.reduce((total, item) => total + item.quantidade, 0) ?? 0
  );
}

export function resumirCarrinho(
  carrinho: Carrinho | null,
): ResumoCarrinho | null {
  if (!carrinho) return null;
  const restaurante = buscarRestaurante(carrinho.restauranteId);
  if (!restaurante) return null;

  const linhas = carrinho.itens.flatMap(({ itemId, quantidade }) => {
    const item = buscarItem(restaurante.id, itemId);
    return item
      ? [{ item, quantidade, totalCentavos: item.precoCentavos * quantidade }]
      : [];
  });
  if (linhas.length === 0) return null;

  const subtotalCentavos = linhas.reduce(
    (total, linha) => total + linha.totalCentavos,
    0,
  );
  const { taxaEntregaCentavos } = restaurante;

  return {
    restaurante,
    linhas,
    subtotalCentavos,
    taxaEntregaCentavos,
    totalCentavos: subtotalCentavos + taxaEntregaCentavos,
  };
}

/** Lê o carrinho salvo, descartando dados inválidos ou itens que saíram do ar. */
export function lerCarrinhoSalvo(json: string | null): Carrinho | null {
  if (!json) return null;

  let dados: unknown;
  try {
    dados = JSON.parse(json);
  } catch {
    return null;
  }

  if (typeof dados !== "object" || dados === null) return null;
  const { restauranteId, itens } = dados as Record<string, unknown>;
  if (typeof restauranteId !== "string" || !Array.isArray(itens)) return null;
  if (!buscarRestaurante(restauranteId)) return null;

  return itens.reduce<Carrinho | null>((carrinho, item: unknown) => {
    if (typeof item !== "object" || item === null) return carrinho;
    const { itemId, quantidade } = item as Record<string, unknown>;
    if (
      typeof itemId !== "string" ||
      typeof quantidade !== "number" ||
      !Number.isInteger(quantidade) ||
      quantidade < 1 ||
      !buscarItem(restauranteId, itemId)
    ) {
      return carrinho;
    }
    return definirQuantidade(carrinho, restauranteId, itemId, quantidade);
  }, null);
}
