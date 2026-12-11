import { read } from '@/lib/db';
import { json, truckProfit, PROJECT_NONE } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// Truck list, sorted by profit. ?project=coal|cement|...|none filters it.
export async function GET(req: Request) {
  const db = read();
  const t = db.transport;
  const project = new URL(req.url).searchParams.get('project') || 'all';
  const short: Record<string, string> = {};
  t.projects.forEach((p) => (short[p.id] = p.name.split(' ')[0]));
  const filters = [
    { id: 'all', name: 'Бүгд', count: t.trucks.length },
    ...t.projects.map((p) => ({ id: p.id, name: short[p.id], fullName: p.name, count: t.trucks.filter((x) => x.project === p.id).length })),
    { id: PROJECT_NONE, name: 'Төсөлгүй', count: t.trucks.filter((x) => x.project === PROJECT_NONE).length },
  ];
  const trucks = t.trucks
    .filter((x) => project === 'all' || x.project === project)
    .map((x) => ({ plate: x.plate, profit: truckProfit(x), project: x.project, status: x.status }))
    .sort((a, b) => b.profit - a.profit);
  return json({ period: t.period, selected: project, filters, trucks });
}
