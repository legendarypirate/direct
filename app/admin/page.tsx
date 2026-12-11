import { read } from '@/lib/db';
import { sum, truckCost } from '@/lib/logic';
import { short } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default function AdminHome() {
  const db = read();
  const t = db.transport;
  const income = sum(t.trucks.map((x) => x.income));
  const cost = sum(t.trucks.map(truckCost));
  return (
    <main>
      <h1>Ерөнхий</h1>
      <div className="grid">
        <div className="card"><div className="muted">Машин</div><div className="big">{t.trucks.length}</div></div>
        <div className="card"><div className="muted">Тээврийн орлого</div><div className="big">{short(income)}</div></div>
        <div className="card"><div className="muted">Тээврийн ашиг</div><div className="big">{short(income - cost)}</div></div>
        <div className="card"><div className="muted">Төсөл</div><div className="big">{t.projects.length}</div></div>
        <div className="card"><div className="muted">Оруулсан өдрийн орлого</div><div className="big">{db.dailyIncome.length}</div></div>
      </div>
      <div className="card">
        <h2>Апп-ын API</h2>
        <p className="muted">Flutter апп эдгээр хаягаас мэдээлэл авна.</p>
        <ul>
          {['/api/home', '/api/transport', '/api/transport/trucks', '/api/transport/fuel', '/api/transport/performance',
            '/api/transport/projects', '/api/tsagaan', '/api/groups/tsagaan-restaurant', '/api/groups/burhantin',
            '/api/groups/transport-income'].map((u) => <li key={u}><a href={u}>{u}</a></li>)}
        </ul>
        <form action="/api/admin/reset" method="post">
          <button className="ghost" type="submit">Жишээ өгөгдлийг сэргээх</button>
        </form>
      </div>
    </main>
  );
}
