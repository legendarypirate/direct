import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Захирлын тайлан — Админ' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="mn">
      <body>
        <div className="wrap">
          <nav className="nav" aria-label="Админ цэс">
            <span className="brand">Захирлын тайлан · Админ</span>
            <a href="/admin">Нүүр</a>
            <a href="/admin/trucks">Машинууд</a>
            <a href="/admin/income">Өдрийн орлого</a>
            <a href="/admin/projects">Төслүүд</a>
          </nav>
          {children}
        </div>
      </body>
    </html>
  );
}
