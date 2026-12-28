/**
 * planGenerator.js
 * Science-based workout, progressive overload, and nutrition planner.
 *
 * Key Evidence-Based Pillars:
 * - Split Structure:
 *   * 6-Day Push / Pull / Legs + Abs (Default & Requested):
 *       Mon/Thu: Push (Chest · Triceps · Shoulders)
 *       Tue/Fri: Pull (Back · Biceps · Forearms)
 *       Wed/Sat: Legs & Abs (Quads · Hamstrings · Glutes · Calves · Abs)
 *       Sun: Rest & Active Recovery
 *   * Full Body (3, 4, 5, 6 days/wk): Nippard-style multi-angle full body covering
 *     all major movement patterns (Squat, Hinge, Push, Pull, Shoulders, Arms/Forearms, Core).
 *   * Upper / Lower & Boxing / Conditioning also supported across 3-6 days.
 * - Exercise Selection: Movement-pattern slots with sub-muscle rotation (A vs B days),
 *   stretch-mediated hypertrophy bias, and high stimulus-to-fatigue ratio (SFR).
 * - Progressive Overload:
 *   * 4-Week Intra-Phase Waves (Accumulation -> Progression -> Peak Overload -> Active Deload)
 *   * Live Double Progression engine (hit top of rep range cleanly -> increase load).
 * - Nutrition Formula & 2:1 Diet Periodization (MATADOR):
 *   * Deficit (62kg baseline): 1500 kcal | 93g P | 43.4g F | 21g Fib | 184.3g C
 *   * 2 weeks deficit + 1 week maintenance refeed
 */

import { EXERCISE_CATALOG, getExercisesByFilter, MUSCLE_GROUPS } from '../data/exerciseCatalog.js';

export const GOALS = [
  {
    id: 'loss',
    title: 'Weight Loss & Shred',
    subtitle: 'Burn fat, retain lean mass & boost definition',
    icon: 'flame',
    color: '#f59e0b',
    defaultTargetKg: 5,
    minTargetKg: 1,
    maxTargetKg: 30,
    targetLabel: 'Target Weight Loss',
  },
  {
    id: 'muscle',
    title: 'Build Lean Muscle',
    subtitle: 'Hypertrophy, strength & athletic symmetry',
    icon: 'barbell',
    color: '#10b981',
    defaultTargetKg: 3,
    minTargetKg: 1,
    maxTargetKg: 15,
    targetLabel: 'Target Muscle Gain',
  },
  {
    id: 'gain',
    title: 'Healthy Weight Gain',
    subtitle: 'Clean surplus for dense size and strength',
    icon: 'trending-up',
    color: '#38bdf8',
    defaultTargetKg: 5,
    minTargetKg: 1,
    maxTargetKg: 25,
    targetLabel: 'Target Weight Gain',
  },
  {
    id: 'endurance',
    title: 'Stamina & Conditioning',
    subtitle: 'Work capacity, speed, agility & conditioning',
    icon: 'flash',
    color: '#f43f5e',
    defaultTargetKg: 2,
    minTargetKg: 0,
    maxTargetKg: 10,
    targetLabel: 'Target Delta',
  },
];

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, minimal daily steps', multiplier: 1.2 },
  { id: 'light', label: 'Lightly Active', desc: 'Light movement 1-3 days/wk', multiplier: 1.375 },
  { id: 'moderate', label: 'Moderately Active', desc: 'Training 4-5 days/wk (Balanced)', multiplier: 1.55 },
  { id: 'very_active', label: 'Very Active', desc: 'Training 6 days/wk or active lifestyle', multiplier: 1.725 },
];

export const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Beginner', desc: '< 1 yr lifting. Motor mastery & base sets.', icon: 'leaf-outline' },
  { id: 'intermediate', label: 'Intermediate', desc: '1-3 yrs. Structured double progression.', icon: 'trophy-outline' },
  { id: 'advanced', label: 'Advanced', desc: '3+ yrs. Higher weekly volume & overload waves.', icon: 'medal-outline' },
];

export const EQUIPMENT_OPTIONS = [
  { id: 'full_gym', label: 'Full Gym Access', desc: 'Barbells, cables, machines & dumbbells.', icon: 'fitness-outline' },
  { id: 'dumbbells', label: 'Dumbbells & Bench', desc: 'Home gym dumbbells, bench & bodyweight.', icon: 'barbell-outline' },
  { id: 'bodyweight', label: 'Bodyweight / Calisthenics', desc: 'Home calisthenics, pull-up bar & core.', icon: 'body-outline' },
  { id: 'boxing', label: 'Boxing & Conditioning', desc: 'Combat intervals, footwork & calisthenics.', icon: 'hand-left-outline' },
];

export const DAYS_PER_WEEK_OPTIONS = [
  { days: 6, label: '6 Days / week', desc: 'Mon-Sat training · Sunday rest (Optimal PPL x2)' },
  { days: 5, label: '5 Days / week', desc: 'Mon-Wed + Fri-Sat · Thu & Sun rest' },
  { days: 4, label: '4 Days / week', desc: 'Mon/Tue + Thu/Fri · Built-in recovery' },
  { days: 3, label: '3 Days / week', desc: 'Mon/Wed/Fri · High recovery full sessions' },
];

export const SPLIT_OPTIONS = [
  {
    id: 'ppl',
    label: 'Push / Pull / Legs + Abs',
    desc: 'Mon/Thu: Chest·Tri·Shldr | Tue/Fri: Back·Bi·Forearms | Wed/Sat: Legs & Abs | Sun: Rest',
    bestDays: [6, 5, 3],
  },
  {
    id: 'full_body',
    label: 'Science Full Body',
    desc: 'High-frequency full body hitting Squat, Hinge, Push, Pull, Shoulders, Arms & Core.',
    bestDays: [3, 4, 5, 6],
  },
  {
    id: 'upper_lower',
    label: 'Upper / Lower',
    desc: 'Alternating upper hypertrophy (Push+Pull+Arms) & lower strength + abs.',
    bestDays: [4, 5, 6],
  },
  {
    id: 'boxing_conditioning',
    label: 'Boxing & Conditioning',
    desc: 'Shadowboxing, bag work, HIIT intervals & combat strength.',
    bestDays: [4, 5, 6],
  },
];

export const DIET_PREFERENCES = [
  { id: 'balanced', label: 'Balanced / Omnivore', desc: 'Lean meats, eggs, dairy, complex carbs & greens' },
  { id: 'high_protein', label: 'High Protein (Non-Veg)', desc: 'Chicken, eggs, fish, greek yogurt for recovery' },
  { id: 'vegetarian', label: 'Vegetarian', desc: 'Paneer, soya, lentils, sprouts, curd & seeds' },
  { id: 'vegan', label: 'Plant-Based / Vegan', desc: 'Tofu, tempeh, edamame, beans, quinoa & oats' },
  { id: 'keto', label: 'Low-Carb / Keto', desc: 'Healthy fats, moderate protein, minimal starch' },
];

// ── BMR, TDEE & BMI Calculations ─────────────────────────────────────────────

export function calculateBMR(gender, weightKg, heightCm, ageYears) {
  const w = parseFloat(weightKg) || 62;
  const h = parseFloat(heightCm) || 175;
  const a = parseInt(ageYears, 10) || 25;

  if (gender === 'female') {
    return Math.round(10 * w + 6.25 * h - 5 * a - 161);
  }
  return Math.round(10 * w + 6.25 * h - 5 * a + 5);
}

export function calculateTDEE(bmr, activityLevelId = 'moderate') {
  const level = ACTIVITY_LEVELS.find(l => l.id === activityLevelId) || ACTIVITY_LEVELS[2];
  return Math.round(bmr * level.multiplier);
}

export function calculateBMI(weightKg, heightCm) {
  const w = parseFloat(weightKg) || 62;
  const hM = (parseFloat(heightCm) || 175) / 100;
  if (hM <= 0) return { bmi: 20.2, label: 'Normal', color: '#10b981' };
  const bmi = parseFloat((w / (hM * hM)).toFixed(1));
  let label = 'Normal';
  let color = '#10b981';
  if (bmi < 18.5) { label = 'Underweight'; color = '#38bdf8'; }
  else if (bmi >= 25 && bmi < 30) { label = 'Overweight'; color = '#f59e0b'; }
  else if (bmi >= 30) { label = 'Obese'; color = '#f43f5e'; }
  return { bmi, label, color };
}

/**
 * Formats a Date as a local YYYY-MM-DD calendar key (avoiding UTC midnight shifts).
 */
export function getLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes the active 1-based training week and 0-based weekday (Mon=0..Sun=6)
 * aligned to Monday-to-Sunday calendar weeks so every Monday advances cleanly
 * into the next week rather than repeating Week 1 when starting mid-week.
 */
