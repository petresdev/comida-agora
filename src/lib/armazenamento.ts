import { useSyncExternalStore } from "react";

const ouvintes = new Set<() => void>();

/** Valores que o navegador não deixou salvar; valem até a página recarregar. */
const memoria = new Map<string, string | null>();

export function lerTexto(chave: string): string | null {
  const emMemoria = memoria.get(chave);
  if (emMemoria !== undefined) return emMemoria;
  try {
    return localStorage.getItem(chave);
  } catch {
    return null; // Armazenamento bloqueado pelo navegador.
  }
}

/** Salva no navegador; null apaga. Retorna falso se não for possível salvar. */
export function salvarTexto(
  chave: string,
  texto: string | null,
  { memoriaSeFalhar = false } = {},
): boolean {
  let salvou = true;
  try {
    if (texto === null) {
      localStorage.removeItem(chave);
    } else {
      localStorage.setItem(chave, texto);
    }
    memoria.delete(chave);
  } catch {
    salvou = false;
    if (memoriaSeFalhar) memoria.set(chave, texto);
  }
  ouvintes.forEach((avisar) => avisar());
  return salvou;
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  // O evento "storage" só chega quando a mudança foi feita em outra aba.
  window.addEventListener("storage", avisar);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

/**
 * Acompanha um valor salvo, inclusive mudanças feitas em outras abas.
 * Retorna undefined no servidor, onde não há navegador para ler.
 */
export function useTextoSalvo(chave: string): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(
    assinar,
    () => lerTexto(chave),
    () => undefined,
  );
}
