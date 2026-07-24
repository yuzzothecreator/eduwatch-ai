/**
 * Database Seed Script — EduWatch AI
 * Populates the JSON database with realistic Tanzanian university data
 * Run: node lib/seed.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hashSync } from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'eduwatch-data.json');

// Delete existing database
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('🗑️  Deleted existing database');
}

console.log('🎓 EduWatch AI — Database Seeding');
console.log('================================\n');

const passwordHash = hashSync('password123', 10);
let counters = { users: 0, venues: 0, sessions: 0, session_logs: 0, alerts: 0, agent_decisions: 0 };

function nextId(table) {
  counters[table]++;
  return counters[table];
}

// ── Users ──
const users = [
  { id: nextId('users'), full_name: 'Dr. Amina Mwalimu', email: 'admin@eduwatch.ac.tz', password_hash: passwordHash, role: 'admin', department: 'Administration', phone: '+255 712 345 678', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Prof. Joseph Makundi', email: 'joseph.makundi@udsm.ac.tz', password_hash: passwordHash, role: 'hod', department: 'Computer Science', phone: '+255 754 123 456', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Dr. Fatma Hassan', email: 'fatma.hassan@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Computer Science', phone: '+255 765 234 567', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Mr. John Kimambo', email: 'john.kimambo@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Computer Science', phone: '+255 713 456 789', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Dr. Grace Moshi', email: 'grace.moshi@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Information Systems', phone: '+255 784 567 890', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Mr. Baraka Mtui', email: 'baraka.mtui@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Cybersecurity', phone: '+255 756 678 901', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Dr. Sarah Lema', email: 'sarah.lema@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Software Engineering', phone: '+255 712 789 012', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Prof. Michael Swai', email: 'michael.swai@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Data Science', phone: '+255 743 890 123', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Ms. Rehema Kileo', email: 'rehema.kileo@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Computer Science', phone: '+255 768 901 234', is_active: true, created_at: '2026-01-01T00:00:00Z' },
  { id: nextId('users'), full_name: 'Dr. Emmanuel Shirima', email: 'emmanuel.shirima@udsm.ac.tz', password_hash: passwordHash, role: 'teacher', department: 'Cybersecurity', phone: '+255 715 012 345', is_active: true, created_at: '2026-01-01T00:00:00Z' },
];
console.log(`✅ ${users.length} users created`);

// ── Venues (UDSM Campus — Dar es Salaam) ──
const venues = [
  { id: nextId('venues'), name: 'Lecture Hall A', building: 'CoICT Main Building', floor: 0, capacity: 200, latitude: -6.7724, longitude: 39.2400, wifi_ssid: 'UDSM-CoICT', radius_meters: 40, is_active: true },
  { id: nextId('venues'), name: 'Lecture Hall B', building: 'CoICT Main Building', floor: 0, capacity: 150, latitude: -6.7726, longitude: 39.2402, wifi_ssid: 'UDSM-CoICT', radius_meters: 40, is_active: true },
  { id: nextId('venues'), name: 'Computer Lab 1', building: 'CoICT Main Building', floor: 1, capacity: 60, latitude: -6.7725, longitude: 39.2401, wifi_ssid: 'UDSM-CoICT-Lab', radius_meters: 30, is_active: true },
  { id: nextId('venues'), name: 'Computer Lab 2', building: 'CoICT Main Building', floor: 1, capacity: 50, latitude: -6.7725, longitude: 39.2403, wifi_ssid: 'UDSM-CoICT-Lab', radius_meters: 30, is_active: true },
  { id: nextId('venues'), name: 'Seminar Room 101', building: 'CoICT Annex', floor: 1, capacity: 40, latitude: -6.7730, longitude: 39.2405, wifi_ssid: 'UDSM-CoICT-Annex', radius_meters: 35, is_active: true },
  { id: nextId('venues'), name: 'Seminar Room 201', building: 'CoICT Annex', floor: 2, capacity: 35, latitude: -6.7730, longitude: 39.2406, wifi_ssid: 'UDSM-CoICT-Annex', radius_meters: 35, is_active: true },
  { id: nextId('venues'), name: 'Main Auditorium', building: 'Nkrumah Hall', floor: 0, capacity: 500, latitude: -6.7710, longitude: 39.2390, wifi_ssid: 'UDSM-Main', radius_meters: 60, is_active: true },
  { id: nextId('venues'), name: 'Tutorial Room 1', building: 'CoICT Block B', floor: 0, capacity: 30, latitude: -6.7728, longitude: 39.2408, wifi_ssid: 'UDSM-CoICT-B', radius_meters: 25, is_active: true },
  { id: nextId('venues'), name: 'Tutorial Room 2', building: 'CoICT Block B', floor: 0, capacity: 30, latitude: -6.7729, longitude: 39.2409, wifi_ssid: 'UDSM-CoICT-B', radius_meters: 25, is_active: true },
  { id: nextId('venues'), name: 'ICT Research Lab', building: 'CoICT Research Wing', floor: 2, capacity: 20, latitude: -6.7732, longitude: 39.2400, wifi_ssid: 'UDSM-CoICT-Research', radius_meters: 20, is_active: true },
];
console.log(`✅ ${venues.length} venues created`);

// ── Sessions ──
const sessionDefs = [
  { teacher_id: 3, venue_id: 1, course_code: 'CS 301', course_name: 'Data Structures & Algorithms', day_of_week: 'Monday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 4, venue_id: 3, course_code: 'CS 205', course_name: 'Database Systems', day_of_week: 'Monday', scheduled_start: '10:00', scheduled_end: '12:00' },
  { teacher_id: 5, venue_id: 2, course_code: 'IS 310', course_name: 'Information Systems Design', day_of_week: 'Monday', scheduled_start: '14:00', scheduled_end: '16:00' },
  { teacher_id: 6, venue_id: 5, course_code: 'CY 401', course_name: 'Network Security', day_of_week: 'Monday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 7, venue_id: 1, course_code: 'SE 320', course_name: 'Software Engineering Principles', day_of_week: 'Tuesday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 8, venue_id: 2, course_code: 'DS 210', course_name: 'Statistical Methods', day_of_week: 'Tuesday', scheduled_start: '10:00', scheduled_end: '12:00' },
  { teacher_id: 9, venue_id: 3, course_code: 'CS 101', course_name: 'Introduction to Programming', day_of_week: 'Tuesday', scheduled_start: '14:00', scheduled_end: '16:00' },
  { teacher_id: 10, venue_id: 5, course_code: 'CY 310', course_name: 'Digital Forensics', day_of_week: 'Tuesday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 3, venue_id: 4, course_code: 'CS 302', course_name: 'Operating Systems', day_of_week: 'Wednesday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 4, venue_id: 1, course_code: 'CS 401', course_name: 'Artificial Intelligence', day_of_week: 'Wednesday', scheduled_start: '10:00', scheduled_end: '12:00' },
  { teacher_id: 6, venue_id: 6, course_code: 'CY 402', course_name: 'Ethical Hacking', day_of_week: 'Wednesday', scheduled_start: '14:00', scheduled_end: '16:00' },
  { teacher_id: 7, venue_id: 2, course_code: 'SE 410', course_name: 'Cloud Computing', day_of_week: 'Thursday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 8, venue_id: 7, course_code: 'DS 310', course_name: 'Machine Learning', day_of_week: 'Thursday', scheduled_start: '10:00', scheduled_end: '12:00' },
  { teacher_id: 5, venue_id: 8, course_code: 'IS 201', course_name: 'System Analysis', day_of_week: 'Thursday', scheduled_start: '14:00', scheduled_end: '16:00' },
  { teacher_id: 9, venue_id: 1, course_code: 'CS 102', course_name: 'Object Oriented Programming', day_of_week: 'Friday', scheduled_start: '08:00', scheduled_end: '10:00' },
  { teacher_id: 10, venue_id: 5, course_code: 'CY 320', course_name: 'Malware Analysis', day_of_week: 'Friday', scheduled_start: '10:00', scheduled_end: '12:00' },
  { teacher_id: 3, venue_id: 3, course_code: 'CS 303', course_name: 'Computer Networks', day_of_week: 'Friday', scheduled_start: '14:00', scheduled_end: '16:00' },
  { teacher_id: 4, venue_id: 2, course_code: 'CS 206', course_name: 'Web Technologies', day_of_week: 'Friday', scheduled_start: '08:00', scheduled_end: '10:00' },
];

const sessions = sessionDefs.map(s => ({
  id: nextId('sessions'),
  ...s,
  semester: 'Semester II',
  academic_year: '2025/2026',
  is_active: true,
  created_at: '2026-01-15T00:00:00Z',
}));
console.log(`✅ ${sessions.length} sessions created`);

// ── Historical Session Logs (last 14 days) ──
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const statusOptions = ['on_time', 'on_time', 'on_time', 'on_time', 'late', 'missed', 'on_time', 'late', 'on_time', 'on_time'];
const session_logs = [];

for (let d = 14; d >= 0; d--) {
  const date = new Date();
  date.setDate(date.getDate() - d);
  const dateStr = date.toISOString().split('T')[0];
  const dayName = dayNames[date.getDay()];

  const daySessions = sessions.filter(s => s.day_of_week === dayName);

  for (const session of daySessions) {
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    const venue = venues.find(v => v.id === session.venue_id);

    let actual_start = null;
    let actual_end = null;
    let teacher_latitude = null;
    let teacher_longitude = null;
    let venue_verified = false;
    let distance_from_venue = 0;

    if (status === 'on_time') {
      const [h, m] = session.scheduled_start.split(':').map(Number);
      const randMin = Math.floor(Math.random() * 3);
      actual_start = `${dateStr}T${String(h).padStart(2, '0')}:${String(m + randMin).padStart(2, '0')}:00Z`;
      const [eh, em] = session.scheduled_end.split(':').map(Number);
      actual_end = `${dateStr}T${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}:00Z`;
      teacher_latitude = venue.latitude + (Math.random() - 0.5) * 0.0002;
      teacher_longitude = venue.longitude + (Math.random() - 0.5) * 0.0002;
      venue_verified = true;
      distance_from_venue = Math.floor(Math.random() * 30);
    } else if (status === 'late') {
      const [h, m] = session.scheduled_start.split(':').map(Number);
      const lateMin = 5 + Math.floor(Math.random() * 15);
      const totalMin = m + lateMin;
      actual_start = `${dateStr}T${String(h + Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}:00Z`;
      const [eh, em] = session.scheduled_end.split(':').map(Number);
      actual_end = `${dateStr}T${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}:00Z`;
      teacher_latitude = venue.latitude + (Math.random() - 0.5) * 0.0005;
      teacher_longitude = venue.longitude + (Math.random() - 0.5) * 0.0005;
      venue_verified = Math.random() > 0.3;
      distance_from_venue = Math.floor(Math.random() * 80);
    }
    // missed: no actual times

    session_logs.push({
      id: nextId('session_logs'),
      session_id: session.id,
      date: dateStr,
      actual_start,
      actual_end,
      status,
      teacher_latitude,
      teacher_longitude,
      venue_verified,
      distance_from_venue,
      notes: null,
      created_at: actual_start || `${dateStr}T08:00:00Z`,
    });
  }
}
console.log(`✅ ${session_logs.length} session logs created`);

// ── Alerts ──
const alerts = [
  { id: nextId('alerts'), session_id: 1, teacher_id: 3, type: 'delay', severity: 'medium', message: 'Dr. Fatma Hassan was 8 minutes late for CS 301 - Data Structures & Algorithms', ai_agent: 'Detection Agent', ai_confidence: 0.92, is_resolved: true, created_at: '2026-04-14T08:08:00Z' },
  { id: nextId('alerts'), session_id: 4, teacher_id: 6, type: 'missed', severity: 'critical', message: 'Mr. Baraka Mtui missed CY 401 - Network Security session entirely', ai_agent: 'Detection Agent', ai_confidence: 0.95, is_resolved: false, created_at: '2026-04-14T08:20:00Z' },
  { id: nextId('alerts'), session_id: 2, teacher_id: 4, type: 'venue_mismatch', severity: 'high', message: 'Mr. John Kimambo detected 250m from Computer Lab 1 during CS 205 session', ai_agent: 'Venue Verification Agent', ai_confidence: 0.88, is_resolved: false, created_at: '2026-04-14T10:05:00Z' },
  { id: nextId('alerts'), session_id: 5, teacher_id: 7, type: 'delay', severity: 'medium', message: 'Dr. Sarah Lema was 6 minutes late for SE 320 - Software Engineering', ai_agent: 'Detection Agent', ai_confidence: 0.90, is_resolved: true, created_at: '2026-04-13T08:06:00Z' },
  { id: nextId('alerts'), session_id: 8, teacher_id: 10, type: 'missed', severity: 'critical', message: 'Dr. Emmanuel Shirima missed CY 310 - Digital Forensics', ai_agent: 'Detection Agent', ai_confidence: 0.95, is_resolved: false, created_at: '2026-04-13T08:20:00Z' },
  { id: nextId('alerts'), session_id: 6, teacher_id: 8, type: 'delay', severity: 'high', message: 'Prof. Michael Swai was 12 minutes late for DS 210 - Statistical Methods', ai_agent: 'Detection Agent', ai_confidence: 0.93, is_resolved: true, created_at: '2026-04-12T10:12:00Z' },
  { id: nextId('alerts'), session_id: 3, teacher_id: 5, type: 'venue_mismatch', severity: 'high', message: 'Dr. Grace Moshi checked in from wrong building for IS 310', ai_agent: 'Venue Verification Agent', ai_confidence: 0.91, is_resolved: true, created_at: '2026-04-12T14:03:00Z' },
  { id: nextId('alerts'), session_id: 9, teacher_id: 3, type: 'delay', severity: 'medium', message: 'Dr. Fatma Hassan was 7 minutes late for CS 302 - Operating Systems', ai_agent: 'Detection Agent', ai_confidence: 0.89, is_resolved: true, created_at: '2026-04-11T08:07:00Z' },
  { id: nextId('alerts'), session_id: 11, teacher_id: 6, type: 'missed', severity: 'critical', message: 'Mr. Baraka Mtui missed CY 402 - Ethical Hacking', ai_agent: 'Detection Agent', ai_confidence: 0.95, is_resolved: false, created_at: '2026-04-10T14:20:00Z' },
  { id: nextId('alerts'), session_id: 13, teacher_id: 8, type: 'pattern_detected', severity: 'high', message: 'AI detected chronic lateness pattern for Prof. Michael Swai — 4 late arrivals in 7 days', ai_agent: 'Risk Analysis Agent', ai_confidence: 0.87, is_resolved: false, created_at: '2026-04-10T10:00:00Z' },
  { id: nextId('alerts'), session_id: 7, teacher_id: 9, type: 'delay', severity: 'low', message: 'Ms. Rehema Kileo was 5 minutes late for CS 101', ai_agent: 'Detection Agent', ai_confidence: 0.85, is_resolved: true, created_at: '2026-04-09T14:05:00Z' },
  { id: nextId('alerts'), session_id: 15, teacher_id: 9, type: 'venue_mismatch', severity: 'medium', message: 'Ms. Rehema Kileo detected in adjacent building for CS 102', ai_agent: 'Venue Verification Agent', ai_confidence: 0.78, is_resolved: true, created_at: '2026-04-08T08:02:00Z' },
];
console.log(`✅ ${alerts.length} alerts created`);

// ── Agent Decisions ──
const decisionActions = [
  'Notification sent to admin dashboard',
  'Alert escalated to Head of Department',
  'Logged for records and pattern analysis',
  'Teacher notified via system message',
  'Auto-resolved: minor delay within tolerance',
];

const agent_decisions = alerts.map((alert, i) => ({
  id: nextId('agent_decisions'),
  alert_id: alert.id,
  agent_name: 'Decision Agent',
  action_taken: decisionActions[i % decisionActions.length],
  reasoning: 'Multi-agent analysis confirmed the incident. Historical patterns and venue data considered in severity assessment.',
  confidence: 0.85 + Math.random() * 0.1,
  input_data: null,
  output_data: null,
  created_at: alert.created_at,
}));
console.log(`✅ ${agent_decisions.length} agent decisions created`);

// ── Write to file ──
const db = {
  users,
  venues,
  sessions,
  session_logs,
  alerts,
  agent_decisions,
  _counters: counters,
};

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');

console.log('\n================================');
console.log('🎉 Database seeded successfully!');
console.log(`   📁 Location: ${DB_PATH}`);
console.log(`   📊 Size: ${(JSON.stringify(db).length / 1024).toFixed(1)} KB`);
console.log('\n📋 Demo Accounts:');
console.log('   Admin:   admin@eduwatch.ac.tz / password123');
console.log('   Teacher: fatma.hassan@udsm.ac.tz / password123');
console.log('   HoD:     joseph.makundi@udsm.ac.tz / password123');
