import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Share, Plus, Smartphone, Apple, MoreVertical } from "lucide-react";

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // iOS legacy
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export default function Install() {
  const navigate = useNavigate();
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [installed, setInstalled] = useState(false);
  const [deferred, setDeferred] = useState<Event | null>(null);

  useEffect(() => {
    setPlatform(detectPlatform());
    setInstalled(isStandalone());

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const triggerInstall = async () => {
    if (!deferred) return;
    // @ts-expect-error BeforeInstallPromptEvent não está nos tipos
    deferred.prompt();
    // @ts-expect-error
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setDeferred(null);
  };

  return (
    <div className="min-h-dvh bg-background safe-bottom">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/90 backdrop-blur-xl px-4 h-16 border-b border-border">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-text-muted hover:text-foreground transition"
        >
          <ArrowLeft className="size-5" />
          <span className="text-sm font-medium">Voltar</span>
        </button>
        <h1 className="font-display font-bold text-base">Instalar app</h1>
        <span className="w-16" />
      </header>

      <div className="max-w-md mx-auto px-5 py-6 space-y-6">
        <div className="text-center">
          <div className="mx-auto size-20 rounded-2xl bg-bg-elev-1 grid place-items-center mb-4 shadow-soft">
            <img
              src="/apple-touch-icon.png"
              alt="Calc Racing"
              width={80}
              height={80}
              className="size-16 rounded-xl"
            />
          </div>
          <h2 className="font-display font-bold text-xl">Calculadora Racing</h2>
          <p className="text-sm text-text-muted mt-1">
            Instale na tela de início para usar como app
          </p>
        </div>

        {installed && (
          <div className="rounded-xl bg-primary/15 border border-primary/30 p-4 text-center">
            <p className="text-sm font-medium text-primary">
              ✓ Já está instalado neste dispositivo
            </p>
          </div>
        )}

        {!installed && deferred && (
          <button
            onClick={triggerInstall}
            className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-display font-bold text-[15px] uppercase tracking-wider active:scale-95 transition shadow-pop"
          >
            Instalar agora
          </button>
        )}

        {!installed && platform === "ios" && <IOSSteps />}
        {!installed && platform === "android" && !deferred && <AndroidSteps />}
        {!installed && platform === "desktop" && <DesktopSteps />}

        <div className="pt-4 border-t border-border">
          <h3 className="font-display font-bold text-sm uppercase tracking-wider text-text-dim mb-2">
            Vantagens
          </h3>
          <ul className="space-y-1.5 text-sm text-foreground">
            <li>· Abre direto da tela de início, sem barra do navegador</li>
            <li>· Carrega mais rápido</li>
            <li>· Ícone próprio, parece app nativo</li>
            <li>· Funciona offline (cálculos básicos)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function StepCard({
  num,
  icon,
  children,
}: {
  num: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl bg-bg-elev-1 p-4">
      <div className="shrink-0 size-8 rounded-full bg-primary/15 grid place-items-center font-display font-bold text-primary text-sm">
        {num}
      </div>
      <div className="flex-1 text-[14px] text-foreground leading-relaxed">{children}</div>
      <div className="shrink-0 text-text-muted">{icon}</div>
    </li>
  );
}

function IOSSteps() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Apple className="size-4 text-text-muted" />
        <h3 className="font-display font-bold text-sm uppercase tracking-wider">
          No iPhone / iPad
        </h3>
      </div>
      <ol className="space-y-2">
        <StepCard num={1} icon={<Smartphone className="size-5" />}>
          Abra este site no <strong>Safari</strong> (não Chrome/Firefox).
        </StepCard>
        <StepCard num={2} icon={<Share className="size-5" />}>
          Toque no ícone <strong>Compartilhar</strong> (quadrado com seta para cima),
          na barra inferior.
        </StepCard>
        <StepCard num={3} icon={<Plus className="size-5" />}>
          Role e toque em <strong>"Adicionar à Tela de Início"</strong>.
        </StepCard>
        <StepCard num={4} icon={null}>
          Confirme tocando em <strong>"Adicionar"</strong> no canto superior direito.
        </StepCard>
      </ol>
      <p className="mt-3 text-[12px] text-text-dim">
        ⚠️ Só funciona no Safari. Se está usando Chrome/Firefox no iPhone, abra o
        link diretamente no Safari primeiro.
      </p>
    </div>
  );
}

function AndroidSteps() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Smartphone className="size-4 text-text-muted" />
        <h3 className="font-display font-bold text-sm uppercase tracking-wider">
          No Android
        </h3>
      </div>
      <ol className="space-y-2">
        <StepCard num={1} icon={<MoreVertical className="size-5" />}>
          Toque no menu <strong>(⋮)</strong> do Chrome no canto superior direito.
        </StepCard>
        <StepCard num={2} icon={<Plus className="size-5" />}>
          Toque em <strong>"Instalar app"</strong> ou{" "}
          <strong>"Adicionar à tela inicial"</strong>.
        </StepCard>
        <StepCard num={3} icon={null}>
          Confirme em <strong>"Instalar"</strong>.
        </StepCard>
      </ol>
    </div>
  );
}

function DesktopSteps() {
  return (
    <div>
      <h3 className="font-display font-bold text-sm uppercase tracking-wider mb-3">
        No computador
      </h3>
      <ol className="space-y-2">
        <StepCard num={1} icon={null}>
          No Chrome/Edge: clique no ícone <strong>instalar</strong> (⊕) na barra de
          endereços.
        </StepCard>
        <StepCard num={2} icon={null}>
          Confirme em <strong>"Instalar"</strong>.
        </StepCard>
      </ol>
      <p className="mt-3 text-[12px] text-text-dim">
        Para a melhor experiência, abra este link no seu celular.
      </p>
    </div>
  );
}
