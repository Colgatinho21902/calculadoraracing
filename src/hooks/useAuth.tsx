import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  is_active: boolean;
  expires_at: string | null;
  last_login_at: string | null;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Convertemos "usuário" em pseudo-email interno para satisfazer o auth do backend.
// O usuário nunca vê esse email; ele só digita usuário + senha.
const PSEUDO_DOMAIN = "calc.racing.local";
const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${PSEUDO_DOMAIN}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserData = async (uid: string) => {
    const [profileRes, rolesRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
    ]);
    setProfile((profileRes.data as Profile | null) ?? null);
    setIsAdmin(!!rolesRes.data?.some((r) => r.role === "admin"));
  };

  useEffect(() => {
    // Listener PRIMEIRO, depois getSession (recomendação Supabase)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        // defer pra evitar deadlock dentro do callback
        setTimeout(() => loadUserData(sess.user.id), 0);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) loadUserData(data.session.user.id);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn: AuthContextValue["signIn"] = async (username, password) => {
    if (!username.trim() || !password) {
      return { error: "Preencha usuário e senha." };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });
    if (error) {
      return { error: "Usuário ou senha inválidos." };
    }
    // Verifica se a conta está ativa e dentro da validade
    const { data: prof } = await supabase
      .from("profiles")
      .select("is_active,expires_at")
      .eq("id", data.user.id)
      .maybeSingle();
    if (!prof) {
      await supabase.auth.signOut();
      return { error: "Perfil não encontrado. Contate o administrador." };
    }
    if (!prof.is_active) {
      await supabase.auth.signOut();
      return { error: "Conta desativada. Contate o administrador." };
    }
    if (prof.expires_at && new Date(prof.expires_at) < new Date()) {
      await supabase.auth.signOut();
      return { error: "Conta expirada. Contate o administrador." };
    }
    // Atualiza último acesso (silencioso) e registra log
    await supabase
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", data.user.id);
    await supabase.from("access_logs").insert({
      user_id: data.user.id,
      username: username.trim().toLowerCase(),
      event: "login",
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    });
    return { error: null };
  };

  const signOut = async () => {
    if (user) {
      await supabase.from("access_logs").insert({
        user_id: user.id,
        username: profile?.username ?? null,
        event: "logout",
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
      });
    }
    await supabase.auth.signOut();
  };

  const refreshProfile = async () => {
    if (user) await loadUserData(user.id);
  };

  return (
    <AuthContext.Provider
      value={{ session, user, profile, isAdmin, loading, signIn, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}

export { usernameToEmail };
