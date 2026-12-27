import { useEffect, useState } from 'react';
import { CalendarPlus, Wrench, X } from 'lucide-react';
import type { EquipmentItem, ExerciseItem, Lang } from '../types';
import {
  CATEGORY_LABELS,
  DAYS_OF_WEEK,
  EQUIPMENT_FILTER_LABELS,
  LEVEL_LABELS,
  MUSCLE_LABELS,
  labelOf,
  resolveExerciseImageUrl,
} from '../data/taxonomy';
import { MediaViewer } from './MediaViewer';

interface ExerciseModalProps {
  exercise: ExerciseItem | null;
  relatedEquipment: EquipmentItem[];
  lang: Lang;
  onClose: () => void;
  onOpenEquipment: (equipmentId: string) => void;
  onAddToDay: (dayIndex: number, exercise: ExerciseItem) => void;
}

export function ExerciseModal({
  exercise,
  relatedEquipment,
  lang,
  onClose,
  onOpenEquipment,
  onAddToDay,
}: ExerciseModalProps) {
  const isAr = lang === 'ar';
  const [selectedDay, setSelectedDay] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setAddedFeedback(false);
  }, [exercise?.id]);

  useEffect(() => {
    if (!exercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const imageUrls = exercise.images.map(resolveExerciseImageUrl);
  const title = isAr ? exercise.ar : exercise.en;
  const altTitle = isAr ? exercise.en : exercise.ar;
  const instructions = isAr ? exercise.instructionsAr : exercise.instructionsEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kr-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#0e0e13] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id="exercise-modal-title" className="text-xl font-black text-white sm:text-2xl">
              {title}
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              {altTitle} · {labelOf(EQUIPMENT_FILTER_LABELS, exercise.equipment, lang)} ·{' '}
              {labelOf(LEVEL_LABELS, exercise.level, lang)} ·{' '}
              {labelOf(CATEGORY_LABELS, exercise.category, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="kr-btn inline-flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <MediaViewer
          mediaKey={`ex:${exercise.id}`}
          images={imageUrls}
          alt={title}
          lang={lang}
          source={exercise.source}
          license={exercise.license}
          allowUpload
          autoPlay
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <h4 className="text-sm font-bold text-[#ff1a2c]">
              {isAr ? 'العضلات الأساسية' : 'Primary muscles'}
            </h4>
            <p className="mt-1 text-sm text-zinc-200">
              {exercise.primaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join('، ')}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#ff1a2c]">
              {isAr ? 'العضلات المساعدة' : 'Secondary muscles'}
            </h4>
            <p className="mt-1 text-sm text-zinc-200">
              {exercise.secondaryMuscles.length > 0
                ? exercise.secondaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join('، ')
                : isAr
                  ? 'لا توجد عضلات ثانوية بارزة'
                  : 'Minimal secondary involvement'}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <h4 className="text-sm font-bold text-[#ff1a2c]">
            {isAr ? 'المجموعات والتكرارات المقترحة' : 'Suggested sets and reps'}
          </h4>
          <p className="mt-1 text-sm font-semibold text-white tabular-nums">
            {isAr ? exercise.setsAr : exercise.setsEn}
          </p>
        </div>

        <div className="mt-5">
          <h4 className="text-sm font-bold text-[#ff1a2c]">
            {isAr ? 'طريقة الأداء خطوة بخطوة' : 'Step-by-step instructions'}
          </h4>
          <ol className="mt-2 list-decimal space-y-2 ps-5 text-sm leading-relaxed text-zinc-200">
            {instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="mt-5 rounded-xl border border-red-500/25 bg-red-950/25 p-4">
          <h4 className="text-sm font-bold text-red-300">
            {isAr ? 'أخطاء شائعة يجب تجنبها' : 'Common mistakes to avoid'}
          </h4>
          <p className="mt-1 text-sm text-zinc-200">
            {isAr ? exercise.mistakeAr : exercise.mistakeEn}
          </p>
        </div>

        {relatedEquipment.length > 0 && (
          <div className="mt-5">
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#ff1a2c]">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? 'الأجهزة والأدوات المرتبطة' : 'Related gym equipment'}</span>
            </h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {relatedEquipment.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenEquipment(item.id)}
                  className="kr-btn min-h-[40px] px-3 text-xs"
                >
                  {isAr ? item.ar : item.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick add to weekly planner */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="add-ex-day" className="text-sm font-bold text-white whitespace-nowrap">
              {isAr ? 'أضف إلى يوم:' : 'Add to day:'}
            </label>
            <select
              id="add-ex-day"
              value={selectedDay}
              onChange={(e) => setSelectedDay(Number(e.target.value))}
              className="kr-control min-h-[44px] flex-1 px-3 text-sm"
            >
              {DAYS_OF_WEEK.map((d, i) => (
                <option key={d.en} value={i}>
                  {isAr ? d.ar : d.en}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                onAddToDay(selectedDay, exercise);
                setAddedFeedback(true);
              }}
              className="kr-btn kr-btn-gold inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm whitespace-nowrap"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>
                {addedFeedback
                  ? isAr
                    ? 'تمت الإضافة لجدولك ✓'
                    : 'Added to planner ✓'
                  : isAr
                    ? 'أضف لجدول الأسبوع'
                    : 'Add to my week'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
