// Controla o Edge ou o Chrome pelo protocolo DevTools, sem dependências.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as dormir } from "node:timers/promises";

function localizarNavegador() {
  const { env } = process;
  const candidatos = [
    env.NAVEGADOR,
    ...[env["ProgramFiles(x86)"], env.ProgramFiles, env.LOCALAPPDATA]
      .filter(Boolean)
      .flatMap((pasta) => [
        join(pasta, "Microsoft", "Edge", "Application", "msedge.exe"),
        join(pasta, "Google", "Chrome", "Application", "chrome.exe"),
      ]),
  ];
  const encontrado = candidatos.find((c) => c && existsSync(c));
  if (!encontrado) {
    throw new Error(
      "Edge ou Chrome não encontrado. Informe o caminho do executável na variável de ambiente NAVEGADOR.",
    );
  }
  return encontrado;
}

/** Abre um navegador invisível com perfil temporário, apagado ao fechar. */
export async function abrirNavegador() {
  const executavel = localizarNavegador();
  const perfil = mkdtempSync(join(tmpdir(), "comida-agora-testes-"));
  const processo = spawn(
    executavel,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--remote-debugging-port=0",
      `--user-data-dir=${perfil}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  const encerrado = new Promise((resolver) => {
    processo.once("exit", resolver);
    processo.once("error", resolver);
  });
  const abas = [];

  async function fechar() {
    processo.kill();
    await Promise.race([encerrado, dormir(5000)]);
    try {
      rmSync(perfil, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 200,
      });
    } catch {
      console.warn(`Aviso: não foi possível apagar ${perfil}`);
    }
  }

  try {
    const porta = await lerPorta(join(perfil, "DevToolsActivePort"));
    return {
      abas,
      fechar,
      async novaAba() {
        const aba = await conectarAba(porta);
        abas.push(aba);
        return aba;
      },
    };
  } catch (erro) {
    await fechar();
    throw erro;
  }
}

async function lerPorta(arquivo) {
  for (let i = 0; i < 200; i++) {
    if (existsSync(arquivo)) {
      const porta = readFileSync(arquivo, "utf8").split("\n")[0].trim();
      if (porta) return porta;
    }
    await dormir(100);
  }
  throw new Error("O navegador não respondeu.");
}

async function conectarAba(porta) {
  const resposta = await fetch(
    `http://127.0.0.1:${porta}/json/new?about:blank`,
    { method: "PUT" },
  );
  const { webSocketDebuggerUrl } = await resposta.json();
  const ws = new WebSocket(webSocketDebuggerUrl);
  await new Promise((resolver, rejeitar) => {
    ws.onopen = resolver;
    ws.onerror = rejeitar;
  });

  let ultimoId = 0;
  const pendentes = new Map();
  /** Exceções e console.error da página. */
  const erros = [];

  ws.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (id) {
      pendentes.get(id)({ result, error });
      pendentes.delete(id);
    } else if (method === "Runtime.exceptionThrown") {
      const { exception, text } = params.exceptionDetails;
      erros.push(exception?.description ?? text);
    } else if (
      method === "Runtime.consoleAPICalled" &&
      params.type === "error"
    ) {
      erros.push(params.args.map((a) => a.value ?? a.description).join(" "));
    }
  };

  function comando(method, params = {}) {
    return new Promise((resolver, rejeitar) => {
      const id = ++ultimoId;
      pendentes.set(id, ({ result, error }) =>
        error
          ? rejeitar(new Error(`${method}: ${error.message}`))
          : resolver(result),
      );
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /** Executa uma expressão na página e devolve o resultado. */
  async function js(expression) {
    const { result, exceptionDetails } = await comando("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? expression);
    }
    return result.value;
  }

  /** Espera a expressão ficar verdadeira; devolve falso se o prazo acabar. */
  async function espera(expressao, prazoMs = 15000) {
    const fim = Date.now() + prazoMs;
    while (Date.now() < fim) {
      try {
        if (await js(expressao)) return true;
      } catch {
        // A página pode estar no meio de uma navegação.
      }
      await dormir(50);
    }
    return false;
  }

  /** Espera o elemento existir e o React já responder a ele. */
  function pronto(seletor) {
    return espera(`(() => {
      const e = document.querySelector(${JSON.stringify(seletor)});
      return !!e && Object.keys(e).some((k) => k.startsWith("__reactProps"));
    })()`);
  }

  async function ir(url, seletor) {
    await comando("Page.navigate", { url });
    const chegou = await espera(`location.href === ${JSON.stringify(url)}`);
    if (!chegou || !(await pronto(seletor))) {
      throw new Error(`Não carregou ${url} (${seletor})`);
    }
    await dormir(150);
  }

  async function recarregar() {
    await comando("Page.reload");
    await dormir(300);
  }

  /** Clica no elemento; x e y são frações da largura e da altura. */
  async function clicar(seletor, x = 0.5, y = 0.5) {
    if (!(await pronto(seletor))) throw new Error(`Não achei ${seletor}`);
    const ponto = await js(`(() => {
      const e = document.querySelector(${JSON.stringify(seletor)});
      e.scrollIntoView({ block: "center" });
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width * ${x}, y: r.y + r.height * ${y} };
    })()`);
    for (const type of ["mousePressed", "mouseReleased"]) {
      await comando("Input.dispatchMouseEvent", {
        type,
        ...ponto,
        button: "left",
        clickCount: 1,
      });
    }
    await dormir(120);
  }

  async function tecla(key, windowsVirtualKeyCode, text) {
    const dados = { key, code: key, windowsVirtualKeyCode };
    await comando("Input.dispatchKeyEvent", {
      type: "keyDown",
      ...dados,
      text,
    });
    await comando("Input.dispatchKeyEvent", { type: "keyUp", ...dados });
    await dormir(120);
  }

  /** Substitui o conteúdo do campo com o id informado. */
  async function preencher(id, valor) {
    await js(`(() => {
      const e = document.getElementById(${JSON.stringify(id)});
      e.focus();
      e.select();
    })()`);
    await comando("Input.insertText", { text: valor });
  }

  async function tamanho(width, height) {
    await comando("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 500,
    });
    await dormir(200);
  }

  async function capturar(arquivo) {
    const { data } = await comando("Page.captureScreenshot", { format: "png" });
    await writeFile(arquivo, Buffer.from(data, "base64"));
  }

  await comando("Page.enable");
  await comando("Runtime.enable");
  return {
    erros,
    js,
    espera,
    ir,
    recarregar,
    clicar,
    tecla,
    preencher,
    tamanho,
    capturar,
  };
}

// Expressões para usar com js() e espera().

const TEXTO = `document.querySelector("main").innerText.replace(/\\u00a0/g, " ")`;

export const temTexto = (texto) =>
  `${TEXTO}.includes(${JSON.stringify(texto)})`;

export const temTitulo = (texto) =>
  `document.querySelector("h1")?.innerText === ${JSON.stringify(texto)}`;

export const contadorCarrinho = (total) =>
  `document.querySelector('a[href="/carrinho"]')?.getAttribute("aria-label") === "Carrinho, ${total} ${total === 1 ? "item" : "itens"}"`;

export const SEM_ROLAGEM_LATERAL =
  "document.documentElement.scrollWidth <= innerWidth";

export const salvarNoNavegador = (chave, valor) =>
  `localStorage.setItem(${JSON.stringify(chave)}, ${JSON.stringify(
    typeof valor === "string" ? valor : JSON.stringify(valor),
  )})`;
