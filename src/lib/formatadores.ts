import type { Restaurante } from "./data/types";

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const umaCasaDecimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatarPreco(centavos: number): string {
  return moeda.format(centavos / 100);
}

export function formatarTaxaEntrega(centavos: number): string {
  return centavos === 0 ? "Entrega grátis" : formatarPreco(centavos);
}

export function formatarNota(nota: number): string {
  return umaCasaDecimal.format(nota);
}

export function formatarTempoEntrega({
  de,
  ate,
}: Restaurante["tempoEntregaMin"]): string {
  return `${de}–${ate} min`;
}
