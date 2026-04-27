import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, Users, Calculator, TrendingUp } from "lucide-react";

type LogRow = {
  id: string;
  user_id: string | null;
  username: string | null;
  event: string;
  created_at: string;
  metadata: { calc?: string; title?: string } | null;
};

type Range = 7 | 30 | 90;

export function UsagePanel() {
  const [range, setRange] = useState<Range>(30);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loginLogs, setLoginLogs] = useState<LogRow[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const since = new Date(Date.now() - range * 86400_000).toISOString();
      const [{ data: calcs }, { data: logins }] = await Promise.all([
        supabase
          .from("access_logs")
          .select("id,user_id,username,event,created_at,metadata")
          .eq("event", "calc_open")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(5000),
        supabase
          .from("access_logs")
          .select("id,user_id,username,event,created_at,metadata")
          .eq("event", "login")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(5000),
      ]);
      setLogs((calcs as LogRow[]) ?? []);
      setLoginLogs((logins as LogRow[]) ?? []);
      setLoading(false);
    };
    load();
  }, [range]);

  const stats = useMemo(() => {
    const totalCalcs = logs.length;
    const totalLogins = loginLogs.length;
    const activeUsers = new Set(loginLogs.map((l) => l.user_id).filter(Boolean)).size;

    const byUser = new Map<string, number>();
    for (const l of logs) {
      const k = l.username ?? l.user_id ?? "—";
      byUser.set(k, (byUser.get(k) ?? 0) + 1);
    }
    const topUsers = [...byUser.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const byCalc = new Map<string, number>();
    for (const l of logs) {
      const k = (l.metadata?.title as string) || (l.metadata?.calc as string) || "—";
      byCalc.set(k, (byCalc.get(k) ?? 0) + 1);
    }
    const topCalcs = [...byCalc.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    // série diária
    const days: { label: string; key: string }[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400_000);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) });
    }
    const dailyMap = new Map<string, number>();
    for (const l of logs) {
      const k = l.created_at.slice(0, 10);
      dailyMap.set(k, (dailyMap.get(k) ?? 0) + 1);
    }
    const daily = days.map((d) => ({ ...d, count: dailyMap.get(d.key) ?? 0 }));
    const maxDaily = Math.max(1, ...daily.map((d) => d.count));

    return { totalCalcs, totalLogins, activeUsers, topUsers, topCalcs, daily, maxDaily };
  }, [logs, loginLogs, range]);

  return (
    <>
      <div className="flex items-center justify-between mb-4 gap-3">
        <div className="flex gap-1 p-1 rounded-xl bg-bg-elev-1">
          {([7, 30, 90] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 h-9 rounded-lg text-[12px] font-mono uppercase tracking-wider transition ${
                range === r
                  ? "bg-primary text-primary-foreground"
                  : "text-text-muted hover:text-foreground"
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-text-dim">Carregando...</div>
      ) : (
        <div className="space-y-5">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-2">
            <Kpi icon={Users} label="Usuários ativos" value={stats.activeUsers} />
            <Kpi icon={Calculator} label="Cálculos abertos" value={stats.totalCalcs} />
            <Kpi icon={TrendingUp} label="Logins" value={stats.totalLogins} />
          </div>

          {/* Daily chart */}
          <Card title="Atividade diária" icon={BarChart3}>
            {stats.daily.every((d) => d.count === 0) ? (
              <div className="text-center py-6 text-text-dim text-sm">
                Sem dados no período.
              </div>
            ) : (
              <div className="flex items-end gap-1 h-32 mt-2">
                {stats.daily.map((d) => (
                  <div
                    key={d.key}
                    className="flex-1 flex flex-col items-center justify-end gap-1 group"
                    title={`${d.label}: ${d.count}`}
                  >
                    <div
                      className="w-full rounded-t bg-primary/70 group-hover:bg-primary transition-colors"
                      style={{ height: `${(d.count / stats.maxDaily) * 100}%`, minHeight: d.count ? 2 : 0 }}
                    />
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 flex justify-between text-[9px] font-mono text-text-dim">
              <span>{stats.daily[0]?.label}</span>
              <span>{stats.daily[stats.daily.length - 1]?.label}</span>
            </div>
          </Card>

          {/* Top users */}
          <Card title="Usuários mais ativos" icon={Users}>
            {stats.topUsers.length === 0 ? (
              <Empty />
            ) : (
              <ul className="space-y-1.5">
                {stats.topUsers.map(([name, count]) => (
                  <BarRow key={name} label={name} value={count} max={stats.topUsers[0][1]} />
                ))}
              </ul>
            )}
          </Card>

          {/* Top calcs */}
          <Card title="Calculadoras mais usadas" icon={Calculator}>
            {stats.topCalcs.length === 0 ? (
              <Empty />
            ) : (
              <ul className="space-y-1.5">
                {stats.topCalcs.map(([name, count]) => (
                  <BarRow key={name} label={name} value={count} max={stats.topCalcs[0][1]} />
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl bg-bg-elev-1 p-3">
      <Icon className="size-4 text-primary mb-1.5" />
      <div className="font-display font-bold text-2xl text-foreground leading-none">
        {value}
      </div>
      <div className="mt-1 text-[10px] font-mono uppercase tracking-wider text-text-dim">
        {label}
      </div>
    </div>
  );
}

function Card({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Users;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-bg-elev-1 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="size-4 text-text-muted" />
        <h3 className="font-display font-bold text-[13px] uppercase tracking-wider text-foreground">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

function BarRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <li className="relative">
      <div className="relative h-8 rounded-md bg-bg-elev-3 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-primary/25"
          style={{ width: `${pct}%` }}
        />
        <div className="relative flex items-center justify-between h-full px-2.5">
          <span className="text-[12px] text-foreground truncate">{label}</span>
          <span className="text-[11px] font-mono font-bold text-primary shrink-0 ml-2">
            {value}
          </span>
        </div>
      </div>
    </li>
  );
}

function Empty() {
  return <div className="text-center py-4 text-text-dim text-sm">Sem dados.</div>;
}
