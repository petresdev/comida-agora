import type { Metadata } from "next";
import { Cabecalho } from "@/components/Cabecalho";
import { ConteudoCarrinho } from "@/components/ConteudoCarrinho";

export const metadata: Metadata = {
  title: "Carrinho · ComidaAgora",
  description: "Confira os itens do seu pedido",
};

export default function CarrinhoPage() {
  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-3xl font-bold">Carrinho</h1>
        <ConteudoCarrinho />
      </main>
    </div>
  );
}
