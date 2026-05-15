export const PHASES = {
  1: { name: 'Phase 1', weeks: 'Weeks 1-4', color: '#00ff88', focus: 'Foundation + Fat Loss' },
  2: { name: 'Phase 2', weeks: 'Weeks 5-8', color: '#ffaa00', focus: 'Work Capacity' },
  3: { name: 'Phase 3', weeks: 'Weeks 9-12', color: '#ff3366', focus: 'Strength + Conditioning' },
  4: { name: 'Phase 4', weeks: 'Weeks 13-16', color: '#00ccff', focus: 'Athletic Peak' },
};

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const DAY_TYPES = [
  { type: 'upper', label: 'Upper Strength', icon: '💪' },
  { type: 'boxing', label: 'Boxing Conditioning', icon: '🥊' },
  { type: 'lower', label: 'Lower Body + Core', icon: '🦵' },
  { type: 'boxingHiit', label: 'Boxing Skills + HIIT', icon: '⚡' },
  { type: 'fullbody', label: 'Full Body Calisthenics', icon: '🔥' },
  { type: 'cardio', label: 'Zone 2 + Mobility', icon: '🚶' },
  { type: 'fullRest', label: 'Full Rest', icon: '😴' },
];

export const WORKOUT_PLANS = {
  // ======================================================
  // PHASE 1 - FOUNDATION FAT LOSS
  // ======================================================
  1: {
    upper: {
      title: 'Upper Body Strength',
      exercises: [
        { name: 'Warm-Up - Jump Rope 3 min + Arm Circles Forward 20 reps + Arm Circles Backward 20 reps + Shoulder Rolls 20 reps + Scapular Push-ups 15 reps', duration: '5 min' },
        { name: 'Push-ups', sets: 3, reps: '8-12' },
        { name: 'Incline Push-ups', sets: 2, reps: '12' },
        { name: 'Table Rows / Towel Rows', sets: 4, reps: '8-10' },
        { name: 'Pike Push-ups', sets: 3, reps: '6-8' },
        { name: 'Dead Hang', duration: '20 sec' },
        { name: 'Plank', duration: '45 sec' },
        { name: 'Hollow Body Hold', duration: '20 sec' },
        { name: "Cool-Down - Doorway Chest Stretch 45 sec + Cross-Body Shoulder Stretch each side 30 sec + Overhead Tricep Stretch each side 30 sec + Child's Pose 60 sec", duration: '5 min' },
      ],
    },
    boxing: {
      title: 'Boxing Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '5 min' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Hip Rotations - stand feet shoulder-width apart, hands on hips, make slow large circles with your hips clockwise 10 reps then counterclockwise 10 reps', duration: '20 reps' },
        { name: 'Shadowboxing - Jab left fist straight forward + Cross right fist across + Step forward + Step backward, keep hands up by chin at all times, flow continuously', duration: '10 min' },
        { name: 'Heavy Bag or Air Punch Intervals - throw non-stop Jab-Cross combinations for full round, rest 1 min between rounds', duration: '6 rounds x 2 min' },
        { name: 'High Knees - run in place driving each knee up to hip height as fast as possible, arms pumping, rest 30 sec between rounds', duration: '30 sec x 3' },
        { name: 'Burpees - stand upright, squat and place hands on floor, jump feet back to plank, do 1 push-up, jump feet to hands, explode up with arms overhead', duration: '8 reps x 3' },
        { name: "Cool-Down - Cross-Body Shoulder Stretch each side 30 sec + Wrist Flexor Stretch each side 30 sec + Standing Quad Stretch each side 30 sec + Child's Pose 60 sec", duration: '5 min' },
      ],
    },
    lower: {
      title: 'Lower Body + Core',
      exercises: [
        { name: 'Warm-Up - Leg Swings Front/Back Left 15 reps + Leg Swings Front/Back Right 15 reps + Hip Circles 15 reps each direction + Bodyweight Squats 15 reps + Ankle Mobility Rocks 15 reps', duration: '5 min' },
        { name: 'Bodyweight Squats', sets: 4, reps: '15' },
        { name: 'Reverse Lunges', sets: 3, reps: '10/leg' },
        { name: 'Bulgarian Split Squats', sets: 3, reps: '8/leg' },
        { name: 'Hip Thrusts', sets: 4, reps: '12' },
        { name: 'Calf Raises', sets: 4, reps: '20' },
        { name: 'Leg Raises', sets: 3, reps: '10' },
        { name: 'Side Plank', duration: '25 sec' },
        { name: "Cool-Down - Standing Quad Stretch each side 45 sec + Hamstring Toe Reach Stretch 60 sec + Hip Flexor Stretch each side 30 sec + Butterfly Groin Stretch 60 sec", duration: '5 min' },
      ],
    },
    boxingHiit: {
      title: 'Boxing Skills + HIIT',
      exercises: [
        { name: 'Warm-Up - Jump Rope 3 min + Shoulder Rolls 20 reps + Hip Rotations 20 reps + Head Movement Slips 20 reps', duration: '5 min' },
        { name: 'Footwork - Step Forward + Step Backward + Step Left + Step Right, bounce lightly on balls of feet between steps, hands up by chin at all times', duration: '8 min' },
        { name: 'Shadowboxing - Jab + Cross + bend knees to slip head left + reset + Jab + Cross + bend knees to slip head right + reset, flow continuously', duration: '10 min' },
        { name: 'Sprint in Place - Drive Knees to Hip Height as Fast as Possible 20 sec + Walk Slowly Breathing Through Nose 40 sec', duration: '8 rounds' },
        { name: 'Continuous Jab-Cross Punches - both arms alternating as fast as possible without stopping', duration: '3 min' },
        { name: "Cool-Down - Cross-Body Shoulder Stretch each side 30 sec + Wrist Flexor Stretch each side 30 sec + Calf Stretch each side 30 sec + Child's Pose 60 sec", duration: '5 min' },
      ],
    },
    fullbody: {
      title: 'Full Body Calisthenics',
      exercises: [
        { name: 'Warm-Up - Jump Rope 2 min + Arm Circles Forward 20 reps + Hip Circles 20 reps + Bodyweight Squats 15 reps + Scapular Push-ups 15 reps', duration: '5 min' },
        { name: 'Push-ups', sets: 3, reps: '10' },
        { name: 'Table Rows - lie under a sturdy table, grip the edge overhead, hang with body straight, pull chest up to the table edge', sets: 3, reps: '10' },
        { name: 'Squats', sets: 3, reps: '20' },
        { name: 'Pike Push-ups', sets: 3, reps: '8' },
        { name: 'Reverse Lunges', sets: 3, reps: '10/leg' },
        { name: 'Leg Raises', sets: 3, reps: '10' },
        { name: "Cool-Down - Hamstring Toe Reach Stretch 60 sec + Standing Quad Stretch each side 30 sec + Butterfly Groin Stretch 60 sec + Child's Pose 30 sec", duration: '5 min' },
      ],
    },
    cardio: {
      title: 'Zone 2 Cardio + Mobility',
      exercises: [
        { name: 'Brisk Walk or Light Jog - pace where you can speak in full sentences; if too breathless to talk, slow to a walk', duration: '35 min' },
        { name: "Mobility - Cat-Cow Stretch 10 reps + Hip Flexor Stretch each side 45 sec + Hamstring Toe Reach 60 sec + Butterfly Groin Stretch 60 sec + Child's Pose 60 sec + Slow Nasal Breathing Inhale 4 sec Exhale 6 sec for 90 sec", duration: '15 min' },
      ],
    },
    fullRest: {
      title: 'Full Rest',
      exercises: [
        { name: 'Full Rest - No training today. Drink 3L water, eat enough protein, sleep 8+ hrs to support muscle recovery', duration: '' },
      ],
    },
  },

  // ======================================================
  // PHASE 2 - WORK CAPACITY (Weeks 5-8)
  // ======================================================
  2: {
    upper: {
      title: 'Upper Strength Progression',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles Forward', duration: '20 reps' },
        { name: 'Arm Circles Backward', duration: '20 reps' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Scapular Push-ups - hold push-up position with arms straight, push shoulder blades apart rounding upper back, then squeeze them together; arms stay straight throughout', duration: '15 reps' },
        { name: 'Push-up Position Shoulder Taps - hold push-up position, lift right hand to tap left shoulder then return, alternate sides; keep hips level and still throughout', duration: '20 reps' },
        { name: 'Push-ups', sets: 4, reps: '12-15' },
        { name: 'Decline Push-ups', sets: 3, reps: '8-10' },
        { name: 'Table Rows / Towel Rows', sets: 4, reps: '12' },
        { name: 'Pike Push-ups', sets: 4, reps: '8-10' },
        { name: 'Dead Hang', duration: '30 sec' },
        { name: 'Plank', duration: '60 sec' },
        { name: 'Hollow Body Hold', duration: '25 sec' },
        { name: 'Doorway Chest Stretch', duration: '45 sec' },
        { name: 'Cross-Body Shoulder Stretch (Left)', duration: '30 sec' },
        { name: 'Cross-Body Shoulder Stretch (Right)', duration: '30 sec' },
        { name: "Child's Pose", duration: '60 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxing: {
      title: 'Boxing Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '5 min' },
        { name: 'Shadowboxing Easy Pace - throw slow relaxed Jab-Cross punches at 50% speed, step side to side lightly; goal is to warm up shoulders and loosen up, not to go hard', duration: '2 min' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Hip Rotations - stand feet shoulder-width apart, hands on hips, make slow large circles with your hips clockwise 10 reps then counterclockwise 10 reps', duration: '20 reps' },
        { name: 'Head Movement Slips - stand in boxing stance, bend knees to shift head left under an imaginary punch, reset upright, then bend knees to shift head right, alternate', duration: '20 reps' },
        { name: 'Shadowboxing - Jab left + Cross right + Hook (arc left fist to imaginary chin) + Step left and pivot right to exit angle + reset, flow smoothly for full duration', duration: '14 min' },
        { name: 'Heavy Bag - 1-2-3 Combos + Body Shots', duration: '8 rounds x 2 min' },
        { name: 'Boxing HIIT - Fast Jab-Cross Punches at Maximum Speed 20 sec + Step Forward Backward Left Right Recovery 40 sec', duration: '10 rounds' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Thoracic Twist Stretch - sit cross-legged, place right hand behind head, rotate upper body to the right as far as comfortable, hold, then repeat on left side', duration: '45 sec' },
        { name: 'Wrist Flexor Stretch (Left)', duration: '30 sec' },
        { name: 'Wrist Flexor Stretch (Right)', duration: '30 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    lower: {
      title: 'Lower Body Strength',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '2 min' },
        { name: 'Leg Swings Front/Back (Left)', duration: '15 reps' },
        { name: 'Leg Swings Front/Back (Right)', duration: '15 reps' },
        { name: 'Hip Circles - stand feet shoulder-width apart, hands on hips, draw large slow circles with hips clockwise then counterclockwise', duration: '15 reps' },
        { name: 'Bodyweight Squats', duration: '15 reps' },
        { name: 'Ankle Mobility Rocks - stand near wall for balance, slowly rock up onto toes then back onto heels, pause at each end to feel the stretch', duration: '15 reps' },
        { name: 'Squats', sets: 4, reps: '20' },
        { name: 'Bulgarian Split Squats', sets: 4, reps: '10/leg' },
        { name: 'Jump Squats', sets: 3, reps: '10' },
        { name: 'Hip Thrusts', sets: 4, reps: '15' },
        { name: 'Hamstring Walkouts - stand feet hip-width, hinge forward placing hands on floor, walk hands out to push-up position, then walk hands back to feet and stand up', sets: 3, reps: '10' },
        { name: 'Leg Raises', sets: 4, reps: '12' },
        { name: 'Standing Quad Stretch (Left)', duration: '45 sec' },
        { name: 'Standing Quad Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Toe Reach Stretch', duration: '60 sec' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Butterfly Groin Stretch', duration: '60 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxingHiit: {
      title: 'Boxing Skills + HIIT',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '5 min' },
        { name: 'Shoulder Warm-Up - Shoulder Circles Forward 20 reps + Shoulder Circles Backward 20 reps + Arm Swings Across Chest 20 reps + Wrist Circles 20 reps', duration: '2 min' },
        { name: 'Footwork - Step In toward target + Step Out away from target + Pivot Right (spin on right foot swinging left foot around) + Pivot Left, stay on balls of feet, hands up', duration: '12 min' },
        { name: 'Shadowboxing - Jab + Cross + Hook + Cross + bend knees to slip head left or right to dodge, reset and repeat flow', duration: '14 min' },
        { name: 'Sprint in Place - Maximum Knee Drive 20 sec + Walk Slowly Breathing Through Nose 40 sec', duration: '12 rounds' },
        { name: 'Continuous Jab-Cross Punches - both arms alternating as fast as possible without stopping', duration: '2 min' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Thoracic Twist Stretch - sit cross-legged, place right hand behind head, rotate upper body to the right as far as comfortable, hold, then repeat on left side', duration: '45 sec' },
        { name: "Calf Stretch - stand an arm's length from wall, step right foot back with heel flat on floor, lean forward until calf stretches, hold, then switch legs", duration: '45 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    fullbody: {
      title: 'Full Body Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles', duration: '20 reps' },
        { name: 'Hip Circles - stand feet shoulder-width apart, hands on hips, draw large slow circles with hips clockwise then counterclockwise', duration: '20 reps' },
        { name: 'Bodyweight Squats', duration: '15 reps' },
        { name: 'Scapular Push-ups - hold push-up position with arms straight, push shoulder blades apart rounding upper back, then squeeze them together; arms stay straight throughout', duration: '15 reps' },
        { name: 'Push-ups', sets: 3, reps: '12' },
        { name: 'Table Rows / Towel Rows', sets: 3, reps: '12' },
        { name: 'Squats', sets: 3, reps: '20' },
        { name: 'Circuit - 10 Push-ups + 15 Squats + 10 Table Rows + 20 Mountain Climbers', duration: '4 rounds' },
        { name: 'Hamstring Stretch - sit on floor with legs straight, reach both hands toward feet and hold', duration: '60 sec' },
        { name: 'Butterfly Stretch - sit on floor, press soles of feet together close to your body, hold feet with both hands, gently press knees toward floor and hold', duration: '60 sec' },
        { name: 'Deep Squat Hold - squat down as deep as possible with heels flat on floor, press palms together at chest to help balance, hold position', duration: '60 sec' },
        { name: "Child's Pose", duration: '60 sec' },
      ],
    },
    cardio: {
      title: 'Zone 2 Cardio + Mobility',
      exercises: [
        { name: 'Brisk Walk or Light Jog - pace where you can speak full sentences without gasping; if breathing too hard to talk, slow to a walk', duration: '40 min' },
        { name: 'Cat-Cow Stretch - on hands and knees, arch back upward rounding spine and tucking chin (Cat), then dip belly downward lifting head (Cow), alternate slowly', duration: '10 reps' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Stretch', duration: '60 sec' },
        { name: 'Thoracic Spine Rotations - sit cross-legged or on chair, place hands behind head, rotate upper body left as far as comfortable then right', duration: '10 reps/side' },
        { name: 'Ankle Mobility Rocks', duration: '15 reps/side' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '2 min' },
      ],
    },
    fullRest: {
      title: 'Full Rest',
      exercises: [
        { name: 'Rest & Recovery - Hydration Goal 3+ liters', duration: '' },
        { name: 'Easy Walk (optional)', duration: '15-20 min' },
        { name: "Light Stretching - Hamstring + Quad + Butterfly + Child's Pose (optional)", duration: '10 min' },
        { name: 'Sleep Target', duration: '7.5-9 hrs' },
      ],
    },
  },

  // ======================================================
  // PHASE 3 - STRENGTH + CONDITIONING (Weeks 9-12)
  // ======================================================
  3: {
    upper: {
      title: 'Advanced Upper Strength',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles Forward', duration: '20 reps' },
        { name: 'Arm Circles Backward', duration: '20 reps' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Scapular Push-ups - hold push-up position with arms straight, push shoulder blades apart rounding upper back, then squeeze them together; arms stay straight throughout', duration: '20 reps' },
        { name: 'Push-up Position Shoulder Taps - hold push-up position, lift right hand to tap left shoulder then return, alternate sides; keep hips level and still throughout', duration: '24 reps' },
        { name: 'Chest Opener Arm Swings - extend both arms wide to sides then swing across chest crossing over, alternating which arm is on top, repeat continuously', duration: '30 sec' },
        { name: 'Explosive Push-ups', sets: 4, reps: '8' },
        { name: 'Decline Push-ups', sets: 4, reps: '12' },
        { name: 'Table Rows / Towel Rows', sets: 5, reps: '12' },
        { name: 'Pike Push-ups', sets: 4, reps: '12' },
        { name: 'Dead Hang', duration: '35 sec' },
        { name: 'Plank', duration: '75 sec' },
        { name: 'Hollow Body Hold', duration: '30 sec' },
        { name: 'Doorway Chest Stretch', duration: '45 sec' },
        { name: 'Cross-Body Shoulder Stretch (Left)', duration: '30 sec' },
        { name: 'Cross-Body Shoulder Stretch (Right)', duration: '30 sec' },
        { name: 'Overhead Tricep Stretch (Left)', duration: '30 sec' },
        { name: 'Overhead Tricep Stretch (Right)', duration: '30 sec' },
        { name: "Child's Pose", duration: '60 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxing: {
      title: 'Boxing Power + Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '5 min' },
        { name: 'Shadowboxing Easy Pace', duration: '2 min' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Hip Rotations', duration: '20 reps' },
        { name: 'Head Movement Slips', duration: '30 reps' },
        { name: 'Light Jab-Cross Flow', duration: '2 min' },
        { name: 'Shadowboxing - Jab + Cross + Hook + pivot right foot swinging left foot around to exit angle + bend knees to slip imaginary counter punch, flow continuously', duration: '18 min' },
        { name: 'Heavy Bag - Power Combos + Body Shots + Head Movement', duration: '10 rounds x 3 min' },
        { name: 'Boxing HIIT - Fast Jab-Cross Punches at Maximum Speed 20 sec + Step Forward Backward Left Right Recovery 40 sec', duration: '12 rounds' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Thoracic Twist Stretch', duration: '45 sec' },
        { name: 'Doorway Chest Stretch', duration: '45 sec' },
        { name: 'Wrist Flexor Stretch (Left)', duration: '30 sec' },
        { name: 'Wrist Flexor Stretch (Right)', duration: '30 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    lower: {
      title: 'Explosive Lower Body + Core',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Leg Swings Front/Back (Left)', duration: '15 reps' },
        { name: 'Leg Swings Front/Back (Right)', duration: '15 reps' },
        { name: 'Hip Circles', duration: '15 reps' },
        { name: 'Walking Lunges - step forward with right foot, lower left knee toward floor without touching, push back up, step forward with left foot, alternate legs', duration: '10 reps/leg' },
        { name: 'Ankle Mobility Rocks', duration: '15 reps' },
        { name: 'Jump Squats', sets: 4, reps: '12' },
        { name: 'Bulgarian Split Squats', sets: 4, reps: '12/leg' },
        { name: 'Hip Thrusts', sets: 5, reps: '18' },
        { name: 'Hamstring Walkouts', sets: 3, reps: '12' },
        { name: 'Calf Raises', sets: 4, reps: '25' },
        { name: 'Leg Raises', sets: 4, reps: '14' },
        { name: 'Standing Quad Stretch (Left)', duration: '45 sec' },
        { name: 'Standing Quad Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Toe Reach Stretch', duration: '60 sec' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Butterfly Groin Stretch', duration: '60 sec' },
        { name: 'Deep Squat Hold - squat down as deep as possible with heels flat on floor, press palms together at chest to help balance, hold position', duration: '45 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxingHiit: {
      title: 'Advanced Boxing HIIT',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '6 min' },
        { name: 'Shoulder Warm-Up - Shoulder Circles Forward 20 reps + Shoulder Circles Backward 20 reps + Arm Swings Across Chest 20 reps + Wrist Circles 20 reps', duration: '2 min' },
        { name: 'Footwork - Step In + Step Out + Lateral Step Left + Lateral Step Right + Pivot Right + Pivot Left, bounce on balls of feet between steps, hands up at all times', duration: '14 min' },
        { name: 'Shadowboxing - Jab + Cross + Hook + Cross + slip left or right + throw counter Jab on return, flow as one continuous sequence', duration: '18 min' },
        { name: 'Sprint in Place - Maximum Knee Drive 20 sec + Walk Slowly Breathing Through Nose 40 sec', duration: '14 rounds' },
        { name: 'Jump Rope Finisher', duration: '6 min' },
        { name: 'Thoracic Twist Stretch', duration: '45 sec' },
        { name: 'Calf Stretch Against Wall (Left)', duration: '45 sec' },
        { name: 'Calf Stretch Against Wall (Right)', duration: '45 sec' },
        { name: 'Hip Rotation Stretch - lie on back, cross right ankle over left knee, hold back of left thigh and gently pull both legs toward chest, hold, then switch sides', duration: '45 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    fullbody: {
      title: 'Athletic Full Body',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles', duration: '20 reps' },
        { name: 'Hip Circles', duration: '20 reps' },
        { name: 'Bodyweight Squats', duration: '15 reps' },
        { name: 'Scapular Push-ups', duration: '20 reps' },
        { name: 'Push-ups', sets: 4, reps: '14' },
        { name: 'Table Rows / Towel Rows', sets: 4, reps: '14' },
        { name: 'Squats', sets: 4, reps: '22' },
        { name: 'Reverse Lunges', sets: 3, reps: '12/leg' },
        { name: 'Circuit - 10 Push-ups + 15 Squats + 10 Table Rows + 20 Mountain Climbers', duration: '5 rounds' },
        { name: "World's Greatest Stretch Left - lunge forward left foot, drop right knee toward floor, place left hand outside left foot, twist upper body left reaching right arm overhead, hold", duration: '45 sec' },
        { name: "World's Greatest Stretch Right", duration: '45 sec' },
        { name: 'Hamstring Stretch', duration: '60 sec' },
        { name: 'Thoracic Spine Rotations', duration: '10 reps/side' },
        { name: 'Deep Squat Hold', duration: '60 sec' },
        { name: "Child's Pose", duration: '60 sec' },
      ],
    },
    cardio: {
      title: 'Zone 2 Cardio + Mobility',
      exercises: [
        { name: 'Brisk Walk or Light Jog - pace where you can speak full sentences without gasping; if breathing too hard to talk, slow to a walk', duration: '45 min' },
        { name: 'Cat-Cow Stretch', duration: '10 reps' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Stretch', duration: '60 sec' },
        { name: 'Butterfly Stretch', duration: '60 sec' },
        { name: 'Thoracic Spine Rotations', duration: '10 reps/side' },
        { name: 'Hip Opener Circles - stand on one leg, raise opposite knee to hip height and draw large outward circles with the knee then inward circles, switch legs', duration: '10 reps/side' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '2 min' },
      ],
    },
    fullRest: {
      title: 'Full Rest',
      exercises: [
        { name: 'Rest & Recovery - Hydration Goal 3+ liters', duration: '' },
        { name: 'Easy Walk (optional)', duration: '15-20 min' },
        { name: "Light Stretching (optional)", duration: '10 min' },
        { name: 'Sleep Target', duration: '7.5-9 hrs' },
      ],
    },
  },

  // ======================================================
  // PHASE 4 - ATHLETIC PEAK (Weeks 13-16)
  // ======================================================
  4: {
    upper: {
      title: 'Peak Upper Strength',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles Forward', duration: '20 reps' },
        { name: 'Arm Circles Backward', duration: '20 reps' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Scapular Push-ups', duration: '20 reps' },
        { name: 'Push-up Position Shoulder Taps', duration: '28 reps' },
        { name: 'Chest Opener Arm Swings', duration: '30 sec' },
        { name: 'Explosive Push-ups', sets: 4, reps: '10' },
        { name: 'Decline Push-ups', sets: 4, reps: '14' },
        { name: 'Table Rows / Towel Rows', sets: 5, reps: '14' },
        { name: 'Pike Push-ups', sets: 4, reps: '14' },
        { name: 'Dead Hang', duration: '40 sec' },
        { name: 'Plank', duration: '90 sec' },
        { name: 'Hollow Body Hold', duration: '35 sec' },
        { name: 'Doorway Chest Stretch', duration: '45 sec' },
        { name: 'Cross-Body Shoulder Stretch (Left)', duration: '30 sec' },
        { name: 'Cross-Body Shoulder Stretch (Right)', duration: '30 sec' },
        { name: 'Overhead Tricep Stretch (Left)', duration: '30 sec' },
        { name: 'Overhead Tricep Stretch (Right)', duration: '30 sec' },
        { name: "Child's Pose", duration: '60 sec' },
        { name: 'Cat-Cow Stretch', duration: '10 reps' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxing: {
      title: 'Peak Boxing Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '6 min' },
        { name: 'Shadowboxing Easy Pace', duration: '2 min' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Hip Rotations', duration: '20 reps' },
        { name: 'Head Movement Slips', duration: '30 reps' },
        { name: 'Fast Feet - shuffle feet on the spot as fast as possible staying light on toes, keep arms relaxed and hands up by chin', duration: '30 sec' },
        { name: 'Shadowboxing - Jab + Cross + Hook + Cross + bend knees slip head left + counter Jab + pivot right foot to exit angle, flow continuously', duration: '20 min' },
        { name: 'Heavy Bag - Full Power Combos + Head Movement', duration: '10 rounds x 3 min' },
        { name: 'Boxing HIIT - Fast Jab-Cross Punches at Maximum Speed 20 sec + Step Forward Backward Left Right Recovery 40 sec', duration: '12 rounds' },
        { name: 'Shoulder Rolls', duration: '20 reps' },
        { name: 'Arm Swings', duration: '30 sec' },
        { name: 'Thoracic Twist Stretch', duration: '45 sec' },
        { name: 'Doorway Chest Stretch', duration: '45 sec' },
        { name: 'Wrist Flexor Stretch (Left)', duration: '30 sec' },
        { name: 'Wrist Flexor Stretch (Right)', duration: '30 sec' },
        { name: 'Hip Rotation Stretch', duration: '45 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    lower: {
      title: 'Peak Lower Body + Core',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Leg Swings Front/Back (Left)', duration: '15 reps' },
        { name: 'Leg Swings Front/Back (Right)', duration: '15 reps' },
        { name: 'Hip Circles', duration: '20 reps' },
        { name: 'Walking Lunges', duration: '10 reps/leg' },
        { name: 'Ankle Mobility Rocks', duration: '15 reps' },
        { name: 'Jump Squats', sets: 4, reps: '15' },
        { name: 'Bulgarian Split Squats', sets: 4, reps: '14/leg' },
        { name: 'Hip Thrusts', sets: 5, reps: '20' },
        { name: 'Hamstring Walkouts', sets: 3, reps: '14' },
        { name: 'Calf Raises', sets: 4, reps: '30' },
        { name: 'Leg Raises', sets: 4, reps: '15' },
        { name: 'Standing Quad Stretch (Left)', duration: '45 sec' },
        { name: 'Standing Quad Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Toe Reach Stretch', duration: '60 sec' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Butterfly Groin Stretch', duration: '60 sec' },
        { name: 'Deep Squat Hold', duration: '60 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    boxingHiit: {
      title: 'Peak HIIT + Boxing',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '8 min' },
        { name: 'Shoulder Warm-Up - Shoulder Circles Forward 20 reps + Shoulder Circles Backward 20 reps + Arm Swings Across Chest 20 reps + Wrist Circles 20 reps', duration: '2 min' },
        { name: 'Footwork - Step In + Step Out + Lateral Left + Lateral Right + Pivot Right + Pivot Left + Switch Stance (swap feet quickly), bounce on balls of feet, hands up', duration: '16 min' },
        { name: 'Shadowboxing - Jab + Cross + Hook + Cross + Uppercut right + slip head left + counter Jab + pivot right foot to exit angle, link combinations smoothly for full duration', duration: '20 min' },
        { name: 'Sprint in Place - Maximum Knee Drive 20 sec + Walk Slowly Breathing Through Nose 40 sec', duration: '12 rounds' },
        { name: 'Jump Rope Finisher', duration: '8 min' },
        { name: 'Thoracic Twist Stretch', duration: '45 sec' },
        { name: 'Hip Rotation Stretch', duration: '45 sec' },
        { name: 'Calf Stretch Against Wall (Left)', duration: '45 sec' },
        { name: 'Calf Stretch Against Wall (Right)', duration: '45 sec' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '90 sec' },
      ],
    },
    fullbody: {
      title: 'Peak Full Body Conditioning',
      exercises: [
        { name: 'Warm-Up - Jump Rope', duration: '3 min' },
        { name: 'Arm Circles', duration: '20 reps' },
        { name: 'Hip Circles', duration: '20 reps' },
        { name: 'Bodyweight Squats', duration: '15 reps' },
        { name: 'Scapular Push-ups', duration: '20 reps' },
        { name: 'Push-ups', sets: 4, reps: '16' },
        { name: 'Table Rows / Towel Rows', sets: 4, reps: '16' },
        { name: 'Squats', sets: 4, reps: '25' },
        { name: 'Reverse Lunges', sets: 4, reps: '14/leg' },
        { name: 'Circuit - 12 Push-ups + 20 Squats + 12 Table Rows + 25 Mountain Climbers', duration: '5 rounds' },
        { name: "World's Greatest Stretch Left", duration: '45 sec' },
        { name: "World's Greatest Stretch Right", duration: '45 sec' },
        { name: 'Hamstring Stretch', duration: '60 sec' },
        { name: 'Butterfly Stretch', duration: '60 sec' },
        { name: 'Thoracic Spine Rotations', duration: '10 reps/side' },
        { name: 'Deep Squat Hold', duration: '60 sec' },
        { name: "Child's Pose", duration: '60 sec' },
      ],
    },
    cardio: {
      title: 'Zone 2 Cardio + Mobility',
      exercises: [
        { name: 'Brisk Walk or Light Jog - pace where you can speak full sentences without gasping; if breathing too hard to talk, slow to a walk', duration: '50 min' },
        { name: 'Cat-Cow Stretch', duration: '10 reps' },
        { name: 'Hip Flexor Stretch (Left)', duration: '45 sec' },
        { name: 'Hip Flexor Stretch (Right)', duration: '45 sec' },
        { name: 'Hamstring Stretch', duration: '60 sec' },
        { name: 'Butterfly Stretch', duration: '60 sec' },
        { name: 'Thoracic Spine Rotations', duration: '10 reps/side' },
        { name: 'Hip Opener Circles', duration: '10 reps/side' },
        { name: 'Ankle Mobility Rocks', duration: '15 reps/side' },
        { name: 'Slow Nasal Breathing - Inhale through nose 4 sec, Exhale through nose 6 sec, repeat for full duration', duration: '2 min' },
      ],
    },
    fullRest: {
      title: 'Full Rest',
      exercises: [
        { name: 'Rest & Recovery - Hydration Goal 3+ liters', duration: '' },
        { name: 'Easy Walk (optional)', duration: '20 min' },
        { name: "Light Stretching - Hamstring + Quad + Butterfly + Hip Flexor + Child's Pose (optional)", duration: '15 min' },
        { name: 'Sleep Target', duration: '8-9 hrs' },
      ],
    },
  },
};

export const DIET_PLANS = {
  training: {
    label: 'Training Day',
    meals: [
      { id: 'breakfast', label: 'Breakfast', icon: '🍳', items: ['Oats + Milk', 'Sprouts / Paneer', '1 Banana'] },
      { id: 'lunch', label: 'Lunch', icon: '🍛', items: ['2 Roti or Rice', 'Dal', 'Chicken / Paneer / Soya', 'Vegetables', 'Salad'] },
      { id: 'snack', label: 'Snack', icon: '🍎', items: ['Fruit', 'Roasted Chana', 'Buttermilk / Curd'] },
      { id: 'preworkout', label: 'Pre-Workout', icon: '⚡', items: ['Banana', 'Black Coffee (optional)'] },
      { id: 'dinner', label: 'Dinner', icon: '🌙', items: ['2 Roti', 'Protein Source', 'Vegetables', 'Curd'] },
    ],
    targets: {
      calories: { min: 1700, max: 1900, unit: 'kcal/day' },
      protein: { min: 110, max: 130, unit: 'g/day' },
      water: { min: 3, max: 4, unit: 'L/day' },
      sleep: { min: 7.5, unit: 'hrs/night' },
      steps: { min: 8000, max: 12000, unit: 'steps/day' },
    },
  },
  rest: {
    label: 'Rest Day',
    meals: [
      { id: 'breakfast', label: 'Breakfast', icon: '🍳', items: ['Oats / Poha', 'Sprouts'] },
      { id: 'lunch', label: 'Lunch', icon: '🍛', items: ['2 Roti', 'Dal', 'Vegetables', 'Protein Source'] },
      { id: 'snack', label: 'Snack', icon: '🍎', items: ['Fruit', 'Curd / Buttermilk'] },
      { id: 'dinner', label: 'Dinner', icon: '🌙', items: ['Light Dinner', 'Protein Source', 'Vegetables'] },
    ],
    targets: {
      calories: { min: 1600, max: 1800, unit: 'kcal/day' },
      protein: { min: 100, max: 120, unit: 'g/day' },
      water: { min: 3, max: 4, unit: 'L/day' },
      sleep: { min: 8, unit: 'hrs/night' },
      steps: { min: 8000, max: 12000, unit: 'steps/day' },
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
  return DAY_TYPES[dayIndex].type;
}

export function isRestDay(dayIndex) {
  return DAY_TYPES[dayIndex].type === 'fullRest';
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
