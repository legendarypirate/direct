import { resetToSeed } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Put the demo data back, then return to the admin home.
export async function POST() {
  resetToSeed();
  return new Response(null, { status: 303, headers: { Location: '/admin' } });
}
