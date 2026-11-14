/**
 * planGenerator.js
 * Advanced personalized workout and nutrition generator.
 *
 * Factors in:
 * - Goal: 'loss' | 'muscle' | 'gain' | 'endurance'
 * - Target change (kg to lose or gain)
 * - Gender: 'male' | 'female'
 * - Age, Height (cm), Weight (kg)
 * - Activity Level: 'sedentary' | 'light' | 'moderate' | 'very_active'
 * - Experience: 'beginner' | 'intermediate' | 'advanced'
 * - Equipment: 'bodyweight' | 'dumbbells' | 'full_gym' | 'boxing'
 * - Training Frequency: 3 | 4 | 5 | 6 days per week
 * - Workout Split: 'full_body' | 'upper_lower' | 'ppl' | 'boxing_conditioning'
 * - Dietary Preference: 'balanced' | 'high_protein' | 'vegetarian' | 'vegan' | 'keto'
 *
 * Exact User Dietary Formula & 2:1 Periodization:
 * - Deficit Daily Calories: body weight (62kg) * 24.1935 = 1500 kcal
 * - Daily Protein: body weight (62kg) * 1.5 = 93g
 * - Daily Fat: body weight (62kg) * 0.7 = 43.4g
 * - Daily Fiber: calories / 1000 * 14 = 21g
 * - Daily Carbs: (calories - (protein * 4 + fat * 9)) / 4 = 184.3g
 * - 2:1 Diet Periodization: 2 weeks deficit + 1 week maintenance refeed
 */

import { PHASES as BASE_PHASES } from '../data/workoutData.js';
import { EXERCISE_CATALOG, getExercisesByFilter } from '../data/exerciseCatalog.js';

export const GOALS = [
  {
    id: 'loss',
    title: 'Weight Loss & Shred',
    subtitle: 'Burn fat, tone up, and boost stamina',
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
    subtitle: 'Hypertrophy, strength, and athletic definition',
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
    subtitle: 'Build size, energy, and robust strength',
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
    subtitle: 'Functional mobility, cardio capacity & speed',
    icon: 'flash',
    color: '#f43f5e',
    defaultTargetKg: 2,
    minTargetKg: 0,
    maxTargetKg: 10,
    targetLabel: 'Target Delta',
  },
];

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, minimal daily movement', multiplier: 1.2 },
  { id: 'light', label: 'Lightly Active', desc: 'Light exercise 1-3 days/wk', multiplier: 1.375 },
  { id: 'moderate', label: 'Moderately Active', desc: 'Training 4-5 days/wk (Recommended)', multiplier: 1.55 },
  { id: 'very_active', label: 'Very Active', desc: 'Intense training 6-7 days/wk or physical job', multiplier: 1.725 },
];

export const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Beginner', desc: '< 1 year training. Focus on motor patterns and form.', icon: 'leaf-outline' },
  { id: 'intermediate', label: 'Intermediate', desc: '1–3 years training. Ready for volume & progressive overload.', icon: 'trophy-outline' },
  { id: 'advanced', label: 'Advanced', desc: '3+ years experience. Higher intensity & specialized splits.', icon: 'medal-outline' },
];

export const EQUIPMENT_OPTIONS = [
  { id: 'bodyweight', label: 'Bodyweight Only', desc: 'No equipment needed. Home calisthenics & core.', icon: 'body-outline' },
  { id: 'dumbbells', label: 'Dumbbells & Bench', desc: 'Home gym with adjustable dumbbells and flat surface.', icon: 'barbell-outline' },
  { id: 'full_gym', label: 'Full Gym Access', desc: 'Barbells, cables, squat racks, and machines.', icon: 'fitness-outline' },
  { id: 'boxing', label: 'Boxing & Calisthenics', desc: 'Jump rope, shadowboxing, bag work, and bodyweight.', icon: 'hand-left-outline' },
];

export const DAYS_PER_WEEK_OPTIONS = [
  { days: 3, label: '3 Days / week', desc: 'Full body sessions with rest in between (Mon/Wed/Fri)' },
  { days: 4, label: '4 Days / week', desc: 'Upper/Lower or Hybrid split (Mon/Tue/Thu/Fri)' },
  { days: 5, label: '5 Days / week', desc: 'PPL or Upper/Lower with high frequency (Mon-Wed/Fri-Sat)' },
  { days: 6, label: '6 Days / week', desc: 'Dedicated push/pull/legs or athletic camp (Mon-Sat)' },
];

