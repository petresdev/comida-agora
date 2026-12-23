export type Restaurante = {
  id: string;
  nome: string;
  categoria: string;
  /** Média das avaliações, de 0 a 5. */
  nota: number;
  tempoEntregaMin: { de: number; ate: number };
  /** Em centavos, para evitar erros de arredondamento. Zero = entrega grátis. */
  taxaEntregaCentavos: number;
  aberto: boolean;
  emoji: string;
};

export type ItemCardapio = {
  /** Único dentro do cardápio do restaurante. */
  id: string;
  nome: string;
  descricao: string;
  precoCentavos: number;
  emoji: string;
};

export type SecaoCardapio = {
  titulo: string;
  itens: ItemCardapio[];
};
