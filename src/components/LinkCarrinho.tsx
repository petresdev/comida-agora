"use client";

import Link from "next/link";
import { contarItens } from "@/lib/carrinho";
import { useCarrinho } from "./CarrinhoProvider";

export function LinkCarrinho() {
  const { carrinho } = useCarrinho();
  const total = contarItens(carrinho);

  return (
    <Link
      href="/carrinho"
      aria-label={`Carrinho, ${total} ${total === 1 ? "item" : "itens"}`}
      className="flex items-center gap-2 text-sm font-semibold hover:underline"
    >
      <span aria-hidden="true">🛒</span>
      Carrinho
      {total > 0 && (
        <span className="min-w-6 rounded-full bg-primaria px-2 py-0.5 text-center text-xs text-texto">
          {total}
        </span>
      )}
    </Link>
  );
}
