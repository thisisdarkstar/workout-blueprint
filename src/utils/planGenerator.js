/**
 * planGenerator.js
 * Generates personalized workout and nutrition plans based on:
 * - Goal: 'loss' | 'muscle' | 'gain'
 * - Target change (kg to lose or gain)
 * - Gender: 'male' | 'female'
 * - Age (years)
 * - Height (cm)
 * - Weight (kg)
 * - Activity Level: 'sedentary' | 'light' | 'moderate' | 'very_active'
 */

import { WORKOUT_PLANS as BASE_WORKOUT_PLANS, PHASES } from '../data/workoutData';

export const GOALS = [
  {
    id: 'loss',
    title: 'Weight Loss & Shred',
    subtitle: 'Burn fat, tone up, and boost stamina',
    icon: 'flame',
    color: '#ffaa00',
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
    color: '#00ff88',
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
    color: '#00ccff',
    defaultTargetKg: 5,
    minTargetKg: 1,
    maxTargetKg: 25,
    targetLabel: 'Target Weight Gain',
  },
];

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job, minimal activity', multiplier: 1.2 },
  { id: 'light', label: 'Lightly Active', desc: 'Light exercise 1-3 days/wk', multiplier: 1.375 },
  { id: 'moderate', label: 'Moderately Active', desc: 'Training 4-5 days/wk (Recommended)', multiplier: 1.55 },
  { id: 'very_active', label: 'Very Active', desc: 'Heavy training 6-7 days/wk', multiplier: 1.725 },
];

/**
 * Calculate BMR using the Mifflin-St Jeor formula
 */
export function calculateBMR(gender, weightKg, heightCm, ageYears) {
  const w = parseFloat(weightKg) || 70;
  const h = parseFloat(heightCm) || 175;
  const a = parseInt(ageYears) || 25;

  if (gender === 'female') {
    return Math.round(10 * w + 6.25 * h - 5 * a - 161);
  }
  return Math.round(10 * w + 6.25 * h - 5 * a + 5);
}

/**
 * Calculate TDEE
 */
export function calculateTDEE(bmr, activityLevelId = 'moderate') {
  const level = ACTIVITY_LEVELS.find(l => l.id === activityLevelId) || ACTIVITY_LEVELS[2];
  return Math.round(bmr * level.multiplier);
}

/**
 * Calculate BMI
 */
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

/**
 * Calculate Daily Nutritional Targets
 */
export function calculateTargets(profile) {
  const { gender = 'male', weight = 70, height = 175, age = 25, goal = 'muscle', activityLevel = 'moderate' } = profile;
  const w = parseFloat(weight) || 70;
  const bmr = calculateBMR(gender, w, height, age);
  const tdee = calculateTDEE(bmr, activityLevel);

  let calDelta = 0;
  let proteinFactor = 2.0; // g per kg

  if (goal === 'loss') {
    calDelta = -450;
    proteinFactor = 2.1; // higher protein preserves muscle in deficit
  } else if (goal === 'gain') {
    calDelta = +450;
    proteinFactor = 1.8;
  } else {
    // muscle / recomp
    calDelta = +200;
    proteinFactor = 2.1;
  }

  const trainingCalories = Math.max(1400, Math.round(tdee + calDelta));
  const restCalories = Math.max(1300, Math.round(trainingCalories - (goal === 'loss' ? 150 : 200)));

  const dailyProteinGrams = Math.round(w * proteinFactor);
  // Water: ~35ml per kg body weight + 500-1000ml for workout
  const waterLiters = Math.min(5, Math.max(2.5, parseFloat((w * 0.035 + 0.8).toFixed(1))));
  const waterGlasses = Math.min(20, Math.max(10, Math.round(waterLiters / 0.25)));

  return {
    bmr,
    tdee,
    trainingCalories,
    restCalories,
    proteinGrams: dailyProteinGrams,
    waterLiters,
    waterGlasses,
  };
}

/**
 * Generate customized meals with accurate portion sizes, calories, and protein
 */
