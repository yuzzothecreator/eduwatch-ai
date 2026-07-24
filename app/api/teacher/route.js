import { NextResponse } from 'next/server';
import { findAll, findOne, query } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const auth = requireAuth(request);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const teacherId = auth.user.id;
  const today = new Date().toISOString().split('T')[0];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = days[new Date().getDay()];

  // Today's schedule
  const mySessions = findAll('sessions').filter(s => s.teacher_id === teacherId && s.day_of_week === dayOfWeek && s.is_active);
  const todayLogs = query('session_logs', l => l.date === today);

  const todaySessions = mySessions.map(s => {
    const venue = s.venue_id ? findOne('venues', { id: s.venue_id }) : null;
    const log = todayLogs.find(l => l.session_id === s.id);
    return {
      ...s,
      venue_name: venue?.name,
      building: venue?.building,
      venue_lat: venue?.latitude,
      venue_lng: venue?.longitude,
      log_status: log?.status || null,
      actual_start: log?.actual_start || null,
      venue_verified: log?.venue_verified || false,
      distance_from_venue: log?.distance_from_venue ?? null,
      log_id: log?.id || null,
    };
  }).sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  // Performance (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

  const mySessionIds = new Set(findAll('sessions').filter(s => s.teacher_id === teacherId).map(s => s.id));
  const recentLogs = query('session_logs', l => l.date >= thirtyDaysAgoStr && mySessionIds.has(l.session_id));

  const perfStats = {
    total: recentLogs.length,
    on_time: recentLogs.filter(l => l.status === 'on_time').length,
    late: recentLogs.filter(l => l.status === 'late').length,
    missed: recentLogs.filter(l => l.status === 'missed').length,
    venue_verified: recentLogs.filter(l => l.venue_verified).length,
  };
  perfStats.punctualityScore = perfStats.total > 0
    ? Math.round((perfStats.on_time / perfStats.total) * 100) : 100;

  // My alerts
  const myAlerts = findAll('alerts')
    .filter(a => a.teacher_id === teacherId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 20)
    .map(a => {
      const session = a.session_id ? findOne('sessions', { id: a.session_id }) : null;
      return { ...a, course_code: session?.course_code, course_name: session?.course_name };
    });

  // History (last 7 days)
  const sevenDaysAgoStr = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
  const history = query('session_logs', l => l.date >= sevenDaysAgoStr && mySessionIds.has(l.session_id))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(l => {
      const session = findOne('sessions', { id: l.session_id });
      const venue = session?.venue_id ? findOne('venues', { id: session.venue_id }) : null;
      return {
        ...l,
        course_code: session?.course_code,
        course_name: session?.course_name,
        venue_name: venue?.name,
      };
    });

  // Weekly trend
  const weeklyTrend = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLogs = query('session_logs', l => l.date === dateStr && mySessionIds.has(l.session_id));
    weeklyTrend.push({
      date: dateStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      total: dayLogs.length,
      on_time: dayLogs.filter(l => l.status === 'on_time').length,
      late: dayLogs.filter(l => l.status === 'late').length,
      missed: dayLogs.filter(l => l.status === 'missed').length,
    });
  }

  return NextResponse.json({
    todaySessions,
    performance: perfStats,
    myAlerts,
    history,
    weeklyTrend,
  });
}
