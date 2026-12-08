export const PHASES = {
  1: { name: 'Phase 1', weeks: 'Weeks 1-4', color: '#38bdf8', focus: 'Hypertrophy Base & Stretch Mechanics' },
  2: { name: 'Phase 2', weeks: 'Weeks 5-8', color: '#818cf8', focus: 'Volume Accumulation & Double Progression' },
  3: { name: 'Phase 3', weeks: 'Weeks 9-12', color: '#f43f5e', focus: 'Heavy Tension & Compound Overload' },
  4: { name: 'Phase 4', weeks: 'Weeks 13-16', color: '#10b981', focus: 'Athletic Peak & Conditioning Density' },
};

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const DAY_TYPES = [
  { type: 'push_1', label: 'Chest, Triceps & Shoulders', icon: '💪' },
  { type: 'pull_1', label: 'Back, Biceps & Forearms', icon: '🏋️' },
  { type: 'legs_1', label: 'Legs & Abs', icon: '🦵' },
  { type: 'push_2', label: 'Chest, Triceps & Shoulders', icon: '💪' },
  { type: 'pull_2', label: 'Back, Biceps & Forearms', icon: '🏋️' },
  { type: 'legs_2', label: 'Legs & Abs', icon: '🦵' },
  { type: 'fullRest', label: 'Rest & Recovery', icon: '😴' },
];

const makePush1 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Chest, Triceps & Shoulders (Push A)',
  exercises: [
    { name: 'Upper Push Warm-Up: Arm Circles 20 reps + Shoulder Dislocates 15 reps + Scapular Push-ups 15 reps', duration: '5 min' },
    { id: 'barbell_bench_press', name: 'Barbell Bench Press', muscleGroup: 'Chest', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 150, rir: '1-2 RIR' },
    { id: 'incline_db_press', name: 'Incline Dumbbell Press (30°)', muscleGroup: 'Chest', tier: 'compound', sets: 3, reps: repsComp, restSec: 120, rir: '1-2 RIR' },
    { id: 'db_overhead_press', name: 'Seated Dumbbell Shoulder Press', muscleGroup: 'Shoulders', tier: 'compound', sets: 3, reps: repsComp, restSec: 120, rir: '1-2 RIR' },
    { id: 'cable_lateral_raise', name: 'Behind-Back Cable Lateral Raises', muscleGroup: 'Shoulders', tier: 'isolation', sets: 4, reps: repsIso, restSec: 60, rir: '0-1 RIR' },
    { id: 'overhead_cable_tricep', name: 'Overhead Cable Rope Triceps Extension', muscleGroup: 'Triceps', tier: 'isolation', sets: setsIso, reps: '10-12', restSec: 75, rir: '0-1 RIR' },
    { id: 'cable_tricep_pushdown', name: 'Cable Tricep Rope Pushdown', muscleGroup: 'Triceps', tier: 'isolation', sets: setsIso, reps: repsIso, restSec: 60, rir: '0-1 RIR' },
    { name: "Cool-Down: Doorway Chest Stretch 45s + Overhead Tricep Stretch 30s/side + Child's Pose 60s", duration: '4 min' },
  ],
});

const makePush2 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Chest, Triceps & Shoulders (Push B)',
  exercises: [
    { name: 'Upper Push Warm-Up: Arm Circles 20 reps + Shoulder Dislocates 15 reps + Scapular Push-ups 15 reps', duration: '5 min' },
    { id: 'barbell_overhead_press', name: 'Seated or Standing Barbell OHP', muscleGroup: 'Shoulders', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 150, rir: '1-2 RIR' },
    { id: 'incline_barbell_press', name: 'Incline Barbell Press', muscleGroup: 'Chest', tier: 'compound', sets: 3, reps: repsComp, restSec: 120, rir: '1-2 RIR' },
    { id: 'cable_crossover', name: 'Low-to-High Cable Chest Flyes', muscleGroup: 'Chest', tier: 'isolation', sets: setsIso, reps: repsIso, restSec: 75, rir: '0-1 RIR' },
    { id: 'db_lateral_raise', name: 'Seated Dumbbell Lateral Raises', muscleGroup: 'Shoulders', tier: 'isolation', sets: 4, reps: repsIso, restSec: 60, rir: '0-1 RIR' },
    { id: 'close_grip_bench', name: 'Close-Grip Bench / Weighted Dips', muscleGroup: 'Triceps', tier: 'compound', sets: 3, reps: '8-10', restSec: 90, rir: '1-2 RIR' },
    { id: 'straight_arm_pulldown', name: 'Straight-Arm Cable Lat Pulldown', muscleGroup: 'Back', tier: 'isolation', sets: setsIso, reps: '12-15', restSec: 75, rir: '0-1 RIR' },
    { name: "Cool-Down: Doorway Chest Stretch 45s + Overhead Tricep Stretch 30s/side + Child's Pose 60s", duration: '4 min' },
  ],
});

