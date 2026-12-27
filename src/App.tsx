import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Dumbbell,
  MessageCircle,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import rawExercises from './data/exercises.catalog.json';
import { EQUIPMENT_CATALOG } from './data/equipment';
import { EXERCISE_DATASET_META } from './data/taxonomy';
import type {
  AppTab,
  CoachMealProposal,
  CoachMessage,
  CoachWeekProposal,
  DietState,
  EquipmentItem,
  ExerciseItem,
  Lang,
  PlanState,
  UserFitnessProfile,
} from './types';
import {
  loadCoachHistory,
  loadCoachProfile,
  loadDiet,
  loadLang,
  loadPlan,
  saveCoachHistory,
  saveCoachProfile,
  saveDiet,
  saveLang,
  savePlan,
} from './utils/storage';
import { getEquipmentForExercise, getExercisesForEquipment } from './utils/catalogLink';
import { DumbbellHero } from './components/DumbbellHero';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { ExerciseModal } from './components/ExerciseModal';
import { EquipmentLibrary } from './components/EquipmentLibrary';
import { EquipmentModal } from './components/EquipmentModal';
import { DietNotepad } from './components/DietNotepad';
import { WeeklyPlanner } from './components/WeeklyPlanner';
import { CoachPanel } from './components/CoachPanel';

