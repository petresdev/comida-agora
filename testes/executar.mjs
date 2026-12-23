// npm test: gera o build, sobe o app, roda os testes no navegador e encerra
// tudo o que abriu.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as dormir } from "node:timers/promises";
import { testarCarrinho } from "./carrinho.mjs";
import { testarCheckout } from "./checkout.mjs";
import { abrirNavegador } from "./navegador.mjs";

const PORTA = 3100;
const BASE = `http://127.0.0.1:${PORTA}`;
const PRAZO_POR_GRUPO_MS = 120_000;
const RAIZ = join(import.meta.dirname, "..");
const NEXT = join(RAIZ, "node_modules", "next", "dist", "bin", "next");
const CAPTURAS = join(import.meta.dirname, "capturas");

const grupos = [
  { nome: "carrinho", testar: testarCarrinho },
  { nome: "checkout", testar: testarCheckout },
];

/** O que precisa ser fechado no fim, mesmo com erro ou Ctrl+C. */
const abertos = new Set();

async function encerrarTudo() {
  const fechamentos = [...abertos].map((fechar) => fechar());
  abertos.clear();
  await Promise.allSettled(fechamentos);
}

function garantirPortaLivre() {
  return new Promise((resolver, rejeitar) => {
    const servidor = createServer();
    servidor.once("error", () =>
      rejeitar(
        new Error(`A porta ${PORTA} já está em uso por outro programa.`),
      ),
    );
    servidor.listen(PORTA, "127.0.0.1", () => servidor.close(resolver));
  });
}

function gerarBuild() {
  console.log("Gerando o build…");
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [NEXT, "build"],
    { cwd: RAIZ, encoding: "utf8" },
  );
  if (status !== 0) throw new Error(`O build falhou.\n${stdout}${stderr}`);
}

async function subirApp() {
  const processo = spawn(
    process.execPath,
    [NEXT, "start", "-H", "127.0.0.1", "-p", String(PORTA)],
    { cwd: RAIZ, stdio: ["ignore", "pipe", "pipe"] },
  );
  let saida = "";
  processo.stdout.on("data", (dados) => (saida += dados));
  processo.stderr.on("data", (dados) => (saida += dados));
  abertos.add(() => {
    if (process.platform === "win32") {
      // Encerra também os processos filhos.
      spawnSync("taskkill", ["/PID", String(processo.pid), "/T", "/F"]);
    } else {
      processo.kill();
    }
  });

  for (let i = 0; i < 150 && processo.exitCode === null; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {
      // Ainda iniciando.
    }
    await dormir(200);
  }
  throw new Error(`O app não iniciou.\n${saida}`);
}

async function rodarGrupo({ nome, testar }) {
  const linhas = [];
  let passaram = 0;
  let falharam = 0;
  let abas = [];

  async function registrarFalha(texto) {
    falharam++;
    linhas.push(`  FALHA  ${texto}`);
    for (const [i, aba] of abas.entries()) {
      const arquivo = join(CAPTURAS, `${nome}-${falharam}-aba${i + 1}.png`);
      try {
        mkdirSync(CAPTURAS, { recursive: true });
        await Promise.race([
          aba.capturar(arquivo),
          dormir(5000).then(() => {
            throw new Error("sem resposta");
          }),
        ]);
        linhas.push(`         captura: ${arquivo}`);
      } catch {
        linhas.push("         (não foi possível capturar a tela)");
      }
    }
  }

  async function verificar(descricao, passou, detalhe = "") {
    if (passou) {
      passaram++;
      linhas.push(`  ok     ${descricao}`);
    } else {
      await registrarFalha(`${descricao}${detalhe && `\n${detalhe}`}`);
    }
  }

  const prazo = new AbortController();
  let fechar;
  try {
    const navegador = await abrirNavegador();
    fechar = navegador.fechar;
    abertos.add(fechar);
    abas = navegador.abas;
    await Promise.race([
      testar({ base: BASE, novaAba: navegador.novaAba, verificar }),
      dormir(PRAZO_POR_GRUPO_MS, undefined, { signal: prazo.signal }).then(
        () => {
          throw new Error("Tempo esgotado.");
        },
      ),
    ]);
  } catch (erro) {
    await registrarFalha(`teste interrompido: ${erro.stack}`);
  } finally {
    prazo.abort();
    if (fechar && abertos.delete(fechar)) await fechar();
  }

  console.log(`\n${nome}\n${linhas.join("\n")}`);
  return { passaram, falharam };
}

process.once("SIGINT", async () => {
  await encerrarTudo();
  process.exit(130);
});

let codigoSaida = 1;
try {
  rmSync(CAPTURAS, { recursive: true, force: true });
  await garantirPortaLivre();
  gerarBuild();
  await subirApp();
  console.log("Testando no navegador…");
  const resultados = await Promise.all(grupos.map(rodarGrupo));
  const somar = (campo) => resultados.reduce((t, r) => t + r[campo], 0);
  console.log(`\n${somar("passaram")} passaram, ${somar("falharam")} falharam`);
  codigoSaida = somar("falharam") === 0 ? 0 : 1;
} catch (erro) {
  console.error(erro.message);
} finally {
  await encerrarTudo();
}
process.exit(codigoSaida);
