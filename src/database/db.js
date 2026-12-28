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

    CREATE TABLE IF NOT EXISTS body_weight_logs (
      id TEXT PRIMARY KEY,
      weight REAL,
      timestamp TEXT,
      note TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS exercise_set_logs (
      id TEXT PRIMARY KEY,
      week INTEGER,
      day INTEGER,
      exercise_index INTEGER,
      set_index INTEGER,
      weight REAL,
      reps INTEGER,
      completed INTEGER DEFAULT 0,
      timestamp TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_workout_comp_week_day ON workout_completions(week, day);
    CREATE INDEX IF NOT EXISTS idx_set_logs_week_day_ex ON exercise_set_logs(week, day, exercise_index);
    CREATE INDEX IF NOT EXISTS idx_meal_comp_week_day ON meal_completions(week, day);
    CREATE INDEX IF NOT EXISTS idx_water_week_day ON water_tracking(week, day);
    CREATE INDEX IF NOT EXISTS idx_daily_notes_week_day ON daily_notes(week, day);
    CREATE INDEX IF NOT EXISTS idx_body_weight_timestamp ON body_weight_logs(timestamp);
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

export async function updateSets(week, day, exerciseIndex, setsCompleted, completed = null) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}`;
  if (completed !== null) {
    await db.runAsync(
      `INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, COALESCE((SELECT log_note FROM workout_completions WHERE id = ?), ''), ?)`,
      [id, week, day, exerciseIndex, completed ? 1 : 0, setsCompleted, id, new Date().toISOString()]
    );
  } else {
    await db.runAsync(
      `INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp)
       VALUES (?, ?, ?, ?, COALESCE((SELECT completed FROM workout_completions WHERE id = ?), 0), ?, COALESCE((SELECT log_note FROM workout_completions WHERE id = ?), ''), ?)`,
      [id, week, day, exerciseIndex, id, setsCompleted, id, new Date().toISOString()]
    );
  }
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

export async function getAllReviews() {
  const db = await getDb();
  return await db.getAllAsync('SELECT * FROM weekly_reviews ORDER BY week DESC');
}

// ── Body Weight Tracking ───────────────────────────────────────────────────────

function parseNumericInput(val, fallback = 0) {
  if (typeof val === 'number') return isNaN(val) ? fallback : val;
  if (!val) return fallback;
  const parsed = parseFloat(String(val).replace(',', '.'));
  return isNaN(parsed) ? fallback : parsed;
}

export async function logWeight(weight, note = '') {
  const db = await getDb();
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
  const timestamp = new Date().toISOString();
  const numWeight = parseNumericInput(weight, 0);
  await db.runAsync(
    'INSERT INTO body_weight_logs (id, weight, timestamp, note) VALUES (?, ?, ?, ?)',
    [id, numWeight, timestamp, note]
  );
  return { id, weight: numWeight, timestamp, note };
}

export async function getWeightHistory() {
  const db = await getDb();
  return await db.getAllAsync('SELECT * FROM body_weight_logs ORDER BY timestamp DESC');
}

export async function getLatestWeight() {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM body_weight_logs ORDER BY timestamp DESC LIMIT 1');
  return row || null;
}

export async function deleteWeightLog(id) {
  const db = await getDb();
  await db.runAsync('DELETE FROM body_weight_logs WHERE id = ?', [id]);
}

// ── Stats & Analytics ──────────────────────────────────────────────────────────

export async function getWeeklyMealCompletions(week) {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT * FROM meal_completions WHERE week = ? AND completed = 1',
    [week]
  );
}

export async function getWeeklyWaterStats(week) {
  const db = await getDb();
  return await db.getAllAsync(
    'SELECT day, glasses FROM water_tracking WHERE week = ?',
    [week]
  );
}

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

export async function getUserProfile() {
  const json = await getSetting('user_profile');
  if (!json) return null;
  try { return JSON.parse(json); } catch { return null; }
}

export async function saveUserProfile(profile) {
  await setSetting('user_profile', JSON.stringify(profile));
}

// ── Exercise Set Logs (Progressive Overload) ──────────────────────────────────

export async function logExerciseSet(week, day, exerciseIndex, setIndex, weight, reps, completed = 1) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}-${setIndex}`;
  const timestamp = new Date().toISOString();
  const numWeight = parseNumericInput(weight, 0);
  const numReps = parseInt(String(reps).replace(',', '.'), 10) || 0;
  await db.runAsync(
    `INSERT OR REPLACE INTO exercise_set_logs (id, week, day, exercise_index, set_index, weight, reps, completed, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, week, day, exerciseIndex, setIndex, numWeight, numReps, completed ? 1 : 0, timestamp]
  );
  return { id, week, day, exerciseIndex, setIndex, weight: numWeight, reps: numReps, completed, timestamp };
}

export async function getExerciseSetLogs(week, day, exerciseIndex) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM exercise_set_logs WHERE week = ? AND day = ? AND exercise_index = ? ORDER BY set_index ASC',
    [week, day, exerciseIndex]
  );
  return rows;
}

export async function getAllDaySetLogs(week, day) {
  const db = await getDb();
  const rows = await db.getAllAsync(
    'SELECT * FROM exercise_set_logs WHERE week = ? AND day = ? ORDER BY exercise_index ASC, set_index ASC',
    [week, day]
  );
  return rows;
}

export async function getPreviousSessionSets(week, day, exerciseIndex) {
  const db = await getDb();
  // Match the same weekday slot (e.g. Mon Push vs prior Mon Push) so unrelated days never mix.
  // For working weeks, skip prior deload weeks (week % 4 === 0) so Phase N+1 resumes at full load.
  const row = await db.getFirstAsync(
    `SELECT week, day FROM exercise_set_logs
     WHERE day = ? AND exercise_index = ? AND week < ? AND (week % 4) != 0
       AND (completed = 1 OR weight > 0 OR reps > 0)
     ORDER BY week DESC LIMIT 1`,
    [day, exerciseIndex, week]
  ) || await db.getFirstAsync(
    `SELECT week, day FROM exercise_set_logs
     WHERE day = ? AND exercise_index = ? AND week < ?
       AND (completed = 1 OR weight > 0 OR reps > 0)
     ORDER BY week DESC LIMIT 1`,
    [day, exerciseIndex, week]
  );
  if (!row) return [];
  return await db.getAllAsync(
    'SELECT * FROM exercise_set_logs WHERE week = ? AND day = ? AND exercise_index = ? ORDER BY set_index ASC',
    [row.week, row.day, exerciseIndex]
  );
}

export async function deleteExerciseSetLog(week, day, exerciseIndex, setIndex) {
  const db = await getDb();
  const id = `${week}-${day}-${exerciseIndex}-${setIndex}`;
  await db.runAsync('DELETE FROM exercise_set_logs WHERE id = ?', [id]);
}

export async function getWeeklyVolumeStats(week) {
  const db = await getDb();
  const row = await db.getFirstAsync(
    'SELECT COALESCE(SUM(weight * reps), 0) AS total_volume, COUNT(*) AS total_sets FROM exercise_set_logs WHERE week = ? AND completed = 1',
    [week]
  );
  return {
    totalVolume: row ? Math.round(row.total_volume) : 0,
    totalSets: row ? row.total_sets : 0,
  };
}

// ── Reset ──────────────────────────────────────────────────────────────────────

export async function resetAllData() {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM settings;
      DELETE FROM workout_completions;
      DELETE FROM meal_completions;
      DELETE FROM water_tracking;
      DELETE FROM daily_notes;
      DELETE FROM weekly_reviews;
      DELETE FROM body_weight_logs;
      DELETE FROM exercise_set_logs;
    `);
  });
}