export function generateMeals(goal, trainingCalories, restCalories, targetProtein) {
  // Ratios for meals:
  // Breakfast ~25%, Lunch ~35%, Snack ~12%, Pre-Workout ~8%, Dinner ~20%
  const scaleTrain = trainingCalories / 2000;
  const scaleRest = restCalories / 1800;

  const trainingMeals = [
    {
      id: 'breakfast',
      label: 'Power Breakfast',
      icon: '🍳',
      suggestedCalories: Math.round(500 * scaleTrain),
      suggestedProtein: Math.round(targetProtein * 0.25),
      items: [
        {
          name: 'Rolled Oats with Milk & Seeds',
          portion: `${Math.round(50 * scaleTrain)}g oats + 250ml toned milk + 1 tsp chia seeds`,
          calories: Math.round(280 * scaleTrain),
          protein: Math.round(14 * scaleTrain),
        },
        {
          name: goal === 'loss' ? 'Boiled Eggs / Moong Sprouts' : 'Scrambled Eggs / Paneer Bhurji',
          portion: goal === 'loss' ? '2 whole eggs or 100g sprouts' : '3 whole eggs or 100g fresh paneer',
          calories: Math.round(150 * scaleTrain),
          protein: Math.round(15 * scaleTrain),
        },
        {
          name: 'Fresh Fruit (Banana / Berries)',
          portion: '1 medium banana (~120g) or 1 cup papaya',
          calories: Math.round(90 * scaleTrain),
          protein: 1,
        },
      ],
    },
    {
      id: 'lunch',
      label: 'High-Protein Lunch',
      icon: '🍛',
      suggestedCalories: Math.round(700 * scaleTrain),
      suggestedProtein: Math.round(targetProtein * 0.35),
      items: [
        {
          name: 'Whole Wheat Roti or Brown Rice',
          portion: `${goal === 'loss' ? '2 rotis (80g)' : '3 rotis (120g)'} or 1.5 cup rice`,
          calories: Math.round(240 * scaleTrain),
          protein: Math.round(7 * scaleTrain),
        },
        {
          name: 'Protein: Chicken / Low-Fat Paneer / Soya',
          portion: `${Math.round(150 * scaleTrain)}g chicken breast or ${Math.round(120 * scaleTrain)}g paneer/soya`,
          calories: Math.round(270 * scaleTrain),
          protein: Math.round(35 * scaleTrain),
        },
        {
          name: 'Thick Dal (Lentils / Chickpeas)',
          portion: '1 medium katori (150g)',
          calories: Math.round(140 * scaleTrain),
          protein: Math.round(9 * scaleTrain),
        },
        {
          name: 'Green Salad with Lemon & Cucumber',
          portion: '1 large bowl with carrot & cucumber',
          calories: 45,
          protein: 2,
        },
      ],
    },
    {
      id: 'snack',
      label: 'Afternoon Fuel',
      icon: '🍎',
      suggestedCalories: Math.round(250 * scaleTrain),
      suggestedProtein: Math.round(targetProtein * 0.12),
      items: [
        {
          name: 'Roasted Chana & Handful Almonds',
          portion: `${Math.round(35 * scaleTrain)}g chana + 8-10 almonds`,
          calories: Math.round(160 * scaleTrain),
          protein: Math.round(8 * scaleTrain),
        },
        {
          name: 'Fresh Curd or Greek Yogurt',
          portion: '1 katori (150g) chilled curd',
          calories: Math.round(100 * scaleTrain),
          protein: Math.round(7 * scaleTrain),
        },
      ],
    },
    {
      id: 'preworkout',
      label: 'Pre-Workout Booster',
      icon: '⚡',
      suggestedCalories: Math.round(160 * scaleTrain),
      suggestedProtein: Math.round(targetProtein * 0.08),
      items: [
        {
          name: 'Black Coffee or Green Tea',
          portion: '1 mug without refined sugar',
          calories: 5,
          protein: 0,
        },
        {
          name: 'Peanut Butter Toast or Banana',
          portion: '1 slice multigrain bread + 1 tbsp peanut butter',
          calories: Math.round(160 * scaleTrain),
          protein: Math.round(6 * scaleTrain),
        },
      ],
    },
    {
      id: 'dinner',
      label: 'Recovery Dinner',
      icon: '🌙',
      suggestedCalories: Math.round(450 * scaleTrain),
      suggestedProtein: Math.round(targetProtein * 0.22),
      items: [
        {
          name: 'Multigrain Roti or Quinoa Bowl',
          portion: `${goal === 'loss' ? '1-2 rotis' : '2-3 rotis'} or 1 cup quinoa`,
          calories: Math.round(180 * scaleTrain),
          protein: Math.round(5 * scaleTrain),
        },
        {
          name: 'Lean Protein: Fish / Chicken / Tofu / Paneer',
          portion: `${Math.round(140 * scaleTrain)}g fish or ${Math.round(100 * scaleTrain)}g paneer/tofu`,
          calories: Math.round(210 * scaleTrain),
          protein: Math.round(25 * scaleTrain),
        },
        {
          name: 'Stir-Fried Seasonal Vegetables',
          portion: '1 bowl with spinach, broccoli or beans',
          calories: 60,
          protein: 3,
        },
      ],
    },
  ];

  const restMeals = [
    {
      id: 'breakfast',
      label: 'Rest & Repair Breakfast',
      icon: '🍳',
      suggestedCalories: Math.round(480 * scaleRest),
      suggestedProtein: Math.round(targetProtein * 0.26),
      items: [
        {
          name: 'Sprouted Moong / Vegetable Poha',
          portion: '1.5 cup vegetable poha + 1 cup boiled sprouts',
          calories: Math.round(270 * scaleRest),
          protein: Math.round(12 * scaleRest),
        },
        {
          name: 'Boiled Eggs or Paneer Cubes',
          portion: '2 whole eggs or 80g fresh paneer',
          calories: Math.round(150 * scaleRest),
          protein: Math.round(13 * scaleRest),
        },
        {
          name: 'Fresh Orange or Sweet Lime',
          portion: '1 fruit (rich in Vitamin C for recovery)',
          calories: 60,
          protein: 1,
        },
      ],
    },
    {
      id: 'lunch',
      label: 'Nourishing Lunch',
      icon: '🍛',
      suggestedCalories: Math.round(620 * scaleRest),
      suggestedProtein: Math.round(targetProtein * 0.36),
      items: [
        {
          name: 'Roti or Steamed Rice',
          portion: '2 rotis (80g) or 1 bowl brown rice',
          calories: Math.round(200 * scaleRest),
          protein: Math.round(6 * scaleRest),
        },
        {
          name: 'Dal or Rajma / Chhole Curry',
          portion: '1 bowl (180g) thick gravy',
          calories: Math.round(160 * scaleRest),
          protein: Math.round(10 * scaleRest),
        },
        {
          name: 'Grilled Protein Source',
          portion: `${Math.round(130 * scaleRest)}g chicken or ${Math.round(110 * scaleRest)}g paneer`,
          calories: Math.round(220 * scaleRest),
          protein: Math.round(28 * scaleRest),
        },
        {
          name: 'Crunchy Salad & Mint Raita',
          portion: '1 bowl salad + 1/2 bowl cucumber raita',
          calories: 60,
          protein: 3,
        },
      ],
    },
    {
      id: 'snack',
      label: 'Evening Refreshment',
      icon: '🍎',
      suggestedCalories: Math.round(220 * scaleRest),
      suggestedProtein: Math.round(targetProtein * 0.14),
      items: [
        {
          name: 'Mixed Nuts & Roasted Makhana',
          portion: '1 cup roasted makhana (foxnuts) + 6 walnuts',
          calories: Math.round(140 * scaleRest),
          protein: Math.round(5 * scaleRest),
        },
        {
          name: 'Chilled Spiced Buttermilk (Chaas)',
          portion: '1 tall glass (250ml) with roasted cumin',
          calories: 55,
          protein: 4,
        },
      ],
    },
    {
      id: 'dinner',
      label: 'Light Rest Dinner',
      icon: '🌙',
      suggestedCalories: Math.round(440 * scaleRest),
      suggestedProtein: Math.round(targetProtein * 0.24),
      items: [
        {
          name: 'Warm Vegetable Soup with Moong Dal',
          portion: '1 large bowl vegetable soup',
          calories: 90,
          protein: 5,
        },
        {
          name: 'Roti with Paneer or Grilled Chicken',
          portion: `1-2 rotis + ${Math.round(120 * scaleRest)}g protein`,
          calories: Math.round(290 * scaleRest),
          protein: Math.round(24 * scaleRest),
        },
        {
          name: 'Warm Turmeric Milk (Golden Milk)',
          portion: '1 cup warm milk with pinch of turmeric & black pepper (supports joint recovery)',
          calories: 80,
          protein: 4,
        },
      ],
    },
  ];

  return {
    training: {
      label: 'Training Day',
      meals: trainingMeals,
      targets: {
        calories: {
          min: Math.round(trainingCalories - 100),
          max: Math.round(trainingCalories + 100),
          unit: 'kcal/day',
        },
        protein: {
          min: Math.round(targetProtein - 10),
          max: Math.round(targetProtein + 15),
          unit: 'g/day',
        },
        water: {
          min: parseFloat((trainingCalories > 2200 ? 3.5 : 3.0).toFixed(1)),
          max: parseFloat((trainingCalories > 2200 ? 4.5 : 4.0).toFixed(1)),
          unit: 'L/day',
        },
        sleep: { min: 7.5, unit: 'hrs/night' },
        steps: {
          min: goal === 'loss' ? 10000 : 8000,
          max: goal === 'loss' ? 14000 : 10000,
          unit: 'steps/day',
        },
      },
    },
    rest: {
      label: 'Rest Day',
      meals: restMeals,
      targets: {
        calories: {
          min: Math.round(restCalories - 100),
          max: Math.round(restCalories + 100),
          unit: 'kcal/day',
        },
        protein: {
          min: Math.round(targetProtein - 15),
          max: Math.round(targetProtein + 10),
          unit: 'g/day',
        },
        water: { min: 3.0, max: 3.5, unit: 'L/day' },
        sleep: { min: 8.0, unit: 'hrs/night' },
        steps: { min: 6000, max: 9000, unit: 'steps/day' },
      },
    },
  };
}

