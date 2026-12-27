import type { CoachMessage, DietState, Lang, PlanState, UserFitnessProfile } from '../types';
import { SPLIT_PRESETS } from '../data/taxonomy';

// Exact legacy keys preserved from KR_GYM_0e387d71.html
export const STORAGE_KEYS = {
  lang: 'kr-lang',
  diet: 'kr-diet',
  plan: 'kr-plan',
  coachHistory: 'kr-coach-history',
  coachProfile: 'kr-coach-profile',
} as const;

export function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSave<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Legacy kr-lang stored 0 = Arabic (default), 1 = English.
 * Preserve reading & writing numeric 0/1 so original HTML data carries straight over.
 */
export function loadLang(): Lang {
  const stored = safeLoad<number | string>(STORAGE_KEYS.lang, 0);
  if (stored === 1 || stored === 'en') return 'en';
  return 'ar';
}

export function saveLang(lang: Lang): void {
  safeSave(STORAGE_KEYS.lang, lang === 'en' ? 1 : 0);
}

export function loadDiet(): DietState {
  const data = safeLoad<Partial<DietState>>(STORAGE_KEYS.diet, {});
  const meals = Array.isArray(data?.m)
    ? data.m.filter((m) => m && typeof m.n === 'string' && Array.isArray(m.v)).map((m) => ({
        t: Number.isFinite(Number(m.t)) ? Math.min(5, Math.max(0, Number(m.t))) : 0,
        n: m.n,
        v: [m.v[0] ?? '', m.v[1] ?? '', m.v[2] ?? '', m.v[3] ?? ''] as [
          string | number,
          string | number,
          string | number,
          string | number,
        ],
      }))
    : [];
  const water = Number.isFinite(Number(data?.w)) ? Math.max(0, Number(data.w)) : 0;
  return { m: meals, w: water };
}

export function saveDiet(diet: DietState): void {
  safeSave(STORAGE_KEYS.diet, diet);
}

export function loadPlan(): PlanState {
  const data = safeLoad<Partial<PlanState>>(STORAGE_KEYS.plan, {});
  const fallbackD = SPLIT_PRESETS[3].slice();
  const d =
    Array.isArray(data?.d) && data.d.length === 7
      ? data.d.map((val) => (Number.isFinite(Number(val)) ? Math.min(12, Math.max(0, Number(val))) : 0))
      : fallbackD;
  const ok =
    Array.isArray(data?.ok) && data.ok.length > 0
      ? Array.from({ length: 7 }, (_, i) => Boolean(data.ok?.[i]))
      : Array(7).fill(false);
  const n = Number.isFinite(Number(data?.n)) ? Number(data.n) : d.filter((x) => x > 0).length || 3;
  const dayExercises =
    data?.dayExercises && typeof data.dayExercises === 'object' ? data.dayExercises : undefined;
  return { n, d, ok, dayExercises };
}

export function savePlan(plan: PlanState): void {
  safeSave(STORAGE_KEYS.plan, plan);
}

export function loadCoachHistory(): CoachMessage[] {
  const list = safeLoad<CoachMessage[]>(STORAGE_KEYS.coachHistory, []);
  return Array.isArray(list) ? list.slice(-40) : [];
}

export function saveCoachHistory(messages: CoachMessage[]): void {
  safeSave(STORAGE_KEYS.coachHistory, messages.slice(-40));
}

export function loadCoachProfile(): UserFitnessProfile {
  return safeLoad<UserFitnessProfile>(STORAGE_KEYS.coachProfile, {});
}

export function saveCoachProfile(profile: UserFitnessProfile): void {
  safeSave(STORAGE_KEYS.coachProfile, profile);
}