const makePull1 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Back, Biceps & Forearms (Pull A)',
  exercises: [
    { name: 'Upper Pull Warm-Up: Dead Hang 30s + Thoracic Rotations 10/side + Face Pulls 15 reps', duration: '5 min' },
    { id: 'lat_pulldown', name: 'Wide-Grip Lat Pulldown', muscleGroup: 'Back', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 120, rir: '1-2 RIR' },
    { id: 'chest_supported_row', name: 'Chest-Supported Incline Row', muscleGroup: 'Back', tier: 'compound', sets: 3, reps: repsComp, restSec: 120, rir: '1-2 RIR' },
    { id: 'straight_arm_pulldown', name: 'Straight-Arm Cable Lat Pulldown', muscleGroup: 'Back', tier: 'isolation', sets: setsIso, reps: '12-15', restSec: 75, rir: '0-1 RIR' },
    { id: 'incline_db_curls', name: 'Incline Dumbbell Bicep Curls', muscleGroup: 'Biceps', tier: 'isolation', sets: setsIso, reps: '10-12', restSec: 75, rir: '0-1 RIR' },
    { id: 'reverse_curls_ez', name: 'Reverse Grip EZ-Bar Curls', muscleGroup: 'Forearms', tier: 'isolation', sets: setsIso, reps: '10-12', restSec: 60, rir: '1 RIR' },
    { id: 'wrist_curls_db', name: 'Seated Wrist Curls (Fingertip Stretch)', muscleGroup: 'Forearms', tier: 'isolation', sets: setsIso, reps: '12-15', restSec: 45, rir: '0-1 RIR' },
    { name: "Cool-Down: Lat Overhead Stretch 45s + Forearm Flexor/Extensor Stretch 30s/side + Child's Pose 60s", duration: '4 min' },
  ],
});

const makePull2 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Back, Biceps & Forearms (Pull B)',
  exercises: [
    { name: 'Upper Pull Warm-Up: Dead Hang 30s + Thoracic Rotations 10/side + Light Row Warm-Up', duration: '5 min' },
    { id: 'barbell_row', name: 'Barbell Pendlay / Bent-Over Row', muscleGroup: 'Back', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 150, rir: '1-2 RIR' },
    { id: 'straight_arm_pulldown', name: 'Straight-Arm Cable Lat Pulldown', muscleGroup: 'Back', tier: 'isolation', sets: 3, reps: repsIso, restSec: 75, rir: '0-1 RIR' },
    { id: 'ez_bar_curls', name: 'EZ-Bar Bicep Curls', muscleGroup: 'Biceps', tier: 'isolation', sets: setsIso, reps: '8-12', restSec: 75, rir: '1 RIR' },
    { id: 'bayesian_cable_curl', name: 'Bayesian Cable Curls (Behind-Body)', muscleGroup: 'Biceps', tier: 'isolation', sets: setsIso, reps: '10-12', restSec: 75, rir: '0-1 RIR' },
    { id: 'hammer_curls', name: 'Dumbbell Hammer Curls', muscleGroup: 'Forearms', tier: 'isolation', sets: setsIso, reps: '10-12', restSec: 60, rir: '0-1 RIR' },
    { id: 'reverse_wrist_curls', name: 'Seated Reverse Wrist Curls (Palms Down)', muscleGroup: 'Forearms', tier: 'isolation', sets: setsIso, reps: '15-20', restSec: 45, rir: '0-1 RIR' },
    { name: "Cool-Down: Lat Overhead Stretch 45s + Forearm Flexor/Extensor Stretch 30s/side + Child's Pose 60s", duration: '4 min' },
  ],
});

