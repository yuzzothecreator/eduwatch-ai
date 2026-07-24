import { NextResponse } from 'next/server';
import { findAll } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const venues = findAll('venues').filter(v => v.is_active).sort((a, b) => {
    if (a.building < b.building) return -1;
    if (a.building > b.building) return 1;
    return a.name.localeCompare(b.name);
  });

  return NextResponse.json({ venues });
}
