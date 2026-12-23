// Usa nomes e preços de src/lib/data: se eles mudarem, atualize aqui.
import {
  contadorCarrinho,
  salvarNoNavegador,
  SEM_ROLAGEM_LATERAL,
  temTexto,
} from "./navegador.mjs";

const CHAVE = "comida-agora:carrinho";
const LINK_CARRINHO = 'a[href="/carrinho"]';
const adicionar = (item) => `button[aria-label="Adicionar ${item}"]`;
const mais = (item) => `button[aria-label="Aumentar quantidade de ${item}"]`;
const menos = (item) => `button[aria-label="Diminuir quantidade de ${item}"]`;
const remover = (item) => `button[aria-label="Remover ${item}"]`;
const SEM_DIALOGO = `!document.querySelector("dialog")`;
const MANTER_CARRINHO = "dialog button:nth-of-type(1)";
const COMECAR_NOVO = "dialog button:nth-of-type(2)";

export async function testarCarrinho({ base, novaAba, verificar }) {
  const a = await novaAba();
  await a.tamanho(1280, 900);

  await a.ir(`${base}/carrinho`, LINK_CARRINHO);
  await verificar(
    "carrinho começa vazio",
    await a.espera(temTexto("Seu carrinho está vazio")),
  );

  // Adicionar itens
  await a.ir(
    `${base}/restaurantes`,
    'article a[href="/restaurantes/forno-da-vila"]',
  );
  await a.clicar("li:first-child article", 0.5, 0.2);
  await verificar(
    "clicar em qualquer parte do cartão abre o cardápio",
    await a.espera(`location.pathname === "/restaurantes/forno-da-vila"`),
  );

  await a.clicar(adicionar("Margherita"));
  await verificar(
    "adicionar mostra o controle de quantidade e o contador",
    (await a.espera(contadorCarrinho(1), 3000)) &&
      (await a.js(`!!document.querySelector('${menos("Margherita")}')`)),
  );
  await verificar(
    "o foco vai para o botão +",
    await a.js(
      `document.activeElement === document.querySelector('${mais("Margherita")}')`,
    ),
  );
  await a.tecla("Enter", 13, "\r");
  await verificar(
    "Enter no + soma pelo teclado",
    await a.espera(contadorCarrinho(2), 3000),
  );
  await a.clicar(adicionar("Calabresa"));
  await verificar(
    "segundo item soma no contador",
    await a.espera(contadorCarrinho(3), 3000),
  );

  // Página do carrinho
  await a.clicar(LINK_CARRINHO);
  await a.espera(`location.pathname === "/carrinho"`);
  await a.espera(temTexto("Total"));
  await verificar(
    "subtotal, taxa e total corretos",
    (await a.js(temTexto("R$ 152,70"))) &&
      (await a.js(temTexto("R$ 5,99"))) &&
      (await a.js(temTexto("R$ 158,69"))),
  );
  await a.tamanho(390, 844);
  await verificar(
    "carrinho sem rolagem lateral no celular",
    await a.js(SEM_ROLAGEM_LATERAL),
  );
  await a.tamanho(1280, 900);

  await a.recarregar();
  await verificar(
    "recarregar mantém o carrinho",
    (await a.espera(contadorCarrinho(3))) &&
      (await a.espera(temTexto("R$ 158,69"))),
  );

  await a.clicar(mais("Calabresa"));
  await verificar(
    "+ atualiza o total",
    await a.espera(temTexto("R$ 211,59"), 3000),
  );
  await a.clicar(menos("Calabresa"));
  await a.clicar(menos("Calabresa"));
  await verificar(
    "− até zero remove o item",
    (await a.espera(contadorCarrinho(2), 3000)) &&
      !(await a.js(temTexto("Calabresa"))),
  );

  // Um restaurante por pedido
  await a.ir(`${base}/restaurantes/brasa-burger`, adicionar("Brasa bacon"));
  await a.clicar(adicionar("Brasa bacon"));
  await verificar(
    "item de outro restaurante abre a pergunta sem mudar o carrinho",
    (await a.js(`!!document.querySelector("dialog[open]")`)) &&
      (await a.js(contadorCarrinho(2))),
  );
  await verificar(
    "a pergunta cita o restaurante atual",
    await a.js(
      `!!document.querySelector("dialog")?.innerText.includes("Forno da Vila")`,
    ),
  );
  await a.clicar(MANTER_CARRINHO);
  await verificar(
    "Manter carrinho não apaga nada",
    (await a.espera(SEM_DIALOGO, 3000)) &&
      (await a.js(contadorCarrinho(2))) &&
      (await a.js(`localStorage["${CHAVE}"].includes("forno-da-vila")`)),
  );
  await a.clicar(adicionar("Brasa bacon"));
  await a.tecla("Escape", 27);
  await verificar(
    "Esc cancela a troca",
    (await a.espera(SEM_DIALOGO, 3000)) && (await a.js(contadorCarrinho(2))),
  );
  await a.clicar(adicionar("Brasa bacon"));
  await a.clicar(COMECAR_NOVO);
  await verificar(
    "confirmar troca o restaurante",
    (await a.espera(contadorCarrinho(1), 3000)) &&
      (await a.js(`(() => {
        const c = JSON.parse(localStorage["${CHAVE}"]);
        return c.restauranteId === "brasa-burger" &&
          c.itens.length === 1 && c.itens[0].itemId === "bacon";
      })()`)),
  );
  await a.tamanho(390, 844);
  await verificar(
    "cardápio sem rolagem lateral no celular",
    await a.js(SEM_ROLAGEM_LATERAL),
  );
  await a.tamanho(1280, 900);

  // Duas abas
  const b = await novaAba();
  await b.ir(`${base}/carrinho`, mais("Brasa bacon"));
  await verificar(
    "com entrega grátis, o total é igual ao subtotal",
    (await b.js(temTexto("Entrega grátis"))) &&
      (await b.js(`(() => {
        const v = [...document.querySelectorAll("dd")].map((e) => e.innerText);
        return v.length === 3 && v[0] === v[2];
      })()`)),
  );
  await b.clicar(mais("Brasa bacon"));
  await verificar(
    "outra aba acompanha a mudança",
    await a.espera(contadorCarrinho(2), 3000),
  );

  // Remover e esvaziar
  await b.js(
    salvarNoNavegador(CHAVE, {
      restauranteId: "brasa-burger",
      itens: [
        { itemId: "bacon", quantidade: 2 },
        { itemId: "batata", quantidade: 1 },
      ],
    }),
  );
  await b.ir(`${base}/carrinho?remover`, remover("Batata frita"));
  await b.clicar(remover("Batata frita"));
  await verificar(
    "Remover tira só o item clicado",
    (await b.espera(contadorCarrinho(2), 3000)) &&
      !(await b.js(temTexto("Batata"))) &&
      (await b.js(temTexto("Brasa bacon"))),
  );
  await b.clicar("main button");
  await verificar(
    "Esvaziar limpa tudo, nas duas abas",
    (await b.espera(temTexto("Seu carrinho está vazio"), 3000)) &&
      (await b.js(`localStorage.getItem("${CHAVE}") === null`)) &&
      (await a.espera(contadorCarrinho(0), 3000)),
  );

  await a.ir(`${base}/restaurantes/sushi-do-porto`, LINK_CARRINHO);
  await verificar(
    "restaurante fechado não tem Adicionar",
    (await a.js(`document.querySelectorAll("article").length === 6`)) &&
      (await a.js(`document.querySelectorAll("article button").length === 0`)),
  );

  // Dados salvos inválidos
  const casos = [
    ["JSON quebrado", "{oops", 0],
    [
      "restaurante inexistente",
      { restauranteId: "x", itens: [{ itemId: "bacon", quantidade: 1 }] },
      0,
    ],
    [
      "itens inválidos são descartados",
      {
        restauranteId: "brasa-burger",
        itens: [
          null,
          { itemId: "x", quantidade: 1 },
          { itemId: "bacon", quantidade: -2 },
          { itemId: "batata", quantidade: 1.5 },
          { itemId: "classico", quantidade: 3 },
        ],
      },
      3,
    ],
    [
      "quantidade limitada a 99",
      {
        restauranteId: "brasa-burger",
        itens: [{ itemId: "classico", quantidade: 500 }],
      },
      99,
    ],
  ];
  for (const [nome, salvo, esperado] of casos) {
    await a.js(salvarNoNavegador(CHAVE, salvo));
    await a.ir(`${base}/carrinho`, LINK_CARRINHO);
    await a.espera(`!${temTexto("Carregando")}`);
    await verificar(
      `carrinho salvo: ${nome}`,
      await a.espera(contadorCarrinho(esperado), 3000),
    );
  }
  await verificar(
    "+ desativado no limite",
    await a.js(`document.querySelector('${mais("Brasa clássico")}').disabled`),
  );

  const erros = [...a.erros, ...b.erros];
  await verificar("sem erros no console", erros.length === 0, erros.join("\n"));
}
