import { Copy, Save, Sparkles } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Gauge } from "@/components/Gauge";
import { Button } from "@/components/ui/button";
import { useBanco } from "@/hooks/useBanco";
import { useToast } from "@/hooks/use-toast";
import { useSetup } from "@/hooks/useSetup";

type GaugeColor = "primary" | "warning" | "destructive" | "info";

export type ResultMeta = { value: ReactNode; label: string; highlight?: GaugeColor };

type Props = {
  title: string;
  gauge?: { pct: number; value: string | number; unit: string; color?: GaugeColor };
  meta?: ResultMeta[];
  diagnostico?: ReactNode;
  alert?: { tone: "warning" | "destructive"; text: ReactNode };
  onSave?: () => void;
  copyText?: string;
};

export function ResultCard({ title, gauge, meta, diagnostico, alert, onSave, copyText }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // No celular o resultado nasce abaixo da dobra: rola até ele ao calcular.
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [title, gauge?.value]);
  const { lastResult } = useBanco();
  const { toast } = useToast();
  const { mode } = useSetup();
  // Modo Pro: resultado seco — sem diagnóstico didático e sem travas de segurança visuais.
  const showDiagnostico = mode === "iniciante" && diagnostico;
  const showAlert = mode === "iniciante" && alert;

  function handleCopy() {
    const text = copyText ?? buildCopyText(title, gauge, meta, diagnostico);
    navigator.clipboard
      .writeText(text)
      .then(() => toast({ title: "📋 Copiado!" }))
      .catch(() => toast({ title: "Erro ao copiar", variant: "destructive" }));
  }

  return (
    <div ref={ref} className="mt-5 scroll-mt-20 animate-result rounded-3xl bg-bg-elev-1 p-5 shadow-soft ring-1 ring-primary/30">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
          <Sparkles className="size-3" /> Resultado
        </span>
        <span className="text-[11px] font-semibold text-text-dim">
          {title}
        </span>
      </div>

      {gauge && (
        <div className="mt-4">
          <Gauge {...gauge} />
        </div>
      )}

      {meta && meta.length > 0 && (
        <div
          className="mt-4 grid gap-2"
          style={{ gridTemplateColumns: `repeat(${meta.length}, 1fr)` }}
        >
          {meta.map((m, i) => (
            <div key={i} className="rounded-2xl bg-bg-elev-2 px-2 py-3 text-center">
              <div
                className="text-[16px] font-bold leading-tight num-mono"
                style={m.highlight ? { color: gaugeColorVar(m.highlight) } : undefined}
              >
                {m.value}
              </div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-text-dim">{m.label}</div>
            </div>
          ))}
        </div>
      )}

      {showDiagnostico && (
        <div className="mt-4 rounded-2xl bg-primary/10 p-3.5">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-primary">
            Diagnóstico
          </div>
          <div className="text-[13px] leading-relaxed text-foreground/85">{diagnostico}</div>
        </div>
      )}

      {showAlert && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-2xl p-3 text-xs ${
            alert.tone === "warning"
              ? "bg-warning/10 text-warning"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          <span>⚠️</span>
          <div>{alert.text}</div>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 rounded-xl"
          onClick={onSave}
          disabled={!lastResult}
        >
          <Save className="size-3.5" /> Salvar
        </Button>
        <Button variant="secondary" size="sm" className="flex-1 rounded-xl" onClick={handleCopy}>
          <Copy className="size-3.5" /> Copiar
        </Button>
      </div>
    </div>
  );
}

function gaugeColorVar(c: GaugeColor): string {
  return {
    primary: "hsl(var(--primary))",
    warning: "hsl(var(--warning))",
    destructive: "hsl(var(--destructive))",
    info: "hsl(var(--info))",
  }[c];
}

function buildCopyText(
  title: string,
  gauge?: Props["gauge"],
  meta?: ResultMeta[],
  diag?: ReactNode
) {
  let txt = `${title}\n`;
  if (gauge) txt += `${gauge.value} ${gauge.unit}\n`;
  if (meta) txt += meta.map((m) => `${m.label}: ${typeof m.value === "string" ? m.value : ""}`).join("\n") + "\n";
  if (typeof diag === "string") txt += `\n${diag}`;
  return txt.trim();
}
