/**
 * exerciseCatalog.js
 * Comprehensive exercise database with muscle groups, equipment tags,
 * difficulty tiers, and alternative substitutions for dynamic plan generation.
 */

export const MUSCLE_GROUPS = {
  CHEST: 'Chest',
  BACK: 'Back',
  SHOULDERS: 'Shoulders',
  ARMS: 'Arms',
  LEGS: 'Legs',
  CORE: 'Core',
  CARDIO: 'Cardio & Conditioning',
  BOXING: 'Boxing Skills',
};

export const EQUIPMENT_TYPES = {
  BODYWEIGHT: 'bodyweight',
  DUMBBELLS: 'dumbbells',
  FULL_GYM: 'full_gym',
  BOXING: 'boxing',
};

export const EXERCISE_CATALOG = [
  // ── CHEST ─────────────────────────────────────────────────────────────
  {
    id: 'plyo_pushups',
    name: 'Explosive Plyo / Clapping Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 3,
    defaultReps: '8-10',
    instructions: 'Lower chest to floor, explode upward with maximum force so hands leave floor. Builds punch velocity.',
    alternatives: ['pushups_std', 'diamond_pushups'],
  },
  {
    id: 'pushups_std',
    name: 'Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-15',
    instructions: 'Hands slightly wider than shoulder-width. Keep body in rigid plank, chest to floor.',
    alternatives: ['incline_pushups', 'db_bench_press', 'knee_pushups'],
  },
  {
    id: 'knee_pushups',
    name: 'Knee Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '8-12',
    instructions: 'Pivot from knees with straight hips and engaged core until chest taps floor.',
    alternatives: ['pushups_std', 'incline_pushups'],
  },
  {
    id: 'incline_pushups',
    name: 'Incline Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Hands elevated on bench or sturdy ledge. Great for lower chest and building push strength.',
    alternatives: ['pushups_std', 'db_bench_press'],
  },
  {
    id: 'decline_pushups',
    name: 'Decline Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Feet elevated on chair/bench. Focuses heavily on upper chest and anterior deltoids.',
    alternatives: ['incline_db_press', 'pike_pushups'],
  },
  {
    id: 'db_bench_press',
    name: 'Dumbbell Bench Press',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '8-12',
    instructions: 'Retract shoulder blades, press dumbbells upward in an arc, controlled 2-sec eccentric.',
    alternatives: ['barbell_bench_press', 'pushups_std', 'db_floor_press'],
  },
  {
    id: 'db_floor_press',
    name: 'Dumbbell Floor Press',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Lie on floor with knees bent. Lower until upper arms tap floor lightly, then press explosively.',
    alternatives: ['db_bench_press', 'pushups_std'],
  },
  {
    id: 'barbell_bench_press',
    name: 'Barbell Bench Press',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '6-10',
    instructions: 'Arch lower back slightly, feet flat on floor, lower bar to mid-chest, drive up explosively.',
    alternatives: ['db_bench_press', 'chest_press_machine'],
  },
  {
    id: 'incline_db_press',
    name: 'Incline Dumbbell Press',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '8-12',
    instructions: 'Bench at 30-45 degrees. Drive dumbbells up focusing on upper clavicular chest.',
    alternatives: ['decline_pushups', 'barbell_bench_press'],
  },
  {
    id: 'db_chest_flyes',
    name: 'Dumbbell Chest Flyes',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Slight bend in elbows. Open arms wide to feel deep chest stretch, squeeze at top.',
    alternatives: ['cable_crossover', 'pushups_std'],
  },
  {
    id: 'cable_crossover',
    name: 'Cable Crossover / Pec Deck',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Maintain chest puffed forward. Bring handles together with full squeeze at peak contraction.',
    alternatives: ['db_chest_flyes', 'diamond_pushups'],
  },
  {
    id: 'diamond_pushups',
    name: 'Diamond Push-ups',
    muscleGroup: MUSCLE_GROUPS.CHEST,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '8-12',
    instructions: 'Thumbs and index fingers touching under sternum. Emphasizes triceps and inner chest.',
    alternatives: ['pushups_std', 'tricep_dips'],
  },

  // ── BACK ──────────────────────────────────────────────────────────────
  {
    id: 'table_rows',
    name: 'Inverted Bodyweight Rows / Table Rows',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '8-12',
    instructions: 'Lie under sturdy table/bar. Grip edge, pull chest to underside while keeping straight body.',
    alternatives: ['db_bent_over_row', 'pullups_std'],
  },
  {
    id: 'pullups_std',
    name: 'Pull-ups / Chin-ups',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 3,
    defaultReps: '5-10',
    instructions: 'Full dead-hang at bottom, drive elbows down to ribs, chin clears bar cleanly.',
    alternatives: ['lat_pulldown', 'table_rows', 'resistance_band_lat_pull'],
  },
  {
    id: 'db_bent_over_row',
    name: 'Bent-over Dumbbell Rows',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '10-12',
    instructions: 'Hinge at hips 45 degrees, flat back. Pull dumbbells to hips, squeezing lats and mid-back.',
    alternatives: ['barbell_row', 'one_arm_db_row', 'table_rows'],
  },
  {
    id: 'one_arm_db_row',
    name: 'Single-Arm Dumbbell Row',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12/arm',
    instructions: 'Knee and hand on bench. Pull dumbbell towards hip pocket with minimal torso twisting.',
    alternatives: ['db_bent_over_row', 'seated_cable_row'],
  },
  {
    id: 'barbell_row',
    name: 'Barbell Pendlay / Bent-Over Row',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 4,
    defaultReps: '8-10',
    instructions: 'Torso nearly parallel to floor. Pull bar into lower ribcage, control eccentric descent.',
    alternatives: ['db_bent_over_row', 'lat_pulldown'],
  },
  {
    id: 'lat_pulldown',
    name: 'Lat Pulldown (Wide Grip)',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '10-12',
    instructions: 'Lean back 10-15 degrees. Pull bar smoothly down to upper chest, squeeze scapulae.',
    alternatives: ['pullups_std', 'db_bent_over_row'],
  },
  {
    id: 'seated_cable_row',
    name: 'Seated Cable Row',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Upright torso, do not round lower back. Pull V-handle to belly button, squeeze rhomboids.',
    alternatives: ['db_bent_over_row', 'table_rows'],
  },
  {
    id: 'superman_holds',
    name: 'Superman Back Extensions',
    muscleGroup: MUSCLE_GROUPS.BACK,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    duration: '45 sec',
    instructions: 'Lie face down, lift chest and thighs off floor simultaneously, squeeze glutes & lower back.',
    alternatives: ['bird_dog', 'back_hyperextension'],
  },

  // ── SHOULDERS ─────────────────────────────────────────────────────────
  {
    id: 'pike_pushups',
    name: 'Pike Push-ups',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '8-10',
    instructions: 'Hips high in downward dog shape. Lower crown of head forward between hands, press up.',
    alternatives: ['db_overhead_press', 'incline_pushups'],
  },
  {
    id: 'db_overhead_press',
    name: 'Dumbbell Overhead Shoulder Press',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '8-12',
    instructions: 'Seated or standing with braced core. Press dumbbells overhead without flaring ribs.',
    alternatives: ['barbell_overhead_press', 'pike_pushups'],
  },
  {
    id: 'barbell_overhead_press',
    name: 'Standing Barbell Overhead Press (OHP)',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 4,
    defaultReps: '6-8',
    instructions: 'Squeeze glutes, tuck chin, press vertical path close to face, lock out arms overhead.',
    alternatives: ['db_overhead_press', 'pike_pushups'],
  },
  {
    id: 'db_lateral_raise',
    name: 'Dumbbell Lateral Raises',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Slight forward lean. Raise elbows out to sides to shoulder height with pinkies slightly up.',
    alternatives: ['cable_lateral_raise', 'scapular_pushups'],
  },
  {
    id: 'rear_delt_flyes',
    name: 'Bent-Over Rear Delt Flyes',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Hinged at hips, sweep dumbbells out horizontally to build 3D posterior shoulder caps.',
    alternatives: ['face_pulls', 'superman_holds'],
  },
  {
    id: 'face_pulls',
    name: 'Cable Face Pulls with Rope',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '15',
    instructions: 'Pull rope attachment towards eyes, rotate wrists back into a double bicep pose for rotator cuff health.',
    alternatives: ['rear_delt_flyes', 'scapular_pushups'],
  },
  {
    id: 'scapular_pushups',
    name: 'Scapular Push-ups & Shoulder Rolls',
    muscleGroup: MUSCLE_GROUPS.SHOULDERS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '15',
    instructions: 'Plank position with straight arms. Retract and protract shoulder blades only.',
    alternatives: ['pike_pushups', 'face_pulls'],
  },

  // ── LEGS ──────────────────────────────────────────────────────────────
  {
    id: 'jump_squats',
    name: 'Explosive Jump Squats',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '12-15',
    instructions: 'Descend to parallel, explode vertically with full hip extension, land softly into next rep.',
    alternatives: ['bodyweight_squats', 'reverse_lunges'],
  },
  {
    id: 'bodyweight_squats',
    name: 'Bodyweight Air Squats',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '15-20',
    instructions: 'Feet shoulder-width apart, knees track over toes, drop hips below parallel, stand tall.',
    alternatives: ['goblet_squats', 'bulgarian_split_squats'],
  },
  {
    id: 'goblet_squats',
    name: 'Goblet Squats (Dumbbell or Kettlebell)',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '10-12',
    instructions: 'Hold dumbbell vertically at sternum. Keep chest elevated, sink deep into hips.',
    alternatives: ['barbell_back_squat', 'bodyweight_squats'],
  },
  {
    id: 'barbell_back_squat',
    name: 'Barbell Back Squat',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 4,
    defaultReps: '6-10',
    instructions: 'Bar resting across upper traps. Inhale, brace core 360°, descend with hips back and down.',
    alternatives: ['goblet_squats', 'leg_press'],
  },
  {
    id: 'leg_press',
    name: 'Leg Press 45°',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '10-12',
    instructions: 'Feet hip-width on sled. Lower platform with knees bent to 90°, press through heels.',
    alternatives: ['barbell_back_squat', 'goblet_squats'],
  },
  {
    id: 'reverse_lunges',
    name: 'Walking or Reverse Lunges',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12/leg',
    instructions: 'Step back into a 90° angle at both knees. Front shin stays nearly vertical.',
    alternatives: ['bulgarian_split_squats', 'bodyweight_squats'],
  },
  {
    id: 'bulgarian_split_squats',
    name: 'Bulgarian Split Squats',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '8-10/leg',
    instructions: 'Rear foot elevated on bench. Lower hips until back knee hovers above floor.',
    alternatives: ['reverse_lunges', 'bodyweight_squats'],
  },
  {
    id: 'romanian_deadlift_db',
    name: 'Dumbbell Romanian Deadlift (RDL)',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '10-12',
    instructions: 'Slight knee bend. Push hips straight back, slide dumbbells along shins to feel deep hamstring stretch.',
    alternatives: ['barbell_rdl', 'hip_thrusts'],
  },
  {
    id: 'barbell_rdl',
    name: 'Barbell Romanian Deadlift (RDL)',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'advanced',
    defaultSets: 4,
    defaultReps: '8-10',
    instructions: 'Hinge back aggressively keeping lats tight and bar against legs. Drive hips forward at top.',
    alternatives: ['romanian_deadlift_db', 'hip_thrusts'],
  },
  {
    id: 'hip_thrusts',
    name: 'Hip Thrusts (Bodyweight or Weighted)',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '12-15',
    instructions: 'Upper back against bench. Drive through heels, full hip extension with 1-sec glute squeeze.',
    alternatives: ['glute_bridges', 'romanian_deadlift_db'],
  },
  {
    id: 'glute_bridges',
    name: 'Floor Glute Bridges',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '15-20',
    instructions: 'Lie on back with knees bent. Drive hips upward, lock out glutes without hyperextending spine.',
    alternatives: ['hip_thrusts', 'reverse_lunges'],
  },
  {
    id: 'calf_raises',
    name: 'Standing Calf Raises',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 4,
    defaultReps: '15-25',
    instructions: 'Elevate balls of feet on a step. Lower into full stretch, explode up onto big toes.',
    alternatives: ['jump_rope', 'bodyweight_squats'],
  },

  // ── ARMS (BICEPS & TRICEPS) ───────────────────────────────────────────
  {
    id: 'db_bicep_curls',
    name: 'Dumbbell Bicep Curls',
    muscleGroup: MUSCLE_GROUPS.ARMS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Lock elbows at sides, supinate wrist as you curl upward, squeeze biceps hard at top.',
    alternatives: ['hammer_curls', 'chin_ups', 'cable_curls'],
  },
  {
    id: 'hammer_curls',
    name: 'Dumbbell Hammer Curls',
    muscleGroup: MUSCLE_GROUPS.ARMS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Neutral grip (palms facing each other). Builds brachialis and forearm thickness.',
    alternatives: ['db_bicep_curls', 'chin_ups'],
  },
  {
    id: 'tricep_dips',
    name: 'Bench / Chair Tricep Dips',
    muscleGroup: MUSCLE_GROUPS.ARMS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'compound',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Hands behind hips on bench edge. Lower elbows to 90°, press back up locking out triceps.',
    alternatives: ['overhead_tricep_extension', 'diamond_pushups'],
  },
  {
    id: 'overhead_tricep_extension',
    name: 'Overhead Dumbbell Tricep Extension',
    muscleGroup: MUSCLE_GROUPS.ARMS,
    equipment: [EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Hold one dumbbell vertically overhead with both hands. Lower behind neck, extend arms.',
    alternatives: ['tricep_dips', 'cable_tricep_pushdown'],
  },
  {
    id: 'cable_tricep_pushdown',
    name: 'Cable Tricep Rope Pushdown',
    muscleGroup: MUSCLE_GROUPS.ARMS,
    equipment: [EQUIPMENT_TYPES.FULL_GYM],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Pin elbows to ribcage. Push down and fan rope apart at bottom of movement.',
    alternatives: ['overhead_tricep_extension', 'tricep_dips'],
  },

  // ── CORE & ABS ────────────────────────────────────────────────────────
  {
    id: 'plank_std',
    name: 'Forearm Core Plank',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    duration: '45-60 sec',
    instructions: 'Elbows under shoulders, pull belly button to spine, squeeze glutes to prevent sagging.',
    alternatives: ['side_plank', 'hollow_body_hold'],
  },
  {
    id: 'side_plank',
    name: 'Side Plank Holds',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    duration: '30 sec/side',
    instructions: 'Stack feet, lift hips off floor in a straight diagonal line. Strengthens obliques and QL.',
    alternatives: ['plank_std', 'russian_twists'],
  },
  {
    id: 'leg_raises',
    name: 'Hanging or Lying Leg Raises',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '12-15',
    instructions: 'Hands under hips on floor (or hanging from bar). Raise legs to 90° without swinging.',
    alternatives: ['plank_std', 'hollow_body_hold'],
  },
  {
    id: 'hollow_body_hold',
    name: 'Gymnast Hollow Body Hold',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'advanced',
    duration: '30 sec',
    instructions: 'Lower back glued flat against floor, arms overhead, legs extended just off floor.',
    alternatives: ['plank_std', 'leg_raises'],
  },
  {
    id: 'russian_twists',
    name: 'Russian Twists',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '20 total',
    instructions: 'Sit in V-position with feet elevated. Rotate shoulders side to side with control.',
    alternatives: ['side_plank', 'plank_std'],
  },

  // ── BOXING & CONDITIONING ─────────────────────────────────────────────
  {
    id: 'jump_rope',
    name: 'Speed Jump Rope',
    muscleGroup: MUSCLE_GROUPS.CARDIO,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'beginner',
    duration: '5 min',
    instructions: 'Light bouncing on balls of feet. Wrist rotations drive rope, knees soft.',
    alternatives: ['high_knees', 'burpees'],
  },
  {
    id: 'shadowboxing_drills',
    name: 'Boxing Shadowboxing & Combos',
    muscleGroup: MUSCLE_GROUPS.BOXING,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '10-15 min',
    instructions: 'Jab-Cross-Hook-Slip combinations. Stay relaxed on feet, chin down, hands returning to guard.',
    alternatives: ['jump_rope', 'hiit_sprints'],
  },
  {
    id: 'boxing_footwork',
    name: 'Boxing Footwork & Angles',
    muscleGroup: MUSCLE_GROUPS.BOXING,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '8 min',
    instructions: 'Step forward, back, lateral left/right, and pivot exit angles while holding fight stance.',
    alternatives: ['jump_rope', 'high_knees'],
  },
  {
    id: 'heavy_bag_intervals',
    name: 'Heavy Bag Punching Intervals',
    muscleGroup: MUSCLE_GROUPS.BOXING,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '6 rounds x 2 min',
    instructions: 'Fast continuous punch output on bag or shadow bursts with 1 min active bounce rest.',
    alternatives: ['shadowboxing_drills', 'burpees'],
  },
  {
    id: 'boxing_defense_drills',
    name: 'Boxing Slip, Roll & Counter Drills',
    muscleGroup: MUSCLE_GROUPS.BOXING,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '8-10 min',
    instructions: 'Slip jab, roll under lead hook, counter with sharp 2-3 (cross-hook) combination.',
    alternatives: ['shadowboxing_drills', 'boxing_footwork'],
  },
  {
    id: 'boxing_power_combos',
    name: 'Heavy Bag or Shadow Power Combos',
    muscleGroup: MUSCLE_GROUPS.BOXING,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '4 rounds x 3 min',
    instructions: 'Power punch combinations (1-2-3-2, 1-2-5-2) focusing on explosive hip torque and recovery.',
    alternatives: ['heavy_bag_intervals', 'shadowboxing_drills'],
  },
  {
    id: 'boxer_sprawls',
    name: 'Boxer Sprawls & Burpees',
    muscleGroup: MUSCLE_GROUPS.CARDIO,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Sprawl hips to mat, pop explosively back into fight stance and throw a double jab.',
    alternatives: ['burpees_power', 'hiit_sprints'],
  },
  {
    id: 'boxer_rotational_core',
    name: 'Boxer Rotational Core & Russian Punches',
    muscleGroup: MUSCLE_GROUPS.CORE,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '20-25',
    instructions: 'Seated V-hold, rotate torso rapidly throwing straight punches to each side to forge rotational power.',
    alternatives: ['russian_twists', 'mountain_climbers'],
  },
  {
    id: 'boxer_calf_bounds',
    name: 'Boxer Lateral Bounds & Footwork Skips',
    muscleGroup: MUSCLE_GROUPS.LEGS,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.BOXING],
    tier: 'isolation',
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '20-30',
    instructions: 'Stay on the balls of your feet, rapid continuous small hops forward/back and side-to-side for ring agility.',
    alternatives: ['calf_raises', 'jump_rope'],
  },
  {
    id: 'hiit_sprints',
    name: 'High-Knee Sprint Intervals',
    muscleGroup: MUSCLE_GROUPS.CARDIO,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'intermediate',
    duration: '8 rounds x 20 sec work / 40 sec rest',
    instructions: 'Drive knees to waist height at maximum effort for 20s, then slow walk for 40s.',
    alternatives: ['jump_rope', 'burpees'],
  },
  {
    id: 'burpees_power',
    name: 'Full Burpees with Chest-to-Floor',
    muscleGroup: MUSCLE_GROUPS.CARDIO,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'advanced',
    defaultSets: 3,
    defaultReps: '10-12',
    instructions: 'Squat down, kick feet back, drop chest to floor, jump feet in, explode vertically with hands high.',
    alternatives: ['hiit_sprints', 'jump_rope'],
  },
  {
    id: 'zone2_cardio',
    name: 'Zone 2 Steady State Cardio & Mobility',
    muscleGroup: MUSCLE_GROUPS.CARDIO,
    equipment: [EQUIPMENT_TYPES.BODYWEIGHT, EQUIPMENT_TYPES.DUMBBELLS, EQUIPMENT_TYPES.FULL_GYM, EQUIPMENT_TYPES.BOXING],
    tier: 'conditioning',
    difficulty: 'beginner',
    duration: '35-45 min',
    instructions: 'Brisk walk, light jog, or cycle at conversational aerobic pace. Follow with hip and spine mobility.',
    alternatives: ['jump_rope', 'shadowboxing_drills'],
  },
];

