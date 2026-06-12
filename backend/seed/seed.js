require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose       = require('mongoose');
const Rule           = require('../models/Rule');
const CourtDimension = require('../models/CourtDimension');
const Technique      = require('../models/Technique');
const ServeStep      = require('../models/ServeStep');
const ScoreLevel     = require('../models/ScoreLevel');
const Volley         = require('../models/Volley');
const ForehandStep   = require('../models/ForehandStep');
const BackhandStep   = require('../models/BackhandStep');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tourtle-tennis';

/* ── Data ─────────────────────────────────────────────── */

const rules = [
  // Basic rules (from PDF page 1)
  {
    category: 'basic', order: 1, tagLabel: 'Core', tagColor: 'default',
    title: '1 Bounce or Direct (Volley)',
    description: 'You may return the ball after it bounces once, or before it bounces at all (a volley). Never after two bounces.',
  },
  {
    category: 'basic', order: 2, tagLabel: 'Core', tagColor: 'default',
    title: 'Ball Must Cross the Net',
    description: 'Your shot must pass over (or legally around) the net. Hitting the net or going under it loses you the point.',
  },
  {
    category: 'basic', order: 3, tagLabel: 'In = Good', tagColor: 'green',
    title: 'Land On or Inside the Lines',
    description: 'The ball must bounce within the court or on any boundary line. Balls on the line are always considered in.',
  },
  {
    category: 'basic', order: 4, tagLabel: 'Lose Point', tagColor: 'red',
    title: 'Two Bounces = Lose the Point',
    description: 'If the ball bounces twice before you return it, your opponent wins the point — even if you hit it after.',
  },
  // General rules (from PDF page 2)
  {
    category: 'general', order: 1, tagLabel: 'Good', tagColor: 'green',
    title: 'Boundary Lines Are In Play',
    description: 'Any ball that bounces on the boundary lines is considered good and in play. Only clear outs count as out.',
  },
  {
    category: 'general', order: 2, tagLabel: 'Penalty', tagColor: 'red',
    title: 'Do Not Touch the Net or Posts',
    description: "Players or teams cannot touch the net, posts, or cross onto the opponent's side of the court at any time.",
  },
  {
    category: 'general', order: 3, tagLabel: 'Penalty', tagColor: 'red',
    title: 'No Carrying or Catching the Ball',
    description: 'Players cannot carry the ball or catch it with the racquet. The ball must be struck with a clean single swing.',
  },
  {
    category: 'general', order: 4, tagLabel: 'Penalty', tagColor: 'red',
    title: 'No Double Hitting',
    description: 'A player cannot hit the ball twice in a single stroke. The ball must leave the strings in one clean contact.',
  },
  {
    category: 'general', order: 5, tagLabel: 'Required', tagColor: 'amber',
    title: 'Wait for the Ball to Cross the Net',
    description: 'Players must wait until the ball has fully passed the net before they can return it. No reaching over is allowed.',
  },
  {
    category: 'general', order: 6, tagLabel: 'Penalty', tagColor: 'red',
    title: 'Ball Touching a Player = Penalty',
    description: "If the ball hits or touches any part of a player's body or clothing, it counts as a penalty — opponent wins the point.",
  },
  {
    category: 'general', order: 7, tagLabel: 'Penalty', tagColor: 'red',
    title: 'Racquet Must Stay in the Hand',
    description: 'If the racquet leaves the hand, or a player uses verbal abuse, a penalty point is awarded to the opponent.',
  },
  {
    category: 'general', order: 8, tagLabel: 'Serve Rule', tagColor: 'default',
    title: 'Serve Must Bounce Before Return',
    description: 'After a valid serve, the receiving player must allow the ball to bounce once in the service box before returning it.',
  },
];

const courtDimensions = [
  { value: '23.77m', label: 'Total Court Length',    order: 1 },
  { value: '10.97m', label: 'Doubles Width',         order: 2 },
  { value: '8.23m',  label: 'Singles Width',         order: 3 },
  { value: '4.11m',  label: 'Service Box Depth',     order: 4 },
  { value: '1.37m',  label: 'Doubles Alley Width',   order: 5 },
  { value: '0.91m',  label: 'Net Post Height',       order: 6 },
];

