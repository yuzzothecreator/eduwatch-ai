/**
 * Detection Agent
 * Monitors session schedules against real-time clock
 * Detects: late starts, missed sessions, early endings
 */

export class DetectionAgent {
  constructor() {
    this.name = 'Detection Agent';
    this.thresholds = {
      lateMinutes: 5,       // Session late after 5 min
      missedMinutes: 15,    // Session missed after 15 min
      earlyEndMinutes: 10,  // Early end if > 10 min before scheduled end
    };
  }

  /**
   * Analyze a session against current time
   * @param {Object} session - Session with schedule info
   * @param {Object} sessionLog - Current day's log (if exists)
   * @param {Date} now - Current time
   * @returns {Object} Detection result
   */
  analyze(session, sessionLog, now = new Date()) {
    const result = {
      agent: this.name,
      sessionId: session.id,
      teacherId: session.teacher_id,
      detections: [],
      confidence: 0,
      timestamp: now.toISOString(),
    };

    const scheduledStart = this._parseTime(session.scheduled_start, now);
    const scheduledEnd = this._parseTime(session.scheduled_end, now);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = scheduledStart.getHours() * 60 + scheduledStart.getMinutes();
    const endMinutes = scheduledEnd.getHours() * 60 + scheduledEnd.getMinutes();

    // Check if session should have started
    if (currentMinutes >= startMinutes) {
      if (!sessionLog || !sessionLog.actual_start) {
        const delayMinutes = currentMinutes - startMinutes;

        if (delayMinutes >= this.thresholds.missedMinutes) {
          result.detections.push({
            type: 'missed',
            severity: 'critical',
            delayMinutes,
            message: `Session "${session.course_name}" (${session.course_code}) has been missed. No check-in after ${delayMinutes} minutes.`,
          });
          result.confidence = 0.95;
        } else if (delayMinutes >= this.thresholds.lateMinutes) {
          result.detections.push({
            type: 'delay',
            severity: delayMinutes >= 10 ? 'high' : 'medium',
            delayMinutes,
            message: `Session "${session.course_name}" (${session.course_code}) is ${delayMinutes} minutes late. Teacher has not checked in.`,
          });
          result.confidence = 0.9;
        }
      } else if (sessionLog.status === 'in_progress') {
        // Check for early ending
        if (sessionLog.actual_end && currentMinutes < endMinutes - this.thresholds.earlyEndMinutes) {
          const earlyMinutes = endMinutes - currentMinutes;
          result.detections.push({
            type: 'early_end',
            severity: 'medium',
            earlyMinutes,
            message: `Session "${session.course_name}" ended ${earlyMinutes} minutes early.`,
          });
          result.confidence = 0.85;
        }
      }
    }

    // Determine late vs on_time for logged sessions
    if (sessionLog && sessionLog.actual_start) {
      const actualStartTime = new Date(sessionLog.actual_start);
      const actualMinutes = actualStartTime.getHours() * 60 + actualStartTime.getMinutes();
      const diff = actualMinutes - startMinutes;
      
      if (diff > this.thresholds.lateMinutes) {
        result.detections.push({
          type: 'delay',
          severity: diff >= 10 ? 'high' : 'medium',
          delayMinutes: diff,
          message: `Teacher checked in ${diff} minutes late for "${session.course_name}".`,
        });
        result.confidence = 0.92;
      }
    }

    if (result.detections.length === 0) {
      result.confidence = 0;
    }

    return result;
  }

  _parseTime(timeStr, baseDate) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date(baseDate);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }
}
