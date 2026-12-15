import { useEffect, useRef, useState } from "react";
import { parseNumero as num } from "@/lib/numero";
import { Eraser, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalcShell } from "@/components/CalcShell";
import { NumberField } from "@/components/NumberField";
import { ResultCard } from "@/components/ResultCard";
import { SaveDialog } from "@/components/SaveDialog";
import { useSetup } from "@/hooks/useSetup";
import { useBanco } from "@/hooks/useBanco";
import { useChain } from "@/hooks/useChain";
import { PNEUS, MODAL, FATOR_CARGA_PNEU, DESGASTE } from "@/lib/data/honda";
import { velocidadeKmh, diametroVenturiMm, fmt, clamp01 } from "@/lib/formulas";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";


// ============ TRANSMISSÃO ============
export function TransmissaoCalc({ onBack }: { onBack: () => void }) {
  const { motor, modal } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [tab, setTab] = useState<"vel" | "cp">("vel");

  // velocidade
  const [coroa, setCoroa] = useState(motor ? String(motor.co) : "");
  const [pinhao, setPinhao] = useState(motor ? String(motor.pi) : "");
  const [fp, setFp] = useState(motor ? String(motor.fp) : "");
  // Velocidade final: abre na última marcha, pneu traseiro padrão CG 90/90-18.
  const lastGear = motor ? Object.keys(motor.cb).at(-1) ?? "" : "";
  const [marcha, setMarcha] = useState(lastGear);
  const [rm, setRm] = useState(motor && lastGear ? String(motor.cb[lastGear]) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [aroSel, setAroSel] = useState<string>("18");
  const [pneuKey, setPneuKey] = useState("90/90-18");
  const [pneuMm, setPneuMm] = useState("");
  // construtor custom
  const [cLarg, setCLarg] = useState("");
  const [cPerf, setCPerf] = useState("");
  const [cAro, setCAro] = useState("");
  const [desgaste, setDesgaste] = useState<keyof typeof DESGASTE>("novo");
  const [vel, setVel] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  // Sincroniza valores quando o usuário troca o modelo no seletor de Engine.
  // Mantém o que o usuário já editou manualmente (não sobrescreve campos vazios propositalmente).
  const lastModeloRef = useRef<string | null>(motor?.marca ? `${motor.marca}|${motor.cc}|${motor.co}|${motor.pi}` : null);
  useEffect(() => {
    if (!motor) return;
    const sig = `${motor.marca}|${motor.cc}|${motor.co}|${motor.pi}|${motor.fp}|${motor.rpc}`;
    if (lastModeloRef.current === sig) return;
    lastModeloRef.current = sig;
    setCoroa(String(motor.co));
    setPinhao(String(motor.pi));
    setFp(String(motor.fp));
    const lg = Object.keys(motor.cb).at(-1) ?? "";
    setMarcha(lg);
    setRm(String(motor.cb[lg]));
    setRpm(String(motor.rpc));
  }, [motor]);

  // cp tab
  const [cpC, setCpC] = useState("");
  const [cpP, setCpP] = useState("");
  const [cpRel, setCpRel] = useState<number | null>(null);

  const marchaOpts = motor ? Object.keys(motor.cb) : ["1", "2", "3", "4", "5"];

  function onMarcha(v: string) {
    setMarcha(v);
    if (motor && motor.cb[v]) setRm(String(motor.cb[v]));
  }

  // Ø nominal do pneu (sem fator de carga / desgaste)
  function diaNominal(): number {
    if (!pneuKey) return 0;
    if (pneuKey === "manual") return num(pneuMm) || 0;
    if (pneuKey === "custom") {
      const L = num(cLarg), P = num(cPerf), A = num(cAro);
      if (!L || !P || !A) return 0;
      return A * 25.4 + 2 * (L * P / 100);
    }
    return PNEUS[pneuKey]?.mm || 0;
  }
  // Ø efetivo (rolling diameter) — aplica desgaste + carga
  function diaEfetivo(): number {
    const d = diaNominal();
    if (!d) return 0;
    return d * DESGASTE[desgaste].fator * FATOR_CARGA_PNEU;
  }

  const dNom = diaNominal();
  const dEf = diaEfetivo();
  const circ = dEf ? (dEf * Math.PI) / 1000 : 0; // metros por volta
  const pneuValido = dNom >= 400 && dNom <= 800;

  function calcVel() {
    const c = num(coroa), p = num(pinhao), f = num(fp), r = num(rm), rp = num(rpm);
    if (!(c > 0) || !(p > 0) || !(f > 0) || !(r > 0) || !(rp > 0) || !pneuKey) return toast({ title: "⚠️ Preencha todos os campos, incluindo aro e pneu", variant: "destructive" });
    const d = diaEfetivo();
    if (!(d > 0)) return toast({ title: "⚠️ Preencha o pneu corretamente", variant: "destructive" });
    if (!pneuValido) return toast({ title: "⚠️ Ø do pneu fora do realista (400–800 mm)", variant: "destructive" });
    const v = velocidadeKmh({ rpm: rp, diaPneuMm: d, fp: f, rm: r, coroa: c, pinhao: p });
    setVel(v);
    setLastResult({ tipo: "transmissao", dados: { coroa: c, pinhao: p, fp: f, rm: r, rpm: rp, pneu: pneuKey, diaMm: +d.toFixed(1), kmh: +v.toFixed(1) } });
    publishMany("Transmissão", { rpm_pico: rp });
  }

  function calcCp() {
    const c = num(cpC), p = num(cpP);
    if (!(c > 0) || !(p > 0)) return toast({ title: "⚠️ Preencha coroa e pinhão", variant: "destructive" });
    const rel = c / p;
    setCpRel(rel);
    setLastResult({ tipo: "cp", dados: { coroa: c, pinhao: p, relacao: +rel.toFixed(3) } });
  }

  function clear() {
    if (tab === "vel") { setCoroa(""); setPinhao(""); setFp(""); setMarcha(""); setRm(""); setRpm(""); setAroSel(""); setPneuKey(""); setPneuMm(""); setCLarg(""); setCPerf(""); setCAro(""); setDesgaste("novo"); setVel(null); }
    else { setCpC(""); setCpP(""); setCpRel(null); }
    setLastResult(null);
  }

  // diagnostico velocidade
  let velTip = "";
  if (vel != null) {
    const f3 = num(coroa) / num(pinhao);
    const rmN = num(rm), fpN = num(fp);
    if (vel > 320) {
      velTip = `⚠️ ${vel.toFixed(0)} km/h é fisicamente improvável para uma moto pequena. Revise: Relação Primária (fp típica Honda 2.8–3.5), Relação da Marcha (5ª ≈ 0.85–1.0; nunca >1.5 em marcha alta) e Coroa/Pinhão (C/P entre 2.3 e 3.5). Valores invertidos (ex: pinhão maior que coroa, ou fp/rm trocados) inflam a velocidade.`;
    } else if (rmN > 1.5 || fpN < 1.5) {
      velTip = `⚠️ Conferir relações: fp=${fpN} e marcha=${rmN} parecem fora do padrão Honda (fp 2.8–3.5; marcha 0.8–2.5). Resultado pode estar superestimado.`;
    } else if (modal === "arrancada") velTip = f3 >= 3.0 ? `Relação C/P ${f3.toFixed(2)} ✅ boa para arrancada — força na largada.` : `Relação ${f3.toFixed(2)} — considere coroa maior ou pinhão menor para arrancada.`;
    else if (modal === "bololo") velTip = f3 <= 2.75 ? `Relação ${f3.toFixed(2)} ✅ boa para velocidade final.` : `Relação ${f3.toFixed(2)} — diminua coroa ou aumente pinhão para mais velocidade.`;
    else velTip = `Relação ${f3.toFixed(2)}. Para rua, 2.7–3.1 é o equilíbrio ideal.`;
  }

  let cpTip = "", cpColor: "primary" | "info" = "primary";
  if (cpRel != null) {
    if (cpRel >= 3.0) cpTip = "🏁 ARRANCADA — força máxima na saída";
    else if (cpRel >= 2.75) cpTip = "🔀 USO MISTO — bom equilíbrio";
    else { cpTip = "⚡ BOLOLO — velocidade final alta"; cpColor = "info"; }
  }

  return (
    <CalcShell title="Transmissão" subtitle="Velocidade e relação coroa/pinhão" onBack={onBack}>
      <div className="mb-4 flex gap-1.5">
        <TTab active={tab === "vel"} onClick={() => setTab("vel")}>Velocidade</TTab>
        <TTab active={tab === "cp"} onClick={() => setTab("cp")}>Relação C/P</TTab>
      </div>

      {tab === "vel" && (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <NumberField label="Coroa (dentes)" value={coroa} onChange={(e) => setCoroa(e.target.value)} prefill={motor ? `${motor.co}d` : undefined} placeholder="Ex: 43" min={20} max={70} />
            <NumberField label="Pinhão (dentes)" value={pinhao} onChange={(e) => setPinhao(e.target.value)} prefill={motor ? `${motor.pi}d` : undefined} placeholder="Ex: 14" min={10} max={25} />
          </div>
          <NumberField label="Relação Primária" value={fp} onChange={(e) => setFp(e.target.value)} prefill={motor ? String(motor.fp) : undefined} placeholder="Ex: 2.944" hint="Relação entre motor e embreagem. Cada modelo Honda tem valor fixo — preenchido automaticamente." />
          <div className="grid grid-cols-2 gap-2.5">
            <div className="mb-3.5">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Marcha</label>
              <select value={marcha} onChange={(e) => onMarcha(e.target.value)} className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none">
                <option value="">— Selecione —</option>
                {marchaOpts.map((k) => <option key={k} value={k}>{k}ª {motor?.cb[k] ? `(${motor.cb[k]})` : ""}</option>)}
              </select>
            </div>
            <NumberField label="Relação da Marcha" value={rm} onChange={(e) => setRm(e.target.value)} placeholder="Ex: 0.961" />
          </div>
          <NumberField chainKey="rpm_pico" onChainApply={setRpm} label={MODAL[modal].etiqueta_rpm} value={rpm} onChange={(e) => setRpm(e.target.value)} placeholder="Ex: 10000" min={500} max={20000} />
          <div className="grid grid-cols-2 gap-2.5">
            <div className="mb-3.5">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Aro</label>
              <select
                value={aroSel}
                onChange={(e) => { setAroSel(e.target.value); setPneuKey(""); }}
                className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">— Selecione —</option>
                {[...new Set(Object.values(PNEUS).filter(p => p.aro > 0).map(p => p.aro))].sort((a, b) => a - b).map((a) => (
                  <option key={a} value={String(a)}>Aro {a}"</option>
                ))}
                <option value="custom">🛠️ Construir (largura/perfil/aro)</option>
                <option value="manual">📏 Diâmetro medido (mm)</option>
              </select>
            </div>
            <div className="mb-3.5">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Tipo de Pneu</label>
              <select
                value={pneuKey}
                onChange={(e) => setPneuKey(e.target.value)}
                disabled={!aroSel || aroSel === "custom" || aroSel === "manual"}
                className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none disabled:opacity-50"
              >
                <option value="">— Selecione —</option>
                {aroSel && aroSel !== "custom" && aroSel !== "manual" &&
                  Object.entries(PNEUS)
                    .filter(([, v]) => v.aro === Number(aroSel))
                    .sort((a, b) => a[1].mm - b[1].mm)
                    .map(([k, v]) => (
                      <option key={k} value={k}>{v.label} — Ø {v.mm.toFixed(0)}mm</option>
                    ))}
              </select>
            </div>
          </div>
          {aroSel === "manual" && (
            <NumberField label="Diâmetro Externo (mm)" value={pneuMm} onChange={(e) => { setPneuMm(e.target.value); setPneuKey("manual"); }} placeholder="Ex: 619" hint="Meça da banda de rodagem até a outra ponta passando pelo centro." />
          )}
          {aroSel === "custom" && (
            <div className="mb-3.5 rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="mb-2 font-display text-[10px] font-bold uppercase tracking-widest text-primary">🛠️ Construtor ISO — largura/perfil-aro</div>
              <div className="grid grid-cols-3 gap-2">
                <NumberField label="Largura (mm)" value={cLarg} onChange={(e) => { setCLarg(e.target.value); setPneuKey("custom"); }} placeholder="140" min={50} max={250} />
                <NumberField label="Perfil (%)" value={cPerf} onChange={(e) => { setCPerf(e.target.value); setPneuKey("custom"); }} placeholder="70" min={30} max={100} />
                <NumberField label="Aro (pol)" value={cAro} onChange={(e) => { setCAro(e.target.value); setPneuKey("custom"); }} placeholder="17" min={10} max={23} />
              </div>
              <div className="text-[11px] text-text-muted">Ex: pneu <b>140/70-17</b> → 140, 70, 17.</div>
            </div>
          )}
          {pneuKey && (
            <div className="mb-3.5">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Estado do Pneu</label>
              <select value={desgaste} onChange={(e) => setDesgaste(e.target.value as keyof typeof DESGASTE)} className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none">
                {Object.entries(DESGASTE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          )}
          {dNom > 0 && (
            <div className={cn(
              "mb-3 rounded-lg border p-2.5 text-[12px]",
              pneuValido ? "border-primary/30 bg-primary/5 text-foreground/85" : "border-destructive/40 bg-destructive/10 text-destructive"
            )}>
              <div className="flex justify-between gap-2">
                <span>Ø nominal: <b>{dNom.toFixed(1)} mm</b></span>
                <span>Ø rolante: <b>{dEf.toFixed(1)} mm</b></span>
                <span>Circ.: <b>{circ.toFixed(3)} m</b></span>
              </div>
              {!pneuValido && <div className="mt-1">⚠️ Fora do intervalo realista (400–800 mm). Confira largura/perfil/aro.</div>}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Button onClick={calcVel}><Play className="size-4" /> Calcular Velocidade</Button>
            <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
          </div>
          {vel != null && (() => {
            // O cálculo teórico já considera RPM real do motor → roda via fp · marcha · C/P · Ø pneu,
            // então as perdas mecânicas da corrente/embreagem JÁ estão embutidas implicitamente
            // (o RPM informado é o medido no motor real). A diferença entre teórico e GPS/dyno
            // costuma ser apenas:
            //   • escorregamento de pneu / cresc. dinâmico: ~1%
            //   • arrasto aerodinâmico que impede atingir o RPM teórico: pequeno acima de 150 km/h
            // Modelo realista (alinhado com GPS 193–199 vs teórico 197):
            const perdaPneu = 0.01;
            const perdaAero = vel > 150 ? Math.pow((vel - 150) / 200, 2) * 0.04 : 0;
            const velReal = vel * (1 - perdaPneu - perdaAero);
            const erroPct = ((vel - velReal) / vel) * 100;
            return (
              <>
                <ResultCard
                  title="Velocidade Calculada"
                  gauge={{ pct: clamp01(vel / 180), value: fmt(vel, 1), unit: "km/h" }}
                  meta={[
                    { value: (num(coroa) / num(pinhao)).toFixed(3), label: "Relação C/P" },
                    { value: fmt(vel, 1), label: "km/h", highlight: "primary" },
                    { value: Math.round(dEf), label: "Ø rolante mm" },
                  ]}
                  diagnostico={velTip}
                  onSave={() => setSaveOpen(true)}
                />
                <div className="mt-3 rounded-lg border border-info/30 bg-info/5 p-3">
                  <div className="mb-2 font-display text-[10px] font-bold uppercase tracking-widest text-info">
                    📊 Calculado vs Realidade
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-md surface-2 p-2">
                      <div className="font-display text-[16px] font-bold text-foreground">{fmt(vel, 1)}</div>
                      <div className="text-[10px] uppercase tracking-wide text-text-muted">Teórico</div>
                    </div>
                    <div className="rounded-md surface-2 p-2 border border-primary/40">
                      <div className="font-display text-[16px] font-bold text-primary">{fmt(velReal, 1)}</div>
                      <div className="text-[10px] uppercase tracking-wide text-text-muted">Real estimado</div>
                    </div>
                    <div className="rounded-md surface-2 p-2">
                      <div className="font-display text-[16px] font-bold text-warning">−{erroPct.toFixed(1)}%</div>
                      <div className="text-[10px] uppercase tracking-wide text-text-muted">Perda</div>
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] leading-relaxed text-foreground/80">
                    O <b>calculado</b> parte do RPM real do motor passando por relação primária, marcha, C/P e Ø do pneu — as perdas de corrente/embreagem já estão embutidas. A diferença até o <b>GPS/dinamômetro</b> é pequena (~1–3%) e vem do <b>escorregamento do pneu</b> e do <b>arrasto aerodinâmico</b> acima de 150 km/h. Por isso teórico ≈ medido quando o setup está coerente.
                  </div>
                </div>
              </>
            );
          })()}
        </>
      )}

      {tab === "cp" && (
        <>
          <div className="mb-3 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs leading-relaxed text-foreground/85">
            <div className="mb-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary">⚡ Guia rápido</div>
            <strong>Arrancada:</strong> relação alta (3.0+) = coroa grande + pinhão pequeno<br />
            <strong>Bololo:</strong> relação baixa (2.5−) = coroa pequena + pinhão grande
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <NumberField label="Coroa" value={cpC} onChange={(e) => setCpC(e.target.value)} placeholder="Ex: 43" min={20} max={70} />
            <NumberField label="Pinhão" value={cpP} onChange={(e) => setCpP(e.target.value)} placeholder="Ex: 14" min={10} max={25} />
          </div>
          <div className="flex flex-col gap-2">
            <Button onClick={calcCp}><Play className="size-4" /> Calcular Relação</Button>
            <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
          </div>
          {cpRel != null && (
            <ResultCard
              title="Relação Coroa / Pinhão"
              gauge={{ pct: clamp01(cpRel / 4), value: cpRel.toFixed(3), unit: "C÷P", color: cpColor }}
              meta={[
                { value: `${cpC}d`, label: "Coroa" },
                { value: `${cpP}d`, label: "Pinhão" },
                { value: cpRel.toFixed(3), label: "Relação", highlight: cpColor },
              ]}
              diagnostico={cpTip}
              onSave={() => setSaveOpen(true)}
            />
          )}
        </>
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}

function TTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex-1 rounded-lg border px-3 py-2 font-display text-[11px] font-bold uppercase tracking-wide transition-colors",
        active ? "border-primary bg-primary/10 text-primary" : "border-border-strong surface-2 text-text-dim"
      )}
    >
      {children}
    </button>
  );
}

// ============ CARBURADOR / TBI ============
export function CarburadorCalc({ onBack }: { onBack: () => void }) {
  const { motor, modal, mode } = useSetup();
  const { setLastResult } = useBanco();
  const { publishMany } = useChain();
  const { toast } = useToast();
  const [tipo, setTipo] = useState<"carburador" | "tbi">("carburador");
  const [cc, setCc] = useState(motor ? String(motor.cc) : "");
  const [rpm, setRpm] = useState(motor ? String(motor.rpc) : "");
  const [result, setResult] = useState<number | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);

  function calc() {
    const c = num(cc), r = num(rpm);
    if (!(c > 0) || !(r > 0)) return toast({ title: "⚠️ Preencha cilindrada e RPM", variant: "destructive" });
    const d = diametroVenturiMm(c, r, modal);
    setResult(d);
    setLastResult({ tipo: "carburador", dados: { tipo, cilindrada: c, rpm: r, venturi: +d.toFixed(1) } });
    publishMany("Carburador", { cilindrada_cc: c, rpm_pico: r });
  }
  function clear() { setCc(""); setRpm(""); setResult(null); setLastResult(null); }

  return (
    <CalcShell title={tipo === "carburador" ? "Carburador" : "TBI / Injeção"} subtitle="Diâmetro ideal do venturi" onBack={onBack}>
      {mode === "pro" && (
        <div className="mb-3.5">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-text-muted">Tipo de Sistema</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as "carburador" | "tbi")} className="w-full appearance-none rounded-lg border-[1.5px] border-border-strong surface-2 px-3 py-2.5 text-[14px] text-foreground focus:border-primary focus:outline-none">
            <option value="carburador">Carburador</option>
            <option value="tbi">TBI / Injeção</option>
          </select>
        </div>
      )}
      <NumberField chainKey="cilindrada_cc" onChainApply={setCc} label="Cilindrada (cm³)" value={cc} onChange={(e) => setCc(e.target.value)} prefill={motor ? `${motor.cc}cc` : undefined} placeholder="Ex: 162.7" />
      <NumberField chainKey="rpm_pico" onChainApply={setRpm} label="RPM de Pico" value={rpm} onChange={(e) => setRpm(e.target.value)} placeholder="Ex: 10000" min={3000} max={20000} hint="RPM onde o motor entrega potência máxima. Em preparações típicas: 8.000–13.000 RPM." />
      <div className="flex flex-col gap-2">
        <Button onClick={calc}><Play className="size-4" /> Calcular Venturi</Button>
        <Button onClick={clear} variant="secondary"><Eraser className="size-4" /> Limpar</Button>
      </div>
      {result != null && (
        <ResultCard
          title={`Venturi ${tipo === "carburador" ? "Carburador" : "TBI"}`}
          gauge={{ pct: clamp01(result / 50), value: fmt(result, 1), unit: "mm" }}
          meta={[
            { value: cc, label: "cm³" },
            { value: rpm, label: "RPM" },
            { value: fmt(result, 1), label: "Ø mm", highlight: "primary" },
          ]}
          diagnostico={`Para ${MODAL[modal].label.toLowerCase()}, venturi de ~${result.toFixed(1)}mm é o ideal. Carburador maior dá mais topo, perde resposta em baixa.`}
          onSave={() => setSaveOpen(true)}
        />
      )}
      <SaveDialog open={saveOpen} onOpenChange={setSaveOpen} />
    </CalcShell>
  );
}