const EXERCISES = rawExercises as ExerciseItem[];

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [diet, setDiet] = useState<DietState>(() => loadDiet());
  const [plan, setPlan] = useState<PlanState>(() => loadPlan());
  const [coachMessages, setCoachMessages] = useState<CoachMessage[]>(() => loadCoachHistory());
  const [coachProfile, setCoachProfile] = useState<UserFitnessProfile>(() => loadCoachProfile());

  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);
  const [coachDrawerOpen, setCoachDrawerOpen] = useState(false);
  const [mediaRefreshToken, setMediaRefreshToken] = useState(0);

  const isAr = lang === 'ar';

  // Sync document lang & RTL/LTR direction immediately
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = isAr
      ? 'KR GYM — مكتبة التمارين والأجهزة والمدرب الذكي'
      : 'KR GYM — Exercises, Equipment & AI Coach';
    saveLang(lang);
  }, [lang, isAr]);

  const handleDietChange = (next: DietState) => {
    setDiet(next);
    saveDiet(next);
  };

  const handlePlanChange = (next: PlanState) => {
    setPlan(next);
    savePlan(next);
  };

  const handleCoachMessagesChange = (next: CoachMessage[]) => {
    setCoachMessages(next);
    saveCoachHistory(next);
  };

  const handleCoachProfileChange = (next: UserFitnessProfile) => {
    setCoachProfile(next);
    saveCoachProfile(next);
  };

  const openExerciseById = (id: string) => {
    const found = EXERCISES.find((e) => e.id === id);
    if (!found) return;
    setSelectedEquipment(null);
    setCoachDrawerOpen(false);
    setSelectedExercise(found);
  };

  const openEquipmentById = (id: string) => {
    const found = EQUIPMENT_CATALOG.find((i) => i.id === id);
    if (!found) return;
    setSelectedExercise(null);
    setCoachDrawerOpen(false);
    setSelectedEquipment(found);
  };

  const handleAddExerciseToDay = (dayIndex: number, ex: ExerciseItem) => {
    const existing = plan.dayExercises?.[dayIndex] || [];
    if (existing.some((e) => e.id === ex.id)) return;
    const nextPlan: PlanState = {
      ...plan,
      dayExercises: {
        ...(plan.dayExercises || {}),
        [dayIndex]: [
          ...existing,
          { id: ex.id, name: isAr ? ex.ar : ex.en, sets: isAr ? ex.setsAr : ex.setsEn },
        ],
      },
    };
    handlePlanChange(nextPlan);
  };

  const handleApplyWeekProposal = (proposal: CoachWeekProposal) => {
    const nextPlan: PlanState = {
      ...plan,
      n: proposal.daysPerWeek,
      d: proposal.schedule.slice(0, 7),
      ok: Array(7).fill(false),
    };
    handlePlanChange(nextPlan);
  };

  const handleApplyDietProposal = (proposal: CoachMealProposal) => {
    const added = proposal.meals.map((m) => ({
      t: m.typeIndex,
      n: m.name,
      v: [m.calories, m.protein, m.carbs, m.fats] as [number, number, number, number],
    }));
    handleDietChange({ ...diet, m: [...diet.m, ...added] });
  };

  const relatedEquipment = useMemo(
    () => (selectedExercise ? getEquipmentForExercise(selectedExercise, EQUIPMENT_CATALOG, 6) : []),
    [selectedExercise]
  );

  const relatedExercises = useMemo(
    () => (selectedEquipment ? getExercisesForEquipment(selectedEquipment, EXERCISES, 12) : []),
    [selectedEquipment]
  );

  const navItems: { id: AppTab; ar: string; en: string; Icon: typeof Dumbbell }[] = [
    { id: 'exercises', ar: 'التمارين', en: 'Exercises', Icon: Dumbbell },
    { id: 'equipment', ar: 'الأجهزة', en: 'Equipment', Icon: Wrench },
    { id: 'diet', ar: 'التغذية', en: 'Diet', Icon: Utensils },
    { id: 'plan', ar: 'الجدول', en: 'Plan', Icon: CalendarDays },
    { id: 'coach', ar: 'كابتن KR', en: 'Coach', Icon: MessageCircle },
  ];

  const switchTab = (tab: AppTab) => {
    setActiveTab(tab);
    setCoachDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white">
      {/* Sticky Top Header (Electric Red & Black lightning strip) */}
      <header className="sticky top-0 z-30 bg-[#050507]/95 backdrop-blur-md safe-pt">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8">
          <button
            type="button"
            onClick={() => switchTab('home')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap"
            aria-label="KR GYM Home"
          >
            <Zap className="h-6 w-6 fill-[#ff1a2c] text-[#ff1a2c] drop-shadow-[0_0_10px_rgba(255,26,44,0.85)]" aria-hidden="true" />
            <span className="kr-wordmark text-2xl sm:text-[1.75rem]">KR GYM</span>
          </button>

          <nav
            aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
            className="hidden items-center gap-6 md:flex"
          >
            {navItems.map(({ id, ar, en }) => (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-bold transition-all ${
                  activeTab === id
                    ? 'border-[#ff1a2c] text-[#ff3b4a] drop-shadow-[0_0_8px_rgba(255,26,44,0.55)]'
                    : 'border-transparent text-zinc-300 hover:text-white'
                }`}
              >
                {isAr ? ar : en}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setLang(isAr ? 'en' : 'ar')}
            aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            className="kr-btn kr-btn-dark min-h-[40px] shrink-0 whitespace-nowrap px-3.5 text-sm"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
        </div>
        <div className="kr-stripes" aria-hidden="true" />
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:pt-10 md:pb-20">
        {activeTab === 'home' && (
          <div className="space-y-12">
            {/* Hero with 3D Dumbbell */}
            <section className="grid items-center gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h1
                  className="text-4xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl"
                  style={{ textWrap: 'balance' }}
                >
                  {isAr ? (
                    <>
                      اشحن قوتك{' '}
                      <span className="text-[#ff1a2c] drop-shadow-[0_0_20px_rgba(255,26,44,0.55)]">
                        بطاقة البرق
                      </span>
                    </>
                  ) : (
                    <>
                      Train with{' '}
                      <span className="text-[#ff1a2c] drop-shadow-[0_0_20px_rgba(255,26,44,0.55)]">
                        electric power
                      </span>
                    </>
                  )}
                </h1>
                <div className="kr-lightning-line max-w-xs" aria-hidden="true" />
                <p className="max-w-lg text-base leading-relaxed text-zinc-300">
                  {isAr
                    ? 'أكثر من ٨٩٠ تمريناً بصور حقيقية، دليل شامل لأجهزة الجيم بالصور، نوتة تغذية، جدول أسبوعي، وكابتن KR الذكي — بالعربية والإنجليزية.'
                    : '897 real-photo exercises, a commercial gym equipment catalog with photos, diet notepad, weekly planner, and Captain KR AI coach — bilingual in Arabic & English.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => switchTab('exercises')}
                    className="kr-btn kr-btn-gold min-h-[46px] px-6 text-sm"
                  >
                    {isAr ? 'تصفح التمارين' : 'Browse exercises'}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('equipment')}
                    className="kr-btn min-h-[46px] px-5 text-sm"
                  >
                    {isAr ? 'مكتبة الأجهزة' : 'Equipment library'}
                  </button>
                </div>
              </div>

              <DumbbellHero
                ariaLabel={
                  isAr
                    ? 'دمبل ثلاثي الأبعاد تفاعلي بألوان KR GYM'
                    : 'Interactive 3D KR GYM dumbbell'
                }
              />
            </section>

            {/* Primary Sections Overview */}
            <section aria-label={isAr ? 'أقسام الموقع' : 'App sections'} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={() => switchTab('exercises')}
                className="kr-panel p-5 text-start transition-all hover:border-[#ff1a2c]/80 hover:shadow-[0_0_22px_rgba(255,26,44,0.18)]"
              >
                <Dumbbell className="h-6 w-6 text-[#ff1a2c]" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-black text-white">
                  {isAr ? 'مكتبة التمارين' : 'Exercise Library'}
                </h2>
                <p className="mt-1 text-sm text-zinc-400 tabular-nums">
                  {isAr
                    ? `${EXERCISES.length} تمريناً بصور حقيقية، حركة متبادلة مع زر إيقاف، وترجمة عربية محفوظة.`
                    : `${EXERCISES.length} real-photo exercises with looping start/end frames and saved Arabic translations.`}
                </p>
              </button>

              <button
                type="button"
                onClick={() => switchTab('equipment')}
                className="kr-panel p-5 text-start transition-all hover:border-[#ff1a2c]/80 hover:shadow-[0_0_22px_rgba(255,26,44,0.18)]"
              >
                <Wrench className="h-6 w-6 text-[#ff1a2c]" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-black text-white">
                  {isAr ? 'مكتبة الأجهزة' : 'Equipment Library'}
                </h2>
                <p className="mt-1 text-sm text-zinc-400 tabular-nums">
                  {isAr
                    ? `${EQUIPMENT_CATALOG.length} جهازاً وأداة: أجهزة الطارات، مقابض الكابل، البارات المتخصصة، الكارديو، وإمكانية رفع صورك.`
                    : `${EQUIPMENT_CATALOG.length} gym machines & tools including plate-loaded, cable handles, specialty bars, and custom uploads.`}
                </p>
              </button>

              <button
                type="button"
                onClick={() => switchTab('coach')}
                className="kr-panel p-5 text-start transition-all hover:border-[#ff1a2c]/80 hover:shadow-[0_0_22px_rgba(255,26,44,0.18)]"
              >
                <Zap className="h-6 w-6 fill-[#ff1a2c] text-[#ff1a2c]" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-black text-white">
                  {isAr ? 'كابتن KR (مدرب ذكي)' : 'Captain KR (AI Coach)'}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {isAr
                    ? 'يسألك عن هدفك وخبرتك، يقترح بدائل من المكتبة، ويساعدك تبني جدولك ووجباتك بعد تأكيدك.'
                    : 'Builds tailored plans, swaps busy machines using verified library items, and suggests meals after you confirm.'}
                </p>
              </button>
            </section>

            {/* Quick Diet & Planner Preview right below hero for returning users */}
            <div className="grid gap-8 lg:grid-cols-2">
              <DietNotepad diet={diet} lang={lang} onChange={handleDietChange} compactLayout />
              <WeeklyPlanner
                plan={plan}
                lang={lang}
                onChange={handlePlanChange}
                onOpenExercise={openExerciseById}
              />
            </div>
          </div>
        )}

        {activeTab === 'exercises' && (
          <ExerciseLibrary
            exercises={EXERCISES}
            lang={lang}
            onSelectExercise={(ex) => setSelectedExercise(ex)}
          />
        )}

        {activeTab === 'equipment' && (
          <EquipmentLibrary
            items={EQUIPMENT_CATALOG}
            lang={lang}
            mediaRefreshToken={mediaRefreshToken}
            onSelectEquipment={(item) => setSelectedEquipment(item)}
          />
        )}

        {activeTab === 'diet' && (
          <DietNotepad diet={diet} lang={lang} onChange={handleDietChange} />
        )}

        {activeTab === 'plan' && (
          <WeeklyPlanner
            plan={plan}
            lang={lang}
            onChange={handlePlanChange}
            onOpenExercise={openExerciseById}
          />
        )}

        {activeTab === 'coach' && (
          <section className="space-y-4">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                {isAr ? 'كابتن KR — مدربك الشخصي' : 'Captain KR — Your AI Gym Coach'}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {isAr
                  ? 'تحدّث بالعربية (أو اللهجة المصرية) أو الإنجليزية للحصول على خطط وبدائل موثقة من مكتبتي KR GYM.'
                  : 'Chat in English or Arabic for plans and alternatives strictly linked to both KR GYM libraries.'}
              </p>
            </div>
            <CoachPanel
              lang={lang}
              messages={coachMessages}
              profile={coachProfile}
              onMessagesChange={handleCoachMessagesChange}
              onProfileChange={handleCoachProfileChange}
              onOpenExercise={openExerciseById}
              onOpenEquipment={openEquipmentById}
              onApplyWeekProposal={handleApplyWeekProposal}
              onApplyDietProposal={handleApplyDietProposal}
            />
          </section>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 pb-24 pt-6 text-center text-xs text-zinc-400 md:pb-8">
        <p className="mx-auto max-w-4xl px-4">
          {isAr
            ? `KR GYM · بيانات وصور التمارين من ${EXERCISE_DATASET_META.name} (${EXERCISE_DATASET_META.license}) · بياناتك اليومية محفوظة محلياً في جهازك.`
            : `KR GYM · Exercise data & photos from ${EXERCISE_DATASET_META.name} (${EXERCISE_DATASET_META.license}) · Your planner, meals & uploads stay saved locally.`}
        </p>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label={isAr ? 'شريط التنقل السفلي' : 'Mobile navigation'}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[#ff1a2c]/25 bg-[#050507]/95 backdrop-blur-md safe-pb md:hidden"
      >
        {navItems.map(({ id, ar, en, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] font-bold transition-colors ${
                active ? 'text-[#ff1a2c]' : 'text-zinc-400'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{isAr ? ar : en}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating Captain KR Button (hidden when on Coach tab or drawer open) */}
      {activeTab !== 'coach' && !coachDrawerOpen && (
        <button
          type="button"
          onClick={() => setCoachDrawerOpen(true)}
          aria-label={isAr ? 'افتح كابتن KR' : 'Open Captain KR Coach'}
          className="kr-btn kr-btn-gold kr-bolt-pulse fixed bottom-20 end-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 text-sm md:bottom-6 md:end-6"
        >
          <Zap className="h-5 w-5 fill-white text-white" aria-hidden="true" />
          <span className="whitespace-nowrap">{isAr ? 'كابتن KR' : 'Captain KR'}</span>
        </button>
      )}

      {/* Floating Captain KR Drawer */}
      {coachDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-black/70 backdrop-blur-xs sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'محادثة كابتن KR' : 'Captain KR chat'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setCoachDrawerOpen(false);
          }}
        >
          <div className="h-[86vh] w-full overflow-hidden rounded-t-2xl border border-[#ff1a2c]/35 bg-[#0b0b0f] shadow-[0_0_40px_rgba(255,26,44,0.2)] sm:h-[640px] sm:max-w-md sm:rounded-2xl">
            <CoachPanel
              lang={lang}
              messages={coachMessages}
              profile={coachProfile}
              onMessagesChange={handleCoachMessagesChange}
              onProfileChange={handleCoachProfileChange}
              onOpenExercise={openExerciseById}
              onOpenEquipment={openEquipmentById}
              onApplyWeekProposal={handleApplyWeekProposal}
              onApplyDietProposal={handleApplyDietProposal}
              isDrawer
              onCloseDrawer={() => setCoachDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Exercise Detail Modal */}
      <ExerciseModal
        exercise={selectedExercise}
        relatedEquipment={relatedEquipment}
        lang={lang}
        onClose={() => setSelectedExercise(null)}
        onOpenEquipment={openEquipmentById}
        onAddToDay={handleAddExerciseToDay}
      />

      {/* Equipment Detail Modal */}
      <EquipmentModal
        item={selectedEquipment}
        relatedExercises={relatedExercises}
        lang={lang}
        onClose={() => setSelectedEquipment(null)}
        onOpenExercise={openExerciseById}
        onMediaChanged={() => setMediaRefreshToken((t) => t + 1)}
      />
    </div>
  );
}
