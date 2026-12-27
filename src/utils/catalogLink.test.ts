import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { ExerciseItem } from '../types';
import { EQUIPMENT_CATALOG } from '../data/equipment';
import { EXERCISE_IMAGE_BASE, resolveExerciseImageUrl } from '../data/taxonomy';
import {
  calculateDietTotals,
  calculatePlanProgress,
  filterEquipment,
  filterExercises,
  filterVerifiedIds,
  getEquipmentForExercise,
  getExerciseBenefit,
  getExercisesForEquipment,
  normalizeSearchText,
} from './catalogLink';

const exercisesPath = path.resolve('src/data/exercises.catalog.json');
const exercises: ExerciseItem[] = JSON.parse(fs.readFileSync(exercisesPath, 'utf8'));

test('dataset includes 800+ free-exercise-db entries with saved Arabic names and instructions', () => {
  assert.ok(exercises.length >= 800, `Expected 800+ exercises, got ${exercises.length}`);
  const withAr = exercises.filter((e) => e.ar && e.ar.length > 0);
  assert.equal(withAr.length, exercises.length);
  for (const ex of exercises) {
    assert.ok(!/[a-zA-Z]{2,}/.test(ex.ar), `Unexpected English word leaked into ar name for ${ex.id}: ${ex.ar}`);
    assert.ok(!/(مع\s+بقبضة|تخذ\s)/.test(ex.ar), `Awkward phrasing in ${ex.id}: ${ex.ar}`);
    for (const line of ex.instructionsAr) {
      assert.ok(!/^تخذ\s/.test(line), `Instruction typo in ${ex.id}: ${line}`);
    }
  }
  const bench = exercises.find((e) => e.id === 'Barbell_Bench_Press_-_Medium_Grip');
  assert.ok(bench);
  assert.ok(bench.images.length === 2);
  assert.ok(bench.instructionsAr.length >= 3);
  assert.equal(bench.source, 'yuhonas/free-exercise-db');
});

test('every single exercise has at least one verified image and source/license metadata', () => {
  const missing = exercises.filter((e) => !e.images || e.images.length === 0);
  assert.equal(missing.length, 0, `Exercises still missing images: ${missing.map((m) => m.id).join(', ')}`);
  for (const ex of exercises) {
    assert.ok(ex.source && ex.source.length > 0, `Missing source for ${ex.id}`);
    assert.ok(ex.license && ex.license.length > 0, `Missing license for ${ex.id}`);
    for (const img of ex.images) {
      if (img.startsWith('/src/')) {
        assert.ok(fs.existsSync(path.resolve(img.slice(1))), `Missing asset file ${img} for ${ex.id}`);
      } else if (img.startsWith('/')) {
        assert.ok(fs.existsSync(path.resolve('public', img.slice(1))), `Missing public file ${img} for ${ex.id}`);
      }
    }
  }
});

test('resolveExerciseImageUrl resolves relative, local, and external URLs accurately', () => {
  assert.equal(
    resolveExerciseImageUrl('Barbell_Squat/0.jpg'),
    `${EXERCISE_IMAGE_BASE}Barbell_Squat/0.jpg`
  );
  assert.equal(resolveExerciseImageUrl('/exercises-extra/Burpees_0.jpg'), '/exercises-extra/Burpees_0.jpg');
  assert.equal(resolveExerciseImageUrl('/src/assets/images/demo.jpg'), '/src/assets/images/demo.jpg');
  assert.equal(resolveExerciseImageUrl('https://example.org/a.jpg'), 'https://example.org/a.jpg');
});

test('equipment catalog covers expanded groups with verified photos, source, and license', () => {
  assert.ok(EQUIPMENT_CATALOG.length >= 65, `Expected expanded catalog, got ${EQUIPMENT_CATALOG.length}`);
  const groups = new Set(EQUIPMENT_CATALOG.map((item) => item.groupId));
  assert.ok(groups.has('plate_loaded'));
  assert.ok(groups.has('cable_attachments'));
  assert.ok(groups.has('specialty_bars'));
  assert.ok(groups.has('cardio'));
  assert.ok(groups.has('functional_recovery'));
  // Every single equipment item must have a verified photo + attribution
  for (const item of EQUIPMENT_CATALOG) {
    assert.ok(item.media, `Missing media for equipment ${item.id}`);
    assert.ok(item.media.url && item.media.url.length > 0, `Missing media url for ${item.id}`);
    assert.ok(item.media.source && item.media.source.length > 0, `Missing media source for ${item.id}`);
    assert.ok(item.media.license && item.media.license.length > 0, `Missing media license for ${item.id}`);
    if (item.media.url.startsWith('/src/')) {
      assert.ok(fs.existsSync(path.resolve(item.media.url.slice(1))), `Missing asset file ${item.media.url} for ${item.id}`);
    } else if (item.media.url.startsWith('/')) {
      assert.ok(fs.existsSync(path.resolve('public', item.media.url.slice(1))), `Missing public file ${item.media.url} for ${item.id}`);
    }
  }
});

