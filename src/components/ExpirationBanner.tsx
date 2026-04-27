// Banner que aparece quando a conta vai expirar nos próximos 7 dias.
// Pode ser dispensado por sessão (sessionStorage), mas reaparece se faltar <=2 dias.
import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const DISMISS_KEY = "calculadoraRacing.expBanner.dismissed.v1";

export function ExpirationBanner() {
  const { profile } = useAuth();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  });

  const info = computeDaysLeft(profile?.expires_at ?? null);

  // Se faltam 2 dias ou menos, ignora o dismiss — é crítico
  const critical = info && info.days <= 2;
  const visible = info && info.days <= 7 && (!dismissed || critical);

  useEffect(() => {
    // Reset dismiss se o usuário trocou (perfil mudou)
    setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
  }, [profile?.id]);

  if (!visible || !info) return null;

  const tone = critical ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary";

  return (
    <div className={`mx-4 mt-2 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 ${tone}`}>
      <AlertTriangle className="size-4 shrink-0" />
      <div className="flex-1 text-[12px] font-semibold leading-tight">
        {info.days <= 0
          ? "Sua conta expira hoje. Procure o administrador."
          : info.days === 1
          ? "Sua conta expira amanhã. Procure o administrador."
          : `Sua conta expira em ${info.days} dias. Procure o administrador.`}
      </div>
      {!critical && (
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem(DISMISS_KEY, "1");
            setDismissed(true);
          }}
          aria-label="Dispensar aviso"
          className="size-6 grid place-items-center rounded-full text-current/70 hover:bg-foreground/10 active:scale-95 transition"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function computeDaysLeft(expiresAt: string | null): { days: number } | null {
  if (!expiresAt) return null;
  const exp = new Date(expiresAt).getTime();
  if (Number.isNaN(exp)) return null;
  const diffMs = exp - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return { days };
}