// ── Backup & Restore ───────────────────────────────────────────────────────────

export async function exportAllUserData() {
  const db = await getDb();
  const [settings, workouts, meals, water, notes, reviews, weights, setLogs] = await Promise.all([
    db.getAllAsync('SELECT * FROM settings'),
    db.getAllAsync('SELECT * FROM workout_completions'),
    db.getAllAsync('SELECT * FROM meal_completions'),
    db.getAllAsync('SELECT * FROM water_tracking'),
    db.getAllAsync('SELECT * FROM daily_notes'),
    db.getAllAsync('SELECT * FROM weekly_reviews'),
    db.getAllAsync('SELECT * FROM body_weight_logs'),
    db.getAllAsync('SELECT * FROM exercise_set_logs'),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    version: '1.3.0',
    data: {
      settings,
      workouts,
      meals,
      water,
      notes,
      reviews,
      weights,
      setLogs,
    },
  };
}

export async function importUserData(backupJson) {
  if (!backupJson || !backupJson.data) throw new Error('Invalid backup data format');
  const db = await getDb();
  const d = backupJson.data;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM settings;
      DELETE FROM workout_completions;
      DELETE FROM meal_completions;
      DELETE FROM water_tracking;
      DELETE FROM daily_notes;
      DELETE FROM weekly_reviews;
      DELETE FROM body_weight_logs;
      DELETE FROM exercise_set_logs;
    `);

    if (Array.isArray(d.settings)) {
      for (const r of d.settings) {
        await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [r.key, r.value]);
      }
    }
    if (Array.isArray(d.workouts)) {
      for (const r of d.workouts) {
        await db.runAsync(
          'INSERT OR REPLACE INTO workout_completions (id, week, day, exercise_index, completed, sets_completed, log_note, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [r.id, r.week, r.day, r.exercise_index, r.completed, r.sets_completed, r.log_note, r.timestamp]
        );
      }
    }
    if (Array.isArray(d.meals)) {
      for (const r of d.meals) {
        await db.runAsync(
          'INSERT OR REPLACE INTO meal_completions (id, week, day, meal_id, item_index, completed, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [r.id, r.week, r.day, r.meal_id, r.item_index, r.completed, r.timestamp]
        );
      }
    }
    if (Array.isArray(d.water)) {
      for (const r of d.water) {
        await db.runAsync(
          'INSERT OR REPLACE INTO water_tracking (id, week, day, glasses) VALUES (?, ?, ?, ?)',
          [r.id, r.week, r.day, r.glasses]
        );
      }
    }
    if (Array.isArray(d.notes)) {
      for (const r of d.notes) {
        await db.runAsync(
          'INSERT OR REPLACE INTO daily_notes (id, week, day, note, timestamp) VALUES (?, ?, ?, ?, ?)',
          [r.id, r.week, r.day, r.note, r.timestamp]
        );
      }
    }
    if (Array.isArray(d.reviews)) {
      for (const r of d.reviews) {
        await db.runAsync(
          'INSERT OR REPLACE INTO weekly_reviews (week, rating, reflection, timestamp) VALUES (?, ?, ?, ?)',
          [r.week, r.rating, r.reflection, r.timestamp]
        );
      }
    }
    if (Array.isArray(d.weights)) {
      for (const r of d.weights) {
        await db.runAsync(
          'INSERT OR REPLACE INTO body_weight_logs (id, weight, timestamp, note) VALUES (?, ?, ?, ?)',
          [r.id, r.weight, r.timestamp, r.note]
        );
      }
    }
    if (Array.isArray(d.setLogs)) {
      for (const r of d.setLogs) {
        await db.runAsync(
          'INSERT OR REPLACE INTO exercise_set_logs (id, week, day, exercise_index, set_index, weight, reps, completed, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [r.id, r.week, r.day, r.exercise_index, r.set_index, r.weight, r.reps, r.completed, r.timestamp]
        );
      }
    }
  });
}

