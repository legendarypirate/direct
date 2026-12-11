import { read, write, Truck } from '@/lib/db';
import { json, PROJECT_NONE } from '@/lib/logic';
import ExcelJS from 'exceljs';

export const dynamic = 'force-dynamic';

const KNOWN = ['Шатахуун', 'Зам', 'Сэлбэг', 'Сэлбэг гадна', 'Сэлбэг хятад', 'ХГ торгууль', 'ТХ татвар', 'ТХ даатгал',
  'Оношлогоо', 'GPS', 'Ханван зогсоол', 'Жин тонн зөрүү', 'ТХ торгууль', 'Рейс т/хөлс', 'Менежмент'];
const norm = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim();
const num = (v: unknown) => {
  if (typeof v === 'number') return v;
  if (v && typeof v === 'object' && 'result' in (v as object)) return Number((v as { result: unknown }).result) || 0;
  const n = Number(String(v ?? '').replace(/[,\s]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export async function GET() {
  return json(read().transport.trucks);
}

// Upload the transport Excel (one row per truck, Mongolian headers as in "Хосолсон тээвэр").
// Existing trucks keep their project and status; new trucks start in "none" / "work".
export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return json({ error: 'Excel файл сонгоно уу' }, 400);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(await file.arrayBuffer()) as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return json({ error: 'Хуудас олдсонгүй' }, 400);

  // Find the header row: the first row that contains "Тээврийн хөлс".
  let headerRow = 0;
  const headers: Record<number, string> = {};
  ws.eachRow((row, r) => {
    if (headerRow) return;
    const vals = (row.values as unknown[]).map(norm);
    if (vals.some((v) => v === 'Тээврийн хөлс')) {
      headerRow = r;
      vals.forEach((v, i) => { if (v) headers[i] = v; });
    }
  });
  if (!headerRow) return json({ error: '"Тээврийн хөлс" гэсэн гарчиг олдсонгүй' }, 400);

  const db = read();
  const parsed: Truck[] = [];
  ws.eachRow((row, r) => {
    if (r <= headerRow) return;
    const vals = row.values as unknown[];
    // The plate is the cell that looks like 4 digits + letters (e.g. 0335ӨМЕ).
    const plate = vals.map(norm).find((v) => /^\d{4}[А-ЯӨҮЁ]{2,3}$/.test(v));
    if (!plate) return;
    let income = 0;
    const columns: Record<string, number> = {};
    Object.entries(headers).forEach(([i, h]) => {
      const v = num(vals[Number(i)]);
      if (h === 'Тээврийн хөлс') income = v;
      else if (KNOWN.includes(h) && v) columns[h] = v;
    });
    const old = db.transport.trucks.find((x) => x.plate === plate);
    parsed.push({ plate, income, columns, project: old?.project ?? PROJECT_NONE, status: old?.status ?? 'work' });
  });
  if (!parsed.length) return json({ error: 'Машины мөр олдсонгүй' }, 400);
  db.transport.trucks = parsed;
  const from = norm(form.get('from')), to = norm(form.get('to'));
  if (from && to) db.transport.period = { from, to };
  write(db);
  return json({ ok: true, trucks: parsed.length });
}
