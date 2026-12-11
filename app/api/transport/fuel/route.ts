import { read } from '@/lib/db';
import { json, sum, groupAmount } from '@/lib/logic';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = read();
  const trucks = db.transport.trucks;
  const fuel = trucks.map((x) => ({ plate: x.plate, amount: groupAmount(db, x, 'fuel') }));
  const total = sum(fuel.map((x) => x.amount));
  const income = sum(trucks.map((x) => x.income));
  return json({
    period: db.transport.period,
    total, average: total / trucks.length, truckCount: trucks.length,
    per100: income ? Math.round((total / income) * 100) : 0,
    top: [...fuel].sort((a, b) => b.amount - a.amount).slice(0, 5),
  });
}
