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
    <div className="chamfer-card mt-5 animate-fade-up border border-primary/50 bg-bg-elev-1 p-5 metallic-shine glow-green">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
          [ RESULTADO ]
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">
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
            <div key={i} className="chamfer-sm border border-border bg-bg-elev-2 px-2 py-2.5 text-center">
              <div
                className="font-display text-base font-bold leading-tight num-mono"
                style={m.highlight ? { color: gaugeColorVar(m.highlight) } : undefined}
              >
                {m.value}
              </div>
              <div className="mt-1 font-mono text-[9px] uppercase tracking-wider text-text-dim">{m.label}</div>
            </div>
          ))}
        </div>
      )}

      {diagnostico && (
        <div className="chamfer-sm mt-4 border border-primary/30 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
            ▲ Diagnóstico
          </div>
          <div className="text-[12px] leading-relaxed text-foreground/85">{diagnostico}</div>
        </div>
      )}

      {alert && (
        <div
          className={`chamfer-sm mt-3 flex items-start gap-2 border p-2.5 text-xs ${
            alert.tone === "warning"
              ? "border-warning/40 bg-warning/10 text-warning"
              : "border-destructive/40 bg-destructive/10 text-destructive"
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