export const SPLIT_OPTIONS = [
  { id: 'full_body', label: 'Full Body', desc: 'Hit all major muscle groups each workout. Maximum recovery.', bestDays: [3, 4] },
  { id: 'upper_lower', label: 'Upper / Lower', desc: 'Dedicated upper body and lower body days for balanced growth.', bestDays: [4, 5] },
  { id: 'ppl', label: 'Push / Pull / Legs', desc: 'Chest/Tri (Push), Back/Bi (Pull), and Legs for optimal hypertrophy.', bestDays: [3, 5, 6] },
  { id: 'boxing_conditioning', label: 'Boxing & Conditioning', desc: 'Boxing skills, footwork, HIIT intervals & calisthenics.', bestDays: [4, 5, 6] },
];

export const DIET_PREFERENCES = [
  { id: 'balanced', label: 'Balanced / Omnivore', desc: 'Wholesome lean meats, dairy, complex carbs & veggies' },
  { id: 'high_protein', label: 'High Protein (Non-Veg)', desc: 'Chicken, eggs, fish, greek yogurt for fast recovery' },
  { id: 'vegetarian', label: 'Vegetarian', desc: 'Paneer, lentils, chickpeas, sprouts, curd & seeds' },
  { id: 'vegan', label: 'Plant-Based / Vegan', desc: 'Tofu, soya, beans, quinoa, oats, nuts & seeds' },
  { id: 'keto', label: 'Low-Carb / Keto', desc: 'Healthy fats, moderate protein, minimal sugars/starches' },
];

// ── BMR & TDEE Calculations ──────────────────────────────────────────────────

