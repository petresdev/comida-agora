import type { Metadata } from "next";
import { AcompanhamentoPedido } from "@/components/AcompanhamentoPedido";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = {
  title: "Seu pedido · ComidaAgora",
  description: "Acompanhe o andamento do seu pedido",
};

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <AcompanhamentoPedido id={id} />
      </main>
    </div>
  );
}
