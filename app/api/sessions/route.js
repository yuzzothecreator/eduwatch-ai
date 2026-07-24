import { NextResponse } from 'next/server';
import { findAll, findOne, query } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const day = searchParams.get('day');
  const teacherId = searchParams.get('teacher_id');

  let sessions = findAll('sessions');

  // Filter active
  sessions = sessions.filter(s => s.is_active);

  if (day) sessions = sessions.filter(s => s.day_of_week === day);
  if (teacherId) sessions = sessions.filter(s => s.teacher_id === parseInt(teacherId));
  if (auth.user.role === 'teacher') sessions = sessions.filter(s => s.teacher_id === auth.user.id);

  // Enrich with teacher and venue info
  sessions = sessions.map(s => {
    const teacher = findOne('users', { id: s.teacher_id });
    const venue = s.venue_id ? findOne('venues', { id: s.venue_id }) : null;
    return {
      ...s,
      teacher_name: teacher?.full_name,
      department: teacher?.department,
      venue_name: venue?.name,
      building: venue?.building,
    };
  });

  sessions.sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  return NextResponse.json({ sessions });
}

export async function POST(request) {
  const auth = requireAuth(request, ['admin', 'hod']);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const { insert } = await import('@/lib/database');

    const record = insert('sessions', {
      teacher_id: body.teacher_id,
      venue_id: body.venue_id,
      course_code: body.course_code,
      course_name: body.course_name,
      day_of_week: body.day_of_week,
      scheduled_start: body.scheduled_start,
      scheduled_end: body.scheduled_end,
      semester: body.semester || 'Semester II',
      academic_year: body.academic_year || '2025/2026',
      is_active: true,
    });

    return NextResponse.json({ success: true, id: record.id });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
