import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Power, KeyRound, ScrollText, Users, BarChart3 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UsagePanel } from "@/components/admin/UsagePanel";

type Row = {
  id: string;
  username: string;
  display_name: string | null;
  is_active: boolean;
  expires_at: string | null;
  last_login_at: string | null;
  is_admin: boolean;
};

type LogRow = {
  id: string;
  user_id: string | null;
  username: string | null;
  event: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
};

type Tab = "users" | "logs" | "usage";

async function callAdmin(action: string, payload: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("admin-users", {
    body: { action, ...payload },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return data;
}

export default function Admin() {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("users");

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

      <div className="max-w-3xl mx-auto px-4 py-5">
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-bg-elev-1 mb-5 w-fit flex-wrap">
          <TabBtn active={tab === "users"} onClick={() => setTab("users")} icon={Users}>
            Usuários
          </TabBtn>
          <TabBtn active={tab === "usage"} onClick={() => setTab("usage")} icon={BarChart3}>
            Uso
          </TabBtn>
          <TabBtn active={tab === "logs"} onClick={() => setTab("logs")} icon={ScrollText}>
            Logs
          </TabBtn>
        </div>

        {tab === "users" ? (
          <UsersPanel currentUserId={user?.id ?? null} />
        ) : tab === "usage" ? (
          <UsagePanel />
        ) : (
          <LogsPanel />
        )}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
  icon: Icon,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon: typeof Users;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 h-10 rounded-lg text-[13px] font-display font-bold uppercase tracking-wider transition ${
        active ? "bg-primary text-primary-foreground" : "text-text-muted hover:text-foreground"
      }`}
    >
      <Icon className="size-4" />
      {children}
    </button>
  );
}

/* --------------------------------- USUÁRIOS -------------------------------- */

function UsersPanel({ currentUserId }: { currentUserId: string | null }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState<Row | null>(null);

  const load = async () => {
    setLoading(true);
    const [{ data: profiles }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
    ]);
    const adminSet = new Set(
      (roles ?? []).filter((r) => r.role === "admin").map((r) => r.user_id)
    );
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
    try {
      await callAdmin("set_active", { user_id: r.id, is_active: !r.is_active });
      toast.success(!r.is_active ? "Conta ativada" : "Conta desativada");
      load();
    } catch (e: any) {
      toast.error(e.message ?? "Erro ao alterar status");
    }
  };

  const remove = async (r: Row) => {
    if (r.id === currentUserId) return toast.error("Você não pode excluir a si mesmo");
    if (!confirm(`Excluir o usuário "${r.username}"? Esta ação é permanente.`)) return;
    try {
      await callAdmin("delete_user", { user_id: r.id });
      toast.success("Usuário excluído");
      load();
    } catch (e: any) {
      toast.error(e.message ?? "Erro ao excluir");
    }
  };

  return (
    <>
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
            <li key={r.id} className="rounded-xl bg-bg-elev-1 p-4 flex items-center gap-3">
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
                    ? `Último acesso: ${new Date(r.last_login_at).toLocaleString("pt-BR")}`
                    : "Nunca acessou"}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <IconBtn label="Resetar senha" onClick={() => setResetting(r)}>
                  <KeyRound className="size-4" />
                </IconBtn>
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

      {resetting && (
        <ResetPasswordDialog
          row={resetting}
          onClose={() => setResetting(null)}
          onSaved={() => setResetting(null)}
        />
      )}
    </>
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
      title={label}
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

/* ---------------------------- DIALOG: NOVO/EDITAR --------------------------- */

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
    if (!/^[a-z0-9._-]{2,40}$/.test(username.trim().toLowerCase()))
      return toast.error("Usuário inválido: use letras minúsculas, números, ponto, hífen ou underline (2-40).");
    if (isNew && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password))
      return toast.error("Senha precisa ter 8+ caracteres com minúscula, maiúscula e número");

    setSaving(true);
    try {
      if (isNew) {
        await callAdmin("create_user", {
          username: username.trim().toLowerCase(),
          password,
          display_name: displayName || username,
          is_admin: isAdmin,
          expires_at: expiresAt ? new Date(`${expiresAt}T23:59:59`).toISOString() : "",
        });
        toast.success("Usuário criado");
      } else if (row) {
        const { error } = await supabase
          .from("profiles")
          .update({
            display_name: displayName || username,
            expires_at: expiresAt ? new Date(`${expiresAt}T23:59:59`).toISOString() : null,
          })
          .eq("id", row.id);
        if (error) throw error;

        if (isAdmin !== row.is_admin) {
          if (isAdmin) {
            const { error: roleError } = await supabase.from("user_roles").insert({ user_id: row.id, role: "admin" });
            if (roleError) throw roleError;
          } else {
            const { count } = await supabase.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
            if ((count ?? 0) <= 1) throw new Error("Não é possível remover o último administrador.");
            const { error: roleError } = await supabase
              .from("user_roles")
              .delete()
              .eq("user_id", row.id)
              .eq("role", "admin");
            if (roleError) throw roleError;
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
    <Modal title={isNew ? "Novo usuário" : "Editar usuário"} onClose={onClose}>
      <div className="space-y-4">
        <DField
          label="Usuário"
          value={username}
          onChange={setUsername}
          disabled={!isNew}
          autoCapitalize="none"
        />
        {isNew && (
          <DField label="Senha (8+, maiúscula, minúscula e número)" type="password" value={password} onChange={setPassword} />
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

      <ModalActions onCancel={onClose} onSave={save} saving={saving} />
    </Modal>
  );
}

/* ---------------------------- DIALOG: RESET SENHA --------------------------- */

function ResetPasswordDialog({
  row,
  onClose,
  onSaved,
}: {
  row: Row;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const generate = () => {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    const bytes = new Uint32Array(12);
    crypto.getRandomValues(bytes);
    let p = "";
    for (let i = 0; i < 12; i++) p += chars[bytes[i] % chars.length];
    p += "A1";
    setPassword(p);
  };

  const save = async () => {
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) return toast.error("Senha precisa ter 8+ caracteres com minúscula, maiúscula e número");
    setSaving(true);
    try {
      await callAdmin("reset_password", { user_id: row.id, new_password: password });
      toast.success("Senha redefinida");
      onSaved();
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao redefinir");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Resetar senha — ${row.username}`} onClose={onClose}>
      <div className="space-y-3">
        <DField label="Nova senha" type="text" value={password} onChange={setPassword} />
        <button
          type="button"
          onClick={generate}
          className="text-[12px] font-mono uppercase tracking-wider text-primary hover:underline"
        >
          Gerar senha aleatória
        </button>
        <p className="text-[11px] text-text-dim">
          Anote e envie ao usuário. A senha antiga deixa de funcionar imediatamente.
        </p>
      </div>
      <ModalActions onCancel={onClose} onSave={save} saving={saving} saveLabel="Redefinir" />
    </Modal>
  );
}

