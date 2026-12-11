import { read, write } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// Change a truck's project or status: { project?: string, status?: 'work'|'idle'|'repair' }
export async function PATCH(req: Request, { params }: { params: { plate: string } }) {
  const db = read();
  const plate = decodeURIComponent(params.plate);
  const t = db.transport.trucks.find((x) => x.plate === plate);
  if (!t) return json({ error: 'Машин олдсонгүй' }, 404);
  const body = await req.json();
  if (typeof body.project === 'string') t.project = body.project;
  if (['work', 'idle', 'repair'].includes(body.status)) t.status = body.status;
  write(db);
  return json(t);
}
