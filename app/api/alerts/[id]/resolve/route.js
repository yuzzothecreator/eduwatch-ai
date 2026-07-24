import { NextResponse } from 'next/server';
import { update } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function PUT(request, { params }) {
  const auth = requireAuth(request, ['admin', 'hod']);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;

  update('alerts', parseInt(id), {
    is_resolved: true,
    resolved_by: auth.user.id,
    resolved_at: new Date().toISOString(),
  });

  return NextResponse.json({ success: true });
}
