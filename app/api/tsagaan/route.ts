import { read } from '@/lib/db';
import { json, sevenDays } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// Tsagaan had Uilchilgee: its units (Ресторан, Дэлгүүр) with this week's income.
export async function GET() {
  const db = read();
  return json({
    name: db.companies.find((c) => c.id === 'tsagaan')?.name,
    units: db.tsagaanUnits.map((u) => ({ ...u, weekTotal: u.group ? sevenDays(db, u.group, null)?.total ?? null : null })),
  });
}
