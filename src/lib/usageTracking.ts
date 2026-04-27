import { supabase } from "@/integrations/supabase/client";

// Throttle por aba: não regrava o mesmo (calc) em < 30s.
const lastSent: Record<string, number> = {};
const THROTTLE_MS = 30_000;

export async function trackCalcOpen(calcId: string, meta?: Record<string, unknown>) {
  const now = Date.now();
  if (lastSent[calcId] && now - lastSent[calcId] < THROTTLE_MS) return;
  lastSent[calcId] = now;

  try {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;
    if (!user) return;

    // Busca username do profile (cache simples)
    const username = (user.user_metadata?.username as string | undefined) ?? null;

    await supabase.from("access_logs").insert({
      user_id: user.id,
      username,
      event: "calc_open",
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
      metadata: { calc: calcId, ...(meta ?? {}) },
    });
  } catch {
    // silencioso — tracking não pode quebrar UX
  }
}
