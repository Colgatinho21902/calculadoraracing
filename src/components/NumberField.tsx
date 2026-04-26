import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";
import { Sparkles } from "lucide-react";
import { useSetup } from "@/hooks/useSetup";
import { cn } from "@/lib/utils";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  prefill?: string | number;
  error?: string;
  /** Quando true, o campo só aparece no modo Pro. */
  advanced?: boolean;
};

export const NumberField = forwardRef<HTMLInputElement, Props>(function NumberField(
  { label, hint, prefill, error, className, advanced, ...rest },
  ref
) {
  const { mode } = useSetup();
  if (advanced && mode === "iniciante") return null;
  return (
    <div className="mb-4">
      <label className="mb-2 flex items-center gap-1.5 px-1 text-[12px] font-semibold text-text-muted">
        <span>{label}</span>
        {prefill !== undefined && prefill !== "" && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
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
          "w-full rounded-2xl bg-bg-elev-1 px-4 py-3.5 text-[16px] font-semibold text-foreground shadow-soft outline-none ring-1 ring-transparent transition-all placeholder:text-text-dim focus:ring-primary",
          error && "ring-destructive bg-destructive/10",
          className
        )}
        {...rest}
      />
      {error && (
        <div className="mt-1.5 px-1 text-[11px] font-semibold text-destructive">{error}</div>
      )}
      {hint && mode === "iniciante" && (
        <div className="mt-2 rounded-2xl bg-bg-elev-1 p-3 text-[12px] leading-relaxed text-text-muted">
          {hint}
        </div>
      )}
    </div>
  );
});
