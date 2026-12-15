import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
const PSEUDO_DOMAIN = "calc.racing.local";
const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${PSEUDO_DOMAIN}`;

// Identificador único desta aba/sessão de navegador.
// Persiste em sessionStorage para sobreviver a F5, mas é único por aba.
const SESSION_TAG_KEY = "calculadoraRacing.sessionTag.v1";
function getOrCreateSessionTag(): string {
  if (typeof window === "undefined") return crypto.randomUUID();
  let tag = sessionStorage.getItem(SESSION_TAG_KEY);
  if (!tag) {
    tag = crypto.randomUUID();
    sessionStorage.setItem(SESSION_TAG_KEY, tag);
  }
  return tag;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const sessionPollRef = useRef<number | null>(null);
  const myTagRef = useRef<string>(getOrCreateSessionTag());
  const evictedRef = useRef(false);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const loadUserData = async (uid: string) => {
    const [profileRes, rolesRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
    ]);
    setProfile((profileRes.data as Profile | null) ?? null);
    setIsAdmin(!!rolesRes.data?.some((r) => r.role === "admin"));
  };

  // Verifica se o session_id no banco ainda é o desta aba.
  // Se não for, significa que outra aba/dispositivo logou — desloga esta.
  // Admins são isentos: podem logar em múltiplos dispositivos/navegadores.
  const checkSessionOwnership = async (uid: string) => {
    if (evictedRef.current) return;
    // Validade vale para sessão já aberta também, inclusive admin.
    const { data: validity } = await supabase
      .from("profiles")
      .select("is_active,expires_at")
      .eq("id", uid)
      .maybeSingle();
    if (validity && (!validity.is_active || (validity.expires_at && new Date(validity.expires_at) < new Date()))) {
      evictedRef.current = true;
      toast.error("Acesso encerrado", {
        description: validity.is_active ? "Sua conta expirou. Contate o administrador." : "Sua conta foi desativada. Contate o administrador.",
      });
      await supabase.auth.signOut();
      return;
    }
    // Verifica se é admin — se for, não aplica restrição de sessão única
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", uid);
    const userIsAdmin = !!roleData?.some((r) => r.role === "admin");
    if (userIsAdmin) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("session_id")
      .eq("id", uid)
      .maybeSingle();
    if (error || !data) return;
    if (data.session_id && data.session_id !== myTagRef.current) {
      evictedRef.current = true;
      toast.error("Você foi desconectado", {
        description: "Sua conta foi acessada em outro dispositivo.",
      });
      await supabase.auth.signOut();
    }
  };

  const startSessionPolling = (uid: string) => {
    stopSessionPolling();
    sessionPollRef.current = window.setInterval(() => {
      checkSessionOwnership(uid);
    }, 15000); // a cada 15s
  };
  const stopSessionPolling = () => {
    if (sessionPollRef.current !== null) {
      window.clearInterval(sessionPollRef.current);
      sessionPollRef.current = null;
    }
  };

  useEffect(() => {
    // Listener PRIMEIRO, depois getSession (recomendação Supabase)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        const uid = sess.user.id;
        // defer pra evitar deadlock dentro do callback
        setTimeout(() => {
          loadUserData(uid);
          checkSessionOwnership(uid);
          startSessionPolling(uid);
        }, 0);
      } else {
        setProfile(null);
        setIsAdmin(false);
        stopSessionPolling();
      }
    });

    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        const uid = data.session.user.id;
        await loadUserData(uid);
        checkSessionOwnership(uid);
        startSessionPolling(uid);
      }
      setLoading(false);
    });

    // Quando volta a focar a aba, revalida imediatamente
    const onFocus = () => {
      const uid = userRef.current?.id;
      if (uid) checkSessionOwnership(uid);
    };
    window.addEventListener("focus", onFocus);

    return () => {
      sub.subscription.unsubscribe();
      stopSessionPolling();
      window.removeEventListener("focus", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // Verifica se este usuário é admin — admins não disputam sessão única
    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);
    const userIsAdmin = !!roleRows?.some((r) => r.role === "admin");

    // Marca esta aba como a sessão "vencedora": qualquer outra fica órfã
    evictedRef.current = false;
    myTagRef.current = crypto.randomUUID();
    sessionStorage.setItem(SESSION_TAG_KEY, myTagRef.current);
    await supabase
      .from("profiles")
      .update({
        last_login_at: new Date().toISOString(),
        // Admin não sobrescreve session_id, permitindo múltiplos logins simultâneos
        ...(userIsAdmin ? {} : { session_id: myTagRef.current }),
      })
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
      // Só limpa session_id se ainda for desta aba (não derrubar outra que entrou)
      await supabase
        .from("profiles")
        .update({ session_id: null })
        .eq("id", user.id)
        .eq("session_id", myTagRef.current);
    }
    stopSessionPolling();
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
