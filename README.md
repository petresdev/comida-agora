# ComidaAgora

App de delivery de comida, feito para estudo. O cliente escolhe um restaurante,
monta o carrinho, finaliza o pedido e acompanha a entrega.

**É uma simulação:** os restaurantes são fictícios, nenhum pagamento é cobrado e
nenhum pedido é enviado. Não há backend.

O código está aberto para visualização. Este é um projeto de estudo e não aceita
contribuições.

## O que já funciona

- **Restaurantes:** lista com nota, tempo e taxa de entrega, com os abertos
  primeiro.
- **Cardápio:** itens por seção, com preço e controle de quantidade.
- **Carrinho:** um restaurante por pedido. Ao trocar de restaurante, o app
  pergunta antes de esvaziar o carrinho.
- **Checkout:** dados de entrega e pagamento simulado com Pix, cartão na entrega
  ou dinheiro, com cálculo de troco.
- **Acompanhamento:** o pedido avança sozinho de "recebido" a "entregue" em cerca
  de 1 minuto.

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 22 ou mais recente.

```bash
git clone https://github.com/petresdev/comida-agora.git
cd comida-agora
npm install
npm run dev
```

Abra <http://localhost:3000>.

No Windows, se o PowerShell bloquear o `npm`, use `npm.cmd` no lugar.

O servidor de desenvolvimento aceita conexões de outros aparelhos da rede. Para
restringi-lo ao seu computador, use `npm run dev -- -H 127.0.0.1` e abra
<http://127.0.0.1:3000>.

## Comandos

| Comando                | O que faz                                            |
| ---------------------- | ---------------------------------------------------- |
| `npm run dev`          | Sobe o app para desenvolvimento                      |
| `npm test`             | Gera o build e roda os testes no navegador           |
| `npm run lint`         | Procura problemas no código                          |
| `npm run typecheck`    | Confere os tipos do TypeScript                       |
| `npm run format`       | Formata os arquivos com o Prettier                   |
| `npm run format:check` | Confere a formatação sem alterar nada                |
| `npm run build`        | Gera a versão de produção                            |
| `npm start`            | Sobe a versão de produção, depois do `npm run build` |

## Testes

`npm test` abre o Edge ou o Chrome sem janela, com um perfil temporário, e usa a
porta 3100. O `npm run dev` pode continuar aberto.

- **Navegador:** é localizado automaticamente no Windows. Em outro sistema,
  informe o caminho do executável na variável de ambiente `NAVEGADOR`.
- **Falhas:** a tela do momento de cada falha é salva em `testes/capturas`.
- **Dados:** os testes usam nomes e preços de `src/lib/data`. Se você mudar
  algum deles, talvez precise atualizar os testes.

## Estrutura

```text
src/
  app/          Páginas: início, restaurantes, cardápio, carrinho, checkout e pedido
  components/   Componentes reutilizáveis
  lib/          Regras do carrinho, do checkout e dos pedidos
  lib/data/     Restaurantes e cardápios fictícios
testes/         Testes no navegador
```

Para adicionar um restaurante, crie-o em `src/lib/data/restaurantes.ts` e use o
mesmo `id` como chave do cardápio em `src/lib/data/cardapios.ts`. Os valores são
em centavos: `4990` equivale a R$ 49,90.

As cores da marca ficam em `tailwind.config.ts`.

## Dados salvos no navegador

O carrinho e os 10 pedidos mais recentes ficam no `localStorage`, sem
criptografia. Os pedidos incluem nome, telefone e endereço, então **use dados
fictícios**. Para apagar tudo, limpe os dados do site no navegador.

Por isso, um pedido só pode ser aberto no navegador em que foi feito.

## Tecnologias

Next.js 16, React 19, TypeScript e Tailwind CSS 3.