export function calcCurrentWeekDay(startDateStr, totalWeeks = 16, referenceDate = new Date()) {
  const maxW = Math.max(1, parseInt(totalWeeks, 10) || 16);
  const nowDay = (referenceDate.getDay() + 6) % 7; // Mon=0..Sun=6

  if (!startDateStr || typeof startDateStr !== 'string') {
    return { week: 1, day: nowDay };
  }

  const parts = startDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => Number.isNaN(n))) {
    return { week: 1, day: nowDay };
  }

  const [sy, sm, sd] = parts;
  // Normalize both start date and reference date to UTC midnights of their calendar Monday
  // so DST transitions never introduce 23-hour rounding off-by-one errors.
  const startDow = (new Date(sy, sm - 1, sd).getDay() + 6) % 7;
  const startMondayUtc = Date.UTC(sy, sm - 1, sd) - startDow * 86400000;

  const ty = referenceDate.getFullYear();
  const tm = referenceDate.getMonth();
  const td = referenceDate.getDate();
  const todayMondayUtc = Date.UTC(ty, tm, td) - nowDay * 86400000;

  const weeksElapsed = Math.round((todayMondayUtc - startMondayUtc) / (7 * 86400000));
  const week = Math.min(Math.max(weeksElapsed + 1, 1), maxW);

  return { week, day: nowDay };
}

// ── 2:1 Diet Periodization Helper ───────────────────────────────────────────

export function getDietPeriodization(week = 1, goal = 'loss') {
  if (goal === 'loss') {
    const cycleWeek = ((week - 1) % 3) + 1;
    const isMaintenance = cycleWeek === 3;
    const cycleNumber = Math.floor((week - 1) / 3) + 1;

    return {
      week,
      cycleNumber,
      cycleWeek,
      isMaintenance,
      phaseName: isMaintenance ? 'Maintenance Refeed' : `Deficit Week ${cycleWeek} of 2`,
      shortTag: isMaintenance ? 'Refeed Wk' : `Deficit ${cycleWeek}/2`,
      tagColor: isMaintenance ? '#818cf8' : '#f59e0b',
      objective: isMaintenance
        ? 'Metabolic reset · Fuels Peak Overload lifts.'
        : 'Steady fat loss · high protein protects lean mass.',
    };
  }

  const weekInPhase = ((week - 1) % 4) + 1;
  const isDeload = weekInPhase === 4;

  if (goal === 'muscle') {
    return {
      week,
      cycleNumber: Math.floor((week - 1) / 4) + 1,
      cycleWeek: weekInPhase,
      isMaintenance: isDeload,
      phaseName: isDeload ? 'Deload & Recovery' : `Hypertrophy Wk ${weekInPhase}`,
      shortTag: isDeload ? 'Deload Wk' : `Surplus ${weekInPhase}/3`,
      tagColor: isDeload ? '#818cf8' : '#10b981',
      objective: isDeload
        ? 'Maintenance calories during deload to dissipate fatigue.'
        : 'Lean surplus fueling progressive overload and muscle growth.',
    };
  }

  if (goal === 'gain') {
    return {
      week,
      cycleNumber: Math.floor((week - 1) / 4) + 1,
      cycleWeek: weekInPhase,
      isMaintenance: isDeload,
      phaseName: isDeload ? 'Consolidation Week' : `Mass Surplus Wk ${weekInPhase}`,
      shortTag: isDeload ? 'Recovery' : `Gain ${weekInPhase}/3`,
      tagColor: isDeload ? '#818cf8' : '#38bdf8',
      objective: isDeload
        ? 'Maintenance pause to solidify new muscle tissue.'
        : 'Sustained caloric surplus for strength and mass progression.',
    };
  }

  return {
    week,
    cycleNumber: Math.floor((week - 1) / 4) + 1,
    cycleWeek: weekInPhase,
    isMaintenance: isDeload,
    phaseName: isDeload ? 'Recovery Week' : `Stamina Wk ${weekInPhase}`,
    shortTag: isDeload ? 'Recovery' : `Endurance ${weekInPhase}/3`,
    tagColor: isDeload ? '#818cf8' : '#f43f5e',
    objective: isDeload
      ? 'Light aerobic base and glycogen restoration.'
      : 'Carbohydrate-supported athletic conditioning.',
  };
}

/**
 * Computes exact nutritional targets with user's exact 62kg deficit formulas intact.
 */
export function calculateTargets(profile = {}) {
  const {
    gender = 'male',
    weight = 62,
    height = 175,
    age = 25,
    goal = 'loss',
    activityLevel = 'moderate',
  } = profile;

  const w = parseFloat(weight) || 62;
  const bmr = calculateBMR(gender, w, height, age);
  const tdee = calculateTDEE(bmr, activityLevel);

  let trainingCalories, restCalories, proteinGrams, fatGrams, fiberGrams, carbGrams;
  let maintenanceCalories, maintenanceProtein, maintenanceFat, maintenanceFiber, maintenanceCarbs;

  if (goal === 'loss') {
    trainingCalories = Math.abs(w - 62) < 0.1 ? 1500 : Math.round(w * 24.1935);
    restCalories = trainingCalories;
    proteinGrams = Math.round(w * 1.5 * 10) / 10;
    fatGrams = Math.round(w * 0.7 * 10) / 10;
    fiberGrams = Math.round((trainingCalories / 1000) * 14 * 10) / 10;
    carbGrams = Math.round(((trainingCalories - (proteinGrams * 4 + fatGrams * 9)) / 4) * 10) / 10;

    maintenanceCalories = Math.max(trainingCalories + 380, Math.round(w * 31));
    maintenanceProtein = proteinGrams;
    maintenanceFat = Math.round(w * 0.75 * 10) / 10;
    maintenanceFiber = Math.round((maintenanceCalories / 1000) * 14 * 10) / 10;
    maintenanceCarbs = Math.round(((maintenanceCalories - (maintenanceProtein * 4 + maintenanceFat * 9)) / 4) * 10) / 10;
  } else if (goal === 'muscle') {
    trainingCalories = Math.round(w * 33);
    restCalories = Math.round(w * 29);
    proteinGrams = Math.round(w * 2.0 * 10) / 10;
    fatGrams = Math.round(w * 0.8 * 10) / 10;
    fiberGrams = Math.round((trainingCalories / 1000) * 14 * 10) / 10;
    carbGrams = Math.round(((trainingCalories - (proteinGrams * 4 + fatGrams * 9)) / 4) * 10) / 10;

    maintenanceCalories = Math.round(w * 31);
    maintenanceProtein = proteinGrams;
    maintenanceFat = fatGrams;
    maintenanceFiber = Math.round((maintenanceCalories / 1000) * 14 * 10) / 10;
    maintenanceCarbs = Math.round(((maintenanceCalories - (maintenanceProtein * 4 + maintenanceFat * 9)) / 4) * 10) / 10;
  } else if (goal === 'gain') {
    trainingCalories = Math.round(w * 36);
    restCalories = Math.round(w * 32);
    proteinGrams = Math.round(w * 1.8 * 10) / 10;
    fatGrams = Math.round(w * 1.0 * 10) / 10;
    fiberGrams = Math.round((trainingCalories / 1000) * 14 * 10) / 10;
    carbGrams = Math.round(((trainingCalories - (proteinGrams * 4 + fatGrams * 9)) / 4) * 10) / 10;

    maintenanceCalories = Math.round(w * 31);
    maintenanceProtein = proteinGrams;
    maintenanceFat = fatGrams;
    maintenanceFiber = Math.round((maintenanceCalories / 1000) * 14 * 10) / 10;
    maintenanceCarbs = Math.round(((maintenanceCalories - (maintenanceProtein * 4 + maintenanceFat * 9)) / 4) * 10) / 10;
  } else {
    trainingCalories = Math.round(w * 31);
    restCalories = Math.round(w * 27);
    proteinGrams = Math.round(w * 1.6 * 10) / 10;
    fatGrams = Math.round(w * 0.7 * 10) / 10;
    fiberGrams = Math.round((trainingCalories / 1000) * 14 * 10) / 10;
    carbGrams = Math.round(((trainingCalories - (proteinGrams * 4 + fatGrams * 9)) / 4) * 10) / 10;

    maintenanceCalories = trainingCalories;
    maintenanceProtein = proteinGrams;
    maintenanceFat = fatGrams;
    maintenanceFiber = fiberGrams;
    maintenanceCarbs = carbGrams;
  }

  const waterLiters = Math.min(5, Math.max(2.8, parseFloat((w * 0.035 + 0.8).toFixed(1))));
  const waterGlasses = Math.min(20, Math.max(10, Math.round(waterLiters / 0.25)));

  return {
    bmr,
    tdee,
    trainingCalories,
    restCalories,
    proteinGrams,
    carbGrams,
    fatGrams,
    fiberGrams,
    deficit: {
      calories: trainingCalories,
      protein: proteinGrams,
      carbs: carbGrams,
      fats: fatGrams,
      fiber: fiberGrams,
    },
    maintenance: {
      calories: maintenanceCalories,
      protein: maintenanceProtein,
      carbs: maintenanceCarbs,
      fats: maintenanceFat,
      fiber: maintenanceFiber,
    },
    waterLiters,
    waterGlasses,
  };
}

// ── Nutrition & Meal Generator ───────────────────────────────────────────────

