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
    title: 'Stamina & Athletic Conditioning',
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
  const w = parseFloat(weightKg) || 70;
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
  const w = parseFloat(weightKg) || 70;
  const hM = (parseFloat(heightCm) || 175) / 100;
  if (hM <= 0) return { bmi: 22, label: 'Normal', color: '#00ff88' };
  const bmi = parseFloat((w / (hM * hM)).toFixed(1));
  let label = 'Normal';
  let color = '#00ff88';
  if (bmi < 18.5) { label = 'Underweight'; color = '#00ccff'; }
  else if (bmi >= 25 && bmi < 30) { label = 'Overweight'; color = '#ffaa00'; }
  else if (bmi >= 30) { label = 'Obese'; color = '#ff3366'; }
  return { bmi, label, color };
}

export function calculateTargets(profile) {
  const {
    gender = 'male',
    weight = 70,
    height = 175,
    age = 25,
    goal = 'muscle',
    activityLevel = 'moderate',
    dietPreference = 'high_protein',
  } = profile;

  const w = parseFloat(weight) || 70;
  const bmr = calculateBMR(gender, w, height, age);
  const tdee = calculateTDEE(bmr, activityLevel);

  let calDelta = 0;
  let proteinFactor = 2.0; // g/kg

  if (goal === 'loss') {
    calDelta = -450;
    proteinFactor = 2.2;
  } else if (goal === 'gain') {
    calDelta = +450;
    proteinFactor = 1.8;
  } else if (goal === 'endurance') {
    calDelta = -100;
    proteinFactor = 1.9;
  } else {
    // muscle / recomp
    calDelta = +200;
    proteinFactor = 2.1;
  }

  const trainingCalories = Math.max(1400, Math.round(tdee + calDelta));
  const restCalories = Math.max(1300, Math.round(trainingCalories - (goal === 'loss' ? 150 : 220)));

  const dailyProteinGrams = Math.round(w * proteinFactor);

  // Calculate Carbs & Fats based on dietary preference
  let fatGrams = Math.round((trainingCalories * 0.25) / 9);
  let carbGrams = Math.max(50, Math.round((trainingCalories - (dailyProteinGrams * 4 + fatGrams * 9)) / 4));

  if (dietPreference === 'keto') {
    // 70% Fat, 25% Protein, 5% Carbs
    fatGrams = Math.round((trainingCalories * 0.70) / 9);
    carbGrams = Math.max(20, Math.round((trainingCalories * 0.05) / 4));
  } else if (dietPreference === 'high_protein') {
    // 40% Protein, 35% Carbs, 25% Fat
    fatGrams = Math.round((trainingCalories * 0.25) / 9);
    carbGrams = Math.max(50, Math.round((trainingCalories - (dailyProteinGrams * 4 + fatGrams * 9)) / 4));
  }

  const waterLiters = Math.min(5, Math.max(2.5, parseFloat((w * 0.035 + 0.8).toFixed(1))));
  const waterGlasses = Math.min(20, Math.max(10, Math.round(waterLiters / 0.25)));

  return {
    bmr,
    tdee,
    trainingCalories,
    restCalories,
    proteinGrams: dailyProteinGrams,
    carbGrams,
    fatGrams,
    waterLiters,
    waterGlasses,
  };
}

// ── Nutrition & Meal Generator ───────────────────────────────────────────────

