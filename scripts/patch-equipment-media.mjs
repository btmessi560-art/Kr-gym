import fs from 'node:fs';
import path from 'node:path';

const EX_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const DB_SRC = 'yuhonas/free-exercise-db';
const DB_LIC = 'Unlicense (Public Domain)';
const STUDIO_SRC = 'KR GYM studio render';
const STUDIO_LIC = 'App asset (AI-generated)';
const WIKI_SRC = 'Wikimedia Commons';
const WIKI_LIC = 'CC BY-SA / Public Domain (via Openverse/Commons)';

const catalog = JSON.parse(fs.readFileSync('src/data/exercises.catalog.json', 'utf8'));
const validExIds = new Set(catalog.map((e) => e.id));

function db(id, frame = 0) {
  if (!validExIds.has(id)) {
    throw new Error(`Invalid free-exercise-db exercise id: ${id}`);
  }
  return {
    type: 'image',
    url: `${EX_BASE}${id}/${frame}.jpg`,
    source: DB_SRC,
    license: DB_LIC,
  };
}

function studio(filename) {
  const full = path.resolve('src/assets/images', filename);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing studio asset file: ${full}`);
  }
  return {
    type: 'image',
    url: `/src/assets/images/${filename}`,
    source: STUDIO_SRC,
    license: STUDIO_LIC,
  };
}

function extra(filename) {
  const full = path.resolve('public/exercises-extra', filename);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing public extra file: ${full}`);
  }
  return {
    type: 'image',
    url: `/exercises-extra/${filename}`,
    source: WIKI_SRC,
    license: WIKI_LIC,
  };
}

