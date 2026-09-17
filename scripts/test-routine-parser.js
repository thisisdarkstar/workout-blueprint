const { WORKOUT_PLANS } = require('../src/data/workoutData');
const { generateFullPlan } = require('../src/utils/planGenerator');

function parseSubItem(itemStr) {
  const trimmed = itemStr.trim();
  const targetPattern = /(\d+\s*(?:reps|rep|sec|secs|seconds|min|mins|minute|minutes|s)\b.*$|each\s+side\s+\d+\s*(?:sec|secs|s)|each\s+direction\s+\d+\s*reps?)/i;
  
  const match = trimmed.match(targetPattern);
  if (match) {
    const target = match[0].trim();
    const movement = trimmed.replace(match[0], '').trim().replace(/[\s\-–—:]+$/, '');
    
    const durMatch = target.match(/(\d+\s*(?:sec|secs|second|seconds|min|mins|s))\b/i);
    const duration = durMatch ? durMatch[1] : null;
    
    return {
      name: movement || trimmed,
      target,
      duration,
    };
  }
  
  return {
    name: trimmed,
    target: null,
    duration: null,
  };
}

function parseRoutineInfo(name) {
  if (typeof name !== 'string') return null;
  const lower = name.toLowerCase();
  const isWarm = lower.includes('warm-up') || lower.includes('warm up') || lower.includes('warmup');
  const isCool = lower.includes('cool-down') || lower.includes('cool down') || lower.includes('cooldown');
  
  if (!isWarm && !isCool && !name.includes(' + ')) {
    return null;
  }

  let mainTitle = '';
  let itemsString = name;

  const match = name.match(/^([^:\-–]+)(?:\s*[:\-–]\s*)(.+)$/);
  if (match) {
    const prefix = match[1].trim();
    const prefixLower = prefix.toLowerCase();
    if (prefixLower.includes('warm') || prefixLower.includes('cool') || match[2].includes(' + ')) {
      mainTitle = prefix;
      itemsString = match[2].trim();
    }
  }

  if (!mainTitle) {
    if (isWarm) mainTitle = 'Warm-Up';
    else if (isCool) mainTitle = 'Cool-Down';
    else mainTitle = 'Circuit Routine';
  }

  const rawItems = itemsString.split(/\s*\+\s*/).map(s => s.trim()).filter(Boolean);
  
  if (rawItems.length === 0) {
    rawItems.push(itemsString);
  }

  const subItems = rawItems.map(parseSubItem);

  return {
    isWarmUp: isWarm,
    isCoolDown: isCool,
    title: mainTitle,
    subItems,
  };
}

// Test against all plans in workoutData
console.log('--- Testing WORKOUT_PLANS in workoutData.js ---');
let warmCoolCount = 0;
for (const phase in WORKOUT_PLANS) {
  for (const day in WORKOUT_PLANS[phase]) {
    const exs = WORKOUT_PLANS[phase][day].exercises || [];
    for (const ex of exs) {
      const parsed = parseRoutineInfo(ex.name);
      if (parsed) {
        warmCoolCount++;
        console.log(`[${parsed.isWarmUp ? 'WARM' : parsed.isCoolDown ? 'COOL' : 'MULTI'}] "${parsed.title}" -> ${parsed.subItems.length} items:`);
        parsed.subItems.forEach((s, idx) => {
          console.log(`   ${idx + 1}. "${s.name}" | Target: "${s.target}" | Duration: "${s.duration}"`);
        });
      }
    }
  }
}
console.log(`Found and parsed ${warmCoolCount} warm-up/cool-down exercises in default plans.`);

// Test against generated plan
console.log('\n--- Testing planGenerator.js output ---');
const testProfile = {
  gender: 'male',
  age: 25,
  height: 175,
  weight: 72,
  activityLevel: 'moderate',
  goal: 'muscle',
  equipment: 'full_gym',
  daysPerWeek: 4,
  split: 'upper_lower',
  experience: 'intermediate',
  dietPreference: 'high_protein',
};
const plan = generateFullPlan(testProfile);
for (const phase in plan.workoutPlans) {
  for (const dayType in plan.workoutPlans[phase]) {
    const exs = plan.workoutPlans[phase][dayType].exercises || [];
    for (const ex of exs) {
      const parsed = parseRoutineInfo(ex.name);
      if (parsed) {
        console.log(`[Gen Plan Phase ${phase} ${dayType}] "${parsed.title}":`);
        parsed.subItems.forEach((s, idx) => {
          console.log(`   ${idx + 1}. "${s.name}" | Target: "${s.target}" | Duration: "${s.duration}"`);
        });
        break; // test 1 per dayType
      }
    }
  }
}