export function generateMeals(goal, trainingCalories, restCalories, targetProtein, dietPreference = 'balanced') {
  const scaleTrain = (trainingCalories || 1500) / 1500;
  const scaleRest = (restCalories || 1380) / 1500;

  const mealSets = {
    balanced: {
      breakfast: [
        { name: 'Rolled Oats with Skimmed Milk & Chia Seeds', portion: `${Math.round(45 * scaleTrain)}g oats + 200ml milk + 1 tsp chia`, calories: Math.round(260 * scaleTrain), protein: Math.round(13 * scaleTrain), carbs: Math.round(38 * scaleTrain), fats: 6, fiber: 5 },
        { name: 'Boiled Egg Whites / Low-Fat Paneer', portion: '2 egg whites or 60g low-fat paneer', calories: Math.round(110 * scaleTrain), protein: Math.round(14 * scaleTrain), carbs: 2, fats: 4, fiber: 0 },
      ],
      lunch: [
        { name: 'Whole Wheat Roti or Brown Rice', portion: '2 medium rotis or 1 cup brown rice', calories: Math.round(200 * scaleTrain), protein: 6, carbs: Math.round(42 * scaleTrain), fats: 2, fiber: 4 },
        { name: 'Grilled Chicken Breast or Low-Fat Paneer Curry', portion: `${Math.round(120 * scaleTrain)}g chicken or 90g paneer`, calories: Math.round(190 * scaleTrain), protein: Math.round(32 * scaleTrain), carbs: 4, fats: 5, fiber: 1 },
        { name: 'Mixed Cucumber, Tomato & Carrot Salad', portion: '1 bowl with lemon & sea salt', calories: 45, protein: 1, carbs: 9, fats: 0, fiber: 3 },
      ],
      snack: [
        { name: 'Greek Yogurt or Fresh Curd with Berries', portion: '150g curd + handful berries', calories: Math.round(120 * scaleTrain), protein: Math.round(9 * scaleTrain), carbs: 14, fats: 3, fiber: 2 },
        { name: 'Almonds or Walnuts', portion: '8-10 almonds (12g)', calories: Math.round(75 * scaleTrain), protein: 3, carbs: 2, fats: 7, fiber: 2 },
      ],
      preworkout: [
        { name: 'Black Coffee + 1 Small Banana', portion: '1 cup black coffee + 1 banana (80g)', calories: Math.round(90 * scaleTrain), protein: 1, carbs: 22, fats: 0, fiber: 2 },
      ],
      dinner: [
        { name: 'Grilled Fish / Tofu / Chicken Breast with Steamed Veggies', portion: `${Math.round(120 * scaleTrain)}g protein + broccoli & beans`, calories: Math.round(220 * scaleTrain), protein: Math.round(28 * scaleTrain), carbs: 10, fats: 6, fiber: 4 },
        { name: 'Warm Yellow Dal or Clear Vegetable Soup', portion: '1 medium bowl (150g)', calories: Math.round(110 * scaleTrain), protein: 6, carbs: 16, fats: 2, fiber: 3 },
      ],
    },
    high_protein: {
      breakfast: [
        { name: 'Egg White Omelet with Spinach & 1 Whole Egg', portion: '3 whites + 1 whole egg + spinach', calories: Math.round(190 * scaleTrain), protein: Math.round(22 * scaleTrain), carbs: 3, fats: 6, fiber: 1 },
        { name: 'Rolled Oats with Cinnamon & Chia Seeds', portion: `${Math.round(40 * scaleTrain)}g oats in water/almond milk`, calories: Math.round(160 * scaleTrain), protein: 6, carbs: 28, fats: 3, fiber: 4 },
      ],
      lunch: [
        { name: 'Herb Grilled Chicken Breast or Soya Chunks', portion: `${Math.round(140 * scaleTrain)}g chicken or 60g soya chunks`, calories: Math.round(220 * scaleTrain), protein: Math.round(36 * scaleTrain), carbs: 3, fats: 4, fiber: 2 },
        { name: 'Multigrain Roti or Quinoa', portion: '1-2 rotis or 3/4 cup cooked quinoa', calories: Math.round(160 * scaleTrain), protein: 5, carbs: 32, fats: 2, fiber: 4 },
        { name: 'Cruciferous Greens Salad (Broccoli, Lettuce, Lemon)', portion: '1 large bowl', calories: 45, protein: 3, carbs: 7, fats: 1, fiber: 4 },
      ],
      snack: [
        { name: 'Greek Yogurt or Whey Isolate', portion: '1 scoop whey or 160g non-fat greek yogurt', calories: Math.round(130 * scaleTrain), protein: Math.round(22 * scaleTrain), carbs: 4, fats: 1, fiber: 0 },
        { name: 'Crisp Apple or Pear', portion: '1 small fruit (100g)', calories: 60, protein: 0, carbs: 15, fats: 0, fiber: 3 },
      ],
      preworkout: [
        { name: 'Espresso or Black Americano + 1 Medjool Date', portion: '1 coffee shot + 1 date (20g)', calories: 70, protein: 1, carbs: 17, fats: 0, fiber: 2 },
      ],
      dinner: [
        { name: 'Pan-Seared White Fish / Lemon Chicken Breast', portion: `${Math.round(130 * scaleTrain)}g lean fish or chicken`, calories: Math.round(200 * scaleTrain), protein: Math.round(30 * scaleTrain), carbs: 2, fats: 4, fiber: 0 },
        { name: 'Sauteed Zucchini, Bell Peppers & French Beans', portion: '1 bowl cooked in 1/2 tsp olive oil', calories: 85, protein: 3, carbs: 10, fats: 3, fiber: 4 },
      ],
    },
    vegetarian: {
      breakfast: [
        { name: 'Sprouted Moong & Chickpea Chaat with Lemon', portion: '1 bowl (120g) sprouts + cucumber & tomato', calories: Math.round(170 * scaleTrain), protein: Math.round(12 * scaleTrain), carbs: 26, fats: 2, fiber: 6 },
        { name: 'Low-Fat Paneer Slices or Paneer Bhurji', portion: `${Math.round(75 * scaleTrain)}g low-fat paneer`, calories: Math.round(150 * scaleTrain), protein: Math.round(16 * scaleTrain), carbs: 4, fats: 7, fiber: 0 },
      ],
      lunch: [
        { name: 'Whole Wheat Chapati', portion: '2 medium chapatis (60g flour)', calories: Math.round(180 * scaleTrain), protein: 6, carbs: 36, fats: 2, fiber: 4 },
        { name: 'Soya Chunks Curry or Low-Fat Paneer Gravy', portion: `${Math.round(50 * scaleTrain)}g dry soya or 80g paneer`, calories: Math.round(210 * scaleTrain), protein: Math.round(26 * scaleTrain), carbs: 14, fats: 6, fiber: 6 },
        { name: 'Yellow Moong Dal with Cumin', portion: '1 medium bowl (150g)', calories: Math.round(120 * scaleTrain), protein: 7, carbs: 18, fats: 2, fiber: 3 },
        { name: 'Cucumber & Mint Raita', portion: '100g low-fat curd + grated cucumber', calories: 60, protein: 4, carbs: 6, fats: 2, fiber: 1 },
      ],
      snack: [
        { name: 'Roasted Makhana & Roasted Chana', portion: '20g makhana + 20g chana', calories: Math.round(140 * scaleTrain), protein: Math.round(7 * scaleTrain), carbs: 22, fats: 3, fiber: 4 },
        { name: 'Chilled Spiced Buttermilk (Chaas)', portion: '1 tall glass (250ml)', calories: 45, protein: 3, carbs: 4, fats: 1, fiber: 0 },
      ],
      preworkout: [
        { name: 'Black Coffee + 1 Banana', portion: '1 mug + 1 small banana', calories: 90, protein: 1, carbs: 22, fats: 0, fiber: 2 },
      ],
      dinner: [
        { name: 'Tofu / Paneer Stir-Fry with Broccoli & Mushrooms', portion: `${Math.round(100 * scaleTrain)}g tofu/paneer + mixed veggies`, calories: Math.round(220 * scaleTrain), protein: Math.round(20 * scaleTrain), carbs: 12, fats: 8, fiber: 4 },
        { name: 'Warm Lentil Soup or Vegetable Broth', portion: '1 bowl', calories: 75, protein: 4, carbs: 12, fats: 1, fiber: 3 },
      ],
    },
    vegan: {
      breakfast: [
        { name: 'Protein Oatmeal with Soy Milk & Chia Seeds', portion: '45g oats + 200ml soy milk + 1 tsp chia', calories: Math.round(270 * scaleTrain), protein: Math.round(16 * scaleTrain), carbs: 38, fats: 6, fiber: 6 },
        { name: 'Fresh Papaya or Apple Slices', portion: '100g fruit', calories: 50, protein: 1, carbs: 12, fats: 0, fiber: 2 },
      ],
      lunch: [
        { name: 'Tofu & Edamame Quinoa Power Bowl', portion: `${Math.round(110 * scaleTrain)}g firm tofu + 40g edamame + quinoa`, calories: Math.round(290 * scaleTrain), protein: Math.round(24 * scaleTrain), carbs: 32, fats: 7, fiber: 6 },
        { name: 'Spinach & Chickpea Curry', portion: '1 medium bowl (150g)', calories: Math.round(160 * scaleTrain), protein: 9, carbs: 22, fats: 4, fiber: 5 },
        { name: 'Green Salad with Lemon Dressing', portion: '1 bowl cucumber, greens & flaxseeds', calories: 50, protein: 2, carbs: 6, fats: 2, fiber: 2 },
      ],
      snack: [
        { name: 'Roasted Soynuts & Pumpkin Seeds', portion: '25g roasted seeds & soynuts', calories: Math.round(130 * scaleTrain), protein: Math.round(10 * scaleTrain), carbs: 6, fats: 7, fiber: 3 },
        { name: 'Fresh Orange or Guava', portion: '1 fruit', calories: 60, protein: 1, carbs: 14, fats: 0, fiber: 3 },
      ],
      preworkout: [
        { name: 'Black Coffee + 2 Medjool Dates', portion: '1 mug + 2 dates', calories: 110, protein: 1, carbs: 28, fats: 0, fiber: 2 },
      ],
      dinner: [
        { name: 'Tempeh or Soya Chunk Stir-Fry with Beans', portion: `${Math.round(100 * scaleTrain)}g tempeh/soya + veggies`, calories: Math.round(240 * scaleTrain), protein: Math.round(26 * scaleTrain), carbs: 12, fats: 8, fiber: 6 },
        { name: 'Steamed Broccoli, Carrots & Zucchini', portion: '1 large bowl', calories: 65, protein: 3, carbs: 11, fats: 1, fiber: 4 },
      ],
    },
    keto: {
      breakfast: [
        { name: '2-Egg Omelet with Spinach & Butter', portion: '2 whole eggs + spinach in 1 tsp grass-fed butter', calories: Math.round(220 * scaleTrain), protein: Math.round(14 * scaleTrain), carbs: 2, fats: 17, fiber: 1 },
        { name: 'Avocado Slices with Sea Salt', portion: '1/3 medium avocado (50g)', calories: Math.round(85 * scaleTrain), protein: 1, carbs: 4, fats: 8, fiber: 3 },
      ],
      lunch: [
        { name: 'Grilled Herb Chicken Thigh / Salmon', portion: `${Math.round(130 * scaleTrain)}g chicken thigh or salmon`, calories: Math.round(260 * scaleTrain), protein: Math.round(30 * scaleTrain), carbs: 0, fats: 14, fiber: 0 },
        { name: 'Sauteed Asparagus & Mushrooms in Olive Oil', portion: '1 bowl in 1 tsp olive oil', calories: 95, protein: 3, carbs: 4, fats: 7, fiber: 2 },
      ],
      snack: [
        { name: 'Handful of Walnuts & Macadamia Nuts', portion: '20g mixed keto nuts', calories: Math.round(140 * scaleTrain), protein: 3, carbs: 2, fats: 14, fiber: 2 },
      ],
      preworkout: [
        { name: 'Black Coffee with 1/2 tsp MCT Oil', portion: 'Bullet coffee', calories: 45, protein: 0, carbs: 0, fats: 5, fiber: 0 },
      ],
      dinner: [
        { name: 'Pan-Seared Paneer / Fish Fillet', portion: `${Math.round(120 * scaleTrain)}g paneer/fish`, calories: Math.round(220 * scaleTrain), protein: Math.round(24 * scaleTrain), carbs: 3, fats: 12, fiber: 0 },
        { name: 'Cauliflower Rice with Garlic & Herbs', portion: '1.5 cups sauteed cauliflower', calories: 55, protein: 2, carbs: 5, fats: 2, fiber: 3 },
      ],
    },
  };

  const activeDietKey = mealSets[dietPreference] ? dietPreference : 'high_protein';
  const template = mealSets[activeDietKey];

  const buildDayMeals = (scale, isRestDay = false) => [
    {
      id: 'breakfast',
      label: isRestDay ? 'Rest & Repair Breakfast' : 'Power Breakfast',
      icon: '🍳',
      suggestedCalories: Math.round(370 * scale),
      suggestedProtein: Math.round(targetProtein * 0.28),
      items: template.breakfast,
    },
    {
      id: 'lunch',
      label: isRestDay ? 'Nourishing Lunch' : 'Lean High-Protein Lunch',
      icon: '🍛',
      suggestedCalories: Math.round(440 * scale),
      suggestedProtein: Math.round(targetProtein * 0.35),
      items: template.lunch,
    },
    {
      id: 'snack',
      label: 'Afternoon Fuel',
      icon: '🍎',
      suggestedCalories: Math.round(190 * scale),
      suggestedProtein: Math.round(targetProtein * 0.12),
      items: template.snack,
    },
    ...(!isRestDay ? [{
      id: 'preworkout',
      label: 'Pre-Workout Energizer',
      icon: '⚡',
      suggestedCalories: Math.round(90 * scale),
      suggestedProtein: 2,
      items: template.preworkout,
    }] : []),
    {
      id: 'dinner',
      label: isRestDay ? 'Light Recovery Dinner' : 'Lean Recovery Dinner',
      icon: '🌙',
      suggestedCalories: Math.round(330 * scale),
      suggestedProtein: Math.round(targetProtein * 0.25),
      items: template.dinner,
    },
  ];

  return {
    training: {
      label: 'Training Day',
      meals: buildDayMeals(scaleTrain, false),
      targets: {
        calories: { min: Math.round(trainingCalories - 50), max: Math.round(trainingCalories + 50), unit: 'kcal/day' },
        protein: { min: Math.round(targetProtein - 5), max: Math.round(targetProtein + 10), unit: 'g/day' },
        water: { min: 3.0, max: 4.0, unit: 'L/day' },
        sleep: { min: 7.5, unit: 'hrs/night' },
        steps: { min: 8000, max: 12000, unit: 'steps/day' },
      },
    },
    rest: {
      label: 'Rest Day',
      meals: buildDayMeals(scaleRest, true),
      targets: {
        calories: { min: Math.round(restCalories - 50), max: Math.round(restCalories + 50), unit: 'kcal/day' },
        protein: { min: Math.round(targetProtein - 5), max: Math.round(targetProtein + 5), unit: 'g/day' },
        water: { min: 2.8, max: 3.5, unit: 'L/day' },
        sleep: { min: 8.0, unit: 'hrs/night' },
        steps: { min: 6000, max: 9000, unit: 'steps/day' },
      },
    },
  };
}

