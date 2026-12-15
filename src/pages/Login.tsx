import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export default function Login() {
  const { user, profile, loading, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (user && profile && profile.is_active && !(profile.expires_at && new Date(profile.expires_at) < new Date())) {
    return <Navigate to="/" replace />;
  }
  if (user && profile) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-5">
        <div className="w-full max-w-sm rounded-2xl bg-bg-elev-1 p-6 text-center shadow-card">
          <h1 className="text-lg font-extrabold">Acesso aguardando liberação</h1>
          <p className="mt-2 text-sm text-text-dim">
            Sua conta foi criada, mas ainda não foi ativada. Fale com o administrador para liberar o acesso.
          </p>
          <button type="button" onClick={() => signOut()} className="mt-5 h-12 w-full rounded-xl bg-foreground font-bold text-background">
            Sair
          </button>
        </div>
      </div>
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: err } = await signIn(username, password);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-dvh bg-background flex items-center justify-center px-5 py-10 safe-bottom">
      <div className="w-full max-w-sm">
        {/* Logo wordmark */}
        <div className="text-center mb-10">
          <h1 className="font-display font-black tracking-tight text-[34px] sm:text-[38px] leading-none">
            <span className="text-foreground">CALCULADORA</span>
            <span className="text-primary">RACING</span>
          </h1>
          <p className="mt-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.35em] text-text-dim">
            Honda até 400cc · 16 ferramentas
          </p>
        </div>

        {/* Card com barra lateral verde */}
        <form
          onSubmit={onSubmit}
          className="relative rounded-2xl bg-bg-elev-1 p-6 sm:p-7 shadow-card overflow-hidden"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" aria-hidden="true" />

          <div className="space-y-5">
            <Field
              label="Usuário"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              value={username}
              onChange={setUsername}
              disabled={submitting}
            />
            <Field
              label="Senha"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              disabled={submitting}
            />

            {error && (
              <p
                role="alert"
                className="text-[12px] font-medium text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={async () => {
                setError(null);
                const { error: err } = await supabase.auth.signInWithOAuth({
                  provider: "google",
                  options: { redirectTo: window.location.origin },
                });
                if (err) setError("Login com Gmail indisponível no momento. Use usuário e senha.");
              }}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white font-bold text-[14px] text-neutral-800 active:scale-[0.98] transition-transform disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.2C3.3 21.2 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.9-2.8z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.9 2.8c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>
              Entrar com Gmail
            </button>
            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-text-dim">
              <span className="h-px flex-1 bg-border" /> ou com usuário <span className="h-px flex-1 bg-border" />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-foreground text-background font-display font-bold tracking-wider text-[14px] uppercase active:scale-[0.98] transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Entrando..." : "Entrar"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim">
          Acesso restrito · Contate o administrador
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  disabled,
  autoComplete,
  autoCapitalize,
  autoCorrect,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
  autoComplete?: string;
  autoCapitalize?: string;
  autoCorrect?: string;
}) {
  return (
    <label className="block">
      <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-text-dim mb-2">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        spellCheck={false}
        className="w-full h-12 rounded-lg bg-bg-elev-3 px-4 text-[15px] text-foreground outline-none focus:ring-2 focus:ring-primary/60 transition disabled:opacity-60"
      />
    </label>
  );
}