const makeLegs1 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Legs & Abs (Quads & Core Focus)',
  exercises: [
    { name: 'Lower Warm-Up: Leg Swings 15/side + World Greatest Stretch 6/side + Deep Squat Ankle Rocks 15 reps', duration: '5 min' },
    { id: 'barbell_back_squat', name: 'Barbell Back Squat', muscleGroup: 'Legs', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 150, rir: '1-2 RIR' },
    { id: 'leg_press', name: '45° Leg Press (Low Stance)', muscleGroup: 'Legs', tier: 'compound', sets: 3, reps: '10-12', restSec: 120, rir: '1-2 RIR' },
    { id: 'seated_leg_curl', name: 'Seated Hamstring Leg Curls', muscleGroup: 'Legs', tier: 'isolation', sets: setsIso, reps: '10-15', restSec: 75, rir: '0-1 RIR' },
    { id: 'calf_raises', name: 'Standing Calf Raises (2s Bottom Stretch)', muscleGroup: 'Legs', tier: 'isolation', sets: 4, reps: '12-20', restSec: 60, rir: '0-1 RIR' },
    { id: 'leg_raises', name: 'Hanging or Lying Straight Leg Raises', muscleGroup: 'Core', tier: 'isolation', sets: 3, reps: '10-15', restSec: 60, rir: '0-1 RIR' },
    { id: 'plank_std', name: 'RKC High-Tension Forearm Plank', muscleGroup: 'Core', tier: 'isolation', duration: '45-60 sec', restSec: 45, rir: '1 RIR' },
    { name: 'Cool-Down: Couch Hip Flexor Stretch 45s/side + Hamstring Stretch 60s + Standing Calf Stretch 45s/side', duration: '4 min' },
  ],
});

const makeLegs2 = (setsComp, repsComp, setsIso, repsIso) => ({
  title: 'Legs & Abs (Hinge, Glutes & Obliques)',
  exercises: [
    { name: 'Lower Warm-Up: Leg Swings 15/side + Hip Circles 15 reps + Deep Squat Ankle Rocks 15 reps', duration: '5 min' },
    { id: 'barbell_rdl', name: 'Barbell Romanian Deadlift (RDL)', muscleGroup: 'Legs', tier: 'compound', sets: setsComp, reps: repsComp, restSec: 150, rir: '1-2 RIR' },
    { id: 'bulgarian_split_squats', name: 'Bulgarian Split Squats', muscleGroup: 'Legs', tier: 'compound', sets: 3, reps: '8-12/leg', restSec: 120, rir: '1-2 RIR' },
    { id: 'leg_extensions', name: 'Seated Leg Extensions', muscleGroup: 'Legs', tier: 'isolation', sets: setsIso, reps: repsIso, restSec: 75, rir: '0-1 RIR' },
    { id: 'seated_calf_raises', name: 'Seated Soleus Calf Raises', muscleGroup: 'Legs', tier: 'isolation', sets: 4, reps: '15-20', restSec: 60, rir: '0-1 RIR' },
    { id: 'cable_crunches', name: 'Weighted Cable Rope Crunches', muscleGroup: 'Core', tier: 'isolation', sets: 3, reps: '12-15', restSec: 60, rir: '0-1 RIR' },
    { id: 'side_plank', name: 'Side Plank Hip Dips (Obliques)', muscleGroup: 'Core', tier: 'isolation', sets: 3, reps: '12-15/side', restSec: 45, rir: '1 RIR' },
    { name: 'Cool-Down: Couch Hip Flexor Stretch 45s/side + Hamstring Stretch 60s + Standing Calf Stretch 45s/side', duration: '4 min' },
  ],
});

const makeRestDay = () => ({
  title: 'Rest & Active Recovery',
  exercises: [
    { name: 'Active Recovery Walk (8,000–10,000 steps)', duration: '25-35 min' },
    { name: 'Full Body Mobility & Nasal Breathing', duration: '10-15 min' },
    { name: 'Hydration, Protein Target & 8+ Hours Sleep', duration: '' },
  ],
});

export const WORKOUT_PLANS = {
  1: {
    push_1: makePush1(3, '8-12', 3, '12-15'),
    pull_1: makePull1(3, '8-12', 3, '12-15'),
    legs_1: makeLegs1(3, '8-12', 3, '12-15'),
    push_2: makePush2(3, '8-12', 3, '12-15'),
    pull_2: makePull2(3, '8-12', 3, '12-15'),
    legs_2: makeLegs2(3, '8-12', 3, '12-15'),
    fullRest: makeRestDay(),
  },
  2: {
    push_1: makePush1(4, '8-10', 3, '10-15'),
    pull_1: makePull1(4, '8-10', 3, '10-15'),
    legs_1: makeLegs1(4, '8-10', 3, '10-15'),
    push_2: makePush2(4, '8-10', 3, '10-15'),
    pull_2: makePull2(4, '8-10', 3, '10-15'),
    legs_2: makeLegs2(4, '8-10', 3, '10-15'),
    fullRest: makeRestDay(),
  },
  3: {
    push_1: makePush1(4, '6-8', 3, '10-12'),
    pull_1: makePull1(4, '6-8', 3, '10-12'),
    legs_1: makeLegs1(4, '6-8', 3, '10-12'),
    push_2: makePush2(4, '6-8', 3, '10-12'),
    pull_2: makePull2(4, '6-8', 3, '10-12'),
    legs_2: makeLegs2(4, '6-8', 3, '10-12'),
    fullRest: makeRestDay(),
  },
  4: {
    push_1: makePush1(4, '6-10', 3, '12-15'),
    pull_1: makePull1(4, '6-10', 3, '12-15'),
    legs_1: makeLegs1(4, '6-10', 3, '12-15'),
    push_2: makePush2(4, '6-10', 3, '12-15'),
    pull_2: makePull2(4, '6-10', 3, '12-15'),
    legs_2: makeLegs2(4, '6-10', 3, '12-15'),
    fullRest: makeRestDay(),
  },
};

