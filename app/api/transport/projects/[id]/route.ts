import { read } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// One project: about, 4 stages (each a quarter of the tonnage), money and its trucks.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const db = read();
  const p = db.transport.projects.find((x) => x.id === params.id);
  if (!p) return json({ error: 'Төсөл олдсонгүй' }, 404);
  const stage = p.totalTons / 4;
  const steps = [1, 2, 3, 4].map((i) => {
    const target = Math.round(stage * i);
    const state = p.doneTons >= target ? 'done' : p.doneTons >= stage * (i - 1) ? 'now' : 'next';
    return { name: `${i}-р үе · ${target.toLocaleString('en-US')} тн`, state };
  });
  const today = new Date(db.today);
  const daysLeft = Math.max(0, Math.round((new Date(p.deadline).getTime() - today.getTime()) / 86400000));
  const trucks = db.transport.trucks.filter((x) => x.project === p.id).map((x) => ({ plate: x.plate, status: x.status }));
  return json({ ...p, daysLeft, steps, trucks });
}
