// Simple JSON-file store. Good for the demo and local testing.
// For production, replace read()/write() with a real database (PostgreSQL + Prisma, Supabase, ...).
// The API routes only talk to this file, so nothing else needs to change.
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_FILE = path.join(DATA_DIR, 'seed.json');

export type Columns = Record<string, number>;
export type TruckStatus = 'work' | 'idle' | 'repair';
export interface Truck { plate: string; project: string; status: TruckStatus; income: number; columns: Columns }
export interface CostGroup { id: string; name: string; columns: string[] }
export interface Project {
  id: string; name: string; route: string; status: 'ontime' | 'late'; lateBy?: string;
  doneTons: number; totalTons: number; start: string; deadline: string; about: string;
  contract: number; received: number;
}
export interface Source { id: string; name: string; color: string; base: number[] }
export interface Group { title: string; subtitle: string; sources: Source[] }
export interface IncomeEntry { group: string; source: string; date: string; amount: number }
export interface Company { id: string; name: string; subtitle: string; icon: string; kind: string }
export interface DB {
  today: string;
  companies: Company[];
  transport: { period: { from: string; to: string }; trucks: Truck[]; costGroups: CostGroup[]; projects: Project[] };
  groups: Record<string, Group>;
  tsagaanUnits: { id: string; name: string; subtitle: string; group: string | null }[];
  dailyIncome: IncomeEntry[];
}

export function read(): DB {
  if (!fs.existsSync(DB_FILE)) fs.copyFileSync(SEED_FILE, DB_FILE);
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DB;
}

export function write(db: DB) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function resetToSeed() {
  fs.copyFileSync(SEED_FILE, DB_FILE);
}