const techniques = [
  {
    name: 'Forehand', type: 'forehand', order: 1,
    subtitle: 'The most natural and powerful stroke — struck with the palm facing forward on your dominant hand side.',
    description: 'The most powerful groundstroke in tennis, played on the dominant side.',
    steps: [
      'Turn your shoulders and take a full backswing — racket back behind your body',
      'Step into the ball, rotating your hips forward first, then shoulders',
      'Strike the ball around hip-to-waist height with a firm, relaxed arm',
      'Follow through fully — finish high above your non-dominant shoulder',
      'Recover quickly back to the centre of the baseline between shots',
    ],
  },
  {
    name: 'Backhand', type: 'backhand', order: 2,
    subtitle: 'Played from the non-dominant side — back of the hand faces forward. Can be one-handed or two-handed.',
    description: 'A groundstroke played from the non-dominant side with the back of the hand leading.',
    steps: [
      'Rotate your shoulders so your non-dominant side faces the net',
      'For a two-handed backhand, keep both hands firmly on the grip',
      'Swing from low to high through the ball — drive with both arms together',
      'Follow through across your body up towards your opposite shoulder',
      'Full shoulder turn through the entire stroke generates maximum power',
    ],
  },
];

const serveSteps = [
  // Continental grip (from PDF page 4)
  {
    stepNumber: 1, category: 'grip', variant: 'default',
    title: 'Index Knuckle on Bevel 2',
    description: 'Hold the racket so the knuckle on your index finger closest to the palm sits on Bevel 2.',
  },
  {
    stepNumber: 2, category: 'grip', variant: 'default',
    title: 'Heel of Hand on Bevel 2',
    description: 'The heel of your hand should just about rest on Bevel 2 at the very end (butt) of the racket handle.',
  },
  {
    stepNumber: 3, category: 'grip', variant: 'default',
    title: '"V" Shape on Bevel 1 (Top)',
    description: 'The "V" formed between your thumb and index finger should rest on top of the racket — Bevel 1.',
  },
  // Serve mechanics (from PDF pages 4–5)
  {
    stepNumber: 1, category: 'mechanics', variant: 'green',
    title: 'Start from the Right (Deuce Court)',
    description: 'Every match begins with the server on the right side. The ball must land cross-court in the left service box (Box 1).',
  },
  {
    stepNumber: 2, category: 'mechanics', variant: 'green',
    title: 'Count Clockwise',
    description: 'Alternate sides each point — Deuce court (right) → Box 1; Ad court (left) → Box 2. Think clockwise.',
  },
  // Fault rules (from PDF page 5)
  {
    stepNumber: 1, category: 'fault', variant: 'red',
    title: 'Fault (1st Serve)',
    description: 'Ball lands outside the correct service box. You receive a second chance to serve.',
  },
  {
    stepNumber: 2, category: 'fault', variant: 'red',
    title: 'Double Fault',
    description: 'Second serve also faults. Your opponent wins the point immediately.',
  },
  {
    stepNumber: 3, category: 'fault', variant: 'green',
    title: 'Good Serve — Play Begins',
    description: 'Ball lands cleanly inside the correct service box. The receiver must let the ball bounce before returning. Rally starts!',
  },
];

const scoreLevels = [
  { value: '0',    label: 'Love',   order: 1, isWin: false },
  { value: '15',   label: '1st pt', order: 2, isWin: false },
  { value: '30',   label: '2nd pt', order: 3, isWin: false },
  { value: '40',   label: '3rd pt', order: 4, isWin: false },
  { value: 'Game', label: 'Win!',   order: 5, isWin: true  },
];

