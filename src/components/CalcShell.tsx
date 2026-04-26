import { ChevronLeft } from "lucide-react";
import { type ReactNode } from "react";

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
};

export function CalcShell({ title, subtitle, onBack, children }: Props) {
  return (
    <div className="px-4 py-5 animate-fade-up">
      <div className="mb-5 flex items-center gap-3 border-b border-border pb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="chamfer-sm flex size-9 items-center justify-center border border-border-strong bg-bg-elev-1 text-text-muted transition-colors hover:border-primary hover:text-primary"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            {subtitle}
          </p>
          <h2 className="mt-0.5 font-display text-xl font-bold leading-tight tracking-tight">
            {title}
          </h2>
        </div>
      </div>
      {children}
    </div>
  );
}
