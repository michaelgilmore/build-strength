// The garage program: Days A–F, Sunday recovery and core circuits A–C.
// installProgram() writes it into the user's exercises and a routine.
import { supabase } from '@/integrations/supabase/client';
import { maxLoadFor, type Equipment, type EquipmentType } from './progression';

export const PROGRAM_NAME = 'Garage Program';

interface ProgramExercise {
  key: string;
  name: string;
  /** Names already in a library that are the same lift; the existing row is reused. */
  aliases?: string[];
  equipment: EquipmentType;
  maxLoad?: number;
  start: number;
  muscles: string[];
  compound?: boolean;
  sets: number;
  reps: [number, number];
  rest: number;
  /** Seconds per set; makes the exercise timed. */
  seconds?: number;
  notes?: string;
  angle: string;
  cues: [string, string];
}

const E = (e: ProgramExercise) => e;

export const PROGRAM_EXERCISES: ProgramExercise[] = [
  // Day A
  E({ key: 'bench', name: 'Barbell bench press', aliases: ['Bench Press'], equipment: 'barbell', start: 95, muscles: ['Chest', 'Triceps', 'Shoulders'], compound: true, sets: 4, reps: [6, 10], rest: 120, notes: 'Shoulder blades pinned back, bar to lower chest', angle: 'A flat bench puts the upper arm square to the chest fibres, so the whole pec works instead of the front of the shoulder.', cues: ['Pin your shoulder blades back and down', 'Touch the bar to your lower chest'] }),
  E({ key: 'ohp', name: 'Seated DB overhead press', equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Shoulders', 'Triceps'], compound: true, sets: 3, reps: [8, 12], rest: 90, notes: 'Bench upright; ribs down', angle: 'Pressing straight overhead with the bench upright loads the front and side of the shoulder; leaning back turns it into an incline press.', cues: ['Keep the bench upright', 'Ribs down, no arching'] }),
  E({ key: 'cgbench', name: 'Close-grip bench press', aliases: ['Close-Grip Bench Press'], equipment: 'barbell', start: 85, muscles: ['Triceps', 'Chest'], compound: true, sets: 3, reps: [8, 12], rest: 90, notes: 'Hands shoulder-width; elbows tucked; triceps-dominant', angle: 'A shoulder-width grip with tucked elbows makes the elbow travel further, shifting the work from chest to triceps.', cues: ['Hands shoulder-width apart', 'Keep elbows tucked to your sides'] }),
  E({ key: 'dbskull', name: 'DB skull crusher', aliases: ['Skull Crushers'], equipment: 'dumbbell', maxLoad: 25, start: 15, muscles: ['Triceps'], sets: 3, reps: [10, 15], rest: 60, notes: '3-second lowering, stretch behind the head', angle: 'Letting the weights travel behind the head keeps the upper arm tilted back, which stretches the long head of the triceps under load.', cues: ['Lower for 3 seconds', 'Reach for a stretch behind your head'] }),
  E({ key: 'ohext', name: 'Overhead DB triceps extension', aliases: ['Overhead Tricep Extension'], equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Triceps'], sets: 3, reps: [10, 15], rest: 60, notes: 'One 35. Long-head emphasis; full stretch', angle: 'With the arm overhead the long head of the triceps is fully lengthened, the position where it grows best.', cues: ['Elbows point at the ceiling', 'Sink into a full stretch at the bottom'] }),
  E({ key: 'benchdips', name: 'Bench dips', equipment: 'bodyweight', start: 0, muscles: ['Triceps', 'Chest'], compound: true, sets: 2, reps: [8, 20], rest: 60, notes: 'Max minus 2 reps. Stop if the front of the shoulder complains', angle: 'Hands behind you put the shoulder in extension, so go only as deep as the shoulder stays comfortable.', cues: ['Stop 2 reps before your max', 'Keep your back close to the bench'] }),
  // Day B
  E({ key: 'row', name: 'Barbell bent-over row', equipment: 'barbell', start: 85, muscles: ['Back', 'Biceps'], compound: true, sets: 4, reps: [6, 10], rest: 120, notes: 'Torso about 45°, pull to belly button', angle: 'A 45° torso lines the pull up with the lats and mid-back; standing taller turns it into a shrug.', cues: ['Hold your torso at about 45°', 'Pull the bar to your belly button'] }),
  E({ key: 'dbrow', name: 'One-arm DB row', aliases: ['Single-Arm Dumbbell Row'], equipment: 'dumbbell', maxLoad: 35, start: 30, muscles: ['Back', 'Biceps'], compound: true, sets: 3, reps: [10, 15], rest: 60, notes: 'Per side. Knee on bench; 1-second squeeze, 3-second lowering', angle: 'Pulling the elbow toward the hip, not straight up, keeps the lat doing the work.', cues: ['Squeeze for 1 second at the top', 'Lower for 3 seconds'] }),
  E({ key: 'bbcurl', name: 'Barbell curl', equipment: 'barbell', start: 45, muscles: ['Biceps', 'Forearms'], sets: 3, reps: [6, 10], rest: 90, notes: 'Elbows still; no hip swing', angle: 'With elbows pinned at your sides the biceps is hardest worked mid-range, where it can handle the most load.', cues: ['Keep your elbows still', 'No hip swing'] }),
  E({ key: 'inccurl', name: 'Incline DB curl', equipment: 'dumbbell', maxLoad: 25, start: 15, muscles: ['Biceps'], sets: 3, reps: [10, 12], rest: 60, notes: 'Bench at 45–60°; arms hang behind you to stretch the long head', angle: 'Arms hanging behind the body stretch the long head of the biceps, so it works hard from the very bottom.', cues: ['Set the bench at 45–60°', 'Let your arms hang behind you'] }),
  E({ key: 'hammer', name: 'Hammer curl', aliases: ['Hammer Curl'], equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Biceps', 'Forearms'], sets: 3, reps: [8, 12], rest: 60, notes: 'Neutral grip builds brachialis and brachioradialis', angle: 'A neutral, thumbs-up grip takes the biceps out of its strongest line and hands the work to the brachialis and brachioradialis.', cues: ['Thumbs up the whole way', 'Elbows stay at your sides'] }),
  E({ key: 'pullover', name: 'DB pullover', equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Back', 'Chest'], sets: 2, reps: [12, 15], rest: 60, notes: 'Lats; stands in for pull-ups', angle: 'Reaching overhead with nearly straight arms loads the lats in their stretched position, the part pull-ups normally cover.', cues: ['Keep a slight, fixed elbow bend', 'Reach back until the lats stretch'] }),
  E({ key: 'reardelt', name: 'Rear-delt fly', aliases: ['Rear Delt Fly'], equipment: 'dumbbell', maxLoad: 25, start: 10, muscles: ['Shoulders', 'Back'], sets: 2, reps: [15, 20], rest: 45, notes: 'Balances all the pressing', angle: 'Hinged over with arms sweeping out wide, the rear of the shoulder does the work instead of the traps.', cues: ['Hinge until your chest faces the floor', 'Sweep the weights out wide, not back'] }),
  // Day C
  E({ key: 'goblet', name: 'Goblet squat', equipment: 'dumbbell', maxLoad: 35, start: 35, muscles: ['Legs', 'Abs'], compound: true, sets: 4, reps: [10, 15], rest: 90, notes: '35 or the 30 lb ball. 3-second descent, 1-second pause at the bottom', angle: 'Holding the weight in front lets you sit upright and deep, which bends the knee further and loads the quads.', cues: ['Take 3 seconds on the way down', 'Pause 1 second at the bottom'] }),
  E({ key: 'rdl', name: 'Barbell Romanian deadlift', aliases: ['Romanian Deadlift'], equipment: 'barbell', start: 95, muscles: ['Legs', 'Back'], compound: true, sets: 4, reps: [8, 12], rest: 120, notes: 'Hips back, neutral spine; hamstring stretch', angle: 'Pushing the hips back with nearly straight knees lengthens the hamstrings under load.', cues: ['Push your hips back', 'Keep a neutral spine'] }),
  E({ key: 'bss', name: 'Bulgarian split squat', equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Legs'], compound: true, sets: 3, reps: [8, 12], rest: 90, notes: 'Per leg. Rear foot on bench', angle: 'Raising the rear foot puts almost all the load on the front leg, so light dumbbells still feel heavy.', cues: ['Rear foot on the bench', 'Front knee tracks over the toes'] }),
  E({ key: 'hipthrust', name: 'Barbell hip thrust', equipment: 'barbell', start: 95, muscles: ['Legs'], compound: true, sets: 3, reps: [10, 15], rest: 90, notes: 'Upper back on bench; pad the bar', angle: 'The glutes are hardest worked at full hip extension, exactly where this lift is heaviest.', cues: ['Upper back on the bench', 'Finish with hips level, ribs down'] }),
  E({ key: 'calf', name: 'Single-leg calf raise', equipment: 'dumbbell', maxLoad: 35, start: 35, muscles: ['Legs'], sets: 3, reps: [12, 20], rest: 45, notes: 'One 35. Full stretch at the bottom', angle: 'Calves respond best to the deep stretch at the bottom, so let the heel drop fully.', cues: ['Sink into a full stretch', 'Rise all the way onto the ball of the foot'] }),
  E({ key: 'ropeint', name: 'Jump rope intervals', equipment: 'jump_rope', start: 0, muscles: ['Legs'], sets: 10, reps: [1, 1], rest: 30, seconds: 30, notes: '30 s on / 30 s off. Conditioning finisher', angle: 'Small, quick bounces keep the ankles springy and the heart rate high without pounding the knees.', cues: ['Stay on the balls of your feet', 'Turn the rope from the wrists'] }),
  // Day D
  E({ key: 'supcurl', name: 'Standing DB curl, palms up', aliases: ['Dumbbell Curl'], equipment: 'dumbbell', maxLoad: 25, start: 20, muscles: ['Biceps'], sets: 4, reps: [10, 15], rest: 0, notes: 'Twist the pinky up at the top', angle: 'The biceps also turns the palm up, so twisting at the top adds a harder squeeze than curling alone.', cues: ['Twist the pinky up at the top', 'Elbows stay at your sides'] }),
  E({ key: 'ohext4', name: 'Overhead DB triceps extension (superset)', equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Triceps'], sets: 4, reps: [10, 15], rest: 75, notes: 'One 35. Rest 60–90 s after this, then repeat the pair', angle: 'With the arm overhead the long head of the triceps is fully lengthened, the position where it grows best.', cues: ['Elbows point at the ceiling', 'Sink into a full stretch at the bottom'] }),
  E({ key: 'spider', name: 'Spider curl', equipment: 'dumbbell', maxLoad: 25, start: 15, muscles: ['Biceps'], sets: 3, reps: [10, 12], rest: 0, notes: 'Chest on incline bench. Short-head emphasis; hard squeeze', angle: 'Arms hanging in front of the body shorten the biceps, so the hardest point is the squeeze at the top.', cues: ['Chest stays on the bench', 'Squeeze hard at the top'] }),
  E({ key: 'bbskull', name: 'Barbell skull crusher', equipment: 'barbell', start: 45, muscles: ['Triceps'], sets: 3, reps: [10, 12], rest: 75, notes: 'Lower to forehead or just behind. Rest 60–90 s, then repeat the pair', angle: 'Lowering just behind the forehead keeps tension on the triceps at the bottom instead of resting on the joint.', cues: ['Lower to the forehead or just behind', 'Upper arms stay still'] }),
  E({ key: 'conc', name: 'Concentration curl', equipment: 'dumbbell', maxLoad: 25, start: 20, muscles: ['Biceps'], sets: 2, reps: [12, 15], rest: 0, notes: 'Plus rest-pause: after the last rep, rest 15 s, get 3–5 more', angle: 'Bracing the elbow against the thigh stops the shoulder helping, so the biceps does all of it.', cues: ['Elbow braced on the inner thigh', 'After the last rep rest 15 s, then 3–5 more'] }),
  E({ key: 'kickback', name: 'DB kickback', equipment: 'dumbbell', maxLoad: 25, start: 10, muscles: ['Triceps'], sets: 2, reps: [15, 20], rest: 60, notes: 'Hold 1 s at full lockout', angle: 'With the upper arm level with the floor, the triceps is hardest worked at full lockout, where it is fully shortened.', cues: ['Upper arm level with the floor', 'Hold 1 second at lockout'] }),
  E({ key: 'revcurl', name: 'Reverse-grip barbell curl', equipment: 'barbell', start: 45, muscles: ['Forearms', 'Biceps'], sets: 2, reps: [12, 15], rest: 60, notes: 'Brachioradialis and forearm thickness', angle: 'A palms-down grip weakens the biceps and makes the brachioradialis on top of the forearm take over.', cues: ['Palms face down', 'Wrists stay straight'] }),
  E({ key: '21s', name: 'Barbell 21s', equipment: 'barbell', start: 45, muscles: ['Biceps'], sets: 1, reps: [21, 21], rest: 0, notes: 'Finisher: 7 bottom-half, 7 top-half, 7 full reps', angle: 'Half reps keep the biceps loaded through both the stretched and the squeezed half before the full reps finish it off.', cues: ['7 bottom-half, 7 top-half, 7 full', 'No swinging on the last 7'] }),
  // Day E
  E({ key: 'benchheavy', name: 'Barbell bench press (heavy)', equipment: 'barbell', start: 105, muscles: ['Chest', 'Triceps', 'Shoulders'], compound: true, sets: 4, reps: [5, 8], rest: 150, notes: 'Heaviest day; 2-second pause on chest once 130 × 8 is easy', angle: 'A flat bench puts the upper arm square to the chest fibres, so the whole pec works instead of the front of the shoulder.', cues: ['Pin your shoulder blades back and down', 'Touch the bar to your lower chest'] }),
  E({ key: 'rowheavy', name: 'Barbell bent-over row (heavy)', equipment: 'barbell', start: 95, muscles: ['Back', 'Biceps'], compound: true, sets: 4, reps: [6, 8], rest: 120, angle: 'A 45° torso lines the pull up with the lats and mid-back; standing taller turns it into a shrug.', cues: ['Hold your torso at about 45°', 'Pull the bar to your belly button'] }),
  E({ key: 'incpress', name: 'Incline DB press', aliases: ['Incline Dumbbell Press'], equipment: 'dumbbell', maxLoad: 35, start: 35, muscles: ['Chest', 'Shoulders', 'Triceps'], compound: true, sets: 3, reps: [10, 12], rest: 90, notes: 'Bench at 30°', angle: 'A 30° incline targets the upper chest; any steeper and the shoulders take over.', cues: ['Bench at 30°', 'Lower until the elbows are just below the bench'] }),
  E({ key: 'lateral', name: 'DB lateral raise', aliases: ['Lateral Raises'], equipment: 'dumbbell', maxLoad: 25, start: 10, muscles: ['Shoulders'], sets: 3, reps: [12, 20], rest: 45, notes: 'Wider shoulders make arms look bigger', angle: 'Raising slightly in front of the body, in line with the shoulder blade, loads the side delt without pinching the joint.', cues: ['Lead with the elbows', 'Stop at shoulder height'] }),
  E({ key: 'xhammer', name: 'Cross-body hammer curl', equipment: 'dumbbell', maxLoad: 35, start: 25, muscles: ['Biceps', 'Forearms'], sets: 3, reps: [8, 12], rest: 60, notes: 'Curl toward the opposite shoulder', angle: 'Curling across the body turns the forearm slightly inward, putting the brachialis in its strongest line.', cues: ['Curl toward the opposite shoulder', 'Thumbs up the whole way'] }),
  E({ key: 'cgpushup', name: 'Close-grip push-up', equipment: 'bodyweight', start: 0, muscles: ['Triceps', 'Chest'], compound: true, sets: 2, reps: [8, 20], rest: 60, notes: 'Max minus 2 reps. Hands under shoulders, elbows back', angle: 'Hands under the shoulders with elbows brushing the ribs make the elbows do most of the bending, so triceps lead.', cues: ['Hands under shoulders', 'Elbows point back, not out'] }),
  // Day F
  E({ key: 'ropewarm', name: 'Jump rope', equipment: 'jump_rope', start: 0, muscles: ['Legs'], sets: 1, reps: [1, 1], rest: 0, seconds: 180, notes: 'Warm-up', angle: 'Small, quick bounces keep the ankles springy and warm the calves and shoulders together.', cues: ['Stay on the balls of your feet', 'Easy pace, breathe through the nose'] }),
  E({ key: 'bag', name: 'Heavy bag rounds', equipment: 'heavy_bag', start: 0, muscles: ['Obliques', 'Shoulders'], sets: 6, reps: [1, 1], rest: 60, seconds: 120, notes: 'Odd rounds technique, even rounds power; body hooks drive rotation from the obliques. Wrap your hands or wear bag gloves', angle: 'Power comes from turning the hips and trunk, not the arm, which is why hooks train the obliques.', cues: ['Turn the hip through every punch', 'Hands back to your chin'] }),
  E({ key: 'farmer', name: 'Farmer carry', equipment: 'dumbbell', maxLoad: 35, start: 35, muscles: ['Forearms', 'Abs'], sets: 4, reps: [40, 40], rest: 60, notes: '40 steps. Tall posture, braced abs', angle: 'Hanging weights at your sides make the grip hold and the trunk resist bending with every step.', cues: ['Stand tall', 'Brace your abs'] }),
  E({ key: 'wristcurl', name: 'DB wrist curl', aliases: ['Palms up wrist curl'], equipment: 'dumbbell', maxLoad: 25, start: 15, muscles: ['Forearms'], sets: 3, reps: [15, 20], rest: 45, notes: 'Forearms on bench', angle: 'Resting the forearm on the bench isolates the wrist so the forearm flexors cannot hand off to the biceps.', cues: ['Forearms flat on the bench', 'Let the weight roll to the fingertips, then curl'] }),
  E({ key: 'revwrist', name: 'Reverse wrist curl', aliases: ['Palms down wrist curl'], equipment: 'dumbbell', maxLoad: 25, start: 7.5, muscles: ['Forearms'], sets: 2, reps: [15, 20], rest: 45, angle: 'Palms down trains the wrist extensors on top of the forearm, which balance all the gripping.', cues: ['Forearms flat on the bench, palms down', 'Lift the knuckles toward the ceiling'] }),
  // Core A — anti-extension
  E({ key: 'hollow', name: 'Hollow body hold', equipment: 'bodyweight', start: 0, muscles: ['Abs'], sets: 3, reps: [1, 1], rest: 30, seconds: 30, notes: '20–40 s', angle: 'The further your arms and legs reach, the longer the lever your abs must hold against arching.', cues: ['Press your lower back into the floor', 'Lower the legs only as far as the back stays flat'] }),
  E({ key: 'deadbug', name: 'Dead bug with ball', equipment: 'medicine_ball', maxLoad: 10, start: 10, muscles: ['Abs'], sets: 3, reps: [8, 8], rest: 30, notes: '8 per side, slow. Hold the 10 lb ball', angle: 'Reaching the opposite arm and leg away tries to arch your back; the abs work by refusing to let it.', cues: ['Lower back stays on the floor', 'Move slowly'] }),
  E({ key: 'plank', name: 'Weighted plank', equipment: 'medicine_ball', maxLoad: 30, start: 30, muscles: ['Abs'], sets: 3, reps: [1, 1], rest: 30, seconds: 40, notes: '30–45 s with the 30 lb ball on your upper back', angle: 'Load on the upper back pushes the hips to sag, so the abs must hold the spine level.', cues: ['Squeeze your glutes', 'Ribs tucked, no sagging'] }),
  // Core B — rotation and power
  E({ key: 'slam', name: 'Medicine ball slam', equipment: 'medicine_ball', maxLoad: 30, start: 30, muscles: ['Abs', 'Back'], compound: true, sets: 4, reps: [8, 8], rest: 45, notes: '30 lb ball', angle: 'Reaching fully overhead stretches the abs before they snap the trunk down, which is where the power comes from.', cues: ['Reach tall overhead', 'Slam with your whole trunk'] }),
  E({ key: 'rotthrow', name: 'Rotational throw', equipment: 'medicine_ball', maxLoad: 10, start: 10, muscles: ['Obliques'], compound: true, sets: 3, reps: [8, 8], rest: 45, notes: '8 per side with the 10 lb ball, against a wall or the floor', angle: 'Turning the hips first and letting the trunk follow loads the obliques the way a punch does.', cues: ['Start the throw from the hips', 'Pivot the back foot'] }),
  E({ key: 'sideplank', name: 'Side plank', equipment: 'bodyweight', start: 0, muscles: ['Obliques'], sets: 3, reps: [1, 1], rest: 20, seconds: 40, notes: '30–45 s per side', angle: 'Gravity tries to drop the hips sideways, so the obliques on the floor side hold the spine straight.', cues: ['Hips high and stacked', 'Body in one straight line'] }),
  E({ key: 'russian', name: 'Russian twist', equipment: 'medicine_ball', maxLoad: 10, start: 10, muscles: ['Obliques', 'Abs'], sets: 2, reps: [20, 20], rest: 30, notes: '10 lb ball', angle: 'Leaning back keeps the abs braced while the shoulders, not just the arms, turn side to side.', cues: ['Turn the shoulders, not just the arms', 'Lean back with a long spine'] }),
  // Core C — flexion and carries
  E({ key: 'crunch', name: 'Weighted crunch', equipment: 'medicine_ball', maxLoad: 30, start: 30, muscles: ['Abs'], sets: 3, reps: [10, 15], rest: 45, notes: 'Hold the 30 lb ball', angle: 'Curling the ribs toward the hips, rather than sitting all the way up, keeps the abs working instead of the hip flexors.', cues: ['Curl ribs toward hips', 'Lower slowly'] }),
  E({ key: 'legraise', name: 'Lying leg raise', equipment: 'bodyweight', start: 0, muscles: ['Abs'], sets: 3, reps: [10, 15], rest: 45, notes: 'On the bench. Curl the hips up at the top', angle: 'Lifting the legs is mostly hip flexors; the abs only join in when the hips curl off the bench at the top.', cues: ['Curl the hips up at the top', 'Lower without arching your back'] }),
  E({ key: 'suitcase', name: 'Suitcase carry', equipment: 'dumbbell', maxLoad: 35, start: 35, muscles: ['Obliques', 'Forearms'], sets: 3, reps: [40, 40], rest: 45, notes: '40 steps per side with one 35', angle: 'A weight on one side pulls you over, so the obliques on the other side work to keep you upright.', cues: ['Stay tall, no leaning', 'Shoulders level'] }),
  // Sunday
  E({ key: 'walk', name: 'Walk or hike', equipment: 'bodyweight', start: 0, muscles: ['Legs'], sets: 1, reps: [1, 1], rest: 0, seconds: 1200, notes: '20–60 minutes, easy pace', angle: 'Easy movement brings blood to tired muscles without adding fatigue.', cues: ['Easy enough to hold a conversation', 'Relaxed arm swing'] }),
  E({ key: 'mobility', name: 'Mobility', equipment: 'bodyweight', start: 0, muscles: ['Back'], sets: 1, reps: [1, 1], rest: 0, seconds: 600, notes: 'Thoracic rotations, half-kneeling hip flexor stretch, doorway chest stretch, forearm and wrist stretch', angle: 'Holding each stretch at a mild pull, not pain, lets the muscle relax into the longer position.', cues: ['Breathe out into each stretch', 'Mild pull, never pain'] }),
];

const CORE: Record<'A' | 'B' | 'C', string[]> = {
  A: ['hollow', 'deadbug', 'plank'],
  B: ['slam', 'rotthrow', 'sideplank', 'russian'],
  C: ['crunch', 'legraise', 'suitcase'],
};

interface ProgramDay {
  dayOfWeek: number;
  label: string;
  /** exercise key, or [key, superset group] */
  items: (string | [string, string])[];
  core?: 'A' | 'B' | 'C';
}

export const PROGRAM_DAYS: ProgramDay[] = [
  { dayOfWeek: 1, label: 'A: Push + triceps', items: ['bench', 'ohp', 'cgbench', 'dbskull', 'ohext', 'benchdips'], core: 'A' },
  { dayOfWeek: 2, label: 'B: Pull + biceps', items: ['row', 'dbrow', 'bbcurl', 'inccurl', 'hammer', 'pullover', 'reardelt'], core: 'B' },
  { dayOfWeek: 3, label: 'C: Legs + conditioning', items: ['goblet', 'rdl', 'bss', 'hipthrust', 'calf', 'ropeint'], core: 'C' },
  { dayOfWeek: 4, label: 'D: Arm specialization', items: [['supcurl', 'A'], ['ohext4', 'A'], ['spider', 'B'], ['bbskull', 'B'], ['conc', 'C'], ['kickback', 'C'], 'revcurl', '21s'], core: 'A' },
  { dayOfWeek: 5, label: 'E: Upper body strength', items: ['benchheavy', 'rowheavy', 'incpress', 'lateral', 'xhammer', 'cgpushup'], core: 'B' },
  { dayOfWeek: 6, label: 'F: Fight conditioning + grip', items: ['ropewarm', 'bag', 'farmer', 'wristcurl', 'revwrist'], core: 'C' },
  { dayOfWeek: 0, label: 'Recovery', items: ['walk', 'mobility'] },
];

export const dayLabel = (dayOfWeek: number) =>
  PROGRAM_DAYS.find((d) => d.dayOfWeek === dayOfWeek)?.label ?? null;

/** Rows for one program day in order: main lifts, then the core circuit. */
export function dayRows(day: ProgramDay) {
  const main = day.items.map((item) =>
    typeof item === 'string'
      ? { key: item, superset_group: null as string | null, circuit: null as string | null }
      : { key: item[0], superset_group: item[1], circuit: null as string | null },
  );
  const core = day.core
    ? CORE[day.core].map((key) => ({ key, superset_group: null as string | null, circuit: `Core ${day.core}` }))
    : [];
  return [...main, ...core];
}

/** Adds the program to the user's library and makes it the active routine. */
export async function installProgram(userId: string, equipment: Equipment): Promise<{ created: number; reused: number }> {
  const { data: existing, error: exErr } = await supabase
    .from('exercises').select('id, name, current_weight').eq('user_id', userId);
  if (exErr) throw exErr;
  const byName = new Map((existing ?? []).map((e) => [e.name.trim().toLowerCase(), e]));

  const ids: Record<string, string> = {};
  let created = 0;
  let reused = 0;

  for (const def of PROGRAM_EXERCISES) {
    const maxLoad = def.maxLoad ?? maxLoadFor(equipment, def.equipment);
    const plan = {
      equipment: def.equipment,
      max_load: maxLoad,
      rep_min: def.reps[0],
      rep_max: def.reps[1],
      reps: def.reps[0],
      sets: def.sets,
      rest_seconds: def.rest,
      is_compound: !!def.compound,
      notes: def.notes ?? null,
      muscles: def.muscles,
      angle_note: def.angle,
      form_cues: def.cues,
      workout_type: def.seconds ? 'timed' : 'manual',
      duration_seconds: def.seconds ?? 60,
      weight_increment: def.equipment === 'barbell' ? equipment.barbell.step : def.equipment === 'dumbbell' ? equipment.dumbbell.step : 0,
    };
    const match = [def.name, ...(def.aliases ?? [])]
      .map((n) => byName.get(n.toLowerCase()))
      .find(Boolean);
    if (match) {
      const weight = maxLoad !== null && match.current_weight > maxLoad ? maxLoad : match.current_weight;
      const { error } = await supabase.from('exercises').update({ ...plan, current_weight: weight }).eq('id', match.id);
      if (error) throw error;
      ids[def.key] = match.id;
      reused += 1;
    } else {
      const { data, error } = await supabase.from('exercises')
        .insert({ ...plan, user_id: userId, name: def.name, starting_weight: def.start, current_weight: def.start })
        .select('id').single();
      if (error) throw error;
      ids[def.key] = data.id;
      created += 1;
    }
  }

  const { data: routine, error: rErr } = await supabase.from('routines')
    .insert({ user_id: userId, name: PROGRAM_NAME }).select('id').single();
  if (rErr) throw rErr;

  const rows = PROGRAM_DAYS.flatMap((day) =>
    dayRows(day).map((row, i) => ({
      routine_id: routine.id,
      day_of_week: day.dayOfWeek,
      exercise_order: i,
      exercise_id: ids[row.key],
      superset_group: row.superset_group,
      circuit: row.circuit,
    })),
  );
  const { error: dErr } = await supabase.from('routine_days').insert(rows);
  if (dErr) throw dErr;

  await supabase.from('routines').update({ is_active: false }).eq('user_id', userId);
  await supabase.from('routines').update({ is_active: true }).eq('id', routine.id);

  return { created, reused };
}
