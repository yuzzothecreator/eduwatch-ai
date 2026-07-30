import { NextResponse } from 'next/server';
import { findAll, findOne, query } from '@/lib/database';
import { requireAuth } from '@/lib/auth';
import { canAccessTeacher, filterSessionsByScope } from '@/lib/scope';

export async function GET(request) {
  const auth = requireAuth(request, ['admin', 'hod']);
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const user = auth.user;
  const today = new Date().toISOString().split('T')[0];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = days[new Date().getDay()];

  const inScopeTeacher = (teacherId) => canAccessTeacher(user, teacherId);
  const inScopeSession = (session) => session && inScopeTeacher(session.teacher_id);
  const inScopeLog = (log) => {
    const sess = findOne('sessions', { id: log.session_id });
    return inScopeSession(sess);
  };

  let todaySessionsList = findAll('sessions').filter(
    (s) => s.day_of_week === dayOfWeek && s.is_active
  );
  todaySessionsList = filterSessionsByScope(user, todaySessionsList);
  const totalSessionsToday = todaySessionsList.length;

  const todayLogs = query('session_logs', (l) => l.date === today && inScopeLog(l));
  const statusCounts = { on_time: 0, late: 0, missed: 0, in_progress: 0, cancelled: 0 };
  todayLogs.forEach((l) => {
    if (statusCounts[l.status] !== undefined) statusCounts[l.status]++;
  });
  const totalLogged = todayLogs.length;
  const onTimeRate =
    totalLogged > 0 ? Math.round((statusCounts.on_time / totalLogged) * 100) : 0;

  const activeAlerts = findAll('alerts').filter(
    (a) => !a.is_resolved && inScopeTeacher(a.teacher_id)
  ).length;

  const activeTeacherIds = new Set(
    todayLogs
      .map((l) => findOne('sessions', { id: l.session_id })?.teacher_id)
      .filter(Boolean)
  );
  const activeTeachers = activeTeacherIds.size;

  const weeklyTrend = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLogs = query('session_logs', (l) => l.date === dateStr && inScopeLog(l));
    weeklyTrend.push({
      date: dateStr,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      total: dayLogs.length,
      on_time: dayLogs.filter((l) => l.status === 'on_time').length,
      late: dayLogs.filter((l) => l.status === 'late').length,
      missed: dayLogs.filter((l) => l.status === 'missed').length,
    });
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

  const recentLogs = query(
    'session_logs',
    (l) => l.date >= sevenDaysAgoStr && inScopeLog(l)
  );
  const deptMap = {};
  recentLogs.forEach((l) => {
    const sess = findOne('sessions', { id: l.session_id });
    const teacher = sess ? findOne('users', { id: sess.teacher_id }) : null;
    const dept = teacher?.department || 'Unknown';
    if (!deptMap[dept]) {
      deptMap[dept] = { department: dept, total_sessions: 0, on_time: 0, late: 0, missed: 0 };
    }
    deptMap[dept].total_sessions++;
    if (l.status === 'on_time') deptMap[dept].on_time++;
    if (l.status === 'late') deptMap[dept].late++;
    if (l.status === 'missed') deptMap[dept].missed++;
  });
  const departmentStats = Object.values(deptMap);

  const scopedAlerts = findAll('alerts').filter((a) => inScopeTeacher(a.teacher_id));
  const alertTypeMap = {};
  scopedAlerts.forEach((a) => {
    if (!alertTypeMap[a.type]) alertTypeMap[a.type] = { type: a.type, count: 0 };
    alertTypeMap[a.type].count++;
  });
  const alertDistribution = Object.values(alertTypeMap);

  const scopedAlertIds = new Set(scopedAlerts.map((a) => a.id));
  const agentDecisions = findAll('agent_decisions')
    .filter((d) => !d.alert_id || scopedAlertIds.has(d.alert_id))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 10)
    .map((d) => {
      const alert = d.alert_id ? findOne('alerts', { id: d.alert_id }) : null;
      return {
        ...d,
        alert_type: alert?.type,
        alert_message: alert?.message,
      };
    });

  const liveSessions = todaySessionsList
    .map((s) => {
      const teacher = findOne('users', { id: s.teacher_id });
      const venue = s.venue_id ? findOne('venues', { id: s.venue_id }) : null;
      const log = todayLogs.find((l) => l.session_id === s.id);
      return {
        ...s,
        teacher_name: teacher?.full_name,
        department: teacher?.department,
        venue_name: venue?.name,
        building: venue?.building,
        log_status: log?.status || null,
        actual_start: log?.actual_start || null,
        venue_verified: log?.venue_verified || false,
        distance_from_venue: log?.distance_from_venue ?? null,
      };
    })
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  return NextResponse.json({
    overview: {
      totalSessionsToday,
      onTimeRate,
      activeAlerts,
      activeTeachers,
      statusCounts,
      scope: user.role === 'hod' ? user.department : 'campus',
    },
    weeklyTrend,
    departmentStats,
    alertDistribution,
    agentDecisions,
    liveSessions,
  });
}
