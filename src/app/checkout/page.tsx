import type { Metadata } from "next";
import { Cabecalho } from "@/components/Cabecalho";
import { FormularioCheckout } from "@/components/FormularioCheckout";

export const metadata: Metadata = {
  title: "Finalizar pedido · ComidaAgora",
  description: "Informe a entrega e o pagamento",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-fundo font-[family-name:var(--font-geist-sans)] text-texto">
      <Cabecalho />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-3xl font-bold">Finalizar pedido</h1>
        <FormularioCheckout />
      </main>
    </div>
  );
}
