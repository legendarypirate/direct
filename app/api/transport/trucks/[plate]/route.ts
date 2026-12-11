import { read } from '@/lib/db';
import { json, truckCost, groupAmount } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// One truck: income, cost, profit and the cost groups (Шатахуун, Рейс т/хөлс, Сэлбэг, ...).
export async function GET(_req: Request, { params }: { params: { plate: string } }) {
  const db = read();
  const plate = decodeURIComponent(params.plate);
  const truck = db.transport.trucks.find((x) => x.plate === plate);
  if (!truck) return json({ error: 'Машин олдсонгүй' }, 404);
  const cost = truckCost(truck);
  const groups = db.transport.costGroups
    .map((g) => ({ id: g.id, name: g.name, amount: groupAmount(db, truck, g.id) }))
    .filter((g) => g.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  return json({ plate, period: db.transport.period, income: truck.income, cost, profit: truck.income - cost, status: truck.status, project: truck.project, groups });
}