/* ── Volley data (from Types of volley.pdf) ─ */
const volleys = [
  {
    order: 1, name: 'Forehand Volley',
    tagline: 'The most common volley — hit on the forehand side.',
    difficulty: 'beginner', category: 'standard',
    tips: [
      'Hit on the forehand side',
      'Short backswing',
      'Use the continental grip',
      'Push the ball forward with a firm wrist',
      'Contact point slightly in front',
    ],
  },
  {
    order: 2, name: 'Backhand Volley',
    tagline: 'A compact "block" on your non-dominant side — harder for beginners.',
    difficulty: 'beginner', category: 'standard',
    tips: [
      'Hit on the non-dominant side',
      'Use the same continental grip',
      'Non-dominant hand helps keep the racquet stable',
      'Compact motion — "block" the ball',
    ],
  },
  {
    order: 3, name: 'Punch Volley',
    tagline: 'More aggressive — punch the ball to finish the point.',
    difficulty: 'intermediate', category: 'aggressive',
    tips: [
      '"Punch" the ball forward with a quick, firm motion',
      'Useful when the ball is slow and floating',
      'Helps finish the point',
    ],
  },
  {
    order: 4, name: 'Drop Volley',
    tagline: 'A soft touch shot that dies short near the net.',
    difficulty: 'intermediate', category: 'defensive',
    tips: [
      'Soft touch shot',
      'Open the racquet face slightly',
      'Reduce swing completely',
      'Let the ball die short near the net',
      'Used when opponent is far behind the baseline',
    ],
  },
  {
    order: 5, name: 'Half-Volley',
    tagline: 'Pick up the ball just after it bounces — no backswing needed.',
    difficulty: 'advanced', category: 'specialty',
    tips: [
      'Ball hits the ground immediately before your racquet',
      'You pick it up just after it bounces',
      'No backswing, just lift the ball',
      'Very hard skill but very useful when you are rushed',
    ],
  },
  {
    order: 6, name: 'Swinging Volley',
    tagline: 'A full forehand swing in the air — power and topspin before the bounce.',
    difficulty: 'intermediate', category: 'aggressive',
    tips: [
      'Full swing in the air (usually a forehand)',
      'Used when the ball is high and slow',
      'Popular in modern tennis',
      'Can generate a lot of power and topspin',
      'Looks like a normal forehand but hit before the bounce',
    ],
  },
  {
    order: 7, name: 'Drive Volley',
    tagline: 'Like the swinging volley but flatter and faster — attack mid-court.',
    difficulty: 'intermediate', category: 'aggressive',
    tips: [
      'Similar to swinging volley but flatter and faster',
      'Hit through the ball, not with much topspin',
      'Used to attack mid-court balls in the air',
    ],
  },
  {
    order: 8, name: 'Overhead Smash',
    tagline: 'Hit above the head like a serve — used against lobs.',
    difficulty: 'intermediate', category: 'specialty',
    tips: [
      'Hit above the head, like a serve',
      'Used against lobs',
      'Footwork and timing are key',
      'Not always counted as a volley, but included in net play category',
    ],
  },
];

/* ── Forehand steps (from Tennis forehand theory breakdown.pdf) ─ */
const forehandSteps = [
  {
    stepNumber: 1, order: 1,
    title: 'Grip',
    description: 'Choose Eastern Forehand Grip (good mix of power and control, easy for beginners) or Semi-Western Grip (most popular today, great for topspin). Your palm should feel like it is "behind" the racquet.',
    cue: null,
  },
  {
    stepNumber: 2, order: 2,
    title: 'Ready Position',
    description: 'Stand with knees slightly bent. Racquet in front, both hands on the racquet. Stay light on your toes.',
    cue: null,
  },
  {
    stepNumber: 3, order: 3,
    title: 'Unit Turn',
    description: 'As soon as the ball comes, turn your shoulders sideways. The racquet goes back with the shoulders, not only with the arm. Left hand guides the racquet to help balance. This starts the power chain.',
    cue: 'Turn early',
  },
  {
    stepNumber: 4, order: 4,
    title: 'The Backswing',
    description: 'Racquet head stays relaxed — not too high, not too low. Arm stays loose. Weight shifts to the back leg. Think: smooth, not fast.',
    cue: 'Drop — racket drops down',
  },
  {
    stepNumber: 5, order: 5,
    title: 'The Forward Swing',
    description: 'Start from your legs and hips — rotate hips first. Racquet drops below the ball ("lag position"). Swing upward and forward. Your arm stays relaxed like a whip.',
    cue: 'Brush for topspin',
  },
  {
    stepNumber: 6, order: 6,
    title: 'Contact Point',
    description: 'Strike the ball in front of your body. Arm extended but not locked. Brush up the back of the ball for topspin. Eyes stay on contact for a moment ("quiet head").',
    cue: null,
  },
  {
    stepNumber: 7, order: 7,
    title: 'Follow Through',
    description: 'Racquet finishes across your opposite shoulder. Body naturally rotates forward. Weight goes to your front leg. Good follow-through = smooth shot + shoulder safety.',
    cue: 'Finish — follow through high',
  },
];

