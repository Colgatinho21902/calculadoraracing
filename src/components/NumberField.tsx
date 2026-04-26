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
    <div className="mb-3.5">
      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
        <span>{label}</span>
        {prefill !== undefined && prefill !== "" && (
          <span className="inline-flex items-center gap-0.5 rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">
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
          "w-full rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 font-body text-[15px] text-foreground transition-colors placeholder:text-text-dim focus:border-primary focus:outline-none",
          error && "border-destructive bg-destructive/10",
          className
        )}
        {...rest}
      />
      {error && (
        <div className="mt-1 text-[10px] text-destructive">{error}</div>
      )}
      {hint && mode === "iniciante" && (
        <div className="mt-1.5 rounded-r border-l-2 border-border-strong bg-bg-elev-2 p-2 text-[11px] leading-relaxed text-text-muted">
          {hint}
        </div>
      )}
    </div>
  );
});
