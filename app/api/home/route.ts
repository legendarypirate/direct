import { read } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = read();
  return json({ today: db.today, companies: db.companies });
}
