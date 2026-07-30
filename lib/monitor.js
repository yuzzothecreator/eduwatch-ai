/**
 * Live session monitor — detects missed / overdue sessions
 * without requiring a teacher check-in.
 */

import { findAll, findOne, insert, query, update } from './database.js';
import { runPipeline } from './agents/agent-pipeline.js';
import { detectionAgent } from './agents/agent-pipeline.js';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function todayDate(now = new Date()) {
  return now.toISOString().split('T')[0];
}

function minutesNow(now = new Date()) {
  return now.getHours() * 60 + now.getMinutes();
}

function parseMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Scan today's active sessions and mark overdue ones as missed,
 * then run the AI pipeline so alerts are created for real.
 */
export async function scanMissedSessions(now = new Date()) {
  const date = todayDate(now);
  const dayName = DAYS[now.getDay()];
  const currentMin = minutesNow(now);
  const missedThreshold = detectionAgent.thresholds.missedMinutes;

  const todaySessions = findAll('sessions').filter(
    (s) => s.is_active && s.day_of_week === dayName
  );

  const results = {
    scanned: todaySessions.length,
    markedMissed: 0,
    alertsCreated: 0,
    skipped: 0,
    items: [],
  };

  for (const session of todaySessions) {
    const startMin = parseMinutes(session.scheduled_start);
    const delay = currentMin - startMin;

    if (delay < missedThreshold) {
      results.skipped++;
      continue;
    }

    let log = query(
      'session_logs',
      (l) => l.session_id === session.id && l.date === date
    )[0];

    // Already checked in — not a miss
    if (log?.actual_start) {
      results.skipped++;
      continue;
    }

    // Already processed as missed with an alert today
    if (log?.status === 'missed') {
      const existingAlert = query(
        'alerts',
        (a) =>
          a.session_id === session.id &&
          a.type === 'missed' &&
          a.created_at?.startsWith(date)
      )[0];
      if (existingAlert) {
        results.skipped++;
        continue;
      }
    }

    if (log) {
      update('session_logs', log.id, {
        status: 'missed',
        notes: log.notes || 'Auto-marked missed by monitor scan',
      });
      log = findOne('session_logs', { id: log.id });
    } else {
      log = insert('session_logs', {
        session_id: session.id,
        date,
        actual_start: null,
        actual_end: null,
        status: 'missed',
        teacher_latitude: null,
        teacher_longitude: null,
        venue_verified: false,
        distance_from_venue: null,
        notes: 'Auto-marked missed by monitor scan',
      });
    }

    const pipelineResult = await runPipeline(session, log, null);
    results.markedMissed++;
    results.alertsCreated += pipelineResult.alertsCreated?.length || 0;
    results.items.push({
      sessionId: session.id,
      course_code: session.course_code,
      teacher_id: session.teacher_id,
      delayMinutes: delay,
      decision: pipelineResult.finalDecision,
      alerts: pipelineResult.alertsCreated,
    });
  }

  return results;
}