test('normalizeSearchText handles Arabic diacritics, alef forms, ya, and ta marbuta', () => {
  assert.equal(normalizeSearchText('أَمَامِيّة'), normalizeSearchText('اماميه'));
  assert.equal(normalizeSearchText('مَشَايَة'), normalizeSearchText('مشايه'));
  assert.equal(normalizeSearchText('  Bench   PRESS '), 'bench press');
});

test('filterExercises filters by Arabic query, muscle, equipment, and level', () => {
  const chestBarbell = filterExercises(exercises, { muscle: 'chest', equipment: 'barbell', level: 'intermediate' });
  assert.ok(chestBarbell.length > 0);
  assert.ok(chestBarbell.every((e) => e.equipment === 'barbell' && e.level === 'intermediate'));

  const arabicMatch = filterExercises(exercises, { query: 'بنش برس' });
  assert.ok(arabicMatch.some((e) => e.id === 'Barbell_Bench_Press_-_Medium_Grip'));
});

test('filterEquipment matches English, Arabic, and alternative names', () => {
  const byAlt = filterEquipment(EQUIPMENT_CATALOG, 'باتر فلاي', 'all');
  assert.ok(byAlt.some((i) => i.id === 'pec-deck'));
  const byGroup = filterEquipment(EQUIPMENT_CATALOG, '', 'cable_attachments');
  assert.ok(byGroup.length >= 8);
  assert.ok(byGroup.every((i) => i.groupId === 'cable_attachments'));
});

test('bidirectional Exercise <-> Equipment linking returns relevant matches', () => {
  const legExt = EQUIPMENT_CATALOG.find((i) => i.id === 'leg-extension')!;
  const matchedExercises = getExercisesForEquipment(legExt, exercises, 8);
  assert.ok(matchedExercises.length > 0);
  assert.ok(matchedExercises.some((e) => e.en.toLowerCase().includes('leg extension')));

  const benchEx = exercises.find((e) => e.id === 'Barbell_Bench_Press_-_Medium_Grip')!;
  const matchedEquipment = getEquipmentForExercise(benchEx, EQUIPMENT_CATALOG, 6);
  assert.ok(matchedEquipment.length > 0);
  assert.ok(matchedEquipment.some((i) => i.id === 'flat-barbell-bench'));
});

test('diet totals and weekly planner progress calculations match legacy rules', () => {
  const totals = calculateDietTotals({
    m: [
      { t: 0, n: 'Eggs', v: [320, 24.5, 2, 22] },
      { t: 1, n: 'Chicken & rice', v: ['550', '42', '60', '10.2'] },
    ],
    w: 4,
  });
  assert.deepEqual(totals, [870, 66.5, 62, 32.2]);

  const progress = calculatePlanProgress({
    n: 3,
    d: [1, 0, 2, 0, 3, 0, 0],
    ok: [true, false, true, false, false, false, false],
  });
  assert.deepEqual(progress, { activeDays: 3, completedDays: 2, percent: 67 });
});

test('filterVerifiedIds drops hallucinated AI IDs and preserves real library entries', () => {
  const verified = filterVerifiedIds(
    ['Barbell_Squat', 'FAKE_EXERCISE_999', 'Barbell_Squat', 'Hammer_Curls'],
    exercises
  );
  assert.deepEqual(
    verified.map((e) => e.id),
    ['Barbell_Squat', 'Hammer_Curls']
  );
});

test('getExerciseBenefit returns clear bilingual summaries for all exercise categories', () => {
  const bench = exercises.find((e) => e.id === 'Barbell_Bench_Press_-_Medium_Grip')!;
  const arBench = getExerciseBenefit(bench, 'ar');
  const enBench = getExerciseBenefit(bench, 'en');
  assert.ok(arBench.includes('الصدر'));
  assert.ok(enBench.toLowerCase().includes('chest'));

  for (const ex of exercises) {
    assert.ok(getExerciseBenefit(ex, 'ar').length >= 15, `Short Arabic benefit for ${ex.id}`);
    assert.ok(getExerciseBenefit(ex, 'en').length >= 15, `Short English benefit for ${ex.id}`);
  }
});

