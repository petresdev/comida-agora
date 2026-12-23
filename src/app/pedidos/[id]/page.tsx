import type { Metadata } from "next";
import { AcompanhamentoPedido } from "@/components/AcompanhamentoPedido";
import { Cabecalho } from "@/components/Cabecalho";

export const metadata: Metadata = {
  title: "Seu pedido · Mandaí",
  description: "Acompanhe o andamento do seu pedido",
};

export default function PedidoPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <AcompanhamentoPedido id={params.id} />
      </main>
    </div>
  );
}
