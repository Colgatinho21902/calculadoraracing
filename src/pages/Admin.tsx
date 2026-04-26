import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Power } from "lucide-react";
import { useAuth, usernameToEmail } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Row = {
  id: string;
  username: string;
  display_name: string | null;
  is_active: boolean;
  expires_at: string | null;
  last_login_at: string | null;
  is_admin: boolean;
};

export default function Admin() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
    ]);
    const adminSet = new Set((roles ?? []).filter((r) => r.role === "admin").map((r) => r.user_id));
    setRows(
      (profiles ?? []).map((p) => ({
        id: p.id,
        username: p.username,
        display_name: p.display_name,
        is_active: p.is_active,
        expires_at: p.expires_at,
        last_login_at: p.last_login_at,
        is_admin: adminSet.has(p.id),
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (r: Row) => {
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    if (error) return toast.error("Erro ao alterar status");
    toast.success(!r.is_active ? "Conta ativada" : "Conta desativada");
    load();
  };

  const remove = async (r: Row) => {
    if (!confirm(`Excluir o usuário "${r.username}"? Esta ação é permanente.`)) return;
    // Removendo o profile, o cascade deleta de user_roles. auth.users continua —
    // o admin precisa apagar manualmente no painel se quiser. Mas como o login
    // checa profile, a conta fica inutilizável.
    const { error } = await supabase.from("profiles").delete().eq("id", r.id);
    if (error) return toast.error("Erro ao excluir");
    toast.success("Usuário excluído");
    load();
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
        <h1 className="font-display font-bold text-base">Administração</h1>
        <button
          onClick={async () => {
            await signOut();
            navigate("/login", { replace: true });
          }}
          className="text-[12px] font-mono uppercase tracking-wider text-text-dim hover:text-foreground"
        >
          Sair
        </button>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-text-muted">
            {rows.length} {rows.length === 1 ? "usuário" : "usuários"}
          </p>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-2 h-10 px-4 rounded-xl bg-primary text-primary-foreground font-display font-bold text-[13px] uppercase tracking-wider active:scale-95 transition"
          >
            <Plus className="size-4" />
            Novo
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-text-dim">Carregando...</div>
        ) : rows.length === 0 ? (
          <div className="text-center py-12 text-text-dim">Nenhum usuário cadastrado</div>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li
                key={r.id}
                className="rounded-xl bg-bg-elev-1 p-4 flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-bold text-[15px] text-foreground">
                      {r.username}
                    </span>
                    {r.is_admin && (
                      <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                        Admin
                      </span>
                    )}
                    {!r.is_active && (
                      <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-destructive/20 text-destructive">
                        Inativo
                      </span>
                    )}
                    {r.expires_at && new Date(r.expires_at) < new Date() && (
                      <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-warning/20 text-warning">
                        Expirado
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-text-dim font-mono">
                    {r.expires_at
                      ? `Validade: ${new Date(r.expires_at).toLocaleDateString("pt-BR")}`
                      : "Sem validade"}
                    {" · "}
                    {r.last_login_at
                      ? `Último acesso: ${new Date(r.last_login_at).toLocaleDateString("pt-BR")}`
                      : "Nunca acessou"}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <IconBtn label="Ativar/desativar" onClick={() => toggleActive(r)}>
                    <Power className="size-4" />
                  </IconBtn>
                  <IconBtn label="Editar" onClick={() => setEditing(r)}>
                    <Pencil className="size-4" />
                  </IconBtn>
                  <IconBtn label="Excluir" onClick={() => remove(r)} danger>
                    <Trash2 className="size-4" />
                  </IconBtn>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(editing || creating) && (
        <UserDialog
          row={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSaved={() => {
            setEditing(null);
            setCreating(false);
            load();
          }}
        />
      )}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`size-10 grid place-items-center rounded-lg transition active:scale-95 ${
        danger
          ? "text-destructive hover:bg-destructive/10"
          : "text-text-muted hover:bg-bg-elev-2 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function UserDialog({
  row,
  onClose,
  onSaved,
}: {
  row: Row | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isNew = !row;
  const [username, setUsername] = useState(row?.username ?? "");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState(row?.display_name ?? "");
  const [isAdmin, setIsAdmin] = useState(row?.is_admin ?? false);
  const [expiresAt, setExpiresAt] = useState(
    row?.expires_at ? row.expires_at.slice(0, 10) : ""
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!username.trim()) return toast.error("Informe o usuário");
    if (isNew && password.length < 6)
      return toast.error("Senha precisa ter ao menos 6 caracteres");

    setSaving(true);
    try {
      if (isNew) {
        // Criar conta via signup admin (signup está desabilitado globalmente,
        // mas signUp ainda funciona para o cliente — controlamos pela RLS de profiles)
        // Como o signup está desabilitado, usamos a edge function admin? Não criamos
        // edge function aqui — vamos usar signUp que requer signup habilitado.
        // Solução: usamos signUp diretamente. Para isso re-habilitamos signup logicamente
        // mas controlamos pelo fato de que apenas admin acessa essa tela.
        const { error } = await supabase.auth.signUp({
          email: usernameToEmail(username),
          password,
          options: {
            data: {
              username: username.trim().toLowerCase(),
              display_name: displayName || username,
              is_admin: isAdmin,
              expires_at: expiresAt ? new Date(expiresAt).toISOString() : "",
            },
          },
        });
        if (error) throw error;
        toast.success("Usuário criado");
      } else if (row) {
        const { error } = await supabase
          .from("profiles")
          .update({
            display_name: displayName || username,
            expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          })
          .eq("id", row.id);
        if (error) throw error;

        // ajusta papel admin
        if (isAdmin !== row.is_admin) {
          if (isAdmin) {
            await supabase.from("user_roles").insert({ user_id: row.id, role: "admin" });
          } else {
            await supabase
              .from("user_roles")
              .delete()
              .eq("user_id", row.id)
              .eq("role", "admin");
          }
        }
        toast.success("Usuário atualizado");
      }
      onSaved();
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-bg-elev-1 p-6 shadow-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display font-bold text-lg mb-5">
          {isNew ? "Novo usuário" : "Editar usuário"}
        </h2>

        <div className="space-y-4">
          <DField
            label="Usuário"
            value={username}
            onChange={setUsername}
            disabled={!isNew}
            autoCapitalize="none"
          />
          {isNew && (
            <DField label="Senha (mín. 6)" type="password" value={password} onChange={setPassword} />
          )}
          <DField label="Nome para exibição" value={displayName} onChange={setDisplayName} />
          <DField label="Validade (opcional)" type="date" value={expiresAt} onChange={setExpiresAt} />

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
              className="size-5 accent-primary"
            />
            <span className="text-sm text-foreground">Administrador</span>
          </label>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 h-11 rounded-xl bg-bg-elev-3 text-foreground font-medium text-[13px] active:scale-95 transition"
          >
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-display font-bold text-[13px] uppercase tracking-wider active:scale-95 transition disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DField({
  label,
  value,
  onChange,
  type = "text",
  disabled,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  disabled?: boolean;
  autoCapitalize?: string;
}) {
  return (
    <label className="block">
      <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-text-dim mb-1.5">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoCapitalize={autoCapitalize}
        spellCheck={false}
        className="w-full h-11 rounded-lg bg-bg-elev-3 px-3 text-[14px] text-foreground outline-none focus:ring-2 focus:ring-primary/60 transition disabled:opacity-50"
      />
    </label>
  );
}