/**
 * Retrieve exercises matching equipment and muscle group filters.
 */
export function getExercisesByFilter({ equipment = 'bodyweight', muscleGroup, difficulty }) {
  return EXERCISE_CATALOG.filter(ex => {
    const equipMatch = !equipment || ex.equipment.includes(equipment);
    const muscleMatch = !muscleGroup || ex.muscleGroup === muscleGroup;
    const diffMatch = !difficulty || ex.difficulty === difficulty || ex.difficulty === 'beginner';
    return equipMatch && muscleMatch && diffMatch;
  });
}

/**
 * Find the closest matching exercise from EXERCISE_CATALOG
 */
export function findExerciseInCatalog(nameOrId) {
  if (!nameOrId) return null;
  const query = String(nameOrId).trim().toLowerCase();

  // 1. Exact match on id or name
  let found = EXERCISE_CATALOG.find(e => e.id.toLowerCase() === query || e.name.toLowerCase() === query);
  if (found) return found;

  // 2. Clean parenthetical details or routine prefixes
  const cleaned = query
    .replace(/^warm-?up\s*[-–—:]\s*/i, '')
    .replace(/^cool-?down\s*[-–—:]\s*/i, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*[:–—-].*$/, '')
    .trim();

  if (cleaned) {
    found = EXERCISE_CATALOG.find(e => e.id.toLowerCase() === cleaned || e.name.toLowerCase() === cleaned);
    if (found) return found;
  }

  // 3. Substring / inclusion match
  const target = cleaned || query;
  found = EXERCISE_CATALOG.find(e => {
    const catName = e.name.toLowerCase();
    const catId = e.id.toLowerCase().replace(/_/g, ' ');
    return catName.includes(target) || target.includes(catName) ||
           catId.includes(target) || target.includes(catId);
  });
  if (found) return found;

  // 4. Token match
  const tokens = target.split(/[\s/]+/).filter(t => t.length > 2);
  if (tokens.length > 0) {
    found = EXERCISE_CATALOG.find(e => {
      const catName = e.name.toLowerCase();
      return tokens.every(t => catName.includes(t));
    });
    if (found) return found;

    const primaryToken = tokens.find(t =>
      ['squat', 'pushup', 'push-up', 'row', 'lunge', 'plank', 'deadlift', 'press', 'curl', 'dip', 'jump', 'burpee', 'boxing', 'thrust'].some(k => t.includes(k))
    );
    if (primaryToken) {
      found = EXERCISE_CATALOG.find(e => e.name.toLowerCase().includes(primaryToken) || e.id.toLowerCase().includes(primaryToken));
      if (found) return found;
    }
  }

  return null;
}

