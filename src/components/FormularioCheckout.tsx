"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";
import { resumirCarrinho } from "@/lib/carrinho";
import {
  formasPagamento,
  validarCheckout,
  type DadosCheckout,
  type ErrosCheckout,
  type FormaPagamento,
} from "@/lib/checkout";
import { formatarPreco } from "@/lib/formatadores";
import { criarPedido, salvarPedido } from "@/lib/pedidos";
import { useCarrinho } from "./CarrinhoProvider";
import { ResumoValores } from "./ResumoValores";

type CampoProps = InputHTMLAttributes<HTMLInputElement> & {
  name: keyof DadosCheckout;
  rotulo: string;
  erro?: string;
};

function Campo({ name, rotulo, erro, className, ...input }: CampoProps) {
  const idErro = `${name}-erro`;
  return (
    <div className={className}>
      <label htmlFor={name} className="text-sm font-medium">
        {rotulo}
      </label>
      <input
        id={name}
        name={name}
        maxLength={100}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
        className="mt-1 w-full rounded-lg border border-gray-400 bg-white px-3 py-2 aria-[invalid=true]:border-red-700"
        {...input}
      />
      {erro && (
        <p id={idErro} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  );
}

export function FormularioCheckout() {
  const router = useRouter();
  const { carrinho, carregado, esvaziar } = useCarrinho();
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>("pix");
  const [erros, setErros] = useState<ErrosCheckout>({});
  const [falhaAoSalvar, setFalhaAoSalvar] = useState(false);
  const [enviado, setEnviado] = useState(false);

  if (!carregado || enviado) {
    return (
      <p className="mt-6 text-gray-500">
        {enviado ? "Abrindo seu pedido…" : "Carregando…"}
      </p>
    );
  }

  const resumo = resumirCarrinho(carrinho);

  if (!resumo || !resumo.restaurante.aberto) {
    return (
      <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-md">
        <p className="font-semibold">
          {resumo
            ? `${resumo.restaurante.nome} está fechado no momento`
            : "Seu carrinho está vazio"}
        </p>
        <Link
          href="/restaurantes"
          className="mt-6 inline-block rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Ver restaurantes
        </Link>
      </div>
    );
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!resumo) return;

    const formulario = evento.currentTarget;
    const campos = new FormData(formulario);
    const ler = (nome: keyof DadosCheckout) =>
      String(campos.get(nome) ?? "").trim();
    const dados: DadosCheckout = {
      nome: ler("nome"),
      telefone: ler("telefone"),
      rua: ler("rua"),
      numero: ler("numero"),
      bairro: ler("bairro"),
      complemento: ler("complemento"),
      formaPagamento,
      trocoPara: ler("trocoPara"),
    };

    const novosErros = validarCheckout(dados, resumo.totalCentavos);
    setErros(novosErros);
    const primeiroInvalido = Array.from(formulario.elements).find(
      (elemento): elemento is HTMLInputElement =>
        elemento instanceof HTMLInputElement && elemento.name in novosErros,
    );
    if (primeiroInvalido) {
      primeiroInvalido.focus();
      return;
    }

    const pedido = criarPedido(resumo, dados);
    if (!salvarPedido(pedido)) {
      setFalhaAoSalvar(true);
      return;
    }
    setEnviado(true);
    esvaziar();
    router.replace(`/pedidos/${pedido.id}`);
  }

  function limparErro(evento: FormEvent<HTMLFormElement>) {
    const alvo = evento.target;
    if (alvo instanceof HTMLInputElement && alvo.name in erros) {
      setErros({ ...erros, [alvo.name]: undefined });
    }
  }

  return (
    <form
      noValidate
      onSubmit={enviar}
      onChange={limparErro}
      className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_22rem]"
    >
      <div className="space-y-6">
        <section className="rounded-2xl bg-white p-6 shadow-md">
          <h2 className="text-lg font-bold">Entrega</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-6">
            <Campo
              name="nome"
              rotulo="Nome"
              autoComplete="name"
              erro={erros.nome}
              className="sm:col-span-3"
            />
            <Campo
              name="telefone"
              rotulo="Telefone com DDD"
              type="tel"
              autoComplete="tel-national"
              erro={erros.telefone}
              className="sm:col-span-3"
            />
            <Campo
              name="rua"
              rotulo="Rua"
              autoComplete="address-line1"
              erro={erros.rua}
              className="sm:col-span-4"
            />
            <Campo
              name="numero"
              rotulo="Número"
              erro={erros.numero}
              className="sm:col-span-2"
            />
            <Campo
              name="bairro"
              rotulo="Bairro"
              autoComplete="address-level3"
              erro={erros.bairro}
              className="sm:col-span-3"
            />
            <Campo
              name="complemento"
              rotulo="Complemento (opcional)"
              autoComplete="address-line2"
              className="sm:col-span-3"
            />
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-md">
          <fieldset>
            <legend className="text-lg font-bold">Pagamento</legend>
            <p className="mt-1 text-sm text-gray-500">
              Simulação: nada será cobrado.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(Object.keys(formasPagamento) as FormaPagamento[]).map(
                (forma) => (
                  <label
                    key={forma}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-3 text-sm font-medium has-[:checked]:border-primaria has-[:checked]:bg-primaria/10"
                  >
                    <input
                      type="radio"
                      name="formaPagamento"
                      value={forma}
                      checked={formaPagamento === forma}
                      onChange={() => setFormaPagamento(forma)}
                      className="accent-primaria"
                    />
                    {formasPagamento[forma]}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          {formaPagamento === "dinheiro" && (
            <Campo
              name="trocoPara"
              rotulo="Troco para quanto? (opcional)"
              inputMode="decimal"
              placeholder="Ex.: 100,00"
              erro={erros.trocoPara}
              className="mt-4 sm:max-w-xs"
            />
          )}
        </section>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-md">
        <h2 className="text-lg font-bold">{resumo.restaurante.nome}</h2>
        <ul className="my-4 space-y-2 text-sm">
          {resumo.linhas.map(({ item, quantidade, totalCentavos }) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span>
                {quantidade}× {item.nome}
              </span>
              <span className="shrink-0">{formatarPreco(totalCentavos)}</span>
            </li>
          ))}
        </ul>
        <ResumoValores
          subtotalCentavos={resumo.subtotalCentavos}
          taxaEntregaCentavos={resumo.taxaEntregaCentavos}
          totalCentavos={resumo.totalCentavos}
        />
        <button
          type="submit"
          className="mt-6 w-full rounded-full bg-primaria px-6 py-3 font-semibold text-texto transition-opacity hover:opacity-90"
        >
          Confirmar pedido
        </button>
        {falhaAoSalvar && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Não foi possível salvar o pedido. Libere o armazenamento do
            navegador para este site e tente de novo.
          </p>
        )}
        <Link
          href="/carrinho"
          className="mt-4 block text-center text-sm font-medium text-gray-600 hover:underline"
        >
          Voltar ao carrinho
        </Link>
      </section>
    </form>
  );
}
