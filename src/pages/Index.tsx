import { useState } from "react";
import { SetupProvider } from "@/hooks/useSetup";
import { BancoProvider } from "@/hooks/useBanco";
import { TopBar } from "@/components/TopBar";
import { NavBar, type Tab } from "@/components/NavBar";
import { Selector } from "@/components/Selector";
import { CalcGrid, type CalcId } from "@/components/CalcGrid";
import { CilindradaCalc, TaxaCalc, VmpCalc, RlCalc } from "@/components/calcs/BasicCalcs";
import { TransmissaoCalc, CarburadorCalc } from "@/components/calcs/TransmissionCalcs";
import { DutosCalc, ValvulasCalc, BicosCalc } from "@/components/calcs/IntakeCalcs";
import { PotenciaCalc, EscapeCalc, PesoCalc } from "@/components/calcs/AdvancedCalcs";
import { ComandoCalc, SquishCalc, AfrCalc, AvancoCalc } from "@/components/calcs/NewCalcs";
import { BancoPage } from "@/components/BancoPage";
import { GraficosPage } from "@/components/GraficosPage";
import { ComparadorPage } from "@/components/ComparadorPage";

const CALC_MAP: Record<CalcId, React.ComponentType<{ onBack: () => void }>> = {
  cilindrada: CilindradaCalc,
  taxa: TaxaCalc,
  vmp: VmpCalc,
  rl: RlCalc,
  transmissao: TransmissaoCalc,
  carburador: CarburadorCalc,
  dutos: DutosCalc,
  valvulas: ValvulasCalc,
  bicos: BicosCalc,
  potencia: PotenciaCalc,
  escape: EscapeCalc,
  peso: PesoCalc,
  comando: ComandoCalc,
  squish: SquishCalc,
  afr: AfrCalc,
  avanco: AvancoCalc,
};

const Index = () => {
  const [tab, setTab] = useState<Tab>("calc");
  const [calc, setCalc] = useState<CalcId | null>(null);

  const ActiveCalc = calc ? CALC_MAP[calc] : null;

  return (
    <SetupProvider>
      <BancoProvider>
        <div className="dark mx-auto flex h-dvh max-w-[var(--app-max-w)] flex-col overflow-hidden bg-background">
          <TopBar />
          {tab === "calc" && <Selector />}
          <main className="flex-1 overflow-y-auto" style={{ paddingBottom: "calc(var(--navbar-h) + env(safe-area-inset-bottom, 0px))" }}>
            {tab === "calc" && (
              ActiveCalc ? <ActiveCalc onBack={() => setCalc(null)} /> : <CalcGrid active={calc} onOpen={setCalc} />
            )}
            {tab === "graficos" && <GraficosPage />}
            {tab === "comparador" && <ComparadorPage />}
            {tab === "banco" && <BancoPage />}
          </main>
          <NavBar tab={tab} onChange={(t) => { setTab(t); if (t !== "calc") setCalc(null); }} />
        </div>
      </BancoProvider>
    </SetupProvider>
  );
};

export default Index;
