// Atalhos de teclado globais. Só ativos no modo Pro.
import { useEffect } from "react";

type Handlers = {
  onCalc?: () => void;       // Enter
  onBack?: () => void;       // Esc
  onSearch?: () => void;     // ⌘K / Ctrl+K
  enabled?: boolean;
};

export function useShortcuts({ onCalc, onBack, onSearch, enabled = true }: Handlers) {
  useEffect(() => {
    if (!enabled) return;
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      // ⌘K / Ctrl+K — busca (sempre ativo, mesmo em campos)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (onSearch) { e.preventDefault(); onSearch(); }
        return;
      }

      // Enter — só calcula se estiver fora de campos (campos têm Enter próprio)
      if (e.key === "Enter" && !inField && onCalc) {
        e.preventDefault();
        onCalc();
        return;
      }

      // Enter dentro de input numérico também dispara cálculo
      if (e.key === "Enter" && tag === "INPUT" && (target as HTMLInputElement).type === "number" && onCalc) {
        e.preventDefault();
        (target as HTMLInputElement).blur();
        onCalc();
        return;
      }

      // Esc — voltar
      if (e.key === "Escape" && onBack) {
        e.preventDefault();
        onBack();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCalc, onBack, onSearch, enabled]);
}
