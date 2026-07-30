/**
 * In-app notification helpers
 */

import { findAll, insert, query, update } from './database.js';

export function ensureNotificationsSchema(db) {
  if (!db.notifications) db.notifications = [];
  if (!db._counters) db._counters = {};
  if (db._counters.notifications == null) {
    db._counters.notifications = db.notifications.reduce(
      (max, n) => Math.max(max, n.id || 0),
      0
    );
  }
}

/**
 * Notify relevant users about a new alert.
 * Admins always; HoDs in same department; teacher about their own alert.
 */
export function notifyForAlert(alert, teacher) {
  const recipients = new Map();

  for (const user of findAll('users').filter((u) => u.is_active)) {
    if (user.role === 'admin') {
      recipients.set(user.id, user);
    } else if (
      user.role === 'hod' &&
      teacher?.department &&
      user.department === teacher.department
    ) {
      recipients.set(user.id, user);
    } else if (user.role === 'teacher' && user.id === alert.teacher_id) {
      recipients.set(user.id, user);
    }
  }

  const created = [];
  for (const user of recipients.values()) {
    // Avoid duplicate unread notifications for same alert + user
    const existing = query(
      'notifications',
      (n) => n.user_id === user.id && n.alert_id === alert.id && !n.is_read
    )[0];
    if (existing) continue;

    created.push(
      insert('notifications', {
        user_id: user.id,
        alert_id: alert.id,
        title: `${alert.severity?.toUpperCase() || 'ALERT'}: ${alert.type?.replace('_', ' ') || 'incident'}`,
        message: alert.message,
        severity: alert.severity || 'medium',
        is_read: false,
      })
    );
  }

  return created;
}

export function getUnreadNotifications(userId, limit = 20) {
  return query('notifications', (n) => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, limit);
}

export function markNotificationRead(id, userId) {
  const note = query(
    'notifications',
    (n) => n.id === Number(id) && n.user_id === userId
  )[0];
  if (!note) return null;
  return update('notifications', note.id, { is_read: true });
}

export function markAllNotificationsRead(userId) {
  const notes = query(
    'notifications',
    (n) => n.user_id === userId && !n.is_read
  );
  for (const n of notes) {
    update('notifications', n.id, { is_read: true });
  }
  return notes.length;
}
