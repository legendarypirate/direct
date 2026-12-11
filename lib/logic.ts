import { DB, Truck } from './db';

export const PROJECT_NONE = 'none';
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export const truckCost = (t: Truck) => sum(Object.values(t.columns));
export const truckProfit = (t: Truck) => t.income - truckCost(t);

export function groupAmount(db: DB, t: Truck, groupId: string) {
  const g = db.transport.costGroups.find((x) => x.id === groupId);
  if (!g) return 0;
  return sum(g.columns.map((c) => t.columns[c] || 0));
}

// ---------- Dates ----------
export function parseDate(s: string | null | undefined, fallback: string): Date {
  const v = s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : fallback;
  const [y, m, d] = v.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export const iso = (d: Date) => d.toISOString().slice(0, 10);
const DAY = 86400000;
const WD_SHORT = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
const WD_FULL = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

// ---------- Daily income series ----------
// Real entries (from the admin) win. Days without an entry get a demo value
// built from the source's weekday pattern, so the app always has 7 bars.
const FACTORS = [1, 0.93, 1.06, 0.89, 0.97, 1.02];
function demoValue(base: number[], daysBeforeToday: number, weekday: number, k: number) {
  const idx = (weekday + 1) % 7; // base[] starts on Saturday
  const wk = Math.floor(Math.max(0, daysBeforeToday) / 7);
  const noise = (((daysBeforeToday * 7 + wk * 3 + k) % 5) - 2) * 0.04 * (wk ? 1 : 0);
  return Math.max(0.2, Math.round(base[idx] * (FACTORS[wk % 6] + noise) * 10) / 10) * 1_000_000;
}

export function sevenDays(db: DB, groupId: string, endStr: string | null) {
  const g = db.groups[groupId];
  if (!g) return null;
  const today = parseDate(db.today, db.today);
  let end = parseDate(endStr, db.today);
  if (end > today) end = today;
  const days = Array.from({ length: 7 }, (_, i) => new Date(end.getTime() - (6 - i) * DAY));
  const series = g.sources.map((s, k) => ({
    id: s.id, name: s.name, color: s.color,
    values: days.map((d) => {
      const entry = db.dailyIncome.find((e) => e.group === groupId && e.source === s.id && e.date === iso(d));
      if (entry) return entry.amount;
      const before = Math.round((today.getTime() - d.getTime()) / DAY);
      return demoValue(s.base, before, d.getUTCDay(), k);
    }),
  }));
  const isToday = (d: Date) => iso(d) === iso(today);
  return {
    id: groupId, title: g.title, subtitle: g.subtitle,
    today: iso(today), start: iso(days[0]), end: iso(end), isCurrent: isToday(end),
    days: days.map((d) => ({
      date: iso(d),
      label: isToday(d) ? 'Өнөө' : WD_SHORT[d.getUTCDay()],
      fullLabel: isToday(d) ? 'Өнөөдөр' : `${WD_FULL[d.getUTCDay()]} (${d.getUTCMonth() + 1}/${d.getUTCDate()})`,
    })),
    sources: series.map((s) => ({ ...s, total: sum(s.values) })),
    totals: days.map((_, i) => sum(series.map((s) => s.values[i]))),
    total: sum(series.map((s) => sum(s.values))),
  };
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' },
  });
}
