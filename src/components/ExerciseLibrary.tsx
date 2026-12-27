import { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw, Search } from 'lucide-react';
import type { ExerciseItem, Lang } from '../types';
import {
  CATEGORY_LABELS,
  EQUIPMENT_FILTER_LABELS,
  EXERCISE_DATASET_META,
  LEVEL_LABELS,
  MUSCLE_LABELS,
  labelOf,
  resolveExerciseImageUrl,
} from '../data/taxonomy';
import { filterExercises, getExerciseBenefit } from '../utils/catalogLink';
import { MediaViewer } from './MediaViewer';

interface ExerciseLibraryProps {
  exercises: ExerciseItem[];
  lang: Lang;
  onSelectExercise: (ex: ExerciseItem) => void;
}

const PAGE_SIZE = 24;

export function ExerciseLibrary({ exercises, lang, onSelectExercise }: ExerciseLibraryProps) {
  const isAr = lang === 'ar';
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState('');
  const [equipment, setEquipment] = useState('');
  const [level, setLevel] = useState('');
  const [category, setCategory] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = useMemo(
    () => filterExercises(exercises, { query, muscle, equipment, level, category }),
    [exercises, query, muscle, equipment, level, category]
  );

  const shown = filtered.slice(0, visibleCount);
  const hasFilters = Boolean(query || muscle || equipment || level || category);

  const resetFilters = () => {
    setQuery('');
    setMuscle('');
    setEquipment('');
    setLevel('');
    setCategory('');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section aria-labelledby="exercises-heading" className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="exercises-heading" className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            {isAr ? 'مكتبة التمارين' : 'Exercise Library'}
          </h2>
          <p className="mt-1 text-sm text-zinc-400 tabular-nums">
            {isAr ? (
              <>
                {filtered.length} من {exercises.length} تمرين بصور حقيقية · المصدر:{' '}
                <bdi dir="ltr">
                  {EXERCISE_DATASET_META.name} ({EXERCISE_DATASET_META.license})
                </bdi>
              </>
            ) : (
              `${filtered.length} of ${exercises.length} exercises with real photos · Source: ${EXERCISE_DATASET_META.name} (${EXERCISE_DATASET_META.license})`
            )}
          </p>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="kr-btn inline-flex min-h-[40px] items-center gap-2 self-start px-3 text-xs sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isAr ? 'إعادة ضبط الفلاتر' : 'Reset filters'}</span>
          </button>
        )}
      </div>

      {/* Search + Filter Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={isAr ? 'ابحث بالعربية أو الإنجليزية...' : 'Search in Arabic or English...'}
            aria-label={isAr ? 'ابحث عن تمرين' : 'Search exercises'}
            className="kr-control min-h-[44px] w-full ps-10 pe-3 text-sm"
          />
        </div>

        <select
          value={muscle}
          onChange={(e) => {
            setMuscle(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          aria-label={isAr ? 'تصفية حسب العضلة' : 'Filter by muscle'}
          className="kr-control min-h-[44px] px-3 text-sm"
        >
          <option value="">{isAr ? 'كل العضلات' : 'All muscles'}</option>
          {Object.entries(MUSCLE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {isAr ? v.ar : v.en}
            </option>
          ))}
        </select>

        <select
          value={equipment}
          onChange={(e) => {
            setEquipment(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          aria-label={isAr ? 'تصفية حسب الأداة' : 'Filter by equipment'}
          className="kr-control min-h-[44px] px-3 text-sm"
        >
          <option value="">{isAr ? 'كل الأدوات' : 'All equipment'}</option>
          {Object.entries(EQUIPMENT_FILTER_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {isAr ? v.ar : v.en}
            </option>
          ))}
        </select>

        <select
          value={level}
          onChange={(e) => {
            setLevel(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          aria-label={isAr ? 'تصفية حسب المستوى' : 'Filter by level'}
          className="kr-control min-h-[44px] px-3 text-sm"
        >
          <option value="">{isAr ? 'كل المستويات' : 'All levels'}</option>
          {Object.entries(LEVEL_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {isAr ? v.ar : v.en}
            </option>
          ))}
        </select>
      </div>

      {/* Category quick filters */}
      <div className="flex flex-wrap gap-2" role="group" aria-label={isAr ? 'فئة التمرين' : 'Exercise category'}>
        <button
          type="button"
          onClick={() => {
            setCategory('');
            setVisibleCount(PAGE_SIZE);
          }}
          className={`kr-btn min-h-[40px] whitespace-nowrap px-3.5 text-xs ${category === '' ? 'kr-btn-gold' : ''}`}
        >
          {isAr ? 'الكل' : 'All'}
        </button>
        {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setCategory(k);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`kr-btn min-h-[40px] whitespace-nowrap px-3.5 text-xs ${category === k ? 'kr-btn-gold' : ''}`}
          >
            {isAr ? v.ar : v.en}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      {shown.length === 0 ? (
        <div className="kr-panel p-8 text-center text-sm text-zinc-300">
          {isAr
            ? 'لا توجد تمارين مطابقة للبحث. جرّب كلمة أخرى أو أعد ضبط الفلاتر.'
            : 'No exercises match your filters. Try another search or reset filters.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((ex) => {
            const title = isAr ? ex.ar : ex.en;
            const imgs = ex.images.map(resolveExerciseImageUrl);
            const isOpen = expandedIds.has(ex.id);
            const benefit = getExerciseBenefit(ex, lang);
            const quickStep = isAr ? ex.instructionsAr[0] : ex.instructionsEn[0];
            const quickMistake = isAr ? ex.mistakeAr : ex.mistakeEn;
            const panelId = `ex-info-${ex.id}`;
            return (
              <article
                key={ex.id}
                className="kr-panel group flex flex-col p-3 transition-colors hover:border-[#ff1a2c]/70"
              >
                <button
                  type="button"
                  onClick={() => onSelectExercise(ex)}
                  className="flex flex-col text-start"
                >
                  <MediaViewer
                    mediaKey={`ex:${ex.id}`}
                    images={imgs}
                    alt={title}
                    lang={lang}
                    compact
                    autoPlay={false}
                  />
                  <div className="mt-3 space-y-1">
                    <h3 className="line-clamp-2 text-sm font-bold text-white group-hover:text-[#ff1a2c]">
                      {title}
                    </h3>
                    <p className="truncate text-xs text-zinc-400">
                      {ex.primaryMuscles.map((m) => labelOf(MUSCLE_LABELS, m, lang)).join('، ')} ·{' '}
                      {labelOf(EQUIPMENT_FILTER_LABELS, ex.equipment, lang)}
                    </p>
                    <p className="text-xs text-zinc-400 tabular-nums">
                      {labelOf(LEVEL_LABELS, ex.level, lang)} · {isAr ? ex.setsAr : ex.setsEn}
                    </p>
                  </div>
                </button>

                <div className="mt-2.5 border-t border-white/10 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleExpanded(ex.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] font-semibold text-zinc-300 transition-colors hover:bg-[#ff1a2c]/12 hover:text-white"
                  >
                    <span>
                      {isOpen
                        ? isAr
                          ? 'إخفاء الشرح'
                          : 'Hide explanation'
                        : isAr
                          ? 'إيه التمرين ده وفايدته؟'
                          : 'What is it & benefits?'}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#ff1a2c] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="mt-2 space-y-2 rounded-xl border border-[#ff1a2c]/25 bg-[#08080c] p-2.5 text-xs leading-relaxed text-zinc-200"
                    >
                      <p>
                        <strong className="text-[#ff3b4a]">
                          {isAr ? 'الفائدة: ' : 'Benefit: '}
                        </strong>
                        {benefit}
                      </p>
                      {quickStep && (
                        <p className="text-zinc-300">
                          <strong className="text-white">
                            {isAr ? 'بداية الأداء: ' : 'Start: '}
                          </strong>
                          {quickStep}
                        </p>
                      )}
                      {quickMistake && (
                        <p className="text-[11px] text-red-200">
                          <strong className="text-red-400">
                            {isAr ? 'انتبه: ' : 'Watch out: '}
                          </strong>
                          {quickMistake}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="kr-btn kr-btn-blue min-h-[44px] px-6 text-sm tabular-nums"
          >
            {isAr
              ? `عرض المزيد (${filtered.length - visibleCount} متبقٍ)`
              : `Load more (${filtered.length - visibleCount} remaining)`}
          </button>
        </div>
      )}
    </section>
  );
}
