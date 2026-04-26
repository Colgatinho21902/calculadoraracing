import { useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useSetup } from "@/hooks/useSetup";
import { PNEUS } from "@/lib/data/honda";
import { velocidadeKmh, vmp, potenciaEstimadaCv } from "@/lib/formulas";
import { NumberField } from "@/components/NumberField";

const TOOLTIP_STYLE = {
  background: "hsl(var(--bg-elev-2))",
  border: "1px solid hsl(var(--border-strong))",
  borderRadius: 8,
  fontSize: 12,
} as const;

export function GraficosPage() {
  const { motor, modal, fuel } = useSetup();
  const [marcha, setMarcha] = useState<string>(motor ? "5" : "");

  const data = useMemo(() => {
    if (!motor) return [];
    const rmKey = (motor.cb[marcha] ? marcha : Object.keys(motor.cb).slice(-1)[0]) as string;
    const rm = motor.cb[rmKey];
    const dPneu = PNEUS["90/90-18"].mm;
    const out = [];
    for (let rpm = 2000; rpm <= 12000; rpm += 500) {
      const cv = +potenciaEstimadaCv({ cilindradaCc: motor.cc, rpm, modal, fuel, taxa: motor.tc }).toFixed(2);
      // Torque (kgf·m) = CV × 716.2 / RPM  →  N·m ≈ ×9.8067, mas usamos kgf·m que é o padrão Brasil
      const torque = rpm > 0 ? +(cv * 716.2 / rpm).toFixed(2) : 0;
      out.push({
        rpm,
        vel: +velocidadeKmh({ rpm, diaPneuMm: dPneu, fp: motor.fp, rm, coroa: motor.co, pinhao: motor.pi }).toFixed(1),
        vmp: +vmp(motor.c, rpm).toFixed(2),
        cv,
        torque,
      });
    }
    return out;
  }, [motor, marcha, modal, fuel]);

  if (!motor) {
    return (
      <div className="px-4 py-12 text-center">
        <div className="mb-3 text-4xl">📊</div>
        <h2 className="font-display text-lg font-bold">Gráficos</h2>
        <p className="mt-2 text-sm text-text-muted">Selecione um modelo no topo da tela para ver as curvas.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <h2 className="font-display text-lg font-bold">Gráficos · Honda {motor && Object.keys({ [String(motor.cc)]: 1 })[0] && ""}</h2>
        <p className="text-[11px] text-text-dim">Curvas estimadas para {fuel} em modalidade {modal}.</p>
      </div>

      <NumberField
        label="Marcha para curva de velocidade"
        value={marcha}
        onChange={(e) => setMarcha(e.target.value)}
        placeholder={String(motor.m)}
        min={1}
        max={motor.m}
      />

      <ChartCard title="Velocidade × RPM" unit="km/h" dataKey="vel" data={data} color="hsl(var(--primary))" />
      <ChartCard title="VMP × RPM" unit="m/s" dataKey="vmp" data={data} color="hsl(var(--warning))" />
      <ChartCard title="Potência Estimada × RPM" unit="CV" dataKey="cv" data={data} color="hsl(var(--info))" />
      <ChartCard title="Torque Estimado × RPM" unit="kgf·m" dataKey="torque" data={data} color="hsl(var(--primary-glow))" />
    </div>
  );
}

function ChartCard({ title, unit, dataKey, data, color }: { title: string; unit: string; dataKey: string; data: any[]; color: string }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-elev-1 p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="font-display text-sm font-bold uppercase tracking-wide">{title}</h3>
        <span className="text-[10px] text-text-dim">{unit}</span>
      </div>
      <div className="h-44">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="rpm" tick={{ fontSize: 10, fill: "hsl(var(--text-dim))" }} />
            <YAxis tick={{ fontSize: 10, fill: "hsl(var(--text-dim))" }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "hsl(var(--text-muted))" }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line type="monotone" dataKey={dataKey} name={unit} stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
