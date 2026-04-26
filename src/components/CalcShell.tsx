import { ChevronLeft } from "lucide-react";
import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
};

export function CalcShell({ title, subtitle, onBack, children }: Props) {
  return (
    <div className="px-4 py-4 animate-fade-up">
      <div className="mb-4 flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-full surface-2 border-border-strong"
          onClick={onBack}
          aria-label="Voltar"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <div>
          <h2 className="font-display text-xl font-bold leading-tight">{title}</h2>
          <div className="text-[10px] text-text-dim">{subtitle}</div>
        </div>
      </div>
      {children}
    </div>
  );
}