/**
 * Generate complete customized diet plan with aliases for trainingDay/restDay
 */
export function generateDietPlan(profile) {
  const targets = calculateTargets(profile);
  const meals = generateMeals(
    profile.goal,
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams
  );
  return {
    ...meals,
    trainingDay: meals.training,
    restDay: meals.rest,
  };
}

/**
 * Parse a reps string into its numeric part and optional qualifier suffix.
 * e.g. '10/leg' -> { numeric: '10', suffix: '/leg' }
 *      '8-12'   -> { numeric: '8-12', suffix: '' }
 *      '15'     -> { numeric: '15', suffix: '' }
 */
function parseReps(reps) {
  const s = String(reps);
  // Detect known qualifier suffixes
  const suffixMatch = s.match(/^([\d\-]+)(\/leg|\/side|\/arm)?$/);
  if (suffixMatch) {
    return { numeric: suffixMatch[1], suffix: suffixMatch[2] || '' };
  }
  // Fallback: return as-is with no suffix
  return { numeric: s, suffix: '' };
}

/**
 * Adjust a reps value for a given goal, preserving '/leg', '/side', '/arm' suffixes.
 * - loss:   raise to a 'X-15' range if base reps < 15; otherwise leave as-is
 * - muscle: cap to '10-12' if base reps > 12; otherwise leave as-is
 * - gain:   cap to '8-10' if base reps > 10; otherwise leave as-is
 * Never creates inverted ranges like '30-15' or '15-15'.
 */