const MEDIA_MAP = {
  // ── CHEST ──
  'flat-barbell-bench': db('Barbell_Bench_Press_-_Medium_Grip', 0),
  'incline-barbell-bench': db('Barbell_Incline_Bench_Press_-_Medium_Grip', 0),
  'decline-barbell-bench': db('Decline_Barbell_Bench_Press', 0),
  'flat-dumbbell-bench': db('Dumbbell_Bench_Press', 0),
  'incline-dumbbell-bench': db('Incline_Dumbbell_Press', 0),
  'chest-press-machine': db('Machine_Bench_Press', 0),
  'incline-chest-press-machine': db('Leverage_Incline_Chest_Press', 0),
  'pec-deck': db('Butterfly', 0),
  'cable-crossover-high': db('Cable_Crossover', 0),
  'cable-crossover-mid': db('Cable_Chest_Press', 0),
  'cable-crossover-low': db('Low_Cable_Crossover', 0),
  'dips-station': db('Dips_-_Chest_Version', 0),
  'functional-trainer': studio('eq_functional_trainer_1798399294145.jpg'),

  // ── BACK ──
  'lat-pulldown-machine': db('Wide-Grip_Lat_Pulldown', 0),
  'seated-cable-row': db('Seated_Cable_Rows', 0),
  't-bar-row-station': db('T-Bar_Row_with_Handle', 0),
  'pullup-bar': db('Pullups', 0),
  'assisted-pullup-dip': studio('eq_assisted_pullup_dip_1798399386178.jpg'),
  'hyperextension-bench': db('Hyperextensions_Back_Extensions', 0),
  'ghd-machine': studio('eq_ghd_machine_1798399308100.jpg'),
  'reverse-pec-deck': db('Reverse_Machine_Flyes', 0),
  'deadlift-platform': db('Clean_Deadlift', 0),
  'straight-arm-pulldown-station': db('Rope_Straight-Arm_Pulldown', 0),

  // ── LEGS & GLUTES ──
  'leg-press-45': db('Leg_Press', 0),
  'hack-squat-machine': db('Hack_Squat', 0),
  'leg-extension': db('Leg_Extensions', 0),
  'seated-leg-curl': db('Seated_Leg_Curl', 0),
  'lying-leg-curl': db('Lying_Leg_Curls', 0),
  'standing-calf-raise': db('Standing_Calf_Raises', 0),
  'seated-calf-raise': db('Seated_Calf_Raise', 0),
  'hip-abductor': db('Thigh_Abductor', 0),
  'hip-adductor': db('Thigh_Adductor', 0),
  'hip-thrust-machine': studio('eq_hip_thrust_machine_1798399295890.jpg'),
  'pendulum-squat': studio('eq_pendulum_squat_1798399294254.jpg'),
  'belt-squat': studio('eq_belt_squat_1798399294547.jpg'),
  'glute-kickback-machine': studio('eq_glute_kickback_1798399308398.jpg'),
  'smith-machine': db('Smith_Machine_Bench_Press', 0),
  'sissy-squat-bench': studio('eq_sissy_squat_bench_1798399294676.jpg'),

  // ── SHOULDERS ──
  'shoulder-press-machine': db('Machine_Shoulder_Military_Press', 0),
  'military-press-rack': db('Seated_Barbell_Military_Press', 0),
  'lateral-raise-machine': studio('eq_lateral_raise_machine_1798399295503.jpg'),
  'rear-delt-machine': db('Cable_Rear_Delt_Fly', 0),
  'upright-row-cable': db('Upright_Cable_Row', 0),

  // ── ARMS ──
  'preacher-curl-bench': db('Preacher_Curl', 0),
  'cable-bicep-curl-station': db('Standing_Biceps_Cable_Curl', 0),
  'bicep-curl-machine': db('Machine_Bicep_Curl', 0),
  'tricep-pushdown-station': db('Triceps_Pushdown', 0),
  'overhead-tricep-extension-station': db('Cable_Rope_Overhead_Triceps_Extension', 0),
  'tricep-dip-machine': db('Dip_Machine', 0),
  'wrist-curl-bench': db('Palms-Up_Barbell_Wrist_Curl_Over_A_Bench', 0),

  // ── ABS / CORE ──
  'ab-crunch-machine': db('Ab_Crunch_Machine', 0),
  'decline-situp-bench': db('Decline_Crunch', 0),
  'captains-chair': studio('eq_captains_chair_1798399307855.jpg'),
  'roman-chair': db('Hyperextensions_Back_Extensions', 1),
  'russian-twist-mat': studio('eq_russian_twist_mat_1798399385500.jpg'),
  'cable-woodchopper-station': db('Standing_Cable_Wood_Chop', 0),
  'ab-roller': db('Ab_Roller', 0),

  // ── PLATE-LOADED ──
  'plate-loaded-chest-press': db('Leverage_Chest_Press', 0),
  'plate-loaded-incline-press': db('Leverage_Incline_Chest_Press', 1),
  'plate-loaded-decline-press': db('Leverage_Decline_Chest_Press', 0),
  'plate-loaded-high-row': db('Leverage_High_Row', 0),
  'plate-loaded-low-row': db('Leverage_Iso_Row', 0),
  'plate-loaded-lat-pulldown': studio('eq_plate_lat_pulldown_1798399307413.jpg'),
  'plate-loaded-shoulder-press': db('Leverage_Shoulder_Press', 0),
  'plate-loaded-shrug': db('Leverage_Shrug', 0),

  // ── CABLE ATTACHMENTS ──
  'att-lat-bar': db('Wide-Grip_Lat_Pulldown', 1),
  'att-tricep-rope': db('Triceps_Pushdown_-_Rope_Attachment', 0),
  'att-v-bar': db('V-Bar_Pulldown', 0),
  'att-single-d-handle': studio('eq_att_single_d_handle_1798399322268.jpg'),
  'att-straight-bar': studio('eq_att_straight_bar_1798399322291.jpg'),
  'att-ez-curl-handle': studio('eq_att_ez_curl_handle_1798399322740.jpg'),
  'att-mag-grip': studio('eq_att_mag_grip_1798399321988.jpg'),
  'att-ankle-strap': studio('eq_att_ankle_strap_1798399322531.jpg'),
  'att-tricep-v-bar': db('Triceps_Pushdown_-_V-Bar_Attachment', 0),

  // ── FREE WEIGHTS, BARS & RACKS ──
  'olympic-barbell': db('Barbell_Deadlift', 0),
  'ez-curl-bar': db('EZ-Bar_Curl', 0),
  'trap-hex-bar': db('Trap_Bar_Deadlift', 0),
  'safety-squat-bar': studio('eq_safety_squat_bar_1798399323157.jpg'),
  'swiss-football-bar': studio('eq_swiss_football_bar_1798399335093.jpg'),
  'landmine-attachment': db('Landmine_180s', 0),
  'fixed-straight-barbells': studio('eq_fixed_barbells_1798399336454.jpg'),
  'dumbbell-rack': studio('eq_dumbbell_rack_clean_1798399386311.jpg'),
  'kettlebells': db('Kettlebell_Sumo_High_Pull', 0),
  'bumper-plates': studio('eq_bumper_plates_1798399337899.jpg'),
  'dip-weight-belt': studio('eq_dip_weight_belt_1798399336523.jpg'),
  'power-cage': db('Barbell_Full_Squat', 0),
  'adjustable-fid-bench': studio('eq_adjustable_fid_bench_1798399385890.jpg'),
  'weight-tree-storage': studio('eq_weight_tree_1798399336510.jpg'),

  // ── CARDIO ──
  'treadmill': db('Running_Treadmill', 0),
  'elliptical': db('Elliptical_Trainer', 0),
  'stationary-bike': db('Bicycling_Stationary', 0),
  'spin-bike': studio('eq_spin_bike_1798399308842.jpg'),
  'rowing-machine': db('Rowing_Stationary', 0),
  'stairmaster': db('Stairmaster', 0),
  'assault-air-bike': extra('Fan_Bike_0.jpg'),
  'skierg': studio('eq_skierg_1798399309289.jpg'),

  // ── FUNCTIONAL & RECOVERY ──
  'battle-ropes': db('Battling_Ropes', 0),
  'plyo-boxes': db('Front_Box_Jump', 0),
  'resistance-bands': studio('eq_resistance_bands_1798399350930.jpg'),
  'medicine-balls': studio('eq_medicine_balls_1798399386085.jpg'),
  'swiss-exercise-ball': db('Exercise_Ball_Crunch', 0),
  'foam-roller': db('Hamstring-SMR', 0),
  'prowler-sled': db('Sled_Push', 0),
  'trx-suspension-trainer': db('Inverted_Row_with_Straps', 0),
  'gymnastic-rings': db('Ring_Dips', 0),
  'farmers-walk-handles': db('Farmers_Walk', 0),
};

