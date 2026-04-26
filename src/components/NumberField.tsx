import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";
import { Sparkles } from "lucide-react";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  prefill?: string | number;
  error?: string;
};

export const NumberField = forwardRef<HTMLInputElement, Props>(function NumberField(
  { label, hint, prefill, error, className, ...rest },
  ref
) {
  const { mode } = useSetup();
  return (
    <div className="mb-4">
      <label className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
        <span>{label}</span>
        {prefill !== undefined && prefill !== "" && (
          <span className="chamfer-sm inline-flex items-center gap-0.5 bg-primary/15 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary">
            <Sparkles className="size-2.5" /> {prefill}
          </span>
        )}
      </label>
      <input
        ref={ref}
        type="number"
        inputMode="decimal"
        autoComplete="off"
        className={cn(
          "chamfer-sm w-full border border-border-strong bg-bg-elev-1 px-3.5 py-3 font-display text-[16px] text-foreground transition-colors placeholder:text-text-dim focus:border-primary focus:outline-none focus:bg-bg-elev-2",
          error && "border-destructive bg-destructive/10",
          className
        )}
        {...rest}
      />
      {error && (
        <div className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-destructive">{error}</div>
      )}
      {hint && mode === "iniciante" && (
        <div className="mt-2 border-l-2 border-primary/40 bg-bg-elev-1 p-2.5 text-[11px] leading-relaxed text-text-muted">
          {hint}
        </div>
      )}
    </div>
  );
});