export function generateMeals(goal, trainingCalories, restCalories, targetProtein, dietPreference = 'balanced') {
  const scaleTrain = trainingCalories / 2000;
  const scaleRest = restCalories / 1800;

  // Meal templates customized by diet preference
  const mealSets = {
    balanced: {
      breakfast: [
        { name: 'Oatmeal with Honey, Milk & Chia Seeds', portion: `${Math.round(50 * scaleTrain)}g oats + 250ml milk + 1 tbsp chia`, calories: Math.round(280 * scaleTrain), protein: Math.round(13 * scaleTrain) },
        { name: 'Boiled Eggs / Paneer Slices', portion: '2 whole eggs or 80g fresh paneer', calories: Math.round(150 * scaleTrain), protein: Math.round(14 * scaleTrain) },
        { name: 'Fresh Banana or Apple', portion: '1 medium fruit', calories: 90, protein: 1 },
      ],
      lunch: [
        { name: 'Whole Wheat Roti or Brown Rice', portion: '2-3 rotis or 1.5 cup rice', calories: Math.round(220 * scaleTrain), protein: Math.round(6 * scaleTrain) },
        { name: 'Chicken Breast or Soya Curry', portion: `${Math.round(140 * scaleTrain)}g chicken or 100g soya chunks`, calories: Math.round(260 * scaleTrain), protein: Math.round(34 * scaleTrain) },
        { name: 'Yellow Lentil Dal (Tadka)', portion: '1 medium bowl (150g)', calories: Math.round(140 * scaleTrain), protein: Math.round(8 * scaleTrain) },
        { name: 'Mixed Cucumber & Carrot Salad', portion: '1 bowl with lemon juice', calories: 45, protein: 2 },
      ],
      snack: [
        { name: 'Greek Yogurt or Curd with Mixed Berries', portion: '1 bowl (180g) curd', calories: Math.round(130 * scaleTrain), protein: Math.round(9 * scaleTrain) },
        { name: 'Roasted Almonds & Walnuts', portion: '15g mixed nuts', calories: Math.round(100 * scaleTrain), protein: 4 },
      ],
      preworkout: [
        { name: 'Black Coffee or Green Tea', portion: '1 cup', calories: 5, protein: 0 },
        { name: 'Banana with 1 tsp Peanut Butter', portion: '1 fruit + 1 tsp peanut butter', calories: Math.round(140 * scaleTrain), protein: 4 },
      ],
      dinner: [
        { name: 'Grilled Fish or Low-Fat Paneer with Veggies', portion: `${Math.round(140 * scaleTrain)}g fish/paneer + sauteed broccoli/beans`, calories: Math.round(250 * scaleTrain), protein: Math.round(28 * scaleTrain) },
        { name: 'Roti or Quinoa Pilaf', portion: '1-2 rotis or 1 cup quinoa', calories: Math.round(160 * scaleTrain), protein: Math.round(5 * scaleTrain) },
        { name: 'Warm Vegetable Soup', portion: '1 bowl', calories: 60, protein: 2 },
      ],
    },
    vegetarian: {
      breakfast: [
        { name: 'Vegetable Poha or Rolled Oats with Milk', portion: '1.5 cup poha + 200ml milk', calories: Math.round(270 * scaleTrain), protein: Math.round(10 * scaleTrain) },
        { name: 'Boiled Moong Sprouts Salad', portion: '1 bowl (120g) with tomatoes & lemon', calories: Math.round(140 * scaleTrain), protein: Math.round(14 * scaleTrain) },
        { name: 'Almonds & Pumpkin Seeds', portion: '10 almonds + 1 tsp seeds', calories: 90, protein: 4 },
      ],
      lunch: [
        { name: 'Multigrain Roti with Ghee', portion: '2-3 rotis (80-120g)', calories: Math.round(220 * scaleTrain), protein: Math.round(7 * scaleTrain) },
        { name: 'Low-Fat Paneer Bhurji / Soya Chunks Curry', portion: `${Math.round(120 * scaleTrain)}g paneer or soya`, calories: Math.round(250 * scaleTrain), protein: Math.round(26 * scaleTrain) },
        { name: 'Thick Rajma or Chhole (Chickpea) Curry', portion: '1 large bowl (180g)', calories: Math.round(180 * scaleTrain), protein: Math.round(11 * scaleTrain) },
        { name: 'Chilled Cucumber Raita', portion: '1/2 bowl curd with roasted cumin', calories: 60, protein: 3 },
      ],
      snack: [
        { name: 'Roasted Makhana (Foxnuts) & Roasted Chana', portion: '1 cup makhana + 30g chana', calories: Math.round(150 * scaleTrain), protein: Math.round(8 * scaleTrain) },
        { name: 'Spiced Buttermilk (Chaas)', portion: '1 tall glass (250ml)', calories: 50, protein: 4 },
      ],
      preworkout: [
        { name: 'Black Coffee + 1 Date & Handful Raisins', portion: 'Natural pre-workout energy', calories: 90, protein: 1 },
      ],
      dinner: [
        { name: 'Tofu or Paneer Stir-Fry with Bell Peppers & Beans', portion: `${Math.round(130 * scaleTrain)}g paneer/tofu + veggies`, calories: Math.round(240 * scaleTrain), protein: Math.round(24 * scaleTrain) },
        { name: 'Whole Wheat Roti or Brown Rice', portion: '1-2 rotis', calories: Math.round(150 * scaleTrain), protein: 5 },
        { name: 'Warm Turmeric Golden Milk', portion: '1 cup milk + turmeric + black pepper', calories: 80, protein: 5 },
      ],
    },
    vegan: {
      breakfast: [
        { name: 'Protein Oatmeal with Soy/Almond Milk & Chia', portion: '60g oats + 250ml soy milk + chia', calories: Math.round(310 * scaleTrain), protein: Math.round(18 * scaleTrain) },
        { name: 'Peanut Butter & Banana Toast', portion: '1 slice sourdough + 1 tbsp peanut butter', calories: Math.round(180 * scaleTrain), protein: Math.round(7 * scaleTrain) },
      ],
      lunch: [
        { name: 'Tofu & Edamame Quinoa Power Bowl', portion: `${Math.round(140 * scaleTrain)}g firm tofu + 50g edamame + quinoa`, calories: Math.round(360 * scaleTrain), protein: Math.round(30 * scaleTrain) },
        { name: 'Lentil / Chickpea Stew with Spinach', portion: '1 large bowl (200g)', calories: Math.round(210 * scaleTrain), protein: Math.round(13 * scaleTrain) },
        { name: 'Green Salad with Tahini / Olive Oil', portion: '1 bowl cucumber, greens & flaxseeds', calories: 80, protein: 3 },
      ],
      snack: [
        { name: 'Roasted Soynuts & Pumpkin Seeds', portion: '40g roasted seeds/soynuts', calories: Math.round(170 * scaleTrain), protein: Math.round(14 * scaleTrain) },
        { name: 'Fresh Seasonal Fruit (Papaya / Orange)', portion: '1 cup sliced', calories: 60, protein: 1 },
      ],
      preworkout: [
        { name: 'Black Coffee + 2 Medjool Dates', portion: '1 mug + 2 dates', calories: 110, protein: 1 },
      ],
      dinner: [
        { name: 'Tempeh or Soya Chunk Curry with Brown Rice', portion: `${Math.round(130 * scaleTrain)}g tempeh/soya + 1 cup rice`, calories: Math.round(330 * scaleTrain), protein: Math.round(28 * scaleTrain) },
        { name: 'Steamed Broccoli, Carrots & Zucchini', portion: '1 large bowl', calories: 70, protein: 4 },
      ],
    },
    keto: {
      breakfast: [
        { name: '3-Egg Omelet with Spinach, Mushrooms & Cheese', portion: '3 whole eggs + 30g cheese + butter', calories: Math.round(340 * scaleTrain), protein: Math.round(24 * scaleTrain) },
        { name: 'Avocado Half with Himalayan Pink Salt', portion: '1/2 medium avocado (~75g)', calories: Math.round(120 * scaleTrain), protein: 2 },
      ],
      lunch: [
        { name: 'Grilled Chicken Breast with Olive Oil & Herbs', portion: `${Math.round(160 * scaleTrain)}g chicken breast in extra virgin olive oil`, calories: Math.round(320 * scaleTrain), protein: Math.round(40 * scaleTrain) },
        { name: 'Creamy Spinach or Sauteed Paneer / Tofu', portion: `${Math.round(100 * scaleTrain)}g paneer/tofu in butter`, calories: Math.round(260 * scaleTrain), protein: Math.round(18 * scaleTrain) },
        { name: 'Green Salad with Avocado Dressing', portion: 'Lettuce, cucumber, walnuts, olive oil', calories: 120, protein: 2 },
      ],
      snack: [
        { name: 'Handful of Walnuts & Macadamia Nuts', portion: '30g mixed high-fat nuts', calories: Math.round(190 * scaleTrain), protein: 5 },
        { name: 'Salted Paneer Cubes or String Cheese', portion: '50g', calories: 140, protein: 10 },
      ],
      preworkout: [
        { name: 'Black Coffee with 1 tsp MCT / Coconut Oil', portion: 'Keto bullet coffee', calories: 45, protein: 0 },
      ],
      dinner: [
        { name: 'Pan-Seared Salmon or Grilled Mutton / Chicken Thigh', portion: `${Math.round(160 * scaleTrain)}g rich protein`, calories: Math.round(340 * scaleTrain), protein: Math.round(35 * scaleTrain) },
        { name: 'Cauliflower Mash with Butter & Garlic', portion: '1.5 cups steamed & pureed cauliflower', calories: 90, protein: 3 },
      ],
    },
  };

  const activeDietKey = mealSets[dietPreference] ? dietPreference : 'balanced';
  const template = mealSets[activeDietKey];

  const buildDayMeals = (scale, isRestDay = false) => [
    {
      id: 'breakfast',
      label: isRestDay ? 'Rest & Repair Breakfast' : 'Power Breakfast',
      icon: '🍳',
      suggestedCalories: Math.round(480 * scale),
      suggestedProtein: Math.round(targetProtein * 0.25),
      items: template.breakfast,
    },
    {
      id: 'lunch',
      label: isRestDay ? 'Nourishing Lunch' : 'High-Protein Lunch',
      icon: '🍛',
      suggestedCalories: Math.round(650 * scale),
      suggestedProtein: Math.round(targetProtein * 0.35),
      items: template.lunch,
    },
    {
      id: 'snack',
      label: 'Afternoon Fuel',
      icon: '🍎',
      suggestedCalories: Math.round(230 * scale),
      suggestedProtein: Math.round(targetProtein * 0.12),
      items: template.snack,
    },
    ...(!isRestDay ? [{
      id: 'preworkout',
      label: 'Pre-Workout Booster',
      icon: '⚡',
      suggestedCalories: Math.round(140 * scale),
      suggestedProtein: Math.round(targetProtein * 0.06),
      items: template.preworkout,
    }] : []),
    {
      id: 'dinner',
      label: isRestDay ? 'Light Recovery Dinner' : 'Lean Recovery Dinner',
      icon: '🌙',
      suggestedCalories: Math.round(460 * scale),
      suggestedProtein: Math.round(targetProtein * 0.22),
      items: template.dinner,
    },
  ];

  return {
    training: {
      label: 'Training Day',
      meals: buildDayMeals(scaleTrain, false),
      targets: {
        calories: { min: Math.round(trainingCalories - 100), max: Math.round(trainingCalories + 100), unit: 'kcal/day' },
        protein: { min: Math.round(targetProtein - 10), max: Math.round(targetProtein + 15), unit: 'g/day' },
        water: { min: parseFloat((trainingCalories > 2200 ? 3.5 : 3.0).toFixed(1)), max: parseFloat((trainingCalories > 2200 ? 4.5 : 4.0).toFixed(1)), unit: 'L/day' },
        sleep: { min: 7.5, unit: 'hrs/night' },
        steps: { min: goal === 'loss' ? 10000 : 8000, max: goal === 'loss' ? 14000 : 10000, unit: 'steps/day' },
      },
    },
    rest: {
      label: 'Rest Day',
      meals: buildDayMeals(scaleRest, true),
      targets: {
        calories: { min: Math.round(restCalories - 100), max: Math.round(restCalories + 100), unit: 'kcal/day' },
        protein: { min: Math.round(targetProtein - 15), max: Math.round(targetProtein + 10), unit: 'g/day' },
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
    profile.goal,
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams,
    profile.dietPreference || 'balanced'
  );
  return {
    ...meals,
    trainingDay: meals.training,
    restDay: meals.rest,
  };
}

// ── Workout Routine Generator ────────────────────────────────────────────────

export const PHASE_CONFIGS = {
  1: { name: 'Phase 1: Foundation', weeks: 'Weeks 1-4', color: '#10b981', focus: 'Form, Mobility & Muscular Endurance', repBonus: 0, setBonus: 0 },
  2: { name: 'Phase 2: Work Capacity', weeks: 'Weeks 5-8', color: '#f59e0b', focus: 'Volume & Hypertrophy Accumulation', repBonus: 1, setBonus: 1 },
  3: { name: 'Phase 3: Strength Overload', weeks: 'Weeks 9-12', color: '#f43f5e', focus: 'Progressive Overload & Intensity', repBonus: 2, setBonus: 1 },
  4: { name: 'Phase 4: Athletic Peak', weeks: 'Weeks 13-16', color: '#38bdf8', focus: 'Speed, Power & Peak Conditioning', repBonus: 3, setBonus: 2 },
};

/**
 * Generate 7-day schedule mapping for the selected daysPerWeek and splitType.
 * Day indexes: 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun
 */
export function buildWeeklySchedule(splitType = 'ppl', daysPerWeek = 4) {
  const schedule = [];

  if (daysPerWeek === 3) {
    // Mon / Wed / Fri training, others rest
    if (splitType === 'ppl') {
      schedule[0] = { type: 'push', label: 'Push (Chest, Shoulders, Triceps)', icon: '💪', isRest: false };
      schedule[1] = { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true };
      schedule[2] = { type: 'pull', label: 'Pull (Back, Biceps, Core)', icon: '🏋️', isRest: false };
      schedule[3] = { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true };
      schedule[4] = { type: 'legs', label: 'Legs & Core Conditioning', icon: '🦵', isRest: false };
      schedule[5] = { type: 'cardio', label: 'Zone 2 Mobility', icon: '🚶', isRest: true };
      schedule[6] = { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true };
    } else {
      // Full body 3x
      schedule[0] = { type: 'fullbody_a', label: 'Full Body A (Squat + Push)', icon: '🔥', isRest: false };
      schedule[1] = { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true };
      schedule[2] = { type: 'fullbody_b', label: 'Full Body B (Hinge + Pull)', icon: '🔥', isRest: false };
      schedule[3] = { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true };
      schedule[4] = { type: 'fullbody_c', label: 'Full Body C (Athletic Power)', icon: '⚡', isRest: false };
      schedule[5] = { type: 'cardio', label: 'Zone 2 Mobility', icon: '🚶', isRest: true };
      schedule[6] = { type: 'rest', label: 'Full Rest & Prep', icon: '😴', isRest: true };
    }
  } else if (daysPerWeek === 4) {
    // Mon / Tue / Thu / Fri training, Wed / Sat / Sun rest
    schedule[0] = { type: 'upper_a', label: 'Upper Body (Push Focus)', icon: '💪', isRest: false };
    schedule[1] = { type: 'lower_a', label: 'Lower Body (Quad & Calves)', icon: '🦵', isRest: false };
    schedule[2] = { type: 'rest', label: 'Mid-Week Active Rest', icon: '😴', isRest: true };
    schedule[3] = { type: 'upper_b', label: 'Upper Body (Pull & Shoulders)', icon: '🏋️', isRest: false };
    schedule[4] = { type: 'lower_b', label: 'Lower Body (Hamstrings & Glutes)', icon: '🦵', isRest: false };
    schedule[5] = { type: 'cardio', label: 'Zone 2 Mobility Walk', icon: '🚶', isRest: true };
    schedule[6] = { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true };
  } else if (daysPerWeek === 5) {
    // 5-day PPL + Upper/Lower
    schedule[0] = { type: 'push', label: 'Push Strength', icon: '💪', isRest: false };
    schedule[1] = { type: 'pull', label: 'Pull Strength', icon: '🏋️', isRest: false };
    schedule[2] = { type: 'legs', label: 'Legs Hypertrophy', icon: '🦵', isRest: false };
    schedule[3] = { type: 'rest', label: 'Active Rest & Recovery', icon: '😴', isRest: true };
    schedule[4] = { type: 'upper', label: 'Upper Body Hypertrophy', icon: '💪', isRest: false };
    schedule[5] = { type: 'lower_conditioning', label: 'Lower Body & Conditioning', icon: '⚡', isRest: false };
    schedule[6] = { type: 'rest', label: 'Full Rest & Reset', icon: '😴', isRest: true };
  } else {
    // 6 Days: PPL x 2 or Boxing Camp
    if (splitType === 'boxing_conditioning') {
      schedule[0] = { type: 'upper', label: 'Upper Body Strength', icon: '💪', isRest: false };
      schedule[1] = { type: 'boxing', label: 'Boxing Conditioning', icon: '🥊', isRest: false };
      schedule[2] = { type: 'lower', label: 'Lower Body + Core', icon: '🦵', isRest: false };
      schedule[3] = { type: 'boxingHiit', label: 'Boxing Skills + HIIT', icon: '⚡', isRest: false };
      schedule[4] = { type: 'fullbody', label: 'Full Body Calisthenics', icon: '🔥', isRest: false };
      schedule[5] = { type: 'cardio', label: 'Zone 2 + Mobility', icon: '🚶', isRest: false };
      schedule[6] = { type: 'fullRest', label: 'Full Rest & Recovery', icon: '😴', isRest: true };
    } else {
      // Classic 6-Day PPL
      schedule[0] = { type: 'push_1', label: 'Push A (Heavy Chest)', icon: '💪', isRest: false };
      schedule[1] = { type: 'pull_1', label: 'Pull A (Heavy Back)', icon: '🏋️', isRest: false };
      schedule[2] = { type: 'legs_1', label: 'Legs A (Quad Dominant)', icon: '🦵', isRest: false };
      schedule[3] = { type: 'push_2', label: 'Push B (Shoulders & Arms)', icon: '💪', isRest: false };
      schedule[4] = { type: 'pull_2', label: 'Pull B (Lats & Core)', icon: '🏋️', isRest: false };
      schedule[5] = { type: 'legs_2', label: 'Legs B (Hamstrings & Glutes)', icon: '🦵', isRest: false };
      schedule[6] = { type: 'rest', label: 'Full Rest & Recovery', icon: '😴', isRest: true };
    }
  }

  return schedule;
}

function applyRepBonus(repsString, bonus) {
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
 */
function assembleExercises(targetMuscleGroups, equipment, phaseNumber, goal, experience) {
  const phaseCfg = PHASE_CONFIGS[phaseNumber];
  const list = [];

  // Dynamic warm-up
  list.push({
    name: 'Dynamic Warm-Up: Arm Circles 20 reps + Hip Circles 15 reps + Bodyweight Squats 15 reps + Scapular Push-ups 15 reps',
    duration: '5 min',
  });

  targetMuscleGroups.forEach(group => {
    const candidates = getExercisesByFilter({ equipment, muscleGroup: group });
    const compound = candidates.filter(c => c.tier === 'compound');
    const isolation = candidates.filter(c => c.tier === 'isolation');

    const chosen = compound.slice(0, 2).concat(isolation.slice(0, 1));
    chosen.forEach(item => {
      let sets = (item.defaultSets || 3) + phaseCfg.setBonus;
      if (experience === 'beginner' && sets > 3) sets = 3;
      if (experience === 'intermediate' && sets > 5) sets = 5;

      let reps = item.defaultReps || '10';
      const repsStr = String(reps);
      if (goal === 'loss' && !repsStr.includes('sec')) reps = '12-15';
      if (goal === 'gain' && !repsStr.includes('sec')) reps = '8-10';
      if (goal === 'endurance' && !repsStr.includes('sec')) reps = '15-20';

      reps = applyRepBonus(reps, phaseCfg.repBonus || 0);

      const entry = {
        id: item.id,
        name: item.name,
        muscleGroup: item.muscleGroup,
      };

      if (item.duration) {
        entry.duration = item.duration;
      } else {
        entry.sets = sets;
        entry.reps = reps;
      }

      list.push(entry);
    });
  });

  // Cool-down
  list.push({
    name: "Cool-Down: Chest & Shoulder Stretch 45s + Hamstring Stretch 60s + Child's Pose 60s + Slow Nasal Breathing 2 min",
    duration: '5 min',
  });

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
    goal = 'muscle',
  } = profile;

  const weeklySchedule = buildWeeklySchedule(splitType, daysPerWeek);
  const workoutPlans = {};

  for (let phase = 1; phase <= 4; phase++) {
    workoutPlans[phase] = {};

    weeklySchedule.forEach((daySlot) => {
      if (daySlot.isRest) {
        workoutPlans[phase][daySlot.type] = {
          title: daySlot.label,
          exercises: [
            { name: 'Rest & Muscle Recovery - Drink hydration goal, eat protein, sleep 8+ hrs', duration: '' },
            { name: 'Light Mobility Walk (Optional)', duration: '20-30 min' },
            { name: 'Full Body Static Stretch & Foam Rolling (Optional)', duration: '15 min' },
          ],
        };
        return;
      }

      // Determine muscle groups based on day type
      let muscleGroups = [];
      if (daySlot.type.includes('push')) {
        muscleGroups = ['Chest', 'Shoulders', 'Arms'];
      } else if (daySlot.type.includes('pull')) {
        muscleGroups = ['Back', 'Arms', 'Core'];
      } else if (daySlot.type.includes('legs') || daySlot.type.includes('lower')) {
        muscleGroups = ['Legs', 'Core'];
      } else if (daySlot.type.includes('upper')) {
        muscleGroups = ['Chest', 'Back', 'Shoulders', 'Arms'];
      } else if (daySlot.type.includes('boxing')) {
        muscleGroups = ['Boxing Skills', 'Cardio & Conditioning', 'Core'];
      } else {
        // Full body
        muscleGroups = ['Chest', 'Back', 'Legs', 'Core'];
      }

      const exercises = assembleExercises(muscleGroups, equipment, phase, goal, experience);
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
export function generateFullPlan(profile) {
  const targets = calculateTargets(profile);
  const dietPlans = generateMeals(
    profile.goal,
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams,
    profile.dietPreference || 'balanced'
  );
  const { workoutPlans, weeklySchedule } = generateWorkouts(profile);

  return {
    profile,
    targets,
    dietPlans,
    workoutPlans,
    weeklySchedule,
    phases: PHASE_CONFIGS,
    generatedAt: new Date().toISOString(),
  };
}
