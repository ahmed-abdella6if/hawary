"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const NAVY = "#0d2e3f";
const STATUS_COLORS: Record<string, string> = { new: "#2a6fdb", contacted: "#b7791f", in_progress: "#3f7690", completed: "#0b9e1a", cancelled: "#c4342d" };

export function LeadsOverTime({ data }: { data: { day: string; count: number }[] }) {
  return (
    <div className="h-72" dir="ltr">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={NAVY} stopOpacity={0.25} />
              <stop offset="100%" stopColor={NAVY} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e3ecf0" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#557080" }} tickFormatter={(d: string) => d.slice(5)} tickLine={false} axisLine={false} minTickGap={20} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#557080" }} tickLine={false} axisLine={false} />
          <Tooltip labelFormatter={(d) => String(d)} formatter={(v) => [v as number, "طلبات"]} contentStyle={{ border: "1px solid #dbe3e6", borderRadius: 0, fontSize: 12 }} />
          <Area type="monotone" dataKey="count" stroke={NAVY} strokeWidth={2} fill="url(#lg)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonut({ data }: { data: { key: string; label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-48 w-48 shrink-0" dir="ltr">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={total ? data : [{ key: "empty", label: "", value: 1 }]} dataKey="value" innerRadius={58} outerRadius={84} paddingAngle={total ? 2 : 0} stroke="none">
              {(total ? data : [{ key: "empty" }]).map((d) => (
                <Cell key={d.key} fill={STATUS_COLORS[d.key] ?? "#e3ecf0"} />
              ))}
            </Pie>
            {total > 0 && <Tooltip formatter={(v, _n, p) => [v as number, (p.payload as { label: string }).label]} contentStyle={{ borderRadius: 0, fontSize: 12 }} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display-latin text-3xl font-black">{total}</span>
          <span className="text-xs text-muted">إجمالي</span>
        </div>
      </div>
      <ul className="grid w-full gap-2 text-sm">
        {data.map((d) => (
          <li key={d.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5" style={{ background: STATUS_COLORS[d.key] }} /> {d.label}
            </span>
            <span className="font-semibold">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TypeBars({ data }: { data: { label: string; value: number }[] }) {
  return (
    <div className="h-56" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
          <XAxis type="number" allowDecimals={false} hide />
          <YAxis type="category" dataKey="label" width={110} tick={{ fontSize: 12, fill: NAVY }} tickLine={false} axisLine={false} orientation="right" />
          <Tooltip formatter={(v) => [v as number, "طلبات"]} cursor={{ fill: "#f1f6f8" }} contentStyle={{ borderRadius: 0, fontSize: 12 }} />
          <Bar dataKey="value" fill={NAVY} barSize={18} radius={[0, 0, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