export function generateDietPlan(profile) {
  const targets = calculateTargets(profile);
  const meals = generateMeals(
    profile.goal || 'loss',
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams,
    profile.dietPreference || 'high_protein'
  );
  return {
    ...meals,
    trainingDay: meals.training,
    restDay: meals.rest,
  };
}

// ── 16-Week Periodization Phases & Wave Progression ─────────────────────────

export const PHASE_CONFIGS = {
  1: {
    id: 1,
    name: 'Phase 1: Hypertrophy Base',
    weeks: 'Weeks 1-4',
    color: '#38bdf8',
    focus: 'Controlled Tempo, Stretch Hypertrophy & Baseline Volume',
    compoundSets: 3,
    compoundReps: '8-12',
    isolationSets: 3,
    isolationReps: '12-15',
    targetRpe: 'RPE 7-8 (2 RIR)',
  },
  2: {
    id: 2,
    name: 'Phase 2: Volume Accumulation',
    weeks: 'Weeks 5-8',
    color: '#818cf8',
    focus: 'Double Progression & Progressive Density',
    compoundSets: 4,
    compoundReps: '8-10',
    isolationSets: 3,
    isolationReps: '10-15',
    targetRpe: 'RPE 8-8.5 (1-2 RIR)',
  },
  3: {
    id: 3,
    name: 'Phase 3: Strength & Tension',
    weeks: 'Weeks 9-12',
    color: '#f43f5e',
    focus: 'Heavy Mechanical Tension & Compound Overload',
    compoundSets: 4,
    compoundReps: '6-8',
    isolationSets: 3,
    isolationReps: '10-12',
    targetRpe: 'RPE 8.5-9 (1 RIR)',
  },
  4: {
    id: 4,
    name: 'Phase 4: Athletic Peak',
    weeks: 'Weeks 13-16',
    color: '#10b981',
    focus: 'Peak Work Capacity, Crisp Definition & Supercompensation',
    compoundSets: 4,
    compoundReps: '6-10',
    isolationSets: 3,
    isolationReps: '12-15',
    targetRpe: 'RPE 8.5-9.5 (0-1 RIR)',
  },
};

export const PROGRESSION_WAVES = {
  1: {
    id: 1,
    label: 'Accumulation',
    subLabel: '2-3 RIR · Form & Stretch',
    tag: 'Wk 1 · Accumulation',
    desc: 'Establish baseline working weights with 2-3s controlled eccentrics at 2 RIR.',
    repDelta: 0,
    setDelta: 0,
    rpe: '2 RIR',
    overloadTip: 'Calibrate baseline weight cleanly with full stretch at bottom (2 RIR).',
  },
  2: {
    id: 2,
    label: 'Progression',
    subLabel: '+1-2 Reps or +2.5kg',
    tag: 'Wk 2 · Double Progression',
    desc: 'Beat last week by +1 to +2 reps per set or add load once upper rep target is hit.',
    repDelta: 1,
    setDelta: 0,
    rpe: '1-2 RIR',
    overloadTip: 'Double Progression: Beat last session by +1-2 reps or bump +2.5kg.',
  },
  3: {
    id: 3,
    label: 'Peak Overload',
    subLabel: '+1 Compound Set · 0-1 RIR',
    tag: 'Wk 3 · Peak Overload',
    desc: 'Highest mesocycle stimulus (+1 set on primary compounds). Pairs with Maintenance Refeed!',
    repDelta: 1,
    setDelta: 1,
    rpe: '0-1 RIR',
    overloadTip: 'Peak Overload: Push working sets to 0-1 RIR using refeed energy.',
  },
  4: {
    id: 4,
    label: 'Active Deload',
    subLabel: '-35% Sets & Load · 3-4 RIR',
    tag: 'Wk 4 · Active Deload',
    desc: 'Cut sets (-1/exercise) & load (~30-35%) at 3-4 RIR to flush fatigue before next phase.',
    repDelta: 0,
    setDelta: -1,
    rpe: '3-4 RIR',
    overloadTip: 'Active Deload: Reduce weight ~30-35% (or stop 3-4 reps short) with crisp speed.',
  },
};

