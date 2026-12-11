'use client';
import { useEffect, useState } from 'react';

type P = { id: string; name: string; route: string; status: string; lateBy?: string; doneTons: number; totalTons: number;
  start: string; deadline: string; about: string; contract: number; received: number };

export default function ProjectsAdmin() {
  const [list, setList] = useState<P[]>([]);
  const [saved, setSaved] = useState('');

  const load = async () => {
    const ids: { id: string }[] = (await (await fetch('/api/transport/projects')).json()).projects;
    setList(await Promise.all(ids.map(async (p) => (await fetch('/api/transport/projects/' + p.id)).json())));
  };
  useEffect(() => { load(); }, []);

  const set = (i: number, k: keyof P, v: string) => setList((l) => l.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const save = async (p: P) => {
    await fetch('/api/admin/projects/' + p.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
    setSaved(p.id); setTimeout(() => setSaved(''), 2500);
  };

  return (
    <main>
      <h1>Төслүүд</h1>
      {list.map((p, i) => (
        <form key={p.id} className="card" onSubmit={(e) => { e.preventDefault(); save(p); }}>
          <h2>{p.name}</h2>
          <div className="grid">
            <label>Нэр<input value={p.name} onChange={(e) => set(i, 'name', e.target.value)} /></label>
            <label>Чиглэл<input value={p.route} onChange={(e) => set(i, 'route', e.target.value)} /></label>
            <label>Төлөв
              <select value={p.status} onChange={(e) => set(i, 'status', e.target.value)}>
                <option value="ontime">Хугацаандаа</option><option value="late">Хоцорсон</option>
              </select>
            </label>
            <label>Хоцролт (жишээ: 2 долоо хоног)<input value={p.lateBy ?? ''} onChange={(e) => set(i, 'lateBy', e.target.value)} /></label>
            <label>Тээсэн (тн)<input type="number" value={p.doneTons} onChange={(e) => set(i, 'doneTons', e.target.value)} /></label>
            <label>Нийт (тн)<input type="number" value={p.totalTons} onChange={(e) => set(i, 'totalTons', e.target.value)} /></label>
            <label>Эхэлсэн<input type="date" value={p.start} onChange={(e) => set(i, 'start', e.target.value)} /></label>
            <label>Дуусах хугацаа<input type="date" value={p.deadline} onChange={(e) => set(i, 'deadline', e.target.value)} /></label>
            <label>Гэрээний дүн (₮)<input type="number" value={p.contract} onChange={(e) => set(i, 'contract', e.target.value)} /></label>
            <label>Орж ирсэн (₮)<input type="number" value={p.received} onChange={(e) => set(i, 'received', e.target.value)} /></label>
          </div>
          <label style={{ marginTop: 12 }}>Тухай<textarea rows={3} value={p.about} onChange={(e) => set(i, 'about', e.target.value)} /></label>
          <div className="row" style={{ marginTop: 12 }}>
            <button type="submit">Хадгалах</button>
            {saved === p.id && <span className="ok" role="status">Хадгаллаа</span>}
          </div>
        </form>
      ))}
    </main>
  );
}
