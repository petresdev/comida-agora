// Usa nomes e preços de src/lib/data: se eles mudarem, atualize aqui.
import {
  contadorCarrinho,
  salvarNoNavegador,
  SEM_ROLAGEM_LATERAL,
  temTexto,
  temTitulo,
} from "./navegador.mjs";

const CHAVE_CARRINHO = "comida-agora:carrinho";
const CHAVE_PEDIDOS = "comida-agora:pedidos";
const LINK_CARRINHO = 'a[href="/carrinho"]';
const CONFIRMAR = 'button[type="submit"]';
const PEDIDOS = `JSON.parse(localStorage.getItem("${CHAVE_PEDIDOS}") ?? "[]")`;
// 1 Margherita (R$ 49,90) + entrega (R$ 5,99) = R$ 55,89
const CARRINHO = {
  restauranteId: "forno-da-vila",
  itens: [{ itemId: "margherita", quantidade: 1 }],
};

const invalidos = (total) =>
  `document.querySelectorAll('[aria-invalid="true"]').length === ${total}`;
const temErro = (campo, texto) =>
  `!!document.getElementById("${campo}-erro")?.innerText.replace(/\\u00a0/g, " ").includes(${JSON.stringify(texto)})`;

export async function testarCheckout({ base, novaAba, verificar }) {
  const a = await novaAba();
  await a.tamanho(1280, 1000);

  async function preencherEntrega() {
    await a.preencher("nome", "Cliente Teste");
    await a.preencher("telefone", "(11) 90000-0000");
    await a.preencher("rua", "Rua Exemplo");
    await a.preencher("numero", "100");
    await a.preencher("bairro", "Centro");
  }
  const pagarCom = (forma) => a.clicar(`input[value="${forma}"]`);
  const confirmar = () => a.clicar(CONFIRMAR);
  let visitas = 0;
  async function abrirCheckout() {
    await a.js(salvarNoNavegador(CHAVE_CARRINHO, CARRINHO));
    await a.ir(`${base}/checkout?visita=${++visitas}`, CONFIRMAR);
  }

  await a.ir(`${base}/checkout`, LINK_CARRINHO);
  await verificar(
    "checkout com carrinho vazio avisa",
    await a.espera(temTexto("Seu carrinho está vazio")),
  );

  await a.js(salvarNoNavegador(CHAVE_CARRINHO, CARRINHO));
  await a.ir(`${base}/carrinho`, 'a[href="/checkout"]');
  await a.clicar('a[href="/checkout"]');
  await verificar(
    "Finalizar pedido abre o checkout",
    (await a.espera(`location.pathname === "/checkout"`)) &&
      (await a.espera(temTitulo("Finalizar pedido"))),
  );

  // Validação
  await confirmar();
  await verificar("formulário vazio mostra 5 erros", await a.js(invalidos(5)));
  await verificar(
    "o foco vai para o primeiro campo inválido",
    await a.js(`document.activeElement.id === "nome"`),
  );
  await verificar(
    "nenhum pedido é criado com erro",
    await a.js(`${PEDIDOS}.length === 0`),
  );
  await a.preencher("nome", "Cliente Teste");
  await verificar(
    "corrigir o campo limpa só o erro dele",
    (await a.espera(`!document.getElementById("nome-erro")`, 3000)) &&
      (await a.js(`!!document.getElementById("rua-erro")`)),
  );
  await preencherEntrega();
  await a.preencher("nome", "   ");
  await a.preencher("telefone", "9999");
  await confirmar();
  await verificar(
    "recusa nome só com espaços e telefone curto",
    (await a.js(temErro("nome", "Informe"))) &&
      (await a.js(temErro("telefone", "DDD"))) &&
      (await a.js(invalidos(2))),
  );

  await preencherEntrega();
  await pagarCom("dinheiro");
  for (const [valor, mensagem] of [
    ["abc", "valor válido"],
    ["50", "R$ 55,89"],
    ["-100", "valor válido"],
    ["55,88", "R$ 55,89"],
  ]) {
    await a.preencher("trocoPara", valor);
    await confirmar();
    await verificar(
      `recusa troco para "${valor}"`,
      await a.js(temErro("trocoPara", mensagem)),
    );
  }

  await a.tamanho(390, 844);
  await verificar(
    "checkout sem rolagem lateral no celular",
    await a.js(SEM_ROLAGEM_LATERAL),
  );
  await a.tamanho(1280, 1000);

  // Pedido
  await a.preencher("trocoPara", "100,00");
  await confirmar();
  await verificar(
    "confirmar abre o pedido recebido",
    (await a.espera(`location.pathname.startsWith("/pedidos/")`)) &&
      (await a.espera(temTitulo("Pedido recebido"))),
  );
  await verificar(
    "confirmar esvazia o carrinho",
    (await a.js(`localStorage.getItem("${CHAVE_CARRINHO}") === null`)) &&
      (await a.js(contadorCarrinho(0))),
  );
  await verificar(
    "o pedido mostra troco, endereço, item e total",
    (await a.js(temTexto("Troco para R$ 100,00: levar R$ 44,11"))) &&
      (await a.js(temTexto("Rua Exemplo, 100"))) &&
      (await a.js(temTexto("1× Margherita"))) &&
      (await a.js(temTexto("R$ 55,89"))),
  );
  const primeiroPedido = await a.js("location.href");
  const criadoEm = await a.js(`${PEDIDOS}[0].criadoEm`);
  await verificar(
    "o pedido avança sozinho para Em preparo",
    await a.espera(temTitulo("Em preparo"), 15000),
  );
  const segundos = ((await a.js("Date.now()")) - criadoEm) / 1000;
  await verificar(
    "o avanço acontece perto de 10 s",
    segundos >= 10 && segundos < 12.5,
    `levou ${segundos} s`,
  );

  // Demais etapas: muda o horário do pedido em vez de esperar de verdade.
  for (const [idade, etapa] of [
    [9, "Pedido recebido"],
    [29, "Em preparo"],
    [31, "A caminho"],
    [61, "Entregue"],
    [-3600, "Pedido recebido"], // Relógio do computador atrasado.
  ]) {
    await a.js(`(() => {
      const pedidos = ${PEDIDOS};
      pedidos[0].criadoEm = Date.now() - (${idade * 1000});
      localStorage.setItem("${CHAVE_PEDIDOS}", JSON.stringify(pedidos));
    })()`);
    await a.recarregar();
    await verificar(
      `pedido feito há ${idade} s: ${etapa}`,
      await a.espera(temTitulo(etapa), 5000),
    );
  }
  await a.tamanho(390, 844);
  await verificar(
    "pedido sem rolagem lateral no celular",
    await a.js(SEM_ROLAGEM_LATERAL),
  );
  await a.tamanho(1280, 1000);

  // Formas de pagamento
  for (const [forma, nome] of [
    ["pix", "Pix"],
    ["cartao", "Cartão na entrega"],
    ["dinheiro", "Dinheiro"],
  ]) {
    await abrirCheckout();
    await preencherEntrega();
    await pagarCom(forma);
    await confirmar();
    await verificar(
      `pagamento com ${nome}, sem troco`,
      (await a.espera(temTitulo("Pedido recebido"))) &&
        (await a.js(temTexto(nome))) &&
        !(await a.js(temTexto("Troco"))),
    );
  }
  await verificar(
    "4 pedidos salvos, com ids diferentes",
    await a.js(`new Set(${PEDIDOS}.map((p) => p.id)).size === 4`),
  );

  // Voltar aos pedidos
  const ultimoPedido = await a.js("location.pathname");
  await a.ir(`${base}/carrinho`, 'a[href^="/pedidos/"]');
  await a.clicar('a[href^="/pedidos/"]');
  await verificar(
    "o carrinho vazio leva ao último pedido",
    await a.espera(`location.pathname === ${JSON.stringify(ultimoPedido)}`),
  );
  await a.ir(primeiroPedido, LINK_CARRINHO);
  await verificar(
    "pedido antigo continua acessível",
    await a.espera(temTexto("Margherita")),
  );

  await a.js(`localStorage.setItem("${CHAVE_PEDIDOS}", JSON.stringify(
    Array.from({ length: 10 }, (_, i) => ({ ...${PEDIDOS}[0], id: "p" + i })),
  ))`);
  await abrirCheckout();
  await preencherEntrega();
  await confirmar();
  await a.espera(temTitulo("Pedido recebido"));
  await verificar(
    "guarda só os 10 pedidos mais recentes",
    await a.js(`(() => {
      const ids = ${PEDIDOS}.map((p) => p.id);
      return ids.length === 10 && ids[1] === "p0" && !ids.includes("p9");
    })()`),
  );

  // Situações de erro
  await abrirCheckout();
  await preencherEntrega();
  await a.js(
    `Storage.prototype.setItem = () => { throw new Error("sem espaço"); }`,
  );
  await confirmar();
  await verificar(
    "falha ao salvar avisa e mantém o carrinho",
    (await a.js(temTexto("Não foi possível salvar"))) &&
      (await a.js(`localStorage.getItem("${CHAVE_CARRINHO}") !== null`)) &&
      (await a.js(`location.pathname === "/checkout"`)),
  );

  await a.ir(`${base}/pedidos/nao-existe`, LINK_CARRINHO);
  await verificar(
    "pedido inexistente avisa",
    await a.espera(temTitulo("Pedido não encontrado")),
  );
  await a.js(salvarNoNavegador(CHAVE_PEDIDOS, [{ id: "x" }, null, 5]));
  await a.ir(`${base}/pedidos/x`, LINK_CARRINHO);
  await verificar(
    "pedido salvo com defeito é ignorado",
    await a.espera(temTitulo("Pedido não encontrado")),
  );

  await a.js(
    salvarNoNavegador(CHAVE_CARRINHO, {
      restauranteId: "sushi-do-porto",
      itens: [{ itemId: "lamen", quantidade: 1 }],
    }),
  );
  await a.ir(`${base}/carrinho?fechado`, "main button[disabled]");
  await verificar(
    "restaurante fechado: Finalizar pedido desativado",
    await a.js(
      `document.querySelector("main button[disabled]").innerText === "Finalizar pedido" && !document.querySelector('a[href="/checkout"]')`,
    ),
  );
  await a.ir(`${base}/checkout`, 'main a[href="/restaurantes"]');
  await verificar(
    "restaurante fechado: checkout bloqueado",
    (await a.espera(temTexto("está fechado no momento"))) &&
      (await a.js(`!document.querySelector("form")`)),
  );

  await verificar(
    "sem erros no console",
    a.erros.length === 0,
    a.erros.join("\n"),
  );
}
