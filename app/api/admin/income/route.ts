import { read, write } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = read();
  return json({ groups: db.groups, entries: [...db.dailyIncome].sort((a, b) => b.date.localeCompare(a.date)) });
}

// Add or replace one day's income: { group, source, date: 'YYYY-MM-DD', amount: number (₮) }
export async function POST(req: Request) {
  const db = read();
  const b = await req.json();
  const g = db.groups[b.group];
  if (!g || !g.sources.some((s) => s.id === b.source)) return json({ error: 'Буруу эх үүсвэр' }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) return json({ error: 'Огноо буруу' }, 400);
  const amount = Number(b.amount);
  if (!Number.isFinite(amount) || amount < 0) return json({ error: 'Дүн буруу' }, 400);
  db.dailyIncome = db.dailyIncome.filter((e) => !(e.group === b.group && e.source === b.source && e.date === b.date));
  db.dailyIncome.push({ group: b.group, source: b.source, date: b.date, amount });
  write(db);
  return json({ ok: true });
}

export async function DELETE(req: Request) {
  const db = read();
  const b = await req.json();
  db.dailyIncome = db.dailyIncome.filter((e) => !(e.group === b.group && e.source === b.source && e.date === b.date));
  write(db);
  return json({ ok: true });
}