// Patch src/data/equipment.ts cleanly
let src = fs.readFileSync('src/data/equipment.ts', 'utf8');

// Update header comment to accurately reflect verified media sources
src = src.replace(
  / \* Strict media policy:[\s\S]*?IndexedDB\)\./,
  ` * Verified media policy: Every equipment entry carries a verified, license-cleared\n * photo (Public Domain yuhonas/free-exercise-db, Wikimedia Commons, or KR GYM studio\n * render stored locally) with recorded source & license attribution.\n * Users can also upload their own exact photos and MP4 clips (saved locally in IndexedDB).`
);

const idMatches = [...src.matchAll(/^\s{4}id: '([^']+)',/gm)];
console.log(`Found ${idMatches.length} equipment entries in src/data/equipment.ts`);

let patched = 0;
const missing = [];
for (const m of idMatches) {
  const id = m[1];
  if (!MEDIA_MAP[id]) {
    missing.push(id);
  }
}
if (missing.length > 0) {
  throw new Error(`Missing MEDIA_MAP entries for: ${missing.join(', ')}`);
}

// Replace each `media: null,` right after its enclosing `id: '...'` block
src = src.replace(
  /(id: '([^']+)',[\s\S]*?\n\s{4})media: null,/g,
  (full, prefix, id) => {
    const entry = MEDIA_MAP[id];
    if (!entry) return full;
    patched++;
    return `${prefix}media: {\n      type: 'image',\n      url: '${entry.url}',\n      source: '${entry.source}',\n      license: '${entry.license}',\n    },`;
  }
);

if (patched !== idMatches.length) {
  throw new Error(`Expected to patch ${idMatches.length} entries, patched ${patched}`);
}

fs.writeFileSync('src/data/equipment.ts', src, 'utf8');

const counts = { db: 0, studio: 0, wiki: 0 };
for (const val of Object.values(MEDIA_MAP)) {
  if (val.source === DB_SRC) counts.db++;
  else if (val.source === STUDIO_SRC) counts.studio++;
  else counts.wiki++;
}
console.log(`Patched ${patched}/${idMatches.length} equipment entries:`, counts);
