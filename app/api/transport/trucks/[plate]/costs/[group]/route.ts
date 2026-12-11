import { read } from '@/lib/db';
import { json, groupAmount, sum } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// One cost group of one truck, compared with the other trucks.
export async function GET(_req: Request, { params }: { params: { plate: string; group: string } }) {
  const db = read();
  const plate = decodeURIComponent(params.plate);
  const truck = db.transport.trucks.find((x) => x.plate === plate);
  const g = db.transport.costGroups.find((x) => x.id === params.group);
  if (!truck || !g) return json({ error: 'Олдсонгүй' }, 404);
  const amount = groupAmount(db, truck, g.id);
  const all = db.transport.trucks.map((x) => ({ plate: x.plate, amount: groupAmount(db, x, g.id) }));
  const average = sum(all.map((x) => x.amount)) / all.length;
  const max = all.reduce((a, b) => (b.amount > a.amount ? b : a));
  return json({
    plate, period: db.transport.period, group: { id: g.id, name: g.name },
    amount, income: truck.income,
    per100: truck.income ? Math.round((amount / truck.income) * 100) : 0,
    columns: g.columns.map((c) => ({ name: c, amount: truck.columns[c] || 0 })).filter((c) => c.amount > 0),
    compare: { thisTruck: amount, average, max },
    belowAverage: amount <= average,
  });
}