function adjustRepsForGoal(reps, goal) {
  const { numeric, suffix } = parseReps(reps);

  // If already a range (contains '-'), leave as-is
  if (numeric.includes('-')) {
    return reps;
  }

  const baseReps = parseInt(numeric, 10);
  if (isNaN(baseReps)) return reps; // Guard against unparseable values

  let newNumeric = numeric;

  if (goal === 'loss') {
    // Only create an ascending range when base is below 15
    newNumeric = baseReps < 15 ? `${baseReps}-15` : String(baseReps);
  } else if (goal === 'muscle') {
    // Cap high-rep exercises to hypertrophy range 8-12
    newNumeric = baseReps > 12 ? '10-12' : String(baseReps);
  } else if (goal === 'gain') {
    // Cap high-rep exercises to strength range 8-10
    newNumeric = baseReps > 10 ? '8-10' : String(baseReps);
  }

  return newNumeric + suffix;
}

/**
 * Generate customized workout plans adapting sets/reps to the goal
 */
export function generateWorkouts(goal, age, weight) {
  // Clone baseline workouts
  const customWorkouts = JSON.parse(JSON.stringify(BASE_WORKOUT_PLANS));

  // Modify exercise sets/reps based on goal
  Object.keys(customWorkouts).forEach(phaseKey => {
    const phase = customWorkouts[phaseKey];
    Object.keys(phase).forEach(dayKey => {
      const routine = phase[dayKey];
      if (!routine.exercises) return;

      routine.exercises = routine.exercises.map(ex => {
        const item = { ...ex };
        if (item.sets && item.reps != null) {
          item.reps = adjustRepsForGoal(item.reps, goal);
        }
        return item;
      });
    });
  });

  return customWorkouts;
}

/**
 * Full Plan Generator Master Function
 */
export function generateFullPlan(profile) {
  const targets = calculateTargets(profile);
  const dietPlans = generateMeals(
    profile.goal,
    targets.trainingCalories,
    targets.restCalories,
    targets.proteinGrams
  );
  const workoutPlans = generateWorkouts(
    profile.goal,
    profile.age,
    profile.weight
  );

  return {
    profile,
    targets,
    dietPlans,
    workoutPlans,
    phases: PHASES,
    generatedAt: new Date().toISOString(),
  };
}
