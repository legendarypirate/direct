import { read } from '@/lib/db';
import { json } from '@/lib/logic';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = read();
  const t = db.transport;
  const projects = t.projects.map((p) => ({
    id: p.id, name: p.name, route: p.route, status: p.status, deadline: p.deadline,
    progress: p.totalTons ? p.doneTons / p.totalTons : 0,
    trucks: t.trucks.filter((x) => x.project === p.id).length,
  }));
  return json({
    count: projects.length,
    trucks: projects.reduce((a, p) => a + p.trucks, 0),
    ontime: projects.filter((p) => p.status === 'ontime').length,
    late: projects.filter((p) => p.status === 'late').length,
    projects,
  });
}
