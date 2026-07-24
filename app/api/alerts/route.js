import { NextResponse } from 'next/server';
import { findAll, findOne, query } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const severity = searchParams.get('severity');
  const resolved = searchParams.get('resolved');
  const limit = parseInt(searchParams.get('limit') || '50');

  let alerts = findAll('alerts');

  if (auth.user.role === 'teacher') alerts = alerts.filter(a => a.teacher_id === auth.user.id);
  if (type) alerts = alerts.filter(a => a.type === type);
  if (severity) alerts = alerts.filter(a => a.severity === severity);
  if (resolved !== null && resolved !== undefined && resolved !== '') {
    const isResolved = resolved === 'true';
    alerts = alerts.filter(a => a.is_resolved === isResolved);
  }

  // Sort by created_at descending
  alerts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  alerts = alerts.slice(0, limit);

  // Enrich with teacher and session info
  alerts = alerts.map(a => {
    const teacher = a.teacher_id ? findOne('users', { id: a.teacher_id }) : null;
    const session = a.session_id ? findOne('sessions', { id: a.session_id }) : null;
    return {
      ...a,
      teacher_name: teacher?.full_name,
      department: teacher?.department,
      course_code: session?.course_code,
      course_name: session?.course_name,
    };
  });

  // Stats
  const allAlerts = auth.user.role === 'teacher'
    ? query('alerts', a => a.teacher_id === auth.user.id)
    : findAll('alerts');

  const stats = {
    total: allAlerts.length,
    unresolved: allAlerts.filter(a => !a.is_resolved).length,
    critical: allAlerts.filter(a => a.severity === 'critical' && !a.is_resolved).length,
    missed: allAlerts.filter(a => a.type === 'missed').length,
    delays: allAlerts.filter(a => a.type === 'delay').length,
    venue_mismatches: allAlerts.filter(a => a.type === 'venue_mismatch').length,
  };

  return NextResponse.json({ alerts, stats });
}
