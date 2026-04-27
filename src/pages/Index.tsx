import { useEffect, useRef, useState } from "react";
import { SetupProvider } from "@/hooks/useSetup";
import { BancoProvider } from "@/hooks/useBanco";
import { ChainProvider } from "@/hooks/useChain";
import { useFavorites } from "@/hooks/useFavorites";
import { useShortcuts } from "@/hooks/useShortcuts";
import { TopBar } from "@/components/TopBar";
import { NavBar, type Tab } from "@/components/NavBar";
import { Selector } from "@/components/Selector";
import { CalcGrid, CalcSearchBar, type CalcId } from "@/components/CalcGrid";
import { CilindradaCalc, TaxaCalc, VmpCalc, RlCalc } from "@/components/calcs/BasicCalcs";
import { TransmissaoCalc, CarburadorCalc } from "@/components/calcs/TransmissionCalcs";
import { DutosCalc, ValvulasCalc, BicosCalc } from "@/components/calcs/IntakeCalcs";
import { PotenciaCalc, EscapeCalc, PesoCalc } from "@/components/calcs/AdvancedCalcs";
import { ComandoCalc, SquishCalc, AfrCalc, AvancoCalc } from "@/components/calcs/NewCalcs";
import { BancoPage } from "@/components/BancoPage";
import { GraficosPage } from "@/components/GraficosPage";
import { ComparadorPage } from "@/components/ComparadorPage";
import { ExpirationBanner } from "@/components/ExpirationBanner";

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

function IndexInner() {
  const [tab, setTab] = useState<Tab>("calc");
  const [calc, setCalc] = useState<CalcId | null>(null);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const { pushRecent } = useFavorites();
  const searchInputWrapRef = useRef<HTMLDivElement>(null);

  const ActiveCalc = calc ? CALC_MAP[calc] : null;

  function openCalc(id: CalcId) {
    pushRecent(id);
    setCalc(id);
    setSearch("");
    setSearchOpen(false);
  }

  // Atalho global ⌘K — abre busca
  useShortcuts({
    enabled: tab === "calc" && !calc,
    onSearch: () => {
      setSearchOpen(true);
      setTimeout(() => {
        searchInputWrapRef.current?.querySelector("input")?.focus();
      }, 50);
    },
  });

  // Esc fecha busca
  useEffect(() => {
    if (!searchOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setSearch(""); setSearchOpen(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  return (
    <div className="mx-auto flex h-dvh max-w-[var(--app-max-w)] flex-col overflow-hidden bg-background">
      <TopBar />
      <ExpirationBanner />
      {tab === "calc" && !calc && (
        <>
          {searchOpen ? (
            <div ref={searchInputWrapRef}>
              <CalcSearchBar value={search} onChange={setSearch} autoFocus />
            </div>
          ) : (
            <Selector />
          )}
        </>
      )}
      <main
        className="flex-1 overflow-y-auto"
        style={{ paddingBottom: "calc(var(--navbar-h) + env(safe-area-inset-bottom, 0px))" }}
      >
        {tab === "calc" && (
          ActiveCalc
            ? <ActiveCalc onBack={() => setCalc(null)} />
            : (
              <CalcGrid
                active={calc}
                onOpen={openCalc}
                searchQuery={searchOpen ? search : ""}
                onClearSearch={() => { setSearch(""); setSearchOpen(false); }}
              />
            )
        )}
        {tab === "graficos" && <GraficosPage />}
        {tab === "comparador" && <ComparadorPage />}
        {tab === "banco" && <BancoPage />}
      </main>
      <NavBar tab={tab} onChange={(t) => { setTab(t); if (t !== "calc") setCalc(null); }} />
    </div>
  );
}

const Index = () => (
  <SetupProvider>
    <BancoProvider>
      <ChainProvider>
        <IndexInner />
      </ChainProvider>
    </BancoProvider>
  </SetupProvider>
);

export default Index;
