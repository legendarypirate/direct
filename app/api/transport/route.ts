import { read } from '@/lib/db';
import { json, sum, truckCost, PROJECT_NONE } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// Transport company overview: income split into cost + profit, and the menu.
export async function GET() {
  const db = read();
  const t = db.transport;
  const income = sum(t.trucks.map((x) => x.income));
  const cost = sum(t.trucks.map(truckCost));
  return json({
    name: db.companies.find((c) => c.id === 'transport')?.name ?? 'Тээврийн компани',
    period: t.period,
    income, cost, profit: income - cost,
    truckCount: t.trucks.length,
    projectCount: t.projects.length,
    trucksInProjects: t.trucks.filter((x) => x.project !== PROJECT_NONE).length,
  });
}
