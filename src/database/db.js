import * as SQLite from 'expo-sqlite';

let _db = null;

export async function getDb() {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync('workouttracker.db');
    await initSchema(_db);
  }
  return _db;
}

async function initSchema(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS workout_completions (
      id TEXT PRIMARY KEY,
      week INTEGER,
      day INTEGER,
      exercise_index INTEGER,
      completed INTEGER DEFAULT 0,
      sets_completed INTEGER DEFAULT 0,
      log_note TEXT DEFAULT '',
      timestamp TEXT
    );

    CREATE TABLE IF NOT EXISTS meal_completions (
      id TEXT PRIMARY KEY,
      week INTEGER,
      day INTEGER,
      meal_id TEXT,
      item_index INTEGER,
      completed INTEGER DEFAULT 0,
      timestamp TEXT
    );

    CREATE TABLE IF NOT EXISTS water_tracking (
      id TEXT PRIMARY KEY,
      week INTEGER,
      day INTEGER,
      glasses INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS daily_notes (
      id TEXT PRIMARY KEY,
      week INTEGER,
      day INTEGER,
      note TEXT,
      timestamp TEXT
    );

    CREATE TABLE IF NOT EXISTS weekly_reviews (
      week INTEGER PRIMARY KEY,
      rating INTEGER,
      reflection TEXT,
      timestamp TEXT
    );
  `);
}

// ── Settings ──────────────────────────────────────────────────────────────────

export async function getSetting(key) {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
  return row ? row.value : null;
}

export async function setSetting(key, value) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, String(value)]
  );
}

export async function getAllSettings() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT key, value FROM settings');
  const result = {};
  rows.forEach(r => { result[r.key] = r.value; });
  return result;
}

// ── Workout Completions ────────────────────────────────────────────────────────

export async function getWorkoutCompletions(week, day) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM workout_completions WHERE week = ? AND day = ?',
    [week, day]
  );
  const result = {};
  rows.forEach(r => { result[r.exercise_index] = r; });
  return result;
}

export async function toggleExercise(week, day, exerciseIndex, currentCompleted) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}`;
  const newCompleted = currentCompleted ? 0 : 1;
  await db.runAsync(
    `INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp)
     VALUES (?, ?, ?, ?, ?, COALESCE((SELECT sets_completed FROM workout_completions WHERE id = ?), 0), COALESCE((SELECT log_note FROM workout_completions WHERE id = ?), ''), ?)`,
    [id, week, day, exerciseIndex, newCompleted, id, id, new Date().toISOString()]
  );
}

export async function updateSets(week, day, exerciseIndex, setsCompleted) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}`;
  await db.runAsync(
    `INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp)
     VALUES (?, ?, ?, ?, COALESCE((SELECT completed FROM workout_completions WHERE id = ?), 0), ?, COALESCE((SELECT log_note FROM workout_completions WHERE id = ?), ''), ?)`,
    [id, week, day, exerciseIndex, id, setsCompleted, id, new Date().toISOString()]
  );
}

export async function updateLogNote(week, day, exerciseIndex, note) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}`;
  await db.runAsync(
    `INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp)
     VALUES (?, ?, ?, ?, COALESCE((SELECT completed FROM workout_completions WHERE id = ?), 0), COALESCE((SELECT sets_completed FROM workout_completions WHERE id = ?), 0), ?, ?)`,
    [id, week, day, exerciseIndex, id, id, note, new Date().toISOString()]
  );
}

export async function getWeeklyWorkoutStats(week) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT day, COUNT(*) as total, SUM(completed) as done FROM workout_completions WHERE week = ? GROUP BY day',
    [week]
  );
  return rows;
}

export async function getAllCompletedDays(startWeek, totalWeeks) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT week, day, COUNT(*) as total, SUM(completed) as done
     FROM workout_completions
     WHERE week >= ? AND week <= ?
     GROUP BY week, day`,
    [startWeek, totalWeeks]
  );
  return rows;
}

// ── Meal Completions ───────────────────────────────────────────────────────────

export async function getMealCompletions(week, day) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM meal_completions WHERE week = ? AND day = ?',
    [week, day]
  );
  const result = {};
  rows.forEach(r => {
    const key = `${r.meal_id}-${r.item_index}`;
    result[key] = r;
  });
  return result;
}

export async function toggleMealItem(week, day, mealId, itemIndex, currentCompleted) {
  const db = await getDb();
  const id = `${week}-${day}-${mealId}-${itemIndex}`;
  await db.runAsync(
    'INSERT OR REPLACE INTO meal_completions (id, week, day, meal_id, item_index, completed, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, week, day, mealId, itemIndex, currentCompleted ? 0 : 1, new Date().toISOString()]
  );
}

// ── Water Tracking ─────────────────────────────────────────────────────────────

export async function getWaterGlasses(week, day) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT glasses FROM water_tracking WHERE id = ?',
    [`${week}-${day}`]
  );
  return row ? row.glasses : 0;
}

export async function setWaterGlasses(week, day, glasses) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO water_tracking (id, week, day, glasses) VALUES (?, ?, ?, ?)',
    [`${week}-${day}`, week, day, glasses]
  );
}

// ── Daily Notes ────────────────────────────────────────────────────────────────

export async function getDailyNote(week, day) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT note, timestamp FROM daily_notes WHERE id = ?',
    [`${week}-${day}`]
  );
  return row || null;
}

export async function saveDailyNote(week, day, note) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO daily_notes (id, week, day, note, timestamp) VALUES (?, ?, ?, ?, ?)',
    [`${week}-${day}`, week, day, note, new Date().toISOString()]
  );
}

export async function getAllNotes() {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT week, day, note, timestamp FROM daily_notes WHERE note != "" ORDER BY week DESC, day DESC'
  );
}

// ── Weekly Reviews ─────────────────────────────────────────────────────────────

export async function getWeeklyReview(week) {
  const db = await getDb();
  return await db.getFirstAsync(
    'SELECT * FROM weekly_reviews WHERE week = ?',
    [week]
  );
}

export async function saveWeeklyReview(week, rating, reflection) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO weekly_reviews (week, rating, reflection, timestamp) VALUES (?, ?, ?, ?)',
    [week, rating, reflection, new Date().toISOString()]
  );
}

// ── Stats ──────────────────────────────────────────────────────────────────────

export async function getStreakData() {
  const db = await getDb();
  return await db.getAllAsync(
    `SELECT DISTINCT date(timestamp, 'localtime') as date, day
     FROM workout_completions WHERE completed = 1 ORDER BY date DESC`
  );
}

export async function getOverallProgress(totalWeeks) {
  const db = await getDb();
  const completed = await db.getFirstAsync(
    'SELECT COUNT(DISTINCT week || "-" || day) as count FROM workout_completions WHERE completed = 1'
  );
  return completed ? completed.count : 0;
}

// ── Custom Plan ────────────────────────────────────────────────────────────────

export async function getCustomPlan() {
  const json = await getSetting('custom_plan');
  if (!json) return null;
  try { return JSON.parse(json); } catch { return null; }
}

export async function saveCustomPlan(plan) {
  await setSetting('custom_plan', JSON.stringify(plan));
}

export async function clearCustomPlan() {
  const db = await getDb();
  await db.runAsync('DELETE FROM settings WHERE key = ?', ['custom_plan']);
}

// ── Reset ──────────────────────────────────────────────────────────────────────

export async function resetAllData() {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM settings;
    DELETE FROM workout_completions;
    DELETE FROM meal_completions;
    DELETE FROM water_tracking;
    DELETE FROM daily_notes;
    DELETE FROM weekly_reviews;
  `);
}
