// Edge function: admin-users
// Operações privilegiadas executadas server-side com service role.
// Sempre valida que o chamador é admin antes de qualquer ação.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.74.0";

const ALLOWED_ORIGINS = [
  "https://calculadoraracing.vercel.app",
  "https://calculadoraracing.lovable.app",
  "http://localhost:8080",
  "http://localhost:5173",
];
let corsHeaders: Record<string, string> = {};
function setCors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  corsHeaders = {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Vary": "Origin",
  };
}
const strongPassword = (p: unknown) =>
  typeof p === "string" && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(p);

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY")!;

const PSEUDO_DOMAIN = "calc.racing.local";
const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${PSEUDO_DOMAIN}`;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function logEvent(
  admin: any,
  params: {
    user_id: string | null;
    username: string | null;
    event: string;
    ip?: string | null;
    user_agent?: string | null;
    metadata?: Record<string, unknown>;
  }
) {
  await admin.from("access_logs").insert({
    user_id: params.user_id,
    username: params.username,
    event: params.event,
    ip_address: params.ip ?? null,
    user_agent: params.user_agent ?? null,
    metadata: params.metadata ?? null,
  });
}

Deno.serve(async (req) => {
  setCors(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Não autenticado" }, 401);

    // Cliente do usuário (valida JWT)
    const userClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) return json({ error: "Sessão inválida" }, 401);

    const callerId = userData.user.id;

    // Cliente admin (service role) — bypass RLS
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Verifica se é admin
    const { data: isAdminData } = await admin.rpc("has_role", {
      _user_id: callerId,
      _role: "admin",
    });
    if (!isAdminData) return json({ error: "Acesso negado" }, 403);
    const { data: callerProfile } = await admin
      .from("profiles").select("is_active,expires_at").eq("id", callerId).maybeSingle();
    if (!callerProfile?.is_active ||
        (callerProfile.expires_at && new Date(callerProfile.expires_at) < new Date())) {
      return json({ error: "Conta de administrador desativada ou expirada" }, 403);
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
      req.headers.get("cf-connecting-ip") ??
      null;
    const ua = req.headers.get("user-agent");

    const body = await req.json().catch(() => ({}));
    const action = body.action as string;

    switch (action) {
      case "create_user": {
        const { username, password, display_name, is_admin, expires_at } = body;
        if (!/^[a-z0-9._-]{2,40}$/.test(String(username ?? "").trim().toLowerCase()) || !strongPassword(password)) {
          return json({ error: "Usuário inválido ou senha fraca (8+, minúscula, maiúscula e número)" }, 400);
        }
        const { data, error } = await admin.auth.admin.createUser({
          email: usernameToEmail(username),
          password,
          email_confirm: true,
          user_metadata: {
            username: String(username).trim().toLowerCase(),
            display_name: display_name || username,
            is_admin: !!is_admin,
            expires_at: expires_at || "",
          },
        });
        if (error) return json({ error: error.message }, 400);
        // Trigger ignores metadata for role/validity; set them server-side.
        const cleanUsername = String(username).trim().toLowerCase();
        await admin.from("profiles").upsert({
          id: data.user!.id,
          username: cleanUsername,
          display_name: display_name || cleanUsername,
          is_active: true,
          expires_at: expires_at || null,
        });
        await admin.from("user_roles").upsert(
          { user_id: data.user!.id, role: is_admin ? "admin" : "user" },
          { onConflict: "user_id,role" },
        );
        await logEvent(admin, {
          user_id: data.user!.id,
          username,
          event: "user_created",
          ip,
          user_agent: ua,
          metadata: { by: callerId, is_admin: !!is_admin },
        });
        return json({ ok: true, user_id: data.user!.id });
      }

      case "reset_password": {
        const { user_id, new_password } = body;
        if (!user_id || !strongPassword(new_password)) {
          return json({ error: "Nova senha fraca (8+, minúscula, maiúscula e número)" }, 400);
        }
        const { error } = await admin.auth.admin.updateUserById(user_id, {
          password: new_password,
        });
        if (error) return json({ error: error.message }, 400);
        const { data: prof } = await admin
          .from("profiles")
          .select("username")
          .eq("id", user_id)
          .maybeSingle();
        await logEvent(admin, {
          user_id,
          username: prof?.username ?? null,
          event: "password_reset",
          ip,
          user_agent: ua,
          metadata: { by: callerId },
        });
        return json({ ok: true });
      }

      case "delete_user": {
        const { user_id } = body;
        if (!user_id) return json({ error: "user_id obrigatório" }, 400);
        if (user_id === callerId) {
          return json({ error: "Você não pode excluir a si mesmo" }, 400);
        }
        const { data: prof } = await admin
          .from("profiles")
          .select("username")
          .eq("id", user_id)
          .maybeSingle();
        const { error } = await admin.auth.admin.deleteUser(user_id);
        if (error) return json({ error: error.message }, 400);
        await logEvent(admin, {
          user_id: null,
          username: prof?.username ?? null,
          event: "user_deleted",
          ip,
          user_agent: ua,
          metadata: { by: callerId, deleted_user_id: user_id },
        });
        return json({ ok: true });
      }

      case "set_active": {
        const { user_id, is_active } = body;
        const { error } = await admin
          .from("profiles")
          .update({ is_active: !!is_active })
          .eq("id", user_id);
        if (error) return json({ error: error.message }, 400);
        const { data: prof } = await admin
          .from("profiles")
          .select("username")
          .eq("id", user_id)
          .maybeSingle();
        await logEvent(admin, {
          user_id,
          username: prof?.username ?? null,
          event: is_active ? "user_activated" : "user_deactivated",
          ip,
          user_agent: ua,
          metadata: { by: callerId },
        });
        return json({ ok: true });
      }

      default:
        return json({ error: "Ação desconhecida" }, 400);
    }
  } catch (e) {
    console.error("admin-users error", e);
    return json({ error: (e as Error).message ?? "Erro interno" }, 500);
  }
});
