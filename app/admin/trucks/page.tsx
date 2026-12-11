'use client';
import { useEffect, useState } from 'react';
import { mnt } from '@/lib/format';

type Truck = { plate: string; project: string; status: string; income: number; columns: Record<string, number> };
type Project = { id: string; name: string };

export default function TrucksAdmin() {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setTrucks(await (await fetch('/api/admin/trucks')).json());
    setProjects((await (await fetch('/api/transport/projects')).json()).projects);
  };
  useEffect(() => { load(); }, []);

  const upload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await fetch('/api/admin/trucks', { method: 'POST', body: new FormData(e.currentTarget) });
    const data = await res.json();
    setBusy(false);
    setMsg(res.ok ? { ok: true, text: `${data.trucks} машин орууллаа` } : { ok: false, text: data.error });
    if (res.ok) load();
  };

  const patch = async (plate: string, body: object) => {
    await fetch('/api/admin/trucks/' + encodeURIComponent(plate), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    load();
  };

  const cost = (t: Truck) => Object.values(t.columns).reduce((a, b) => a + b, 0);

  return (
    <main>
      <h1>Машинууд</h1>
      <form className="card" onSubmit={upload}>
        <h2>Excel оруулах</h2>
        <p className="muted">"Хосолсон тээвэр" маягийн Excel: машин бүр нэг мөр, гарчиг нь Машины номер, Тээврийн хөлс, Шатахуун, Зам, Сэлбэг ... Рейс т/хөлс. Хуучин машины төсөл, төлөв хадгалагдана.</p>
        <div className="row">
          <label>Excel файл<input type="file" name="file" accept=".xlsx" required /></label>
          <label>Эхлэх огноо<input type="date" name="from" /></label>
          <label>Дуусах огноо<input type="date" name="to" /></label>
          <button type="submit" disabled={busy}>{busy ? 'Уншиж байна…' : 'Оруулах'}</button>
        </div>
        {msg && <p className={msg.ok ? 'ok' : 'err'} role="status">{msg.text}</p>}
      </form>
      <div className="card scroll">
        <table>
          <thead><tr><th>Машин</th><th className="num">Орлого</th><th className="num">Зардал</th><th className="num">Ашиг</th><th>Төсөл</th><th>Төлөв</th></tr></thead>
          <tbody>
            {trucks.map((t) => (
              <tr key={t.plate}>
                <td><b>{t.plate}</b></td>
                <td className="num">{mnt(t.income)}</td>
                <td className="num">{mnt(cost(t))}</td>
                <td className="num">{mnt(t.income - cost(t))}</td>
                <td>
                  <select aria-label={`${t.plate} төсөл`} value={t.project} onChange={(e) => patch(t.plate, { project: e.target.value })}>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    <option value="none">Төсөлгүй</option>
                  </select>
                </td>
                <td>
                  <select aria-label={`${t.plate} төлөв`} value={t.status} onChange={(e) => patch(t.plate, { status: e.target.value })}>
                    <option value="work">Ажиллаж байгаа</option>
                    <option value="idle">Зогсож байгаа</option>
                    <option value="repair">Засварт</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