/**
 * Computes a personalized Double Progression target based on logged history & progression wave.
 */
export function computeOverloadTarget(exercise, prevSessionSets = [], weekInPhase = 1) {
  const wave = PROGRESSION_WAVES[weekInPhase] || PROGRESSION_WAVES[1];
  if (!exercise) return null;

  const repRangeMatch = String(exercise.reps || '').match(/(\d+)\s*-\s*(\d+)/);
  const loReps = repRangeMatch ? parseInt(repRangeMatch[1], 10) : parseInt(exercise.reps, 10) || 10;
  const hiReps = repRangeMatch ? parseInt(repRangeMatch[2], 10) : loReps + 2;

  const validPrev = (prevSessionSets || []).filter(s => s && (s.reps > 0 || s.weight > 0));
  const maxPrevWeight = validPrev.length > 0 ? Math.max(...validPrev.map(s => Number(s.weight) || 0)) : 0;
  const avgPrevReps = validPrev.length > 0
    ? Math.round(validPrev.reduce((a, s) => a + (Number(s.reps) || 0), 0) / validPrev.length)
    : 0;

  if (weekInPhase === 4) {
    if (maxPrevWeight > 0) {
      const deloadKg = Math.max(2.5, Math.round((maxPrevWeight * 0.65) / 2.5) * 2.5);
      return {
        badge: `Deload ~${deloadKg}kg × ${loReps}`,
        detail: `Deload (~65% load): Use ~${deloadKg} kg for ${loReps} crisp reps (${wave.rpe}).`,
        tone: 'indigo',
        suggestedWeight: deloadKg,
        suggestedReps: loReps,
      };
    }
    if (avgPrevReps > 0) {
      const deloadReps = Math.max(3, Math.round(avgPrevReps * 0.65));
      return {
        badge: `Deload ~${deloadReps} reps`,
        detail: `Deload (-35% volume): Stop at ~${deloadReps} crisp reps (${wave.rpe}) for recovery.`,
        tone: 'indigo',
        suggestedWeight: 0,
        suggestedReps: deloadReps,
      };
    }
    return {
      badge: 'Deload -35% Vol',
      detail: wave.overloadTip,
      tone: 'indigo',
      suggestedReps: loReps,
    };
  }

  if (validPrev.length === 0) {
    return {
      badge: `${exercise.rir || wave.rpe}`,
      detail: wave.overloadTip,
      tone: 'neutral',
    };
  }

  const minPrevReps = Math.min(...validPrev.map(s => Number(s.reps) || 0));

  // Bodyweight / unweighted set check
  if (maxPrevWeight <= 0) {
    const nextReps = minPrevReps >= hiReps ? `${hiReps + 1}+` : `${Math.min(hiReps, minPrevReps + 1)}-${hiReps}`;
    return {
      badge: `Aim ${nextReps} reps`,
      detail: minPrevReps >= hiReps
        ? `Mastered ${hiReps} reps! Add 3s slow eccentric or harder variation.`
        : `Previous avg ${avgPrevReps} reps -> Push for ${nextReps} clean reps today.`,
      tone: 'emerald',
    };
  }

  // Double Progression rule:
  // If minimum reps across working sets >= top of range, bump load!
  if (minPrevReps >= hiReps) {
    const bump = maxPrevWeight >= 40 ? 2.5 : 1.25;
    const nextWeight = Number((maxPrevWeight + bump).toFixed(2));
    return {
      badge: `↑ Try ${nextWeight}kg × ${loReps}`,
      detail: `Hit ${minPrevReps}+ reps on ${maxPrevWeight}kg! Level up to ${nextWeight}kg for ${loReps}+ reps.`,
      tone: 'emerald',
    };
  }

  const nextRepGoal = Math.min(hiReps, avgPrevReps + 1);
  return {
    badge: `Target ${maxPrevWeight}kg × ${nextRepGoal}`,
    detail: `Keep ${maxPrevWeight}kg and beat last session (${avgPrevReps} -> ${nextRepGoal}+ reps).`,
    tone: 'cyan',
  };
}

