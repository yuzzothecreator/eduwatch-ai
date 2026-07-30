/**
 * Role / department scoping helpers
 */

import { findOne } from './database.js';

/** True if user may see records for this teacher */
export function canAccessTeacher(user, teacherId) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'teacher') return user.id === teacherId;
  if (user.role === 'hod') {
    const teacher = findOne('users', { id: teacherId });
    return teacher?.department === user.department;
  }
  return false;
}

/** Filter a list of items that have teacher_id */
export function filterByScope(user, items, teacherIdKey = 'teacher_id') {
  if (!user || user.role === 'admin') return items;
  if (user.role === 'teacher') {
    return items.filter((item) => item[teacherIdKey] === user.id);
  }
  if (user.role === 'hod') {
    return items.filter((item) => canAccessTeacher(user, item[teacherIdKey]));
  }
  return [];
}

/** Filter sessions enriched with department field or via teacher lookup */
export function filterSessionsByScope(user, sessions) {
  if (!user || user.role === 'admin') return sessions;
  if (user.role === 'teacher') {
    return sessions.filter((s) => s.teacher_id === user.id);
  }
  if (user.role === 'hod') {
    return sessions.filter((s) => {
      if (s.department) return s.department === user.department;
      return canAccessTeacher(user, s.teacher_id);
    });
  }
  return [];
}
