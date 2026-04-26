import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const { user, loading, signIn } = useAuth();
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

  if (user) return <Navigate to="/" replace />;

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
            Central de Performance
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
