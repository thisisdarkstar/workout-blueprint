const workoutData = require('../src/data/workoutData');
console.log('workoutData.PHASES:', workoutData.PHASES);
console.log('Object.entries(workoutData.PHASES):', Object.entries(workoutData.PHASES));

const planGenerator = require('../src/utils/planGenerator');
console.log('planGenerator keys:', Object.keys(planGenerator));

const profile = {
  gender: 'male',
  age: 28,
  height: 178,
  weight: 75,
  activity: 'moderate',
  goal: 'muscle',
  targetChangeKg: 3,
  equipment: 'gym',
  daysPerWeek: 4,
  split: 'upperLower',
  diet: 'balanced',
  experience: 'intermediate',
};

const plan = planGenerator.generateFullPlan(profile);
console.log('generateFullPlan successful! plan keys:', Object.keys(plan));
console.log('weeklySchedule length:', plan.weeklySchedule.length);