// ── 7-Day Schedule Builder ───────────────────────────────────────────────────

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function buildWeeklySchedule(splitType = 'ppl', daysPerWeek = 6) {
  const split = splitType || 'ppl';
  let schedule = [];

  if (split === 'boxing_conditioning') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power · Chest, Shoulders & Tri', focus: 'Boxing + Upper Push', icon: '🥊', isRest: false },
        { type: 'rest', label: 'Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'boxing_lower', label: 'Footwork · Legs & Abs', focus: 'Boxing + Lower Core', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'boxing_pull', label: 'Fight HIIT · Back, Biceps & Forearms', focus: 'Boxing + Pull', icon: '🔥', isRest: false },
        { type: 'cardio', label: 'Zone 2 Roadwork & Mobility', focus: 'Active Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest Day', focus: 'Full Recovery', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power · Push Calisthenics', focus: 'Chest · Tri · Shldr', icon: '🥊', isRest: false },
        { type: 'boxing_lower', label: 'Footwork & Legs + Abs', focus: 'Legs & Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Mid-Week Recovery', focus: 'Rest', icon: '😴', isRest: true },
        { type: 'boxing_hiit', label: 'Heavy Bag & Fight HIIT', focus: 'Conditioning', icon: '⚡', isRest: false },
        { type: 'boxing_pull', label: 'Defense Drills · Back, Bi & Forearms', focus: 'Pull & Grip', icon: '🔥', isRest: false },
        { type: 'cardio', label: 'Zone 2 Roadwork', focus: 'Active Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest Day', focus: 'Full Recovery', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power · Push Focus', focus: 'Chest · Tri · Shldr', icon: '🥊', isRest: false },
        { type: 'boxing_pull', label: 'Defense · Back, Biceps & Forearms', focus: 'Back · Bi · Forearms', icon: '🏋️', isRest: false },
        { type: 'boxing_lower', label: 'Footwork & Plyo Legs + Abs', focus: 'Legs & Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Active Rest & Mobility', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'boxing_hiit', label: 'Fight Camp HIIT & Heavy Bag', focus: 'Bag & Speed', icon: '🔥', isRest: false },
        { type: 'boxing_full', label: 'Combat Full Body & Core', focus: 'Total Athletic', icon: '💪', isRest: false },
        { type: 'rest', label: 'Full Rest Day', focus: 'Full Recovery', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing · Chest, Triceps & Shoulders', focus: 'Chest · Tri · Shldr', icon: '🥊', isRest: false },
        { type: 'boxing_pull', label: 'Defense · Back, Biceps & Forearms', focus: 'Back · Bi · Forearms', icon: '🥊', isRest: false },
        { type: 'boxing_lower', label: 'Footwork · Legs & Abs', focus: 'Legs & Abs', icon: '⚡', isRest: false },
        { type: 'boxing_hiit', label: 'Heavy Bag & Push Power', focus: 'Bag + Push', icon: '🔥', isRest: false },
        { type: 'boxing_pull', label: 'Conditioning · Pull & Grip', focus: 'Pull & Forearms', icon: '💪', isRest: false },
        { type: 'boxing_full', label: 'Championship Full Body & Abs', focus: 'Legs & Core', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Full Rest & Recovery', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    }
  } else if (split === 'ppl') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'push_1', label: 'Chest, Triceps & Shoulders', focus: 'Push', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'pull_1', label: 'Back, Biceps & Forearms', focus: 'Pull', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'legs_1', label: 'Legs & Abs', focus: 'Legs & Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'push_1', label: 'Chest, Triceps & Shoulders', focus: 'Push', icon: '💪', isRest: false },
        { type: 'pull_1', label: 'Back, Biceps & Forearms', focus: 'Pull', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Mid-Week Rest', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'legs_1', label: 'Legs & Abs', focus: 'Legs & Abs', icon: '🦵', isRest: false },
        { type: 'fullbody_d', label: 'Full Body Weak-Point Pump', focus: 'Shoulders · Arms · Core', icon: '🔥', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'push_1', label: 'Chest, Triceps & Shoulders', focus: 'Push A', icon: '💪', isRest: false },
        { type: 'pull_1', label: 'Back, Biceps & Forearms', focus: 'Pull A', icon: '🏋️', isRest: false },
        { type: 'legs_1', label: 'Legs & Abs', focus: 'Legs & Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'upper_a', label: 'Upper Hypertrophy & Arms', focus: 'Chest · Back · Arms', icon: '💪', isRest: false },
        { type: 'legs_2', label: 'Posterior Legs & Abs', focus: 'Hinge · Glutes · Abs', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    } else {
      // Exact 6-Day Requested Split:
      // Mon: Chest, Triceps, Shoulders
      // Tue: Back, Biceps, Forearms
      // Wed: Legs & Abs
      // Thu-Sat: Repeat (B rotations targeting alternate angles)
      // Sun: 1 Day Rest
      schedule = [
        { type: 'push_1', label: 'Chest, Triceps & Shoulders', focus: 'Push A · Heavy Chest & Tri', icon: '💪', isRest: false },
        { type: 'pull_1', label: 'Back, Biceps & Forearms', focus: 'Pull A · Width & Flexors', icon: '🏋️', isRest: false },
        { type: 'legs_1', label: 'Legs & Abs', focus: 'Legs A · Quads & Lower Abs', icon: '🦵', isRest: false },
        { type: 'push_2', label: 'Chest, Triceps & Shoulders', focus: 'Push B · OHP & Upper Chest', icon: '💪', isRest: false },
        { type: 'pull_2', label: 'Back, Biceps & Forearms', focus: 'Pull B · Rows & Forearms', icon: '🏋️', isRest: false },
        { type: 'legs_2', label: 'Legs & Abs', focus: 'Legs B · Hinge, Glutes & Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Rest & Recovery', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    }
  } else if (split === 'full_body') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Squat · Push · Pull)', focus: 'Quads · Chest · Back · Bi · Abs', icon: '🔥', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_b', label: 'Full Body B (Hinge · OHP · Arms)', focus: 'Hamstrings · Shldr · Row · Tri · Forearms', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_c', label: 'Full Body C (Unilateral · Complete)', focus: 'Lunge · Incline · Pull · Delts · Core', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Squat · Chest · Width)', focus: 'Quad · Chest · Lat · Bi · Abs', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Hinge · Shoulders · Tri)', focus: 'Hinge · OHP · Row · Tri · Forearms', icon: '💪', isRest: false },
        { type: 'rest', label: 'Mid-Week Rest', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_c', label: 'Full Body C (Unilateral · Upper)', focus: 'Split Squat · Incline · Pull · Core', icon: '🦵', isRest: false },
        { type: 'fullbody_d', label: 'Full Body D (Glutes · Weak-Points)', focus: 'Hip Thrust · Fly · Rear Delt · Forearms', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      // Nippard-inspired High-Frequency 5-Day Full Body (Each day biases one lead pattern without junk volume)
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Leg & Push Focus)', focus: 'Squat · Bench · Lat · Bi · Abs', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Posterior & OHP Focus)', focus: 'RDL · OHP · Row · Tri · Forearms', icon: '💪', isRest: false },
        { type: 'fullbody_c', label: 'Full Body C (Upper & Lateral Focus)', focus: 'Split Squat · Incline · Pull · Lateral', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_d', label: 'Full Body D (Arms, Delts & Glutes)', focus: 'Hip Thrust · Fly · Bi · Tri · Obliques', icon: '🔥', isRest: false },
        { type: 'fullbody_e', label: 'Full Body E (Thickness, Grip & Abs)', focus: 'Leg Curl · Row · Calves · Forearms · Abs', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Squat · Push)', focus: 'Quad · Chest · Lat · Abs', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Hinge · Row)', focus: 'Hinge · OHP · Row · Forearms', icon: '💪', isRest: false },
        { type: 'fullbody_c', label: 'Full Body C (Unilateral · Arms)', focus: 'Split Squat · Incline · Bi · Tri', icon: '⚡', isRest: false },
        { type: 'fullbody_d', label: 'Full Body D (Upper Pump & Core)', focus: 'Fly · Row · Lateral · Obliques', icon: '🔥', isRest: false },
        { type: 'fullbody_e', label: 'Full Body E (Posterior & Grip)', focus: 'Leg Curl · Pull · Calves · Grip', icon: '💪', isRest: false },
        { type: 'cardio', label: 'Conditioning, Forearms & Abs', focus: 'Zone 2 · Core · Weak Points', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    }
  } else {
    // Upper / Lower
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body A (Push & Pull)', focus: 'Chest · Back · Shoulders · Tri', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'lower_a', label: 'Lower Body & Abs', focus: 'Quads · Hamstrings · Calves · Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'upper_b', label: 'Upper Body B (Arms & Forearms)', focus: 'Incline · Row · Bi · Forearms', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest Day', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body A (Strength Focus)', focus: 'Chest · Back · Shoulders · Tri', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower Body A (Quad Focus & Abs)', focus: 'Squats · Curls · Calves · Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Mid-Week Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'upper_b', label: 'Upper Body B (Row, Bi & Forearms)', focus: 'OHP · Row · Biceps · Forearms', icon: '🏋️', isRest: false },
        { type: 'lower_b', label: 'Lower Body B (Hinge & Obliques)', focus: 'RDL · Split Squat · Abs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Zone 2 Walk & Mobility', focus: 'Recovery', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest Day', focus: 'Rest', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body A (Strength)', focus: 'Chest · Back · OHP · Tri', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower Body A (Quads & Abs)', focus: 'Squat · Curl · Calves · Abs', icon: '🦵', isRest: false },
        { type: 'upper_b', label: 'Upper Body B (Bi, Tri & Forearms)', focus: 'Incline · Row · Arms · Forearms', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', focus: 'Recovery', icon: '😴', isRest: true },
        { type: 'lower_b', label: 'Lower Body B (Posterior & Core)', focus: 'RDL · Unilateral · Calves · Abs', icon: '🦵', isRest: false },
        { type: 'cardio', label: 'Athletic Conditioning & Core', focus: 'Conditioning · Forearms · Abs', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest Day', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'upper_a', label: 'Upper A (Heavy Push/Pull)', focus: 'Chest · Back · Shoulders', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower A (Quads & Abs)', focus: 'Quads · Calves · Lower Abs', icon: '🦵', isRest: false },
        { type: 'upper_b', label: 'Upper B (Shoulders, Bi & Forearms)', focus: 'OHP · Row · Bi · Forearms', icon: '🏋️', isRest: false },
        { type: 'lower_b', label: 'Lower B (Hinge & Obliques)', focus: 'RDL · Glutes · Calves · Abs', icon: '🦵', isRest: false },
        { type: 'upper_a', label: 'Upper C (Incline, Tri & Forearms)', focus: 'Upper Chest · Tri · Rear Delt', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower C & Conditioning', focus: 'Unilateral · Hamstrings · Core', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest Day', focus: '1 Day Rest', icon: '😴', isRest: true },
      ];
    }
  }

  return schedule.map((slot, idx) => ({
    ...slot,
    day: DAY_NAMES[idx],
    dayIndex: idx,
  }));
}

export function applyRepBonus(repsString, bonus) {
  if (repsString === undefined || repsString === null || !bonus) return repsString;
  const str = String(repsString).trim();
  if (/(sec|min|hr|hour)/i.test(str) || /^\d+\s*[sm]$/i.test(str)) {
    return repsString;
  }
  const range = str.match(/^(\d+)\s*-\s*(\d+)(\s*\/.*)?$/);
  if (range) {
    const lo = Math.max(1, parseInt(range[1], 10) + bonus);
    const hi = Math.max(lo, parseInt(range[2], 10) + bonus);
    const suffix = range[3] || '';
    return `${lo}-${hi}${suffix}`;
  }
  const single = str.match(/^(\d+)(\s*\/.*)?$/);
  if (single) {
    const val = Math.max(1, parseInt(single[1], 10) + bonus);
    const suffix = single[2] || '';
    return `${val}${suffix}`;
  }
  return repsString;
}

// ── Science-Based Movement Pattern Templates ─────────────────────────────────

const SESSION_SLOT_TEMPLATES = {
  // PUSH A: Chest, Triceps, Shoulders (Horizontal Chest + Long-Head Triceps + Lateral Delts focus)
  push_1: [
    { pattern: 'horizontal_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'incline_push', fallbacks: ['chest_fly', 'horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'vertical_push', fallbacks: ['lateral_raise'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'lateral_raise', fallbacks: ['rear_delt'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'tricep_overhead', fallbacks: ['tricep_pushdown'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'tricep_pushdown', fallbacks: ['tricep_overhead'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'isolation', variant: 0, restSec: 60, optionalBeginner: true },
  ],
  // PUSH B: Chest, Triceps, Shoulders (OHP + Upper Chest Stretch + Lateral Triceps + Rear Delts)
  push_2: [
    { pattern: 'vertical_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'incline_push', fallbacks: ['horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'chest_fly', fallbacks: ['horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'lateral_raise', fallbacks: ['rear_delt'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'tricep_pushdown', fallbacks: ['tricep_overhead'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'compound', variant: 1, restSec: 90 },
    { pattern: 'rear_delt', fallbacks: ['tricep_overhead'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60, optionalBeginner: true },
  ],
  // PULL A: Back, Biceps, Forearms (Lat Width + High-SFR Mid-Back Row + Lat Isolation + Bicep Stretch + Brachioradialis/Flexors)
  pull_1: [
    { pattern: 'vertical_pull', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'horizontal_pull', fallbacks: ['lat_pullover'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'lat_pullover', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'bicep_stretch', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'forearm_brach', fallbacks: ['forearm_flex'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'forearm_flex', fallbacks: ['forearm_ext'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],
  // PULL B: Back, Biceps, Forearms (Heavy Barbell/Two-Arm Row + Lat Isolation + Bicep Peak + Forearm Extensors/Grip)
  pull_2: [
    { pattern: 'horizontal_pull', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'lat_pullover', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'isolation', variant: 0, restSec: 90 },
    { pattern: 'bicep_peak', fallbacks: ['bicep_stretch'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'bicep_stretch', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 1, restSec: 75, optionalBeginner: true },
    { pattern: 'forearm_brach', fallbacks: ['forearm_ext'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'forearm_ext', fallbacks: ['forearm_flex'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 45 },
  ],
  // LEGS & ABS A: Quad Dominant + Hamstring Curl + Gastrocnemius Calves + Lower Abs
  legs_1: [
    { pattern: 'squat', fallbacks: ['unilateral_leg'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'unilateral_leg', fallbacks: ['leg_extension'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'leg_curl', fallbacks: ['hip_hinge'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_lower', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 1, restSec: 45, optionalBeginner: true },
  ],
  // LEGS & ABS B: Posterior Hinge + Unilateral Quad + Soleus Calves + Weighted/Oblique Abs
  legs_2: [
    { pattern: 'hip_hinge', fallbacks: ['leg_curl'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'unilateral_leg', fallbacks: ['squat'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'leg_extension', fallbacks: ['leg_curl', 'hip_hinge'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'ab_flexion', fallbacks: ['ab_lower'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_lower'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],

  // SCIENCE-BASED FULL BODY ROTATION (Every muscle & movement pattern covered across A/B/C/D/E!)
  fullbody_a: [
    { pattern: 'squat', fallbacks: ['unilateral_leg'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'horizontal_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'vertical_pull', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'lateral_raise', fallbacks: ['vertical_push'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'bicep_stretch', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_lower', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],
  fullbody_b: [
    { pattern: 'hip_hinge', fallbacks: ['leg_curl'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'vertical_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'horizontal_pull', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'tricep_overhead', fallbacks: ['tricep_pushdown'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'forearm_brach', fallbacks: ['forearm_flex'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'calf', fallbacks: ['ab_anti_rot'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 60, optionalBeginner: true },
  ],
  fullbody_c: [
    { pattern: 'unilateral_leg', fallbacks: ['squat'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'incline_push', fallbacks: ['horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'horizontal_pull', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'rear_delt', fallbacks: ['lateral_raise'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'tricep_pushdown', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_flexion', fallbacks: ['ab_anti_rot'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],
  fullbody_d: [
    { pattern: 'hip_hinge', fallbacks: ['leg_extension'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'chest_fly', fallbacks: ['horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'lat_pullover', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'lateral_raise', fallbacks: ['rear_delt'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'bicep_peak', fallbacks: ['bicep_stretch'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'forearm_flex', fallbacks: ['ab_anti_rot'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],
  fullbody_e: [
    { pattern: 'leg_curl', fallbacks: ['squat'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 90 },
    { pattern: 'horizontal_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'vertical_pull', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'forearm_ext', fallbacks: ['forearm_brach'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_lower'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45, optionalBeginner: true },
  ],

  // UPPER / LOWER
  upper_a: [
    { pattern: 'horizontal_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'vertical_pull', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'incline_push', fallbacks: ['chest_fly'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'lateral_raise', fallbacks: ['vertical_push'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'tricep_overhead', fallbacks: ['tricep_pushdown'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'bicep_stretch', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 60, optionalBeginner: true },
  ],
  upper_b: [
    { pattern: 'vertical_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'horizontal_pull', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'chest_fly', fallbacks: ['horizontal_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'rear_delt', fallbacks: ['lateral_raise'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'bicep_peak', fallbacks: ['bicep_stretch'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'forearm_brach', fallbacks: ['forearm_flex'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 60, optionalBeginner: true },
  ],
  lower_a: [
    { pattern: 'squat', fallbacks: ['unilateral_leg'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'unilateral_leg', fallbacks: ['leg_extension'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 120 },
    { pattern: 'leg_curl', fallbacks: ['hip_hinge'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'ab_lower', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 60 },
  ],
  lower_b: [
    { pattern: 'hip_hinge', fallbacks: ['leg_curl'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 150 },
    { pattern: 'unilateral_leg', fallbacks: ['squat'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 1, restSec: 120 },
    { pattern: 'leg_extension', fallbacks: ['leg_curl'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 75 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 1, restSec: 60 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],

  // BOXING & CONDITIONING
  boxing_upper: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BOXING, tier: 'conditioning', variant: 0, restSec: 60 },
    { pattern: 'horizontal_push', fallbacks: ['incline_push'], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'vertical_push', fallbacks: ['lateral_raise'], muscleGroup: MUSCLE_GROUPS.SHOULDERS, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'tricep_pushdown', fallbacks: ['tricep_overhead'], muscleGroup: MUSCLE_GROUPS.TRICEPS, tier: 'compound', variant: 0, restSec: 60 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_lower'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],
  boxing_pull: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BOXING, tier: 'conditioning', variant: 1, restSec: 60 },
    { pattern: 'vertical_pull', fallbacks: ['horizontal_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'horizontal_pull', fallbacks: ['vertical_pull'], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'bicep_stretch', fallbacks: ['bicep_peak'], muscleGroup: MUSCLE_GROUPS.BICEPS, tier: 'isolation', variant: 0, restSec: 60 },
    { pattern: 'forearm_flex', fallbacks: ['forearm_ext'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 45 },
  ],
  boxing_lower: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BOXING, tier: 'conditioning', variant: 2, restSec: 60 },
    { pattern: 'squat', fallbacks: ['unilateral_leg'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'unilateral_leg', fallbacks: ['hip_hinge'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 45 },
    { pattern: 'ab_lower', fallbacks: ['ab_anti_rot'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],
  boxing_hiit: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BOXING, tier: 'conditioning', variant: 3, restSec: 60 },
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.CARDIO, tier: 'conditioning', variant: 0, restSec: 45 },
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.CARDIO, tier: 'conditioning', variant: 1, restSec: 45 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_flexion'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],
  boxing_full: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BOXING, tier: 'conditioning', variant: 0, restSec: 60 },
    { pattern: 'horizontal_push', fallbacks: [], muscleGroup: MUSCLE_GROUPS.CHEST, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'squat', fallbacks: [], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'compound', variant: 1, restSec: 90 },
    { pattern: 'horizontal_pull', fallbacks: [], muscleGroup: MUSCLE_GROUPS.BACK, tier: 'compound', variant: 0, restSec: 90 },
    { pattern: 'ab_lower', fallbacks: [], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],

  // ACTIVE CONDITIONING / WEAK POINTS
  cardio: [
    { pattern: 'conditioning', fallbacks: [], muscleGroup: MUSCLE_GROUPS.CARDIO, tier: 'conditioning', variant: 2, restSec: 60 },
    { pattern: 'forearm_flex', fallbacks: ['forearm_ext'], muscleGroup: MUSCLE_GROUPS.FOREARMS, tier: 'isolation', variant: 0, restSec: 45 },
    { pattern: 'calf', fallbacks: ['calf'], muscleGroup: MUSCLE_GROUPS.LEGS, tier: 'isolation', variant: 0, restSec: 45 },
    { pattern: 'ab_anti_rot', fallbacks: ['ab_lower'], muscleGroup: MUSCLE_GROUPS.CORE, tier: 'isolation', variant: 0, restSec: 45 },
  ],
};

function scoreCandidateForEquipment(ex, equipment) {
  const name = ex.name.toLowerCase();
  const id = ex.id.toLowerCase();

  if (equipment === 'full_gym') {
    if (name.includes('barbell') || name.includes('ez-bar') || name.includes('cable') || name.includes('leg press') || name.includes('extension') || name.includes('curl') || name.includes('pulldown') || name.includes('close-grip') || name.includes('ohp')) return 5;
    if (name.includes('dumbbell') || name.includes('incline') || name.includes('chest-supported') || name.includes('hip thrust') || name.includes('bulgarian') || name.includes('calf')) return 4;
    if (id.includes('pullups') || id.includes('dips') || id.includes('leg_raises')) return 3;
    return 1;
  }

  if (equipment === 'dumbbells') {
    if (name.includes('dumbbell') || name.includes('arnold') || name.includes('hammer') || name.includes('zottman') || name.includes('farmer') || name.includes('goblet') || name.includes('suitcase') || name.includes('rdl') || name.includes('wrist')) return 5;
    if (id.includes('bulgarian') || id.includes('reverse_lunges') || id.includes('hip_thrusts') || id.includes('calf_raises')) return 4;
    return 2;
  }

  if (equipment === 'boxing') {
    if (id.includes('boxing') || id.includes('boxer') || id.includes('shadowboxing') || id.includes('heavy_bag') || id.includes('plyo') || id.includes('jump')) return 5;
    if (ex.equipment.includes('boxing')) return 3;
    return 1;
  }

  // bodyweight / calisthenics
  if (id.includes('tempo') || id.includes('decline') || id.includes('pike') || id.includes('pullups') || id.includes('chin_ups') || id.includes('dips') || id.includes('bulgarian') || id.includes('sissy') || id.includes('hamstring_walkouts') || id.includes('dead_hang')) return 5;
  if (ex.equipment.includes('bodyweight')) return 3;
  return 1;
}

function pickExerciseForSlot(slot, equipment, experience, selectedIds) {
  const patternsToTry = [slot.pattern, ...(slot.fallbacks || [])];
  let pool = [];

  for (const pat of patternsToTry) {
    let candidates = getExercisesByFilter({
      equipment,
      muscleGroup: slot.pattern === 'conditioning' ? slot.muscleGroup : undefined,
      movementPattern: pat,
    });

    if (candidates.length === 0) {
      candidates = getExercisesByFilter({
        equipment,
        muscleGroup: slot.muscleGroup,
      });
    }

    if (experience !== 'beginner') {
      const filtered = candidates.filter(c => !c.id.includes('knee_') && !c.id.includes('incline_pushups'));
      if (filtered.length > 0) candidates = filtered;
    }

    candidates = candidates.filter(c => !selectedIds.has(c.id));
    if (candidates.length > 0) {
      pool = candidates;
      break;
    }
  }

  // Fallback across whole muscleGroup matching equipment
  if (pool.length === 0) {
    let fallbackPool = getExercisesByFilter({ equipment, muscleGroup: slot.muscleGroup });
    fallbackPool = fallbackPool.filter(c => !selectedIds.has(c.id));
    pool = fallbackPool;
  }

  if (pool.length === 0) return null;

  const sorted = [...pool].sort((a, b) => scoreCandidateForEquipment(b, equipment) - scoreCandidateForEquipment(a, equipment));
  const idx = Math.min(slot.variant || 0, sorted.length - 1);
  return sorted[idx] || sorted[0];
}

function buildWarmupForSession(slotType, isBoxing) {
  if (isBoxing || slotType.startsWith('boxing')) {
    return {
      name: 'Boxing Warm-Up: Bounce & Arm Circles 2 min + Hip & Neck Mobility 2 min + Crisp Shadowboxing 1 min',
      duration: '5 min',
    };
  }
  if (slotType.startsWith('push')) {
    return {
      name: 'Upper Push Warm-Up: Arm Circles 20 reps + Band/Wall Shoulder Dislocates 15 reps + Scapular Push-ups 15 reps + Light Ramp-Up Set',
      duration: '5 min',
    };
  }
  if (slotType.startsWith('pull')) {
    return {
      name: 'Upper Pull Warm-Up: Dead Hang 30 sec + Thoracic Rotations 10 reps/side + Face Pulls / Y-T Raises 15 reps + Light Row Warm-Up',
      duration: '5 min',
    };
  }
  if (slotType.startsWith('legs') || slotType.startsWith('lower')) {
    return {
      name: 'Lower Body Warm-Up: Leg Swings 15 reps/side + World Greatest Stretch 6/side + Deep Squat Ankle Rocks 15 reps + Bodyweight Squats 15 reps',
      duration: '5 min',
    };
  }
  return {
    name: 'Full Body Warm-Up: Jumping Jacks or Rope 2 min + World Greatest Stretch 6/side + Scapular Push-ups 15 reps + Bodyweight Squats 15 reps',
    duration: '5 min',
  };
}

function buildCooldownForSession(slotType, isBoxing) {
  if (isBoxing || slotType.startsWith('boxing')) {
    return {
      name: "Cool-Down: Doorway Chest Stretch 45s + Wrist Flexor Stretch 30s/side + Child's Pose 60s + Slow Nasal Breathing 90s",
      duration: '4 min',
    };
  }
  if (slotType.startsWith('pull')) {
    return {
      name: "Cool-Down: Lat Overhead Bar Stretch 45s + Forearm Flexor/Extensor Stretch 30s/side + Child's Pose 60s",
      duration: '4 min',
    };
  }
  if (slotType.startsWith('legs') || slotType.startsWith('lower')) {
    return {
      name: "Cool-Down: Couch Hip Flexor Stretch 45s/side + Hamstring Stretch 60s + Standing Calf Stretch 45s/side",
      duration: '4 min',
    };
  }
  return {
    name: "Cool-Down: Doorway Chest Stretch 45s + Overhead Tricep Stretch 30s/side + Child's Pose 60s",
    duration: '4 min',
  };
}

/**
 * Assemble exercises cleanly for a specific slotType using biomechanical movement templates.
 */
function assembleSessionExercises(slotType, equipment, phaseNumber, goal, experience) {
  const phaseCfg = PHASE_CONFIGS[phaseNumber] || PHASE_CONFIGS[1];
  const isBoxing = equipment === 'boxing' || slotType.startsWith('boxing');
  const slots = SESSION_SLOT_TEMPLATES[slotType] || SESSION_SLOT_TEMPLATES.fullbody_a;

  const list = [buildWarmupForSession(slotType, isBoxing)];
  const selectedIds = new Set();

  slots.forEach((slot) => {
    if (experience === 'beginner' && slot.optionalBeginner) return;

    const item = pickExerciseForSlot(slot, equipment, experience, selectedIds);
    if (!item) return;

    selectedIds.add(item.id);
    const isCompound = item.tier === 'compound';

    let sets = item.defaultSets || (isCompound ? phaseCfg.compoundSets : phaseCfg.isolationSets);
    let reps = item.defaultReps || (isCompound ? phaseCfg.compoundReps : phaseCfg.isolationReps);

    // Phase progression across the 16 weeks (phases 1 -> 4)
    if (!item.duration) {
      if (isCompound) {
        sets = phaseCfg.compoundSets;
        // Keep natural higher rep floor for bodyweight calisthenics movements
        if (equipment === 'bodyweight' || equipment === 'boxing') {
          reps = item.defaultReps || phaseCfg.compoundReps;
        } else {
          reps = phaseCfg.compoundReps;
        }
      } else {
        sets = phaseCfg.isolationSets;
        reps = item.defaultReps || phaseCfg.isolationReps;
      }

      if (goal === 'gain' && isCompound && equipment !== 'bodyweight') {
        reps = phaseNumber >= 3 ? '5-8' : '6-10';
      } else if (goal === 'endurance') {
        reps = isCompound ? '12-15' : '15-20';
      }

      if (experience === 'beginner') {
        sets = Math.min(sets, 3);
      } else if (experience === 'advanced' && isCompound) {
        sets = Math.max(sets, 4);
      }
    }

    const entry = {
      id: item.id,
      name: item.name,
      muscleGroup: item.muscleGroup,
      subMuscle: item.subMuscle || null,
      tier: item.tier || (isCompound ? 'compound' : 'isolation'),
      restSec: item.restSec || slot.restSec || (isCompound ? 120 : 60),
      rir: item.rir || phaseCfg.targetRpe,
      overloadMethod: item.overloadMethod || 'double_progression',
      instructions: item.instructions || '',
    };

    if (item.duration) {
      entry.duration = item.duration;
    } else {
      entry.sets = sets;
      entry.reps = reps;
    }

    list.push(entry);
  });

  list.push(buildCooldownForSession(slotType, isBoxing));
  return list;
}

/**
 * Generates custom 4-phase periodized workouts based on user profile.
 * Supports both `profile.splitType` and `profile.split`.
 */
export function generateWorkouts(profile = {}) {
  const splitType = profile.splitType || profile.split || 'ppl';
  const daysPerWeek = parseInt(profile.daysPerWeek, 10) || 6;
  const equipment = profile.equipment || 'full_gym';
  const experience = profile.experience || 'intermediate';
  const goal = profile.goal || 'loss';

  const weeklySchedule = buildWeeklySchedule(splitType, daysPerWeek);
  const workoutPlans = {};

  for (let phase = 1; phase <= 4; phase++) {
    workoutPlans[phase] = {};

    weeklySchedule.forEach((daySlot) => {
      if (daySlot.isRest) {
        workoutPlans[phase][daySlot.type] = {
          title: daySlot.label,
          focus: daySlot.focus || 'Recovery',
          exercises: [
            { name: 'Active Recovery Walk (8,000-10,000 steps)', duration: '25-35 min' },
            { name: 'Full Body Mobility & Nasal Breathing', duration: '10-15 min' },
            { name: 'Hydration, Protein Target & 8+ Hours Sleep', duration: '' },
          ],
        };
        return;
      }

      const exercises = assembleSessionExercises(
        daySlot.type,
        equipment,
        phase,
        goal,
        experience
      );

      workoutPlans[phase][daySlot.type] = {
        title: daySlot.label,
        focus: daySlot.focus || '',
        exercises,
      };
    });
  }

  return {
    workoutPlans,
    weeklySchedule,
  };
}

/**
 * Master Plan Generator
 */
export function generateFullPlan(profile = {}) {
  const resolvedSplit = profile.splitType || profile.split || 'ppl';
  const resolvedDays = parseInt(profile.daysPerWeek, 10) || 6;

  const cleanProfile = {
    weight: 62,
    height: 175,
    age: 25,
    gender: 'male',
    goal: 'loss',
    activityLevel: 'moderate',
    dietPreference: 'high_protein',
    equipment: 'full_gym',
    daysPerWeek: resolvedDays,
    split: resolvedSplit,
    splitType: resolvedSplit,
    experience: 'intermediate',
    ...profile,
    split: resolvedSplit,
    splitType: resolvedSplit,
    daysPerWeek: resolvedDays,
  };

  const targets = calculateTargets(cleanProfile);
  const dietPlans = generateMeals(
    cleanProfile.goal,
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams,
    cleanProfile.dietPreference
  );
  const { workoutPlans, weeklySchedule } = generateWorkouts(cleanProfile);

  return {
    version: 5,
    profile: cleanProfile,
    targets,
    dietPlans,
    workoutPlans,
    weeklySchedule,
    phases: PHASE_CONFIGS,
    generatedAt: new Date().toISOString(),
  };
}