export function calculateBMR(gender, weightKg, heightCm, ageYears) {
  const w = parseFloat(weightKg) || 62;
  const h = parseFloat(heightCm) || 175;
  const a = parseInt(ageYears) || 25;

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

// ── 2:1 Diet Periodization Helper ───────────────────────────────────────────

/**
 * 2:1 Diet Periodization (MATADOR Protocol):
 * 2 weeks in deficit + 1 week at maintenance refeed.
 * Cycles continuously across 16 weeks:
 * Weeks 1, 2: Deficit (Cycle 1)
 * Week 3: Maintenance Refeed (Cycle 1)
 * Weeks 4, 5: Deficit (Cycle 2)
 * Week 6: Maintenance Refeed (Cycle 2)
 * Weeks 7, 8: Deficit (Cycle 3)
 * Week 9: Maintenance Refeed (Cycle 3)
 * Weeks 10, 11: Deficit (Cycle 4)
 * Week 12: Maintenance Refeed (Cycle 4)
 * Weeks 13, 14: Deficit (Cycle 5)
 * Week 15: Maintenance Refeed (Cycle 5)
 * Week 16: Deficit (Final Polish)
 */
export function getDietPeriodization(week = 1, goal = 'loss') {
  if (goal === 'loss') {
    const cycleWeek = ((week - 1) % 3) + 1; // 1, 2, or 3
    const isMaintenance = cycleWeek === 3;
    const cycleNumber = Math.floor((week - 1) / 3) + 1;

    return {
      week,
      cycleNumber,
      cycleWeek,
      isMaintenance,
      phaseName: isMaintenance ? 'Maintenance Week' : `Deficit Week ${cycleWeek} of 2`,
      shortTag: isMaintenance ? 'Maintenance Refeed' : `Deficit Wk ${cycleWeek}/2`,
      tagColor: isMaintenance ? '#818cf8' : '#f59e0b',
      objective: isMaintenance
        ? 'Energy & Metabolic Reset: +90g complex carbs to refill glycogen, elevate thyroid/leptin, and fuel peak training.'
        : 'Caloric Deficit: Fat loss active while hitting high protein to protect lean muscle mass.',
    };
  } else if (goal === 'muscle') {
    const weekInPhase = ((week - 1) % 4) + 1;
    const isDeload = weekInPhase === 4;
    return {
      week,
      cycleNumber: Math.floor((week - 1) / 4) + 1,
      cycleWeek: weekInPhase,
      isMaintenance: isDeload,
      phaseName: isDeload ? 'Deload & Recovery Week' : `Hypertrophy Surplus Wk ${weekInPhase}`,
      shortTag: isDeload ? 'Deload Recov' : `Hypertrophy Wk ${weekInPhase}`,
      tagColor: isDeload ? '#818cf8' : '#10b981',
      objective: isDeload
        ? 'Active Deload & Recovery: Moderate intake to dissipate CNS fatigue and prepare for next mesocycle.'
        : 'Lean Hypertrophy Surplus: High protein and clean surplus fueling muscular repair and progressive overload.',
    };
  } else if (goal === 'gain') {
    const weekInPhase = ((week - 1) % 4) + 1;
    const isDeload = weekInPhase === 4;
    return {
      week,
      cycleNumber: Math.floor((week - 1) / 4) + 1,
      cycleWeek: weekInPhase,
      isMaintenance: isDeload,
      phaseName: isDeload ? 'Recovery Week' : `Mass Surplus Wk ${weekInPhase}`,
      shortTag: isDeload ? 'Mass Recovery' : `Mass Gain Wk ${weekInPhase}`,
      tagColor: isDeload ? '#818cf8' : '#38bdf8',
      objective: isDeload
        ? 'Recovery: Maintenance calories to solidify new tissue gains.'
        : 'Anabolic Mass Building: Sustained clean caloric surplus to build raw muscle tissue and dense strength.',
    };
  } else {
    // endurance
    const weekInPhase = ((week - 1) % 4) + 1;
    const isDeload = weekInPhase === 4;
    return {
      week,
      cycleNumber: Math.floor((week - 1) / 4) + 1,
      cycleWeek: weekInPhase,
      isMaintenance: isDeload,
      phaseName: isDeload ? 'Recovery Week' : `Endurance Capacity Wk ${weekInPhase}`,
      shortTag: isDeload ? 'Capacity Recov' : `Stamina Wk ${weekInPhase}`,
      tagColor: isDeload ? '#818cf8' : '#f43f5e',
      objective: isDeload
        ? 'Restoration: Light aerobic base and muscle recovery.'
        : 'Athletic Glycogen Density: High-carb endurance fueling VO2 max and stamina.',
    };
  }
}

/**
 * Computes exact nutritional targets with goal-driven formulas:
 */
export function calculateTargets(profile = {}) {
  const {
    gender = 'male',
    weight = 62,
    height = 175,
    age = 25,
    goal = 'loss',
    activityLevel = 'moderate',
    dietPreference = 'high_protein',
  } = profile;

  const w = parseFloat(weight) || 62;
  const bmr = calculateBMR(gender, w, height, age);
  const tdee = calculateTDEE(bmr, activityLevel);

  let trainingCalories, restCalories, proteinGrams, fatGrams, fiberGrams, carbGrams;
  let maintenanceCalories, maintenanceProtein, maintenanceFat, maintenanceFiber, maintenanceCarbs;

  if (goal === 'loss') {
    // Exact user-specified formula for 62kg weight loss:
    // body weight 62 * 24.1935 = 1500 kcal daily
    // body weight 62 * 1.5 = 93g protein
    // body weight 62 * 0.7 = 43.4g fat
    // calories 1500 / 1000 * 14 = 21g fiber
    // calories - (P*4 + F*9) / 4 = 184.3g carbs
    trainingCalories = Math.abs(w - 62) < 0.1 ? 1500 : Math.round(w * 24.1935);
    restCalories = trainingCalories;
    proteinGrams = Math.round(w * 1.5 * 10) / 10;
    fatGrams = Math.round(w * 0.7 * 10) / 10;
    fiberGrams = Math.round((trainingCalories / 1000) * 14 * 10) / 10;
    carbGrams = Math.round(((trainingCalories - (proteinGrams * 4 + fatGrams * 9)) / 4) * 10) / 10;

    // Maintenance refeed (2:1 periodization)
    maintenanceCalories = Math.max(trainingCalories + 380, Math.round(w * 31));
    maintenanceProtein = proteinGrams;
    maintenanceFat = Math.round(w * 0.75 * 10) / 10;
    maintenanceFiber = Math.round((maintenanceCalories / 1000) * 14 * 10) / 10;
    maintenanceCarbs = Math.round(((maintenanceCalories - (maintenanceProtein * 4 + maintenanceFat * 9)) / 4) * 10) / 10;
  } else if (goal === 'muscle') {
    // Lean Hypertrophy: slight clean surplus + high protein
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
    // Healthy Weight Gain: mass building surplus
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
    // Stamina & Conditioning: high-carb athletic endurance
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

  // Calibrated meal items for 1500 kcal baseline (~350-480 kcal per main meal)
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
        { name: 'Greek Yogurt or Fresh Curd with Berries', portion: '150g curd + handful blueberries', calories: Math.round(120 * scaleTrain), protein: Math.round(9 * scaleTrain), carbs: 14, fats: 3, fiber: 2 },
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
        { name: 'Greek Yogurt or Whey Isolate with Water', portion: '1 scoop whey or 160g non-fat greek yogurt', calories: Math.round(130 * scaleTrain), protein: Math.round(22 * scaleTrain), carbs: 4, fats: 1, fiber: 0 },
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
        { name: 'Roasted Makhana (Foxnuts) & Roasted Chana', portion: '20g makhana + 20g chana', calories: Math.round(140 * scaleTrain), protein: Math.round(7 * scaleTrain), carbs: 22, fats: 3, fiber: 4 },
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
        { name: 'Fresh Papaya or Apple slices', portion: '100g fruit', calories: 50, protein: 1, carbs: 12, fats: 0, fiber: 2 },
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
        { name: 'Pan-Seared Low-Fat Paneer / Fish Fillet', portion: `${Math.round(120 * scaleTrain)}g paneer/fish`, calories: Math.round(220 * scaleTrain), protein: Math.round(24 * scaleTrain), carbs: 3, fats: 12, fiber: 0 },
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

// ── Workout Routine Generator & Progressive Overload Architecture ───────────

export const PHASE_CONFIGS = {
  1: {
    id: 1,
    name: 'Phase 1: Foundation',
    weeks: 'Weeks 1-4',
    color: '#38bdf8',
    focus: 'Motor Control, Form Mastery & Muscular Endurance',
    compoundSets: 3,
    compoundReps: '10-12',
    isolationSets: 3,
    isolationReps: '12-15',
    targetRpe: 'RPE 6.5–7.5',
  },
  2: {
    id: 2,
    name: 'Phase 2: Work Capacity',
    weeks: 'Weeks 5-8',
    color: '#818cf8',
    focus: 'Volume Accumulation & Hypertrophy',
    compoundSets: 3,
    compoundReps: '8-10',
    isolationSets: 3,
    isolationReps: '10-12',
    targetRpe: 'RPE 7.5–8.5',
  },
  3: {
    id: 3,
    name: 'Phase 3: Strength & Density',
    weeks: 'Weeks 9-12',
    color: '#f43f5e',
    focus: 'Mechanical Tension & Heavy Strength',
    compoundSets: 4,
    compoundReps: '6-8',
    isolationSets: 3,
    isolationReps: '8-10',
    targetRpe: 'RPE 8.0–9.0',
  },
  4: {
    id: 4,
    name: 'Phase 4: Athletic Peak',
    weeks: 'Weeks 13-16',
    color: '#10b981',
    focus: 'Power, Speed & Peak Conditioning Density',
    compoundSets: 3,
    compoundReps: '6-8',
    isolationSets: 3,
    isolationReps: '12-15',
    targetRpe: 'RPE 8.5–9.5',
  },
};

/**
 * 4-Week Intra-Phase Mesocycle Waves
 */
export const PROGRESSION_WAVES = {
  1: {
    id: 1,
    label: 'Accumulation',
    subLabel: 'Baseline Form',
    tag: 'Wk 1 · Accumulation',
    desc: 'Establish solid working weights. Focus on movement tempo and clean technique at RPE 7.',
    repDelta: 0,
    setDelta: 0,
    rpe: 'RPE 7',
    overloadTip: 'Calibrate baseline weight at RPE 7. Prioritize perfect bar path.',
  },
  2: {
    id: 2,
    label: 'Progression',
    subLabel: '+Reps & Load',
    tag: 'Wk 2 · Progression',
    desc: 'Push toward upper end of rep range or add +2.5kg on compounds at RPE 7.5–8.',
    repDelta: 1,
    setDelta: 0,
    rpe: 'RPE 7.5–8',
    overloadTip: 'Aim for +1 to +2 reps or +2.5kg vs last week.',
  },
  3: {
    id: 3,
    label: 'Peak Overload',
    subLabel: 'Max Volume & Intensity',
    tag: 'Wk 3 · Peak Overload',
    desc: 'Peak mesocycle overload (+1 set on compounds, high effort RPE 8.5–9). Aligns with diet maintenance refeed!',
    repDelta: 1,
    setDelta: 1,
    rpe: 'RPE 8.5–9',
    overloadTip: 'Maximum mesocycle effort. Push your final set to RPE 8.5-9.',
  },
  4: {
    id: 4,
    label: 'Active Deload',
    subLabel: 'Fatigue Dissipation',
    tag: 'Wk 4 · Active Deload',
    desc: 'Reduce volume by ~35% (lower sets, submaximal weights at RPE 6). Allows tendons, CNS, and joints to supercompensate.',
    repDelta: -1,
    setDelta: -1,
    rpe: 'RPE 6',
    overloadTip: 'Deload session. Reduce weight to 65% and focus on speed and recovery.',
  },
};

/**
 * Generate 7-day schedule mapping for the selected daysPerWeek and splitType.
 * Day indexes: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
 */
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function buildWeeklySchedule(splitType = 'upper_lower', daysPerWeek = 4) {
  let schedule = [];

  if (splitType === 'boxing_conditioning') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power & Upper Calisthenics', icon: '🥊', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'boxing_lower', label: 'Boxing Footwork & Lower Conditioning', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'boxing_hiit', label: 'Fight Camp HIIT & Core Density', icon: '🔥', isRest: false },
        { type: 'cardio', label: 'Zone 2 Roadwork & Mobility', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power & Push Calisthenics', icon: '🥊', isRest: false },
        { type: 'boxing_lower', label: 'Boxing Footwork & Plyometric Legs', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Mid-Week Active Rest', icon: '😴', isRest: true },
        { type: 'boxing_hiit', label: 'Fight Camp Bag & Speed Intervals', icon: '⚡', isRest: false },
        { type: 'boxing_pull', label: 'Calisthenics Hypertrophy & Boxer Core', icon: '🔥', isRest: false },
        { type: 'cardio', label: 'Zone 2 Roadwork & Mobility', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power & Push Calisthenics', icon: '🥊', isRest: false },
        { type: 'boxing_lower', label: 'Boxing Footwork & Lower Conditioning', icon: '⚡', isRest: false },
        { type: 'boxing_hiit', label: 'Fight Camp HIIT & Heavy Bag', icon: '🔥', isRest: false },
        { type: 'rest', label: 'Active Rest & Mobility', icon: '😴', isRest: true },
        { type: 'boxing_pull', label: 'Shadowboxing Defense & Pull Calisthenics', icon: '🥊', isRest: false },
        { type: 'boxing_full', label: 'Total Body Calisthenics & Boxer Core', icon: '💪', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'boxing_upper', label: 'Boxing Power & Push Calisthenics', icon: '🥊', isRest: false },
        { type: 'boxing_lower', label: 'Boxing Footwork & Lower Plyometrics', icon: '🦵', isRest: false },
        { type: 'boxing_hiit', label: 'Fight Camp Bag & Speed Drills', icon: '⚡', isRest: false },
        { type: 'boxing_pull', label: 'Shadowboxing Defense & Pull Calisthenics', icon: '🥊', isRest: false },
        { type: 'boxing_full', label: 'Total Body Calisthenics & Boxer Core', icon: '🔥', isRest: false },
        { type: 'cardio', label: 'Zone 2 Roadwork & Mobility', icon: '🚶', isRest: false },
        { type: 'rest', label: 'Full Rest & Recovery', icon: '😴', isRest: true },
      ];
    }
  } else if (splitType === 'ppl') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'push', label: 'Push (Chest, Shoulders, Triceps)', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'pull', label: 'Pull (Back, Biceps, Core)', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'legs', label: 'Legs & Core Conditioning', icon: '🦵', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'push', label: 'Push Strength', icon: '💪', isRest: false },
        { type: 'pull', label: 'Pull Strength', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Active Rest', icon: '😴', isRest: true },
        { type: 'legs', label: 'Legs & Calves', icon: '🦵', isRest: false },
        { type: 'upper', label: 'Upper Hypertrophy & Core', icon: '💪', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'push', label: 'Push Strength', icon: '💪', isRest: false },
        { type: 'pull', label: 'Pull Strength', icon: '🏋️', isRest: false },
        { type: 'legs', label: 'Legs Hypertrophy', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'upper', label: 'Upper Body Hypertrophy', icon: '💪', isRest: false },
        { type: 'lower_conditioning', label: 'Lower Body & Conditioning', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'push_1', label: 'Push A (Heavy Chest)', icon: '💪', isRest: false },
        { type: 'pull_1', label: 'Pull A (Heavy Back)', icon: '🏋️', isRest: false },
        { type: 'legs_1', label: 'Legs A (Quad Dominant)', icon: '🦵', isRest: false },
        { type: 'push_2', label: 'Push B (Shoulders & Arms)', icon: '💪', isRest: false },
        { type: 'pull_2', label: 'Pull B (Lats & Core)', icon: '🏋️', isRest: false },
        { type: 'legs_2', label: 'Legs B (Hamstrings & Glutes)', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Full Rest & Recovery', icon: '😴', isRest: true },
      ];
    }
  } else if (splitType === 'full_body') {
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Squat + Push)', icon: '🔥', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_b', label: 'Full Body B (Hinge + Pull)', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_c', label: 'Full Body C (Athletic Power)', icon: '⚡', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Push Dominant)', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Pull Dominant)', icon: '💪', isRest: false },
        { type: 'rest', label: 'Mid-Week Active Rest', icon: '😴', isRest: true },
        { type: 'fullbody_c', label: 'Full Body C (Legs & Core)', icon: '🦵', isRest: false },
        { type: 'fullbody_d', label: 'Full Body D (Power & Conditioning)', icon: '⚡', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility Walk', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Squat & Push)', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Hinge & Pull)', icon: '💪', isRest: false },
        { type: 'fullbody_c', label: 'Full Body C (Athletic Power)', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'fullbody_d', label: 'Full Body D (Hypertrophy & Core)', icon: '🔥', isRest: false },
        { type: 'fullbody_e', label: 'Full Body E (Stamina & Conditioning)', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'fullbody_a', label: 'Full Body A (Power & Push)', icon: '🔥', isRest: false },
        { type: 'fullbody_b', label: 'Full Body B (Hinge & Pull)', icon: '💪', isRest: false },
        { type: 'fullbody_c', label: 'Full Body C (Legs & Calisthenics)', icon: '⚡', isRest: false },
        { type: 'fullbody_d', label: 'Full Body D (Upper Hypertrophy)', icon: '🔥', isRest: false },
        { type: 'fullbody_e', label: 'Full Body E (Total Conditioning)', icon: '💪', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility Walk', icon: '🚶', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    }
  } else {
    // Upper / Lower
    if (daysPerWeek === 3) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body A', icon: '💪', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'lower_a', label: 'Lower Body A', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'upper_b', label: 'Upper Body B & Core', icon: '💪', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility Walk', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 4) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body (Push Focus)', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower Body (Quad & Calves)', icon: '🦵', isRest: false },
        { type: 'rest', label: 'Mid-Week Active Rest', icon: '😴', isRest: true },
        { type: 'upper_b', label: 'Upper Body (Pull & Shoulders)', icon: '🏋️', isRest: false },
        { type: 'lower_b', label: 'Lower Body (Hamstrings & Glutes)', icon: '🦵', isRest: false },
        { type: 'cardio', label: 'Zone 2 Mobility Walk', icon: '🚶', isRest: true },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else if (daysPerWeek === 5) {
      schedule = [
        { type: 'upper_a', label: 'Upper Body (Strength)', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower Body (Strength)', icon: '🦵', isRest: false },
        { type: 'upper_b', label: 'Upper Body (Hypertrophy)', icon: '🏋️', isRest: false },
        { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true },
        { type: 'lower_b', label: 'Lower Body (Hypertrophy)', icon: '🦵', isRest: false },
        { type: 'athletic_conditioning', label: 'Athletic Conditioning & Core', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
      ];
    } else {
      schedule = [
        { type: 'upper_a', label: 'Upper Body A', icon: '💪', isRest: false },
        { type: 'lower_a', label: 'Lower Body A', icon: '🦵', isRest: false },
        { type: 'upper_b', label: 'Upper Body B', icon: '💪', isRest: false },
        { type: 'lower_b', label: 'Lower Body B', icon: '🦵', isRest: false },
        { type: 'upper_c', label: 'Upper Pump & Core', icon: '💪', isRest: false },
        { type: 'lower_c', label: 'Lower Conditioning & Core', icon: '⚡', isRest: false },
        { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true },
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

/**
 * Filter and assemble specific exercise list for a workout slot
 * Scientifically balances volume (4-5 working exercises + warm-up & cool-down)
 * Avoids redundant movements (e.g. knee push-ups after push-ups)
 */
function assembleExercises(targetMuscleGroups, equipment, phaseNumber, goal, experience, slotIndex = 0) {
  const phaseCfg = PHASE_CONFIGS[phaseNumber] || PHASE_CONFIGS[1];
  const list = [];
  const isBoxing = equipment === 'boxing';

  // Dynamic warm-up
  if (isBoxing) {
    list.push({
      name: 'Boxing Warm-Up: Boxer Bounce & Arm Circles 2 min + Neck Mobility & Hip Rotations 2 min + Shadow Boxing 1 min',
      duration: '5 min',
    });
  } else {
    list.push({
      name: 'Dynamic Warm-Up: Arm Circles 20 reps + Hip Circles 15 reps + Bodyweight Squats 15 reps + Scapular Push-ups 15 reps',
      duration: '5 min',
    });
  }

  const selectedExerciseIds = new Set();
  const workingExercises = [];

  targetMuscleGroups.forEach((group, groupIdx) => {
    let candidates = getExercisesByFilter({ equipment, muscleGroup: group });

    // Filter out beginner regressions for intermediate/advanced users
    if (experience !== 'beginner') {
      candidates = candidates.filter(c => !c.id.includes('knee_') && !c.id.includes('wall_'));
    }

    // When full gym is selected, prioritize barbells, cables & machines over pure bodyweight
    if (equipment === 'full_gym') {
      candidates.sort((a, b) => {
        const aScore = a.name.includes('Barbell') ? 4 : (a.name.includes('Cable') || a.name.includes('Machine') ? 3 : (a.name.includes('Dumbbell') ? 2 : 1));
        const bScore = b.name.includes('Barbell') ? 4 : (b.name.includes('Cable') || b.name.includes('Machine') ? 3 : (b.name.includes('Dumbbell') ? 2 : 1));
        return bScore - aScore;
      });
    }

    // When boxing is selected, prioritize boxing skills and athletic plyo movements over passive floor exercises
    if (isBoxing) {
      candidates.sort((a, b) => {
        const aScore = (a.id.includes('boxing') || a.id.includes('jump_') || a.id.includes('plyo') || a.id.includes('boxer') || a.tier === 'conditioning') ? 2 : 1;
        const bScore = (b.id.includes('boxing') || b.id.includes('jump_') || b.id.includes('plyo') || b.id.includes('boxer') || b.tier === 'conditioning') ? 2 : 1;
        return bScore - aScore;
      });
    }

    // Filter out already selected in this session
    candidates = candidates.filter(c => !selectedExerciseIds.has(c.id));

    // Pick 1 primary compound, conditioning, or isolation with rotational index for variety
    const conditioning = candidates.filter(c => c.tier === 'conditioning');
    const compound = candidates.filter(c => c.tier === 'compound');
    const isolation = candidates.filter(c => c.tier === 'isolation');

    const isPrimaryGroup = groupIdx < 2;
    let chosenForGroup = [];

    if (conditioning.length > 0) {
      const idx = slotIndex % conditioning.length;
      chosenForGroup.push(conditioning[idx]);
    } else if (compound.length > 0) {
      const idx = slotIndex % compound.length;
      chosenForGroup.push(compound[idx]);
      if (isPrimaryGroup && isolation.length > 0 && workingExercises.length + chosenForGroup.length < 4) {
        const isoIdx = (slotIndex + groupIdx) % isolation.length;
        chosenForGroup.push(isolation[isoIdx]);
      }
    } else if (isolation.length > 0) {
      const isoIdx = (slotIndex + groupIdx) % isolation.length;
      chosenForGroup.push(isolation[isoIdx]);
    }

    chosenForGroup.forEach(item => {
      if (workingExercises.length >= 5) return; // Strict cap of 5 working exercises per session
      selectedExerciseIds.add(item.id);

      const isCompound = item.tier === 'compound';
      let sets = isCompound ? phaseCfg.compoundSets : phaseCfg.isolationSets;
      let reps = isCompound ? phaseCfg.compoundReps : phaseCfg.isolationReps;

      // Scientific goal-driven volume and rep brackets:
      if (goal === 'gain') {
        if (isCompound) {
          sets = Math.min(4, sets + 1);
          reps = '6-8';
        }
      } else if (goal === 'endurance') {
        reps = isCompound ? '12-15' : '15-20';
      }

      if (experience === 'beginner' && sets > 3) sets = 3;
      if (experience === 'intermediate' && sets > 4) sets = 4;
      if (experience === 'advanced' && isCompound && sets < 4) sets = 4;

      // For bodyweight calisthenics, preserve natural high-rep ranges (e.g. 15-20 for squats/lunges)
      if ((equipment === 'bodyweight' || isBoxing) && item.defaultReps && !item.defaultReps.includes('sec')) {
        reps = item.defaultReps;
      }

      const entry = {
        id: item.id,
        name: item.name,
        muscleGroup: item.muscleGroup,
        tier: item.tier || (isCompound ? 'compound' : 'isolation'),
      };

      if (item.duration) {
        entry.duration = item.duration;
      } else {
        entry.sets = sets;
        entry.reps = reps;
      }

      workingExercises.push(entry);
    });
  });

  // Append working exercises
  workingExercises.forEach(ex => list.push(ex));

  // Cool-down
  if (isBoxing) {
    list.push({
      name: "Boxer Cool-Down: Shoulder & Tricep Stretch 60s + Hip Flexor Stretch 60s + Child's Pose 60s + Slow Nasal Breathing 2 min",
      duration: '5 min',
    });
  } else {
    list.push({
      name: "Cool-Down: Chest & Shoulder Stretch 45s + Hamstring Stretch 60s + Child's Pose 60s + Slow Nasal Breathing 2 min",
      duration: '5 min',
    });
  }

  return list;
}

/**
 * Generates custom 4-phase periodized workouts based on user profile
 */
export function generateWorkouts(profile = {}) {
  const {
    splitType = 'upper_lower',
    daysPerWeek = 4,
    equipment = 'dumbbells',
    experience = 'intermediate',
    goal = 'loss',
  } = profile;

  const isBoxing = equipment === 'boxing' || splitType === 'boxing_conditioning';
  const weeklySchedule = buildWeeklySchedule(splitType, daysPerWeek);
  const workoutPlans = {};

  for (let phase = 1; phase <= 4; phase++) {
    workoutPlans[phase] = {};

    weeklySchedule.forEach((daySlot, slotIdx) => {
      if (daySlot.isRest) {
        workoutPlans[phase][daySlot.type] = {
          title: daySlot.label,
          exercises: [
            { name: 'Rest & Muscle Recovery - Drink hydration goal, hit protein, sleep 8+ hrs', duration: '' },
            { name: 'Light Mobility Walk (Optional)', duration: '20-30 min' },
            { name: 'Full Body Static Stretch & Foam Rolling (Optional)', duration: '15 min' },
          ],
        };
        return;
      }

      let muscleGroups = [];
      const slotType = daySlot.type.toLowerCase();

      if (isBoxing) {
        // Authentic Boxing & Calisthenics programming
        if (slotType === 'boxing_upper') {
          muscleGroups = ['Boxing Skills', 'Chest', 'Arms', 'Core'];
        } else if (slotType === 'boxing_lower') {
          muscleGroups = ['Boxing Skills', 'Legs', 'Cardio & Conditioning', 'Core'];
        } else if (slotType === 'boxing_hiit') {
          muscleGroups = ['Cardio & Conditioning', 'Boxing Skills', 'Core'];
        } else if (slotType === 'boxing_pull') {
          muscleGroups = ['Boxing Skills', 'Back', 'Arms', 'Core'];
        } else if (slotType === 'boxing_full') {
          muscleGroups = ['Boxing Skills', 'Chest', 'Legs', 'Core'];
        } else if (slotType === 'fullbody_a') {
          muscleGroups = ['Boxing Skills', 'Chest', 'Legs', 'Core'];
        } else if (slotType === 'fullbody_b') {
          muscleGroups = ['Cardio & Conditioning', 'Back', 'Legs', 'Core'];
        } else if (slotType === 'fullbody_c') {
          muscleGroups = ['Boxing Skills', 'Cardio & Conditioning', 'Chest', 'Core'];
        } else if (slotType === 'fullbody_d') {
          muscleGroups = ['Cardio & Conditioning', 'Back', 'Arms', 'Legs'];
        } else if (slotType === 'fullbody_e') {
          muscleGroups = ['Boxing Skills', 'Cardio & Conditioning', 'Core'];
        } else if (slotType.includes('push') || slotType.includes('upper')) {
          muscleGroups = ['Boxing Skills', 'Chest', 'Shoulders', 'Arms'];
        } else if (slotType.includes('pull')) {
          muscleGroups = ['Cardio & Conditioning', 'Back', 'Arms', 'Core'];
        } else if (slotType.includes('legs') || slotType.includes('lower')) {
          muscleGroups = ['Cardio & Conditioning', 'Legs', 'Core'];
        } else {
          muscleGroups = ['Boxing Skills', 'Chest', 'Legs', 'Core'];
        }
      } else {
        if (slotType.includes('push')) {
          muscleGroups = ['Chest', 'Shoulders', 'Arms'];
        } else if (slotType.includes('pull')) {
          muscleGroups = ['Back', 'Arms', 'Core'];
        } else if (slotType.includes('legs') || slotType.includes('lower')) {
          muscleGroups = ['Legs', 'Core'];
        } else if (slotType.includes('upper')) {
          muscleGroups = ['Chest', 'Back', 'Shoulders', 'Arms'];
        } else if (slotType.includes('conditioning')) {
          muscleGroups = ['Cardio & Conditioning', 'Core', 'Legs'];
        } else {
          muscleGroups = ['Chest', 'Back', 'Legs', 'Core'];
        }
      }

      const exercises = assembleExercises(muscleGroups, equipment, phase, goal, experience, daySlot.dayIndex ?? slotIdx);
      workoutPlans[phase][daySlot.type] = {
        title: daySlot.label,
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
  const cleanProfile = {
    weight: 62,
    height: 175,
    age: 25,
    gender: 'male',
    goal: 'loss',
    activityLevel: 'moderate',
    dietPreference: 'high_protein',
    equipment: 'full_gym',
    daysPerWeek: 4,
    splitType: 'upper_lower',
    experience: 'intermediate',
    ...profile,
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
    profile: cleanProfile,
    targets,
    dietPlans,
    workoutPlans,
    weeklySchedule,
    phases: PHASE_CONFIGS,
    generatedAt: new Date().toISOString(),
  };
}
