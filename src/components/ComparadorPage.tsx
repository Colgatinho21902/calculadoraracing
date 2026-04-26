import { useState } from "react";
import { GitCompareArrows } from "lucide-react";
import { useBanco } from "@/hooks/useBanco";
import { cn } from "@/lib/utils";

export function ComparadorPage() {
  const { banco } = useBanco();
  const [aId, setAId] = useState("");
  const [bId, setBId] = useState("");
  const a = banco.find((m) => m.id === aId);
  const b = banco.find((m) => m.id === bId);

  if (!banco.length) {
    return (
      <div className="px-4 py-12 text-center">
        <GitCompareArrows className="mx-auto size-10 text-text-dim" />
        <h2 className="mt-3 font-display text-lg font-bold">Comparador A vs B</h2>
        <p className="mt-2 text-sm text-text-muted">Salve ao menos 2 setups no Banco para comparar lado a lado.</p>
      </div>
    );
  }

  const allKeys = Array.from(new Set([...Object.keys(a?.dados || {}), ...Object.keys(b?.dados || {})]));

  return (
    <div className="space-y-4 px-4 py-4">
      <h2 className="font-display text-lg font-bold">Comparador A vs B</h2>
      <div className="grid grid-cols-2 gap-2">
        <SetupSelect label="Setup A" value={aId} onChange={setAId} options={banco.map(b => ({ id: b.id, nome: b.nome, tipo: b.tipo }))} />
        <SetupSelect label="Setup B" value={bId} onChange={setBId} options={banco.map(b => ({ id: b.id, nome: b.nome, tipo: b.tipo }))} />
      </div>

      {a && b && (
        <div className="overflow-hidden rounded-2xl border border-border bg-bg-elev-1">
          <table className="w-full text-sm">
            <thead className="bg-bg-elev-2 text-[10px] uppercase tracking-wider text-text-dim">
              <tr>
                <th className="px-3 py-2 text-left">Parâmetro</th>
                <th className="px-3 py-2 text-right text-primary">A</th>
                <th className="px-3 py-2 text-right text-info">B</th>
                <th className="px-3 py-2 text-right">Δ</th>
              </tr>
            </thead>
            <tbody>
              {allKeys.map((k) => {
                const va = a.dados[k];
                const vb = b.dados[k];
                const na = typeof va === "number" ? va : parseFloat(String(va));
                const nb = typeof vb === "number" ? vb : parseFloat(String(vb));
                const diff = isFinite(na) && isFinite(nb) && na !== 0 ? ((nb - na) / na) * 100 : NaN;
                return (
                  <tr key={k} className="border-t border-border/60">
                    <td className="px-3 py-2 text-xs text-text-muted">{k}</td>
                    <td className="px-3 py-2 text-right font-display">{va ?? "—"}</td>
                    <td className="px-3 py-2 text-right font-display">{vb ?? "—"}</td>
                    <td className={cn("px-3 py-2 text-right font-display text-xs", isFinite(diff) ? (diff > 0 ? "text-primary" : diff < 0 ? "text-destructive" : "text-text-dim") : "text-text-dim")}>
                      {isFinite(diff) ? `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SetupSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { id: string; nome: string; tipo: string }[] }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none">
        <option value="">— Selecione —</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.nome} ({o.tipo})</option>)}
      </select>
    </div>
  );
}
