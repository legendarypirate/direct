import { read, write } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

const FIELDS = ['name', 'route', 'status', 'lateBy', 'doneTons', 'totalTons', 'start', 'deadline', 'about', 'contract', 'received'] as const;

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const db = read();
  const p = db.transport.projects.find((x) => x.id === params.id);
  if (!p) return json({ error: 'Төсөл олдсонгүй' }, 404);
  const b = await req.json();
  for (const f of FIELDS) {
    if (b[f] === undefined) continue;
    const isNum = ['doneTons', 'totalTons', 'contract', 'received'].includes(f);
    (p as unknown as Record<string, unknown>)[f] = isNum ? Number(b[f]) : String(b[f]);
  }
  write(db);
  return json(p);
}
