import { useEffect } from 'react';
import { Dumbbell, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import type { EquipmentItem, ExerciseItem, Lang } from '../types';
import { EQUIPMENT_GROUPS, MUSCLE_LABELS, labelOf, resolveExerciseImageUrl } from '../data/taxonomy';
import { MediaViewer } from './MediaViewer';

interface EquipmentModalProps {
  item: EquipmentItem | null;
  relatedExercises: ExerciseItem[];
  lang: Lang;
  onClose: () => void;
  onOpenExercise: (exerciseId: string) => void;
  onMediaChanged?: () => void;
}

export function EquipmentModal({
  item,
  relatedExercises,
  lang,
  onClose,
  onOpenExercise,
  onMediaChanged,
}: EquipmentModalProps) {
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const groupLabel = EQUIPMENT_GROUPS.find((g) => g.id === item.groupId);
  const title = isAr ? item.ar : item.en;
  const altTitle = isAr ? item.en : item.ar;
  const altNames = isAr ? item.altNamesAr : item.altNamesEn;
  const mediaImages = item.media?.type === 'image' ? [item.media.url] : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kr-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-[#0e0e13] p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 id="equipment-modal-title" className="text-xl font-black text-white sm:text-2xl">
              {title}
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              {altTitle}
              {groupLabel ? ` · ${isAr ? groupLabel.ar : groupLabel.en}` : ''}
            </p>
            {altNames.length > 0 && (
              <p className="mt-0.5 text-xs text-zinc-400">
                {isAr ? 'أسماء بديلة:' : 'Also known as:'} {altNames.join(' · ')}
              </p>
            )}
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
          mediaKey={`eq:${item.id}`}
          images={mediaImages}
          alt={title}
          lang={lang}
          source={item.media?.source}
          license={item.media?.license}
          allowUpload
          onMediaChanged={onMediaChanged}
        />

        <div className="mt-6 space-y-5">
          <div>
            <h4 className="text-sm font-bold text-[#ff1a2c]">
              {isAr ? 'فيمَ يُستخدم هذا الجهاز؟' : 'What is it used for?'}
            </h4>
            <p className="mt-1 text-sm leading-relaxed text-zinc-200">
              {isAr ? item.purposeAr : item.purposeEn}
            </p>
          </div>

          {(item.primaryMuscles.length > 0 || item.secondaryMuscles.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {item.primaryMuscles.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-[#ff1a2c]">
                    {isAr ? 'العضلات الأساسية' : 'Primary muscles trained'}
                  </h4>
                  <p className="mt-1 text-sm text-zinc-200">
                    {item.primaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join('، ')}
                  </p>
                </div>
              )}
              {item.secondaryMuscles.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-[#ff1a2c]">
                    {isAr ? 'العضلات المساعدة' : 'Secondary muscles'}
                  </h4>
                  <p className="mt-1 text-sm text-zinc-200">
                    {item.secondaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join('، ')}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-[#ff1a2c]/30 bg-[#ff1a2c]/8 p-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#ff4d5a]">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? 'طريقة ضبط الجهاز' : 'How to adjust it'}</span>
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
              {isAr ? item.adjustAr : item.adjustEn}
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-[#15151c] p-4">
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#ff1a2c]">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? 'نصائح الأمان' : 'Safety tips'}</span>
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
              {isAr ? item.safetyAr : item.safetyEn}
            </p>
          </div>

          {relatedExercises.length > 0 && (
            <div className="border-t border-white/10 pt-5">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#ff1a2c]">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isAr
                    ? `تمارين مرتبطة بهذا الجهاز (${relatedExercises.length})`
                    : `Exercises using this equipment (${relatedExercises.length})`}
                </span>
              </h4>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {relatedExercises.map((ex) => {
                  const thumb = ex.images[0] ? resolveExerciseImageUrl(ex.images[0]) : null;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => onOpenExercise(ex.id)}
                      className="flex min-h-[56px] items-center gap-3 rounded-xl border border-white/10 bg-[#14141c] p-2 text-start transition-colors hover:border-[#ff1a2c]/70"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={isAr ? ex.ar : ex.en}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-12 w-16 shrink-0 rounded-lg object-cover bg-black"
                        />
                      ) : (
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#07070a] text-[10px] text-zinc-500">
                          {isAr ? 'قريباً' : 'Soon'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {isAr ? ex.ar : ex.en}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          {isAr ? ex.setsAr : ex.setsEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
