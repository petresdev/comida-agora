import { formatarPreco } from "./formatadores";

export const formasPagamento = {
  pix: "Pix",
  cartao: "Cartão na entrega",
  dinheiro: "Dinheiro",
} as const;

export type FormaPagamento = keyof typeof formasPagamento;

export type DadosEntrega = {
  nome: string;
  telefone: string;
  rua: string;
  numero: string;
  bairro: string;
  complemento: string;
};

export type DadosCheckout = DadosEntrega & {
  formaPagamento: FormaPagamento;
  /** Como o cliente digitou. Vazio = não precisa de troco. */
  trocoPara: string;
};

export type ErrosCheckout = Partial<Record<keyof DadosCheckout, string>>;

/** Converte "100", "100,50" ou "1.000,00" em centavos. */
export function lerValorEmCentavos(texto: string): number | null {
  const valor = texto.replace(/^R\$/i, "").replace(/\s/g, "");
  const comMilhar = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;
  const semMilhar = /^\d{1,6}([.,]\d{1,2})?$/;

  let normalizado: string;
  if (comMilhar.test(valor)) {
    normalizado = valor.replace(/\./g, "").replace(",", ".");
  } else if (semMilhar.test(valor)) {
    normalizado = valor.replace(",", ".");
  } else {
    return null;
  }
  return Math.round(Number(normalizado) * 100);
}

export function validarCheckout(
  dados: DadosCheckout,
  totalCentavos: number,
): ErrosCheckout {
  const erros: ErrosCheckout = {};

  if (!dados.nome) erros.nome = "Informe seu nome.";
  const digitosTelefone = dados.telefone.replace(/\D/g, "").length;
  if (digitosTelefone < 10 || digitosTelefone > 11) {
    erros.telefone = "Informe o telefone com DDD, como (11) 91234-5678.";
  }
  if (!dados.rua) erros.rua = "Informe a rua.";
  if (!dados.numero) erros.numero = "Informe o número.";
  if (!dados.bairro) erros.bairro = "Informe o bairro.";

  if (dados.formaPagamento === "dinheiro" && dados.trocoPara) {
    const trocoCentavos = lerValorEmCentavos(dados.trocoPara);
    if (trocoCentavos === null) {
      erros.trocoPara = "Informe um valor válido, como 100 ou 100,00.";
    } else if (trocoCentavos < totalCentavos) {
      erros.trocoPara = `O valor precisa cobrir o total de ${formatarPreco(totalCentavos)}.`;
    }
  }

  return erros;
}
