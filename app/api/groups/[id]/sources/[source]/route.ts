import { read } from '@/lib/db';
import { json, sevenDays } from '@/lib/logic';

export const dynamic = 'force-dynamic';

// 7 days of income for one source of a group (e.g. A food, Караоке).
export async function GET(req: Request, { params }: { params: { id: string; source: string } }) {
  const db = read();
  const data = sevenDays(db, params.id, new URL(req.url).searchParams.get('end'));
  const s = data?.sources.find((x) => x.id === params.source);
  if (!data || !s) return json({ error: 'Олдсонгүй' }, 404);
  const max = Math.max(...s.values), min = Math.min(...s.values);
  return json({
    group: { id: data.id, title: data.title }, id: s.id, name: s.name, color: s.color,
    today: data.today, start: data.start, end: data.end, isCurrent: data.isCurrent, days: data.days,
    values: s.values, total: s.total, average: s.total / 7, last: s.values[6],
    best: { index: s.values.indexOf(max), value: max }, worst: { index: s.values.indexOf(min), value: min },
  });
}
