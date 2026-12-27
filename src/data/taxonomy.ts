import type { EquipmentGroupId, Lang } from '../types';

export interface BilingualLabel {
  en: string;
  ar: string;
}

export const EXERCISE_IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export const EXERCISE_DATASET_META = {
  name: 'free-exercise-db',
  repoUrl: 'https://github.com/yuhonas/free-exercise-db',
  license: 'Public Domain (Unlicense)',
};

export function resolveExerciseImageUrl(src: string): string {
  if (!src) return '';
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('/')) {
    return src;
  }
  return `${EXERCISE_IMAGE_BASE}${src}`;
}

export const MUSCLE_LABELS: Record<string, BilingualLabel> = {
  abdominals: { en: 'Abdominals', ar: 'البطن' },
  abductors: { en: 'Abductors', ar: 'الخارجي (الأرداف الجانبية)' },
  adductors: { en: 'Adductors', ar: 'الضامة (الفخذ الداخلي)' },
  biceps: { en: 'Biceps', ar: 'البايسبس' },
  calves: { en: 'Calves', ar: 'السمانة' },
  chest: { en: 'Chest', ar: 'الصدر' },
  forearms: { en: 'Forearms', ar: 'السواعد' },
  glutes: { en: 'Glutes', ar: 'الأرداف' },
  hamstrings: { en: 'Hamstrings', ar: 'خلفية الفخذ' },
  lats: { en: 'Lats', ar: 'المجنص (الظهر العريض)' },
  'lower back': { en: 'Lower back', ar: 'القطنية (أسفل الظهر)' },
  'middle back': { en: 'Middle back', ar: 'وسط الظهر' },
  neck: { en: 'Neck', ar: 'الرقبة' },
  quadriceps: { en: 'Quadriceps', ar: 'أمامية الفخذ' },
  shoulders: { en: 'Shoulders', ar: 'الأكتاف' },
  traps: { en: 'Traps', ar: 'الترابيس' },
  triceps: { en: 'Triceps', ar: 'الترايسبس' },
};

export const EQUIPMENT_FILTER_LABELS: Record<string, BilingualLabel> = {
  barbell: { en: 'Barbell', ar: 'بار' },
  dumbbell: { en: 'Dumbbell', ar: 'دمبل' },
  machine: { en: 'Machine', ar: 'جهاز' },
  cable: { en: 'Cable', ar: 'كابل' },
  'body only': { en: 'Bodyweight', ar: 'وزن الجسم' },
  'e-z curl bar': { en: 'EZ Curl Bar', ar: 'بار زجزاج' },
  kettlebells: { en: 'Kettlebell', ar: 'كيتل بل' },
  bands: { en: 'Bands', ar: 'أستك مقاومة' },
  'medicine ball': { en: 'Medicine Ball', ar: 'كرة طبية' },
  'exercise ball': { en: 'Exercise Ball', ar: 'كرة سويسرية' },
  'foam roll': { en: 'Foam Roller', ar: 'فوم رولر' },
  other: { en: 'Other / Accessory', ar: 'أدوات أخرى' },
};

export const LEVEL_LABELS: Record<string, BilingualLabel> = {
  beginner: { en: 'Beginner', ar: 'مبتدئ' },
  intermediate: { en: 'Intermediate', ar: 'متوسط' },
  expert: { en: 'Expert', ar: 'متقدم' },
};

export const CATEGORY_LABELS: Record<string, BilingualLabel> = {
  strength: { en: 'Strength', ar: 'قوة وحديد' },
  cardio: { en: 'Cardio', ar: 'كارديو' },
  stretching: { en: 'Stretching', ar: 'إطالات' },
  plyometrics: { en: 'Plyometrics', ar: 'بلايومتريك (قفز)' },
  powerlifting: { en: 'Powerlifting', ar: 'باورليفتنج' },
  'olympic weightlifting': { en: 'Olympic Lifting', ar: 'رفع أثقال أولمبي' },
  strongman: { en: 'Strongman', ar: 'سترونج مان' },
};

export const FORCE_LABELS: Record<string, BilingualLabel> = {
  push: { en: 'Push', ar: 'دفع' },
  pull: { en: 'Pull', ar: 'سحب' },
  static: { en: 'Static', ar: 'ثبات' },
};