export const DIET_PLANS = {
  training: {
    label: 'Training Day',
    meals: [
      { id: 'breakfast', label: 'Power Breakfast', icon: '🍳', items: ['Oats + Milk', 'Sprouts / Paneer', '1 Banana'] },
      { id: 'lunch', label: 'Lean High-Protein Lunch', icon: '🍛', items: ['2 Roti or Rice', 'Dal', 'Chicken / Paneer / Soya', 'Vegetables', 'Salad'] },
      { id: 'snack', label: 'Afternoon Fuel', icon: '🍎', items: ['Fruit', 'Roasted Chana', 'Buttermilk / Curd'] },
      { id: 'preworkout', label: 'Pre-Workout', icon: '⚡', items: ['Banana', 'Black Coffee (optional)'] },
      { id: 'dinner', label: 'Recovery Dinner', icon: '🌙', items: ['2 Roti', 'Protein Source', 'Vegetables', 'Curd'] },
    ],
    targets: {
      calories: { min: 1450, max: 1550, unit: 'kcal/day' },
      protein: { min: 88, max: 103, unit: 'g/day' },
      water: { min: 3, max: 4, unit: 'L/day' },
      sleep: { min: 7.5, unit: 'hrs/night' },
      steps: { min: 8000, max: 12000, unit: 'steps/day' },
    },
  },
  rest: {
    label: 'Rest Day',
    meals: [
      { id: 'breakfast', label: 'Rest & Repair Breakfast', icon: '🍳', items: ['Oats / Poha', 'Sprouts'] },
      { id: 'lunch', label: 'Nourishing Lunch', icon: '🍛', items: ['2 Roti', 'Dal', 'Vegetables', 'Protein Source'] },
      { id: 'snack', label: 'Afternoon Fuel', icon: '🍎', items: ['Fruit', 'Curd / Buttermilk'] },
      { id: 'dinner', label: 'Light Recovery Dinner', icon: '🌙', items: ['Light Dinner', 'Protein Source', 'Vegetables'] },
    ],
    targets: {
      calories: { min: 1450, max: 1550, unit: 'kcal/day' },
      protein: { min: 88, max: 103, unit: 'g/day' },
      water: { min: 3, max: 4, unit: 'L/day' },
      sleep: { min: 8, unit: 'hrs/night' },
      steps: { min: 6000, max: 9000, unit: 'steps/day' },
    },
  },
};

export function getPhase(week) {
  if (week <= 4) return 1;
  if (week <= 8) return 2;
  if (week <= 12) return 3;
  return 4;
}

export function getPhaseColor(week) {
  const phase = getPhase(week);
  return PHASES[phase].color;
}

export function getDayType(dayIndex) {
  return (DAY_TYPES[dayIndex] || DAY_TYPES[0]).type;
}

export function isRestDay(dayIndex) {
  return (DAY_TYPES[dayIndex] || DAY_TYPES[6]).type === 'fullRest';
}

export function getDietForDay(dayIndex) {
  return isRestDay(dayIndex) ? DIET_PLANS.rest : DIET_PLANS.training;
}

export function getWorkoutForDay(week, dayIndex) {
  const phase = getPhase(week);
  const dayType = getDayType(dayIndex);
  const phasePlan = WORKOUT_PLANS[phase];
  if (!phasePlan) return { title: 'Rest', exercises: [] };
  const template = phasePlan[dayType];
  if (!template) return { title: 'Rest', exercises: [] };
  return { title: template.title, exercises: template.exercises };
}

export function getTotalExercisesForWeek(week) {
  let total = 0;
  for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
    total += getWorkoutForDay(week, dayIdx).exercises.length;
  }
  return total;
}
