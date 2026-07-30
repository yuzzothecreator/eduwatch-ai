import { NextResponse } from 'next/server';
import { findOne, update } from '@/lib/database';
import { requireAuth } from '@/lib/auth';
import { canAccessTeacher } from '@/lib/scope';

export async function PUT(request, { params }) {
  const auth = requireAuth(request, ['admin', 'hod']);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const alert = findOne('alerts', { id: parseInt(id) });
  if (!alert) {
    return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
  }

  if (!canAccessTeacher(auth.user, alert.teacher_id)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  update('alerts', parseInt(id), {
    is_resolved: true,
    resolved_by: auth.user.id,
    resolved_at: new Date().toISOString(),
  });

  return NextResponse.json({ success: true });
}
