export type Lang = 'ar' | 'en';

export type AppTab = 'home' | 'exercises' | 'equipment' | 'diet' | 'plan' | 'coach';

export interface ExerciseItem {
  id: string;
  en: string;
  ar: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  category: string;
  instructionsEn: string[];
  instructionsAr: string[];
  mistakeEn: string;
  mistakeAr: string;
  setsEn: string;
  setsAr: string;
  images: string[];
  source: string;
  license: string;
}

export type EquipmentGroupId =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'plate_loaded'
  | 'cable_attachments'
  | 'specialty_bars'
  | 'free_weights'
  | 'benches_racks'
  | 'cardio'
  | 'functional_recovery';

export interface VerifiedMedia {
  url: string;
  type: 'image' | 'video';
  source: string;
  license: string;
}

export interface EquipmentItem {
  id: string;
  groupId: EquipmentGroupId;
  en: string;
  ar: string;
  altNamesEn: string[];
  altNamesAr: string[];
  purposeEn: string;
  purposeAr: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  adjustEn: string;
  adjustAr: string;
  safetyEn: string;
  safetyAr: string;
  media: VerifiedMedia | null;
  match: {
    equipment?: string[];
    keywords?: string[];
    muscles?: string[];
  };
}

export interface MealEntry {
  t: number; // meal type index matching original html (0..5)
  n: string; // meal name
  v: [string | number, string | number, string | number, string | number]; // kcal, protein, carbs, fats
}

export interface DietState {
  m: MealEntry[];
  w: number; // number of 250ml glasses
}

export interface CoachPlanExercise {
  id: string;
  name: string;
  sets?: string;
}

export interface PlanState {
  n: number;
  d: number[]; // length 7, Sat..Fri, value = workout split index 0..12
  ok: boolean[]; // length 7
  dayExercises?: Record<number, CoachPlanExercise[]>; // optional attached exercises from Coach or Library
}

export interface UserFitnessProfile {
  goal?: string;
  age?: string;
  weight?: string;
  height?: string;
  experience?: string;
  injuries?: string;
  daysPerWeek?: string;
  equipment?: string;
}

export interface CoachWeekProposal {
  daysPerWeek: number;
  schedule: number[]; // length 7 (Sat..Fri)
  dayExercises?: Record<string, { id: string; sets: string }[]>;
  summary: string;
}

export interface CoachMealProposal {
  meals: {
    typeIndex: number;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  }[];
  summary: string;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedExercises?: { id: string; name: string }[];
  recommendedEquipment?: { id: string; name: string }[];
  weekProposal?: CoachWeekProposal | null;
  dietProposal?: CoachMealProposal | null;
  safetyAlert?: boolean;
  appliedWeek?: boolean;
  appliedDiet?: boolean;
  isError?: boolean;
  createdAt: number;
}

export interface CustomMediaRecord {
  key: string; // e.g. 'ex:Barbell_Bench_Press' or 'eq:flat-barbell-bench'
  mimeType: string;
  kind: 'image' | 'video';
  fileName: string;
  blob: Blob;
  updatedAt: number;
}
