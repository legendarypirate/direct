import { read } from '@/lib/db';
import { json, sevenDays } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// 7 days of income for a group (all sources), ending on ?end=YYYY-MM-DD (default: today).
// Groups: tsagaan-restaurant, burhantin, transport-income
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const db = read();
  const data = sevenDays(db, params.id, new URL(req.url).searchParams.get('end'));
  if (!data) return json({ error: 'Олдсонгүй' }, 404);
  return json(data);
}
