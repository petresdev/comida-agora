import { cardapios } from "./data/cardapios";
import { restaurantes } from "./data/restaurantes";
import type { Restaurante, SecaoCardapio } from "./data/types";

export function buscarRestaurante(id: string): Restaurante | undefined {
  return restaurantes.find((restaurante) => restaurante.id === id);
}

export function buscarCardapio(restauranteId: string): SecaoCardapio[] {
  return cardapios[restauranteId] ?? [];
}
