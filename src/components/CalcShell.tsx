import { ChevronLeft } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { trackCalcOpen } from "@/lib/usageTracking";

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
};

export function CalcShell({ title, subtitle, onBack, children }: Props) {
  // Registra abertura da calculadora (id = title slug)
  useEffect(() => {
    const calcId = title.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    trackCalcOpen(calcId, { title, subtitle });
  }, [title, subtitle]);

  // Esc volta — atalho de teclado dentro de qualquer calculadora.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const tag = (e.target as HTMLElement)?.tagName;
        // Não interfere com modais nativos (selects abertos, etc).
        if (tag === "INPUT" || tag === "TEXTAREA") {
          (e.target as HTMLElement).blur();
          return;
        }
        e.preventDefault();
        onBack();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  return (
    <div className="px-5 py-4 animate-fade-up">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar (Esc)"
          title="Voltar (Esc)"
          className="flex size-10 items-center justify-center rounded-2xl bg-bg-elev-1 text-text-muted shadow-soft transition-all active:scale-95 hover:text-primary"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            {subtitle}
          </p>
          <h2 className="mt-0.5 text-[20px] font-bold leading-tight tracking-tight">
            {title}
          </h2>
        </div>
      </div>
      {children}
    </div>
  );
}
