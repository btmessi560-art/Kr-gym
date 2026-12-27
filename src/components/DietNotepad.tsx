import { useState } from 'react';
import { Droplets, Pencil, Trash2 } from 'lucide-react';
import type { DietState, Lang, MealEntry } from '../types';
import { MEAL_TYPES, NUTRIENTS } from '../data/taxonomy';
import { calculateDietTotals } from '../utils/catalogLink';

interface DietNotepadProps {
  diet: DietState;
  lang: Lang;
  onChange: (next: DietState) => void;
  compactLayout?: boolean;
}

export function DietNotepad({ diet, lang, onChange, compactLayout = false }: DietNotepadProps) {
  const isAr = lang === 'ar';
  const [editIndex, setEditIndex] = useState(-1);
  const [confirmClear, setConfirmClear] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [typeIndex, setTypeIndex] = useState(0);
  const [name, setName] = useState('');
  const [vals, setVals] = useState<[string, string, string, string]>(['', '', '', '']);
  const [error, setError] = useState<string | null>(null);

  const totals = calculateDietTotals(diet);

  const resetForm = () => {
    setEditIndex(-1);
    setTypeIndex(0);
    setName('');
    setVals(['', '', '', '']);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError(isAr ? 'اكتب اسم الأكلة أولاً.' : 'Please enter a meal name.');
      return;
    }
    const entry: MealEntry = {
      t: typeIndex,
      n: cleanName,
      v: [vals[0], vals[1], vals[2], vals[3]],
    };
    const nextMeals = [...diet.m];
    if (editIndex < 0) nextMeals.push(entry);
    else nextMeals[editIndex] = entry;
    onChange({ ...diet, m: nextMeals });
    resetForm();
  };

  const handleEdit = (idx: number) => {
    const meal = diet.m[idx];
    if (!meal) return;
    setEditIndex(idx);
    setTypeIndex(meal.t);
    setName(meal.n);
    setVals([
      String(meal.v[0] ?? ''),
      String(meal.v[1] ?? ''),
      String(meal.v[2] ?? ''),
      String(meal.v[3] ?? ''),
    ]);
    setConfirmClear(false);
    setError(null);
  };

  const handleDelete = (idx: number) => {
    const nextMeals = diet.m.filter((_, i) => i !== idx);
    onChange({ ...diet, m: nextMeals });
    if (editIndex === idx) resetForm();
  };

  const handleClearDay = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onChange({ m: [], w: 0 });
    setConfirmClear(false);
    resetForm();
  };

  const handleWater = (delta: number) => {
    onChange({ ...diet, w: Math.max(0, diet.w + delta) });
  };

  return (
    <section aria-labelledby="diet-heading" className="space-y-5">
      <div>
        <h2 id="diet-heading" className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          {isAr ? 'نوتة النظام الغذائي' : 'Diet Notepad'}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          {isAr
            ? 'سجّل وجباتك والسعرات والماكروز ومياهك اليومية — محفوظة تلقائياً في جهازك.'
            : 'Log meals, macros, and daily water — automatically saved in your browser.'}
        </p>
      </div>

      <div className="kr-panel space-y-5 p-4 sm:p-6">
        <form
          onSubmit={handleSubmit}
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${compactLayout ? '' : 'lg:grid-cols-4'}`}
        >
          <div className="space-y-1">
            <label htmlFor="meal-type" className="block text-xs font-semibold text-zinc-300">
              {isAr ? 'نوع الوجبة' : 'Meal type'}
            </label>
            <select
              id="meal-type"
              value={typeIndex}
              onChange={(e) => setTypeIndex(Number(e.target.value))}
              className="kr-control min-h-[44px] w-full px-3 text-sm"
            >
              {MEAL_TYPES.map((m, i) => (
                <option key={m.en} value={i}>
                  {isAr ? m.ar : m.en}
                </option>
              ))}
            </select>
          </div>

          <div className={`space-y-1 ${compactLayout ? '' : 'sm:col-span-1 lg:col-span-3'}`}>
            <label htmlFor="meal-name" className="block text-xs font-semibold text-zinc-300">
              {isAr ? 'اسم الأكلة' : 'Food / Meal name'}
            </label>
            <input
              id="meal-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder={isAr ? 'مثال: صدور فراخ مشوية وأرز' : 'e.g. Grilled chicken & rice'}
              className="kr-control min-h-[44px] w-full px-3 text-sm"
            />
          </div>

          {NUTRIENTS.map((nut, i) => (
            <div key={nut.en} className="space-y-1">
              <label htmlFor={`meal-nut-${i}`} className="block text-xs font-semibold text-zinc-300">
                {isAr ? nut.ar : nut.en}
              </label>
              <input
                id={`meal-nut-${i}`}
                type="number"
                min="0"
                step="any"
                value={vals[i]}
                onChange={(e) => {
                  const next = [...vals] as [string, string, string, string];
                  next[i] = e.target.value;
                  setVals(next);
                }}
                placeholder="0"
                className="kr-control min-h-[44px] w-full px-3 text-sm tabular-nums"
              />
            </div>
          ))}

          <div className={`flex flex-wrap gap-2 sm:col-span-2 ${compactLayout ? '' : 'lg:col-span-4'}`}>
            <button type="submit" className="kr-btn kr-btn-gold min-h-[44px] px-5 text-sm">
              {editIndex < 0
                ? isAr
                  ? 'أضف وجبة'
                  : 'Add meal'
                : isAr
                  ? 'حدّث الوجبة'
                  : 'Update meal'}
            </button>
            {editIndex >= 0 && (
              <button type="button" onClick={resetForm} className="kr-btn min-h-[44px] px-4 text-sm">
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            )}
            <button
              type="button"
              onClick={handleClearDay}
              className={`kr-btn min-h-[44px] px-4 text-sm ${confirmClear ? 'kr-btn-garnet' : ''}`}
            >
              {confirmClear
                ? isAr
                  ? 'اضغط مرة أخرى للمسح'
                  : 'Tap again to clear'
                : isAr
                  ? 'امسح اليوم'
                  : 'Clear day'}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-xs font-medium text-red-300 sm:col-span-2 lg:col-span-4">
              {error}
            </p>
          )}
        </form>

        {/* Meals List */}
        <div className="border-t border-white/10 pt-4">
          {diet.m.length === 0 ? (
            <p className="py-4 text-sm text-zinc-400">
              {isAr
                ? 'لا توجد وجبات بعد. أضف أول وجبة بالأعلى.'
                : 'No meals yet. Add your first one above.'}
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {diet.m.map((meal, i) => (
                <li key={`${meal.n}-${i}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white">
                      <strong className="text-[#ff1a2c]">
                        {isAr ? MEAL_TYPES[meal.t]?.ar : MEAL_TYPES[meal.t]?.en}:
                      </strong>{' '}
                      {meal.n}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                      {Number(meal.v[0]) || 0} kcal · P {Number(meal.v[1]) || 0}g · C{' '}
                      {Number(meal.v[2]) || 0}g · F {Number(meal.v[3]) || 0}g
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(i)}
                      aria-label={`${isAr ? 'تعديل' : 'Edit'} ${meal.n}`}
                      className="kr-btn inline-flex h-10 w-10 items-center justify-center"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(i)}
                      aria-label={`${isAr ? 'حذف' : 'Delete'} ${meal.n}`}
                      className="kr-btn inline-flex h-10 w-10 items-center justify-center text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Daily Macro Totals */}
        <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 sm:grid-cols-4">
          {NUTRIENTS.map((nut, i) => (
            <div key={nut.en} className="rounded-xl bg-[#07070a] p-3">
              <p className="text-xs text-zinc-400">{isAr ? nut.ar : nut.en}</p>
              <p className="mt-1 text-xl font-black text-[#ff1a2c] tabular-nums">{totals[i]}</p>
            </div>
          ))}
        </div>

        {/* Water tracker + explicit save confirmation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Droplets className="h-5 w-5 text-[#ff3b4a]" aria-hidden="true" />
            <span className="text-sm text-zinc-200 tabular-nums">
              {isAr ? 'المياه:' : 'Water:'}{' '}
              <strong className="text-white">{(diet.w * 0.25).toFixed(2)} L</strong>
            </span>
            <button
              type="button"
              onClick={() => handleWater(1)}
              className="kr-btn min-h-[40px] px-3 text-xs tabular-nums"
            >
              +250ml
            </button>
            <button
              type="button"
              onClick={() => handleWater(-1)}
              aria-label={isAr ? 'إنقاص ٢٥٠ مل مياه' : 'Remove 250ml water'}
              className="kr-btn min-h-[40px] px-3 text-xs"
            >
              −
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onChange({ ...diet });
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 2000);
            }}
            className="kr-btn kr-btn-blue min-h-[40px] px-4 text-xs"
          >
            {savedNotice
              ? isAr
                ? 'تم الحفظ ✓'
                : 'Saved ✓'
              : isAr
                ? 'احفظ النوتة'
                : 'Save note'}
          </button>
        </div>
      </div>
    </section>
  );
}
