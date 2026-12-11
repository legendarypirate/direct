'use client';
import { useEffect, useState } from 'react';
import { mnt } from '@/lib/format';

type Source = { id: string; name: string };
type Group = { title: string; sources: Source[] };
type Entry = { group: string; source: string; date: string; amount: number };

export default function IncomeAdmin() {
  const [groups, setGroups] = useState<Record<string, Group>>({});
  const [entries, setEntries] = useState<Entry[]>([]);
  const [group, setGroup] = useState('tsagaan-restaurant');
  const [source, setSource] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    const d = await (await fetch('/api/admin/income')).json();
    setGroups(d.groups); setEntries(d.entries);
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { setSource(groups[group]?.sources[0]?.id ?? ''); }, [group, groups]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/income', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ group, source, date, amount: Number(amount.replace(/[,\s]/g, '')) }) });
    const d = await res.json();
    setMsg(res.ok ? { ok: true, text: 'Хадгаллаа' } : { ok: false, text: d.error });
    if (res.ok) { setAmount(''); load(); }
  };
  const remove = async (x: Entry) => {
    await fetch('/api/admin/income', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) });
    load();
  };
  const name = (g: string, s: string) => `${groups[g]?.title ?? g} · ${groups[g]?.sources.find((x) => x.id === s)?.name ?? s}`;

  return (
    <main>
      <h1>Өдрийн орлого</h1>
      <form className="card" onSubmit={save}>
        <h2>Орлого оруулах</h2>
        <p className="muted">Оруулаагүй өдрүүдэд апп жишээ тоо харуулна.</p>
        <div className="row">
          <label>Бүлэг
            <select value={group} onChange={(e) => setGroup(e.target.value)}>
              {Object.entries(groups).map(([id, g]) => <option key={id} value={id}>{g.title}</option>)}
            </select>
          </label>
          <label>Эх үүсвэр
            <select value={source} onChange={(e) => setSource(e.target.value)}>
              {groups[group]?.sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label>Огноо<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <label>Дүн (₮)<input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="5,800,000" required /></label>
          <button type="submit">Хадгалах</button>
        </div>
        {msg && <p className={msg.ok ? 'ok' : 'err'} role="status">{msg.text}</p>}
      </form>
      <div className="card scroll">
        <table>
          <thead><tr><th>Огноо</th><th>Эх үүсвэр</th><th className="num">Дүн</th><th></th></tr></thead>
          <tbody>
            {entries.length === 0 && <tr><td colSpan={4} className="muted">Одоогоор оруулсан орлого алга.</td></tr>}
            {entries.map((x) => (
              <tr key={x.group + x.source + x.date}>
                <td>{x.date}</td><td>{name(x.group, x.source)}</td><td className="num">{mnt(x.amount)}</td>
                <td><button className="ghost" onClick={() => remove(x)}>Устгах</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