/* ── Backhand steps (from Tennis backhand theory.pdf) ─ */
const backhandSteps = [
  /* Two-handed */
  {
    variant: 'two-handed', stepNumber: 1, order: 1,
    title: 'Grip',
    description: 'Dominant hand (right hand): continental grip — like holding a hammer. Non-dominant hand (left hand): semi-western forehand grip.',
    cue: '"Right hand on bottom, left hand hugs the racquet."',
  },
  {
    variant: 'two-handed', stepNumber: 2, order: 2,
    title: 'Ready Position',
    description: 'Both hands on the racquet. Knees slightly bent. Body relaxed.',
    cue: null,
  },
  {
    variant: 'two-handed', stepNumber: 3, order: 3,
    title: 'Turn the Shoulders',
    description: 'As soon as the ball comes to your backhand, turn your shoulders. Left shoulder should face the net (for right-handed players). This is the most important step!',
    cue: '"Turn early, hands go back together."',
  },
  {
    variant: 'two-handed', stepNumber: 4, order: 4,
    title: 'Racquet Take-Back',
    description: 'Racquet goes back like drawing the letter C. Keep the racquet above the wrist, not dropping too low.',
    cue: '"Turn early, hands go back together."',
  },
  {
    variant: 'two-handed', stepNumber: 5, order: 5,
    title: 'Step & Swing',
    description: 'Step forward with the front foot (left foot for right-handers). Swing from low to high. Hit the ball in front of your body.',
    cue: '"Make contact in front of your hip."',
  },
  {
    variant: 'two-handed', stepNumber: 6, order: 6,
    title: 'Follow Through',
    description: 'Arms go forward and up. Racquet finishes over the opposite shoulder. Shoulders naturally rotate to face the net again.',
    cue: '"Finish high, show your strings to the sky."',
  },
  /* One-handed */
  {
    variant: 'one-handed', stepNumber: 1, order: 1,
    title: 'Grip',
    description: 'Use the Eastern backhand grip — knuckle of your index finger on bevel 1.',
    cue: null,
  },
  {
    variant: 'one-handed', stepNumber: 2, order: 2,
    title: 'Shoulder Turn',
    description: 'Turn sideways early. Racquet arm is straight from the start.',
    cue: null,
  },
  {
    variant: 'one-handed', stepNumber: 3, order: 3,
    title: 'Swing',
    description: 'Drop the racquet head below the ball. Swing low to high. Make contact far in front. Finish high with arm fully extended.',
    cue: '"Push the ball forward, not across."',
  },
];

/* ── Seed function ─────────────────────────────────────── */

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  await Promise.all([
    Rule.deleteMany({}),
    CourtDimension.deleteMany({}),
    Technique.deleteMany({}),
    ServeStep.deleteMany({}),
    ScoreLevel.deleteMany({}),
    Volley.deleteMany({}),
    ForehandStep.deleteMany({}),
    BackhandStep.deleteMany({}),
  ]);
  console.log('🗑  Cleared existing data');

  await Promise.all([
    Rule.insertMany(rules),
    CourtDimension.insertMany(courtDimensions),
    Technique.insertMany(techniques),
    ServeStep.insertMany(serveSteps),
    ScoreLevel.insertMany(scoreLevels),
    Volley.insertMany(volleys),
    ForehandStep.insertMany(forehandSteps),
    BackhandStep.insertMany(backhandSteps),
  ]);

  console.log(`🎾 Seeded:`);
  console.log(`   • ${rules.length} rules`);
  console.log(`   • ${courtDimensions.length} court dimensions`);
  console.log(`   • ${techniques.length} techniques`);
  console.log(`   • ${serveSteps.length} serve steps`);
  console.log(`   • ${scoreLevels.length} score levels`);
  console.log(`   • ${volleys.length} volleys`);
  console.log(`   • ${forehandSteps.length} forehand steps`);
  console.log(`   • ${backhandSteps.length} backhand steps`);
  console.log('✨ Done!');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
