import { Copy, Save } from "lucide-react";
import { type ReactNode } from "react";
import { Gauge } from "@/components/Gauge";
import { Button } from "@/components/ui/button";
import { useBanco } from "@/hooks/useBanco";
import { useToast } from "@/hooks/use-toast";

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
  const { lastResult } = useBanco();
  const { toast } = useToast();

  function handleCopy() {
    const text = copyText ?? buildCopyText(title, gauge, meta, diagnostico);
    navigator.clipboard
      .writeText(text)
      .then(() => toast({ title: "📋 Copiado!" }))
      .catch(() => toast({ title: "Erro ao copiar", variant: "destructive" }));
  }

  return (
    <div className="mt-4 animate-fade-up rounded-2xl border-2 border-primary bg-gradient-result p-5 shadow-card">
      <div className="text-center font-display text-xs font-bold uppercase tracking-widest text-text-dim">
        {title}
      </div>

      {gauge && (
        <div className="mt-3">
          <Gauge {...gauge} />
        </div>
      )}

      {meta && meta.length > 0 && (
        <div
          className="mt-3 grid gap-2"
          style={{ gridTemplateColumns: `repeat(${meta.length}, 1fr)` }}
        >
          {meta.map((m, i) => (
            <div key={i} className="rounded-lg surface-2 px-2 py-2 text-center">
              <div
                className="font-display text-base font-bold leading-tight"
                style={m.highlight ? { color: gaugeColorVar(m.highlight) } : undefined}
              >
                {m.value}
              </div>
              <div className="mt-0.5 text-[9px] uppercase tracking-wide text-text-dim">{m.label}</div>
            </div>
          ))}
        </div>
      )}

      {diagnostico && (
        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 p-3">
          <div className="mb-1 flex items-center gap-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary">
            ▲ Diagnóstico
          </div>
          <div className="text-xs leading-relaxed text-foreground/85">{diagnostico}</div>
        </div>
      )}

      {alert && (
        <div
          className={`mt-2 flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
            alert.tone === "warning"
              ? "border-warning/30 bg-warning/10 text-warning"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          <span>⚠️</span>
          <div>{alert.text}</div>
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1"
          onClick={onSave}
          disabled={!lastResult}
        >
          <Save className="size-3.5" /> Salvar
        </Button>
        <Button variant="secondary" size="sm" className="flex-1" onClick={handleCopy}>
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