/**
 * Get alternatives for a specific exercise ID or name.
 * Always returns an array of exercise objects from EXERCISE_CATALOG.
 */
export function getExerciseAlternatives(exerciseId) {
  if (!exerciseId) return [];
  const ex = findExerciseInCatalog(exerciseId);

  // 1. Direct curated alternatives defined on the exercise
  if (ex && ex.alternatives && ex.alternatives.length > 0) {
    const alts = ex.alternatives
      .map(altId => EXERCISE_CATALOG.find(e => e.id === altId || e.name === altId))
      .filter(Boolean);
    if (alts.length > 0) return alts;
  }

  // 2. Same muscle group in catalog
  if (ex && ex.muscleGroup) {
    const groupAlts = EXERCISE_CATALOG.filter(e => e.muscleGroup === ex.muscleGroup && e.id !== ex.id);
    if (groupAlts.length > 0) return groupAlts;
  }

  // 3. Keyword-based muscle group mapping
  const lower = String(exerciseId).toLowerCase();
  const keywordGroupMap = [
    ['push', MUSCLE_GROUPS.CHEST],
    ['chest', MUSCLE_GROUPS.CHEST],
    ['bench', MUSCLE_GROUPS.CHEST],
    ['row', MUSCLE_GROUPS.BACK],
    ['pull', MUSCLE_GROUPS.BACK],
    ['chin', MUSCLE_GROUPS.BACK],
    ['hang', MUSCLE_GROUPS.BACK],
    ['squat', MUSCLE_GROUPS.LEGS],
    ['lunge', MUSCLE_GROUPS.LEGS],
    ['leg', MUSCLE_GROUPS.LEGS],
    ['glute', MUSCLE_GROUPS.LEGS],
    ['calf', MUSCLE_GROUPS.LEGS],
    ['press', MUSCLE_GROUPS.SHOULDERS],
    ['shoulder', MUSCLE_GROUPS.SHOULDERS],
    ['curl', MUSCLE_GROUPS.ARMS],
    ['dip', MUSCLE_GROUPS.ARMS],
    ['tricep', MUSCLE_GROUPS.ARMS],
    ['plank', MUSCLE_GROUPS.CORE],
    ['abs', MUSCLE_GROUPS.CORE],
    ['core', MUSCLE_GROUPS.CORE],
    ['hollow', MUSCLE_GROUPS.CORE],
    ['jump', MUSCLE_GROUPS.CARDIO],
    ['box', MUSCLE_GROUPS.BOXING],
    ['punch', MUSCLE_GROUPS.BOXING],
    ['cardio', MUSCLE_GROUPS.CARDIO],
    ['stretch', MUSCLE_GROUPS.CARDIO],
    ['cool', MUSCLE_GROUPS.CARDIO],
    ['warm', MUSCLE_GROUPS.CARDIO],
  ];

  for (const [kw, group] of keywordGroupMap) {
    if (lower.includes(kw)) {
      return EXERCISE_CATALOG.filter(e => e.muscleGroup === group);
    }
  }

  // 4. Default fallback: top compound exercises
  return EXERCISE_CATALOG.filter(e => e.tier === 'compound').slice(0, 6);
}
