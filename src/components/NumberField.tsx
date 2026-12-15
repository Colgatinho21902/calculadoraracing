import { type InputHTMLAttributes, type ReactNode, forwardRef, useState } from "react";
import { Sparkles, Link2, X, ArrowDownLeft } from "lucide-react";
import { useSetup } from "@/hooks/useSetup";
import { useChain, formatChainValue, CHAIN_LABELS, type ChainKey } from "@/hooks/useChain";
import { cn } from "@/lib/utils";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  prefill?: string | number;
  error?: string;
  /** Quando true, o campo só aparece no modo Pro. */
  advanced?: boolean;
  /**
   * Conecta este campo ao ChainStore. Quando outra calc publica um valor desta chave,
   * uma sugestão clicável aparece acima do input. Ao usar, surge um chip "vindo de X"
   * que pode ser removido para desvincular.
   */
  chainKey?: ChainKey;
  /** Setter externo (controlled). Necessário se chainKey for usado para auto-preencher. */
  onChainApply?: (value: string) => void;
};

export const NumberField = forwardRef<HTMLInputElement, Props>(function NumberField(
  { label, hint, prefill, error, className, advanced, chainKey, onChainApply, value, ...rest },
  ref
) {
  const { mode } = useSetup();
  const { get, clear } = useChain();
  // Origem aplicada localmente (vinculo do valor atual a uma calc anterior)
  const [linkedSource, setLinkedSource] = useState<string | null>(null);

  if (advanced && mode === "iniciante") return null;

  const chainEntry = chainKey ? get(chainKey) : undefined;
  const currentStr = String(value ?? "");
  const isEmpty = currentStr.trim() === "";
  // Mostra sugestão se: tem chainKey, há valor publicado, campo vazio, e não é o próprio chip atual
  const showSuggestion = !!chainEntry && isEmpty && !linkedSource;
  // Se tem chainKey + valor preenchido + linkedSource → chip ativo
  const showLinkChip = !!linkedSource && !isEmpty;

  function applyChain() {
    if (!chainEntry || !chainKey) return;
    const meta = CHAIN_LABELS[chainKey];
    const formatted = meta.fmt ? meta.fmt(chainEntry.value) : String(chainEntry.value);
    // Aplica via setter externo se houver, senão via onChange sintético
    if (onChainApply) {
      onChainApply(formatted);
    } else if (rest.onChange) {
      const fakeEvt = { target: { value: formatted } } as unknown as React.ChangeEvent<HTMLInputElement>;
      rest.onChange(fakeEvt);
    }
    setLinkedSource(chainEntry.source);
  }

  function unlinkChain() {
    setLinkedSource(null);
    // Não limpa o valor — usuário pode querer continuar com ele "à mão"
  }

  return (
    <div className="mb-4">
      <label className="mb-2 flex flex-wrap items-center gap-1.5 px-1 text-[12px] font-semibold text-text-muted">
        <span>{label}</span>
        {prefill !== undefined && prefill !== "" && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
            <Sparkles className="size-2.5" /> {prefill}
          </span>
        )}
        {showLinkChip && chainKey && (
          <span className="inline-flex items-center gap-1 rounded-full bg-info/15 px-2 py-0.5 text-[10px] font-bold text-info">
            <Link2 className="size-2.5" /> de {linkedSource}
            <button
              type="button"
              onClick={unlinkChain}
              aria-label="Desvincular valor herdado"
              className="ml-0.5 grid size-3.5 place-items-center rounded-full hover:bg-info/25"
            >
              <X className="size-2.5" />
            </button>
          </span>
        )}
      </label>

      {showSuggestion && chainEntry && chainKey && (
        <div
          role="button"
          tabIndex={0}
          onClick={applyChain}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); applyChain(); } }}
          className="mb-1.5 flex w-full items-center justify-between gap-2 rounded-2xl border border-dashed border-primary/40 bg-primary/5 px-3 py-2 text-left text-[11px] font-semibold text-primary transition-all hover:bg-primary/10 active:scale-[0.99]"
        >
          <span className="flex items-center gap-1.5">
            <ArrowDownLeft className="size-3.5 shrink-0" />
            <span>
              Usar <span className="num-mono">{formatChainValue(chainKey, chainEntry.value)}</span> de{" "}
              <span className="font-bold">{chainEntry.source}</span>
            </span>
          </span>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); clear(chainKey); }}
            aria-label="Dispensar sugestão"
            className="grid size-5 place-items-center rounded-full text-text-dim hover:bg-primary/10 hover:text-primary"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        className={cn(
          "w-full rounded-2xl bg-bg-elev-1 px-4 py-3.5 text-[16px] font-semibold text-foreground shadow-soft outline-none ring-1 ring-transparent transition-all placeholder:text-text-dim focus:ring-primary",
          showLinkChip && "ring-info/40",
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