/* ----------------------------------- LOGS ---------------------------------- */

function LogsPanel() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const load = async () => {
    setLoading(true);
    let q = supabase
      .from("access_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (filter !== "all") q = q.eq("event", filter);
    const { data } = await q;
    setLogs((data as LogRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [filter]);

  const events = [
    { v: "all", l: "Todos" },
    { v: "login", l: "Logins" },
    { v: "logout", l: "Logouts" },
    { v: "calc_open", l: "Cálculos abertos" },
    { v: "user_created", l: "Criados" },
    { v: "user_deleted", l: "Excluídos" },
    { v: "password_reset", l: "Senha resetada" },
    { v: "user_activated", l: "Ativados" },
    { v: "user_deactivated", l: "Desativados" },
  ];

  return (
    <>
      <div className="flex items-center justify-between mb-4 gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-xl bg-bg-elev-1 px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/60"
        >
          {events.map((e) => (
            <option key={e.v} value={e.v}>
              {e.l}
            </option>
          ))}
        </select>
        <button
          onClick={load}
          className="text-[12px] font-mono uppercase tracking-wider text-text-muted hover:text-foreground"
        >
          Atualizar
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-text-dim">Carregando...</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 text-text-dim">Nenhum registro</div>
      ) : (
        <ul className="space-y-1.5">
          {logs.map((l) => (
            <li key={l.id} className="rounded-lg bg-bg-elev-1 p-3 flex items-center gap-3">
              <EventBadge event={l.event} />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium text-foreground truncate">
                  {l.username ?? "—"}
                </div>
                <div className="text-[11px] text-text-dim font-mono truncate">
                  {new Date(l.created_at).toLocaleString("pt-BR")}
                  {l.ip_address ? ` · ${l.ip_address}` : ""}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function EventBadge({ event }: { event: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    login: { label: "Entrou", cls: "bg-primary/15 text-primary" },
    logout: { label: "Saiu", cls: "bg-bg-elev-3 text-text-muted" },
    calc_open: { label: "Calc", cls: "bg-info/15 text-info" },
    user_created: { label: "Criado", cls: "bg-info/15 text-info" },
    user_deleted: { label: "Excluído", cls: "bg-destructive/15 text-destructive" },
    password_reset: { label: "Senha", cls: "bg-warning/15 text-warning" },
    user_activated: { label: "Ativado", cls: "bg-primary/15 text-primary" },
    user_deactivated: { label: "Desativado", cls: "bg-warning/15 text-warning" },
  };
  const m = map[event] ?? { label: event, cls: "bg-bg-elev-3 text-text-muted" };
  return (
    <span
      className={`shrink-0 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-1 rounded ${m.cls}`}
    >
      {m.label}
    </span>
  );
}

/* --------------------------------- HELPERS --------------------------------- */

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-bg-elev-1 p-6 shadow-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display font-bold text-lg mb-5">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ModalActions({
  onCancel,
  onSave,
  saving,
  saveLabel = "Salvar",
}: {
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  saveLabel?: string;
}) {
  return (
    <div className="mt-6 flex gap-2">
      <button
        onClick={onCancel}
        disabled={saving}
        className="flex-1 h-11 rounded-xl bg-bg-elev-3 text-foreground font-medium text-[13px] active:scale-95 transition"
      >
        Cancelar
      </button>
      <button
        onClick={onSave}
        disabled={saving}
        className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-display font-bold text-[13px] uppercase tracking-wider active:scale-95 transition disabled:opacity-60"
      >
        {saving ? "Salvando..." : saveLabel}
      </button>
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
