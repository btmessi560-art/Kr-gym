import type { DietState, EquipmentItem, ExerciseItem, Lang, PlanState } from '../types';
import { EQUIPMENT_FILTER_LABELS, MUSCLE_LABELS, labelOf } from '../data/taxonomy';

/**
 * Normalizes Arabic & English text for forgiving bilingual search.
 * Strips Arabic diacritics (tashkeel), unifies alef forms, ya/alef maqsura, and ta marbuta.
 */
export function normalizeSearchText(text: string): string {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ExerciseFilterCriteria {
  query?: string;
  muscle?: string;
  equipment?: string;
  level?: string;
  category?: string;
}

export function filterExercises(
  exercises: ExerciseItem[],
  criteria: ExerciseFilterCriteria
): ExerciseItem[] {
  const q = normalizeSearchText(criteria.query || '');
  const muscle = criteria.muscle || '';
  const equipment = criteria.equipment || '';
  const level = criteria.level || '';
  const category = criteria.category || '';

  return exercises.filter((ex) => {
    if (muscle && !ex.primaryMuscles.includes(muscle) && !ex.secondaryMuscles.includes(muscle)) {
      return false;
    }
    if (equipment && ex.equipment !== equipment) return false;
    if (level && ex.level !== level) return false;
    if (category && ex.category !== category) return false;

    if (!q) return true;
    const haystack = normalizeSearchText(
      [
        ex.en,
        ex.ar,
        ex.equipment,
        ex.category,
        ex.level,
        ...ex.primaryMuscles,
        ...ex.secondaryMuscles,
      ].join(' ')
    );
    return haystack.includes(q);
  });
}

export function filterEquipment(
  items: EquipmentItem[],
  query: string,
  groupId: string
): EquipmentItem[] {
  const q = normalizeSearchText(query);
  return items.filter((item) => {
    if (groupId && groupId !== 'all' && item.groupId !== groupId) return false;
    if (!q) return true;
    const haystack = normalizeSearchText(
      [
        item.en,
        item.ar,
        ...item.altNamesEn,
        ...item.altNamesAr,
        item.purposeEn,
        item.purposeAr,
        ...item.primaryMuscles,
      ].join(' ')
    );
    return haystack.includes(q);
  });
}

/**
 * Finds real exercises in the free-exercise-db catalog matching an EquipmentItem.
 */
export function getExercisesForEquipment(
  item: EquipmentItem,
  exercises: ExerciseItem[],
  limit = 16
): ExerciseItem[] {
  const eqSet = new Set((item.match.equipment || []).map((e) => e.toLowerCase()));
  const kwList = (item.match.keywords || []).map((k) => k.toLowerCase());
  const mSet = new Set((item.match.muscles || []).map((m) => m.toLowerCase()));

  const scored: { ex: ExerciseItem; score: number }[] = [];

  for (const ex of exercises) {
    let score = 0;
    const exEq = ex.equipment.toLowerCase();
    const exName = ex.en.toLowerCase();
    const eqMatched = eqSet.size === 0 || eqSet.has(exEq);
    const muscleMatched =
      mSet.size === 0 || ex.primaryMuscles.some((m) => mSet.has(m.toLowerCase()));

    if (eqSet.size > 0 && eqSet.has(exEq)) score += 3;
    if (mSet.size > 0 && ex.primaryMuscles.some((m) => mSet.has(m.toLowerCase()))) score += 3;
    if (mSet.size > 0 && ex.secondaryMuscles.some((m) => mSet.has(m.toLowerCase()))) score += 1;

    for (const kw of kwList) {
      if (exName.includes(kw)) score += 5;
    }

    // Require strong relevance so we never show unrelated exercises
    if (kwList.length > 0) {
      if (score >= 5 || (eqMatched && muscleMatched && score >= 6)) {
        scored.push({ ex, score });
      }
    } else if (eqMatched && muscleMatched && score >= 3) {
      scored.push({ ex, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || (b.ex.images.length ? 1 : 0) - (a.ex.images.length ? 1 : 0))
    .slice(0, limit)
    .map((x) => x.ex);
}

/**
 * Links an ExerciseItem back to relevant EquipmentItem entries.
 */
export function getEquipmentForExercise(
  ex: ExerciseItem,
  equipmentCatalog: EquipmentItem[],
  limit = 6
): EquipmentItem[] {
  const exEq = ex.equipment.toLowerCase();
  const exName = ex.en.toLowerCase();
  const exPrim = new Set(ex.primaryMuscles.map((m) => m.toLowerCase()));

  const scored: { item: EquipmentItem; score: number }[] = [];

  for (const item of equipmentCatalog) {
    let score = 0;
    const eqList = (item.match.equipment || []).map((e) => e.toLowerCase());
    const kwList = (item.match.keywords || []).map((k) => k.toLowerCase());
    const mList = (item.match.muscles || []).map((m) => m.toLowerCase());

    if (eqList.includes(exEq)) score += 4;
    for (const m of mList) {
      if (exPrim.has(m)) score += 3;
    }
    for (const kw of kwList) {
      if (exName.includes(kw)) score += 5;
    }

    if (score >= 4) {
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.item);
}

export function calculateDietTotals(diet: DietState): [number, number, number, number] {
  const totals: [number, number, number, number] = [0, 0, 0, 0];
  for (const meal of diet.m) {
    for (let i = 0; i < 4; i++) {
      totals[i] += Number(meal.v[i]) || 0;
    }
  }
  return totals.map((val) => Math.round(val * 10) / 10) as [number, number, number, number];
}

export function calculatePlanProgress(plan: PlanState): {
  activeDays: number;
  completedDays: number;
  percent: number;
} {
  const activeDays = plan.d.filter((x) => x > 0).length;
  const completedDays = plan.d.filter((x, i) => x > 0 && Boolean(plan.ok[i])).length;
  const percent = activeDays > 0 ? Math.round((completedDays / activeDays) * 100) : 0;
  return { activeDays, completedDays, percent };
}

/**
 * Validates that every AI-recommended ID actually exists in our verified libraries.
 */
export function filterVerifiedIds<T extends { id: string }>(
  ids: string[] | undefined,
  catalog: T[]
): T[] {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const map = new Map(catalog.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const out: T[] = [];
  for (const id of ids) {
    const clean = String(id || '').trim();
    if (!clean || seen.has(clean)) continue;
    const found = map.get(clean);
    if (found) {
      seen.add(clean);
      out.push(found);
    }
  }
  return out;
}

/**
 * Generates a concise, natural description of what an exercise is and its main benefit
 * strictly from its real catalog metadata (primary/secondary muscles, category, mechanic, force).
 */
export function getExerciseBenefit(ex: ExerciseItem, lang: Lang): string {
  const prim = ex.primaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join(lang === 'ar' ? ' و' : ' & ');
  const sec = ex.secondaryMuscles.slice(0, 2).map((m) => labelOf(MUSCLE_LABELS, m, lang)).join(lang === 'ar' ? ' و' : ' & ');
  const eq = labelOf(EQUIPMENT_FILTER_LABELS, ex.equipment, lang);
  const cat = ex.category;
  const isCompound = ex.mechanic === 'compound';
  const isIsolation = ex.mechanic === 'isolation';
  const isPush = ex.force === 'push';
  const isPull = ex.force === 'pull';

  if (lang === 'ar') {
    if (cat === 'stretching') {
      return `تمرين إطالة ومرونة يركّز على ${prim || 'الجسم'} لزيادة المدى الحركي وتقليل الشد والتيبّس العضلي بعد التمرين أو في الإحماء.`;
    }
    if (cat === 'cardio') {
      return `تمرين كارديو يرفع اللياقة القلبية والتنفسية وحرق السعرات مع تشغيل ${prim || 'عضلات الجسم بالكامل'}${sec ? ` ومساعدة ${sec}` : ''}.`;
    }
    if (cat === 'plyometrics') {
      return `تمرين انفجاري (بلايومتريك) لتطوير القوة السريعة والرشاقة وتفجير الأداء الرياضي مع تركيز على ${prim || 'الجسم'}${sec ? ` و${sec}` : ''}.`;
    }
    const typeLabel = isCompound
      ? isPush
        ? 'تمرين دفع مركب'
        : isPull
          ? 'تمرين سحب مركب'
          : 'تمرين مركب'
      : isIsolation
        ? 'تمرين عزل'
        : 'تمرين قوة';
    const eqPhrase = ex.equipment === 'body only' ? 'بوزن الجسم' : `باستخدام ${eq}`;
    const goalPhrase = isCompound
      ? 'يبني القوة والحجم العضلي بكفاءة عالية'
      : 'يعزل العضلة بدقة لتحسين الشكل والتفاصيل العضلية';
    const secPhrase = sec ? ` ويشغّل معها ${sec}` : '';
    return `${typeLabel} ${eqPhrase} يستهدف ${prim || 'العضلات المستهدفة'}${secPhrase}، و${goalPhrase}.`;
  }

  if (cat === 'stretching') {
    return `Mobility and stretching drill targeting the ${prim || 'body'} to improve range of motion and relieve muscle tightness.`;
  }
  if (cat === 'cardio') {
    return `Cardio movement that boosts heart-lung endurance and calorie burn while engaging ${prim || 'the full body'}${sec ? ` and ${sec}` : ''}.`;
  }
  if (cat === 'plyometrics') {
    return `Explosive plyometric drill designed to build power, speed, and athleticism focusing on ${prim || 'the body'}${sec ? ` and ${sec}` : ''}.`;
  }
  const enType = isCompound
    ? isPush
      ? 'Compound push exercise'
      : isPull
        ? 'Compound pull exercise'
        : 'Compound exercise'
    : isIsolation
      ? 'Isolation exercise'
      : 'Strength exercise';
  const enEq = ex.equipment === 'body only' ? 'using bodyweight' : `with ${eq}`;
  const enGoal = isCompound
    ? 'great for building overall strength and muscle mass'
    : 'focused on shaping and strengthening the target muscle with precision';
  const enSec = sec ? ` (with ${sec} assisting)` : '';
  return `${enType} ${enEq} targeting ${prim || 'key muscles'}${enSec} — ${enGoal}.`;
}

