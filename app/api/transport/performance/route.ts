import { read } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// Truck status today: working / parked / in repair.
export async function GET() {
  const db = read();
  const trucks = db.transport.trucks;
  const count = (s: string) => trucks.filter((x) => x.status === s).length;
  const order = { work: 0, idle: 1, repair: 2 } as const;
  return json({
    date: db.today,
    total: trucks.length,
    counts: { work: count('work'), idle: count('idle'), repair: count('repair') },
    cells: [...trucks].sort((a, b) => order[a.status] - order[b.status]).map((x) => x.status),
    repair: trucks.filter((x) => x.status === 'repair').map((x) => ({ plate: x.plate })),
  });
}
