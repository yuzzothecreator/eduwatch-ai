/**
 * EduWatch AI — Database Layer
 * Uses a JSON file for zero-dependency, portable storage
 * Compatible with any Node.js version
 */

import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'eduwatch-data.json');

let _db = null;

function getDefaultData() {
  return {
    users: [],
    venues: [],
    sessions: [],
    session_logs: [],
    alerts: [],
    agent_decisions: [],
    notifications: [],
    _counters: {
      users: 0,
      venues: 0,
      sessions: 0,
      session_logs: 0,
      alerts: 0,
      agent_decisions: 0,
      notifications: 0,
    },
  };
}

export function getDb() {
  if (_db) return _db;
  
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      _db = JSON.parse(raw);
    } else {
      _db = getDefaultData();
      saveDb();
    }
  } catch {
    _db = getDefaultData();
  }

  // Migrate older DB files
  if (!_db.notifications) _db.notifications = [];
  if (!_db._counters) _db._counters = {};
  if (_db._counters.notifications == null) {
    _db._counters.notifications = _db.notifications.reduce(
      (max, n) => Math.max(max, n.id || 0),
      0
    );
  }

  return _db;
}

export function saveDb() {
  if (!_db) return;
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(_db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save database:', e.message);
  }
}

// ── Query Helpers ──

export function findAll(table, filter) {
  const db = getDb();
  if (!db[table]) return [];
  if (!filter) return [...db[table]];
  return db[table].filter(row => {
    return Object.entries(filter).every(([key, val]) => row[key] === val);
  });
}

export function findOne(table, filter) {
  const db = getDb();
  if (!db[table]) return null;
  return db[table].find(row => {
    return Object.entries(filter).every(([key, val]) => row[key] === val);
  }) || null;
}

export function findById(table, id) {
  return findOne(table, { id: Number(id) });
}

export function insert(table, data) {
  const db = getDb();
  if (!db[table]) db[table] = [];
  
  db._counters[table] = (db._counters[table] || 0) + 1;
  const id = db._counters[table];
  
  const record = {
    id,
    ...data,
    created_at: data.created_at || new Date().toISOString(),
  };
  
  db[table].push(record);
  saveDb();
  return record;
}

export function update(table, id, data) {
  const db = getDb();
  const index = db[table]?.findIndex(r => r.id === Number(id));
  if (index === -1 || index === undefined) return null;
  
  db[table][index] = { ...db[table][index], ...data, updated_at: new Date().toISOString() };
  saveDb();
  return db[table][index];
}

export function query(table, filterFn) {
  const db = getDb();
  if (!db[table]) return [];
  return db[table].filter(filterFn);
}

export function count(table, filterFn) {
  if (filterFn) return query(table, filterFn).length;
  const db = getDb();
  return db[table]?.length || 0;
}

export function aggregate(table, filterFn, reduceFn, initial) {
  const rows = filterFn ? query(table, filterFn) : findAll(table);
  return rows.reduce(reduceFn, initial);
}