export const MECHANIC_LABELS: Record<string, BilingualLabel> = {
  compound: { en: 'Compound', ar: 'مركب' },
  isolation: { en: 'Isolation', ar: 'عزل' },
};

export const EQUIPMENT_GROUPS: { id: EquipmentGroupId; en: string; ar: string }[] = [
  { id: 'chest', en: 'Chest', ar: 'الصدر' },
  { id: 'back', en: 'Back', ar: 'الظهر' },
  { id: 'legs', en: 'Legs & Glutes', ar: 'الأرجل والأرداف' },
  { id: 'shoulders', en: 'Shoulders', ar: 'الأكتاف' },
  { id: 'arms', en: 'Arms', ar: 'الذراعين' },
  { id: 'core', en: 'Core', ar: 'البطن والجذع' },
  { id: 'plate_loaded', en: 'Plate-Loaded', ar: 'أجهزة الطارات الحرة' },
  { id: 'cable_attachments', en: 'Cable Attachments', ar: 'مقابض وملحقات الكابل' },
  { id: 'specialty_bars', en: 'Specialty Bars', ar: 'البارات المتخصصة' },
  { id: 'free_weights', en: 'Free Weights', ar: 'الأوزان الحرة' },
  { id: 'benches_racks', en: 'Benches & Racks', ar: 'البنشات والحوامل' },
  { id: 'cardio', en: 'Cardio', ar: 'الكارديو' },
  { id: 'functional_recovery', en: 'Functional & Recovery', ar: 'الوظيفي والاستشفاء' },
];

// Preserved exact order from KR_GYM_0e387d71.html so saved kr-diet localStorage data stays compatible
export const MEAL_TYPES: BilingualLabel[] = [
  { en: 'Breakfast', ar: 'فطار' },
  { en: 'Lunch', ar: 'غداء' },
  { en: 'Dinner', ar: 'عشاء' },
  { en: 'Snack', ar: 'سناك' },
  { en: 'Pre-workout', ar: 'قبل التمرين' },
  { en: 'Post-workout', ar: 'بعد التمرين' },
];

export const NUTRIENTS: BilingualLabel[] = [
  { en: 'Calories', ar: 'السعرات' },
  { en: 'Protein (g)', ar: 'بروتين (جم)' },
  { en: 'Carbs (g)', ar: 'كارب (جم)' },
  { en: 'Fats (g)', ar: 'دهون (جم)' },
];

// Preserved exact order from KR_GYM_0e387d71.html so saved kr-plan localStorage data stays compatible
export const SPLIT_TYPES: BilingualLabel[] = [
  { en: 'Rest', ar: 'راحة' },
  { en: 'Push', ar: 'دفع' },
  { en: 'Pull', ar: 'سحب' },
  { en: 'Legs', ar: 'أرجل' },
  { en: 'Upper', ar: 'علوي' },
  { en: 'Lower', ar: 'سفلي' },
  { en: 'Full body', ar: 'جسم كامل' },
  { en: 'Chest', ar: 'صدر' },
  { en: 'Back', ar: 'ظهر' },
  { en: 'Shoulders', ar: 'أكتاف' },
  { en: 'Arms', ar: 'ذراعين' },
  { en: 'Core', ar: 'بطن' },
  { en: 'Cardio', ar: 'كارديو' },
];

export const DAYS_OF_WEEK: BilingualLabel[] = [
  { en: 'Saturday', ar: 'السبت' },
  { en: 'Sunday', ar: 'الأحد' },
  { en: 'Monday', ar: 'الاثنين' },
  { en: 'Tuesday', ar: 'الثلاثاء' },
  { en: 'Wednesday', ar: 'الأربعاء' },
  { en: 'Thursday', ar: 'الخميس' },
  { en: 'Friday', ar: 'الجمعة' },
];

export const SPLIT_PRESETS: Record<number, number[]> = {
  3: [1, 0, 2, 0, 3, 0, 0],
  4: [4, 5, 0, 4, 5, 0, 0],
  5: [1, 2, 3, 0, 4, 5, 0],
  6: [1, 2, 3, 1, 2, 3, 0],
};

export function labelOf(map: Record<string, BilingualLabel>, key: string | null | undefined, lang: Lang): string {
  if (!key) return '';
  const entry = map[key.toLowerCase()];
  if (!entry) return key;
  return lang === 'ar' ? entry.ar : entry.en;
}
