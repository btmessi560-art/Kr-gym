import { Trash2 } from 'lucide-react';
import type { Lang, PlanState } from '../types';
import { DAYS_OF_WEEK, SPLIT_PRESETS, SPLIT_TYPES } from '../data/taxonomy';
import { calculatePlanProgress } from '../utils/catalogLink';

interface WeeklyPlannerProps {
  plan: PlanState;
  lang: Lang;
  onChange: (next: PlanState) => void;
  onOpenExercise: (exerciseId: string) => void;
}

export function WeeklyPlanner({ plan, lang, onChange, onOpenExercise }: WeeklyPlannerProps) {
  const isAr = lang === 'ar';
  const { activeDays, completedDays, percent } = calculatePlanProgress(plan);

  const applyPreset = (days: number) => {
    const preset = SPLIT_PRESETS[days];
    if (!preset) return;
    onChange({
      n: days,
      d: preset.slice(),
      ok: Array(7).fill(false),
      dayExercises: plan.dayExercises,
    });
  };

  const resetWeek = () => {
    onChange({
      ...plan,
      ok: Array(7).fill(false),
    });
  };

  const updateDaySplit = (dayIdx: number, splitVal: number) => {
    const nextD = plan.d.slice();
    const nextOk = plan.ok.slice();
    nextD[dayIdx] = splitVal;
    nextOk[dayIdx] = false;
    onChange({
      ...plan,
      n: nextD.filter((x) => x > 0).length,
      d: nextD,
      ok: nextOk,
    });
  };

  const toggleDayDone = (dayIdx: number, checked: boolean) => {
    const nextOk = plan.ok.slice();
    nextOk[dayIdx] = checked;
    onChange({ ...plan, ok: nextOk });
  };

  const removeAttachedExercise = (dayIdx: number, exId: string) => {
    const current = plan.dayExercises?.[dayIdx] || [];
    const nextList = current.filter((e) => e.id !== exId);
    onChange({
      ...plan,
      dayExercises: {
        ...(plan.dayExercises || {}),
        [dayIdx]: nextList,
      },
    });
  };

  return (
    <section aria-labelledby="planner-heading" className="space-y-5">
      <div>
        <h2 id="planner-heading" className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          {isAr ? 'جدول الأسبوع' : 'Weekly Planner'}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          {isAr
            ? 'اختر عدد أيام التمرين، رتّب جدولك، وتابع إنجازك الأسبوعي — محفوظ في جهازك.'
            : 'Pick your training days, customize your split, and track weekly completion.'}
        </p>
      </div>

      <div className="kr-panel space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="me-1 text-sm font-semibold text-zinc-200">
            {isAr ? 'أيام التمرين:' : 'Days per week:'}
          </span>
          {[3, 4, 5, 6].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => applyPreset(days)}
              className={`kr-btn min-h-[40px] min-w-[44px] px-3 text-sm tabular-nums ${
                activeDays === days ? 'kr-btn-gold' : ''
              }`}
            >
              {days}
            </button>
          ))}
          <button type="button" onClick={resetWeek} className="kr-btn min-h-[40px] px-4 text-xs ms-auto">
            {isAr ? 'أسبوع جديد' : 'New week'}
          </button>
        </div>

        {/* Blaugrana → Gold progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-300 tabular-nums">
            <span>{isAr ? 'نسبة الالتزام الأسبوعي' : 'Weekly completion'}</span>
            <span className="text-[#ff1a2c]">
              {completedDays}/{activeDays} ({percent}%)
            </span>
          </div>
          <div className="h-3.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${percent}%`,
                background: 'linear-gradient(90deg, #6e0009, #e60012, #ff4d5a)',
              }}
            />
          </div>
        </div>

        {/* Days list */}
        <div className="divide-y divide-white/10">
          {DAYS_OF_WEEK.map((day, idx) => {
            const val = plan.d[idx] ?? 0;
            const checked = Boolean(plan.ok[idx] && val > 0);
            const attached = plan.dayExercises?.[idx] || [];
            return (
              <div key={day.en} className="py-3">
                <div className="grid grid-cols-[6rem_1fr_2.75rem] items-center gap-3 sm:grid-cols-[8rem_1fr_3rem]">
                  <span className="text-sm font-bold text-white">{isAr ? day.ar : day.en}</span>
                  <select
                    value={val}
                    onChange={(e) => updateDaySplit(idx, Number(e.target.value))}
                    aria-label={`${isAr ? 'تمرين يوم' : 'Workout for'} ${isAr ? day.ar : day.en}`}
                    className="kr-control min-h-[44px] px-3 text-sm"
                  >
                    {SPLIT_TYPES.map((s, sIdx) => (
                      <option key={s.en} value={sIdx}>
                        {isAr ? s.ar : s.en}
                      </option>
                    ))}
                  </select>
                  <label className="flex h-11 w-11 cursor-pointer items-center justify-center">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={val === 0}
                      onChange={(e) => toggleDayDone(idx, e.target.checked)}
                      aria-label={`${isAr ? 'تم إنجاز يوم' : 'Mark done'} ${isAr ? day.ar : day.en}`}
                      className="h-6 w-6 cursor-pointer rounded accent-[#ff1a2c] disabled:cursor-not-allowed disabled:opacity-40"
                    />
                  </label>
                </div>

                {attached.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 ps-0 sm:ps-[8.75rem]">
                    {attached.map((ex) => (
                      <div
                        key={ex.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#07070a] px-2.5 py-1 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenExercise(ex.id)}
                          className="font-semibold text-[#ff4d5a] hover:underline"
                        >
                          {ex.name}
                          {ex.sets ? ` (${ex.sets})` : ''}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAttachedExercise(idx, ex.id)}
                          aria-label={`${isAr ? 'إزالة' : 'Remove'} ${ex.name}`}
                          className="ms-1 text-zinc-400 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
