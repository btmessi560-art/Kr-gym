import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Check,
  Dumbbell,
  RotateCcw,
  Send,
  Trash2,
  UserRound,
  Utensils,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  CoachMealProposal,
  CoachMessage,
  CoachWeekProposal,
  Lang,
  UserFitnessProfile,
} from '../types';
import { DAYS_OF_WEEK, MEAL_TYPES, SPLIT_TYPES } from '../data/taxonomy';

interface CoachPanelProps {
  lang: Lang;
  messages: CoachMessage[];
  profile: UserFitnessProfile;
  onMessagesChange: (next: CoachMessage[]) => void;
  onProfileChange: (next: UserFitnessProfile) => void;
  onOpenExercise: (id: string) => void;
  onOpenEquipment: (id: string) => void;
  onApplyWeekProposal: (proposal: CoachWeekProposal) => void;
  onApplyDietProposal: (proposal: CoachMealProposal) => void;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

const STARTERS_AR = [
  'أهلاً كابتن، عايز أعمل جدول تمرين مناسب ليا',
  'جهاز البنش برس زحمة، إيه البديل المتاح؟',
  'اقترح لي وجبات متوازنة ليوم تمرين',
];

const STARTERS_EN = [
  'Hey Captain, help me build a workout plan',
  'The bench press is busy, what alternative can I do?',
  'Suggest balanced meals for a training day',
];

export function CoachPanel({
  lang,
  messages,
  profile,
  onMessagesChange,
  onProfileChange,
  onOpenExercise,
  onOpenEquipment,
  onApplyWeekProposal,
  onApplyDietProposal,
  isDrawer = false,
  onCloseDrawer,
}: CoachPanelProps) {
  const isAr = lang === 'ar';
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [confirmingWeekId, setConfirmingWeekId] = useState<string | null>(null);
  const [confirmingDietId, setConfirmingDietId] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, sending]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    setLastPrompt(content);
    const prevMessages = messagesRef.current;
    const userMsg: CoachMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
      createdAt: Date.now(),
    };
    const nextHistory = [...prevMessages, userMsg];
    onMessagesChange(nextHistory);
    if (!textOverride) setInput('');
    setSending(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: content,
          lang,
          profile,
          history: prevMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
            (isAr ? 'تعذر الاتصال بكابتن KR. حاول مرة أخرى.' : 'Could not reach Captain KR.')
        );
      }

      const botMsg: CoachMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || '',
        recommendedExercises: Array.isArray(data.recommendedExercises)
          ? data.recommendedExercises
          : [],
        recommendedEquipment: Array.isArray(data.recommendedEquipment)
          ? data.recommendedEquipment
          : [],
        weekProposal: data.weekProposal || null,
        dietProposal: data.dietProposal || null,
        safetyAlert: Boolean(data.safetyAlert),
        createdAt: Date.now(),
      };
      onMessagesChange([...nextHistory, botMsg]);
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const errMsg: CoachMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        text: isTimeout
          ? isAr
            ? 'انتهت مهلة الانتظار. اضغط إعادة المحاولة.'
            : 'Request timed out. Please tap Retry.'
          : err instanceof Error
            ? err.message
            : isAr
              ? 'تعذر الاتصال بكابتن KR حالياً. حاول مرة أخرى.'
              : 'Could not reach Captain KR right now. Please try again.',
        isError: true,
        createdAt: Date.now(),
      };
      onMessagesChange([...nextHistory, errMsg]);
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }
  };

  const handleConfirmWeek = (msg: CoachMessage) => {
    if (!msg.weekProposal) return;
    onApplyWeekProposal(msg.weekProposal);
    setConfirmingWeekId(null);
    onMessagesChange(
      messagesRef.current.map((m) => (m.id === msg.id ? { ...m, appliedWeek: true } : m))
    );
  };

  const handleConfirmDiet = (msg: CoachMessage) => {
    if (!msg.dietProposal) return;
    onApplyDietProposal(msg.dietProposal);
    setConfirmingDietId(null);
    onMessagesChange(
      messagesRef.current.map((m) => (m.id === msg.id ? { ...m, appliedDiet: true } : m))
    );
  };

  const starters = isAr ? STARTERS_AR : STARTERS_EN;

  const profileFields: { key: keyof UserFitnessProfile; ar: string; en: string; phAr: string; phEn: string }[] = [
    { key: 'goal', ar: 'الهدف', en: 'Goal', phAr: 'تضخيم / تنشيف / لياقة', phEn: 'Muscle gain / Fat loss / Fitness' },
    { key: 'age', ar: 'السن', en: 'Age', phAr: 'مثال: 26', phEn: 'e.g. 26' },
    { key: 'weight', ar: 'الوزن (كجم)', en: 'Weight (kg)', phAr: 'مثال: 78', phEn: 'e.g. 78' },
    { key: 'height', ar: 'الطول (سم)', en: 'Height (cm)', phAr: 'مثال: 178', phEn: 'e.g. 178' },
    { key: 'experience', ar: 'الخبرة', en: 'Experience', phAr: 'مبتدئ / متوسط / متقدم', phEn: 'Beginner / Intermediate / Expert' },
    { key: 'daysPerWeek', ar: 'أيام التمرين', en: 'Training days', phAr: 'مثال: 4 أيام', phEn: 'e.g. 4 days' },
    { key: 'injuries', ar: 'إصابات أو حالات صحية', en: 'Injuries / conditions', phAr: 'لا يوجد أو اذكرها', phEn: 'None or describe' },
    { key: 'equipment', ar: 'الأدوات المتاحة', en: 'Available equipment', phAr: 'جيم كامل / دمبلز بالمنزل', phEn: 'Full gym / Home dumbbells' },
  ];

  return (
    <div
      className={`flex flex-col ${
        isDrawer ? 'h-full bg-[#0b0b0f]' : 'kr-panel min-h-[580px] overflow-hidden'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#111116] px-4 py-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-base font-black text-white">
            <Zap className="h-4 w-4 fill-[#ff1a2c] text-[#ff1a2c]" aria-hidden="true" />
            <span>{isAr ? 'كابتن KR' : 'Captain KR'}</span>
          </h3>
          <p className="truncate text-xs text-zinc-400">
            {isAr
              ? 'مدربك الشخصي السريع · مرتبط بمكتبتي KR GYM'
              : 'Fast AI gym coach · grounded in both KR GYM libraries'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowProfile((p) => !p)}
            aria-expanded={showProfile}
            className={`kr-btn inline-flex min-h-[40px] items-center gap-1.5 px-3 text-xs ${
              showProfile ? 'kr-btn-gold' : ''
            }`}
          >
            <UserRound className="h-4 w-4" />
            <span className="hidden sm:inline">{isAr ? 'بياناتي' : 'My profile'}</span>
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onMessagesChange([])}
              aria-label={isAr ? 'مسح المحادثة' : 'Clear chat'}
              className="kr-btn inline-flex h-10 w-10 items-center justify-center text-zinc-300"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          {isDrawer && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label={isAr ? 'إغلاق كابتن KR' : 'Close Captain KR'}
              className="kr-btn inline-flex h-10 w-10 items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Athlete Profile Drawer */}
      {showProfile && (
        <div className="border-b border-white/10 bg-[#07070a] p-4">
          <p className="mb-3 text-xs text-zinc-300">
            {isAr
              ? 'تساعد هذه البيانات كابتن KR على تفصيل خطتك بدقة وأمان.'
              : 'These details help Captain KR tailor safe, realistic plans.'}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {profileFields.map((f) => (
              <div key={f.key} className="space-y-1">
                <label htmlFor={`prof-${f.key}`} className="block text-[11px] font-semibold text-zinc-300">
                  {isAr ? f.ar : f.en}
                </label>
                <input
                  id={`prof-${f.key}`}
                  type="text"
                  value={profile[f.key] || ''}
                  onChange={(e) => onProfileChange({ ...profile, [f.key]: e.target.value })}
                  placeholder={isAr ? f.phAr : f.phEn}
                  className="kr-control min-h-[40px] w-full px-3 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messages area */}
      <div
        ref={scrollRef}
        className={`flex-1 space-y-4 overflow-y-auto p-4 ${isDrawer ? '' : 'max-h-[500px]'}`}
      >
        {messages.length === 0 ? (
          <div className="space-y-4 py-4">
            <div className="rounded-2xl border border-white/10 bg-[#121218] p-4 text-sm leading-relaxed text-zinc-200">
              <p className="font-bold text-[#ff1a2c]">
                {isAr ? 'أهلاً بيك يا بطل في KR GYM!' : 'Welcome to KR GYM!'}
              </p>
              <p className="mt-1.5">
                {isAr
                  ? 'أنا كابتن KR. قبل ما أعملك جدول كامل، قولي هدفك، سنك، وزنك، طولك، خبرتك، أي إصابات، أيام تمرينك، والأدوات المتاحة عندك. وممكن كمان تسألني عن أي تمرين أو بديل لو الجهاز زحمة.'
                  : 'I am Captain KR. Before building a full plan, share your goal, age, weight, height, experience, injuries, training days, and available equipment. You can also ask for exercise form tips or alternatives when a machine is busy.'}
              </p>
              <p className="mt-2 text-xs text-zinc-400">
                {isAr
                  ? 'تنبيه أمان: عند وجود ألم بالصدر أو إغماء أو إصابة حادة توقف فوراً وراجع الطبيب. لا نقدم جرعات منشطات أو أنظمة تجويع.'
                  : 'Safety note: stop and seek medical care for chest pain, fainting, or serious injury. No steroid dosing or crash diets.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {starters.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="kr-btn min-h-[40px] px-3 py-2 text-start text-xs font-medium text-zinc-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[82%] ${
                  msg.role === 'user'
                    ? 'bg-[#d40012] text-white'
                    : msg.isError
                      ? 'border border-red-500/40 bg-red-950/40 text-red-200'
                      : 'border border-white/10 bg-[#13131a] text-zinc-100'
                }`}
              >
                {msg.safetyAlert && (
                  <div className="mb-2 flex items-start gap-2 rounded-lg border border-red-500/60 bg-red-950/60 p-2.5 text-xs font-semibold text-red-100">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isAr
                        ? 'تنبيه سلامة: يُنصح بالتوقف ومراجعة طبيب أو مختص.'
                        : 'Safety notice: consider stopping and consulting a qualified medical professional.'}
                    </span>
                  </div>
                )}

                <p className="whitespace-pre-wrap">{msg.text}</p>

                {msg.isError && lastPrompt && (
                  <button
                    type="button"
                    onClick={() => sendMessage(lastPrompt)}
                    disabled={sending}
                    className="kr-btn mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 px-3 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#ff1a2c]" />
                    <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
                  </button>
                )}

                {/* Verified Exercise Links */}
                {msg.recommendedExercises && msg.recommendedExercises.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#ff1a2c]">
                      <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isAr ? 'تمارين من المكتبة:' : 'Exercises in library:'}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.recommendedExercises.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => onOpenExercise(ex.id)}
                          className="rounded-lg border border-[#ff3b4a]/40 bg-[#07070a] px-2.5 py-1.5 text-xs font-semibold text-[#ff6672] hover:border-[#ff1a2c]"
                        >
                          {ex.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Verified Equipment Links */}
                {msg.recommendedEquipment && msg.recommendedEquipment.length > 0 && (
                  <div className="mt-2.5 border-t border-white/10 pt-2.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#ff1a2c]">
                      <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isAr ? 'أجهزة من المكتبة:' : 'Equipment in library:'}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.recommendedEquipment.map((eq) => (
                        <button
                          key={eq.id}
                          type="button"
                          onClick={() => onOpenEquipment(eq.id)}
                          className="rounded-lg border border-[#a8000f]/50 bg-[#07070a] px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:border-[#ff1a2c]"
                        >
                          {eq.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirmation-gated Weekly Planner Proposal */}
                {msg.weekProposal && (
                  <div className="mt-3 rounded-xl border border-[#ff1a2c]/35 bg-[#07070a] p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-bold text-[#ff1a2c]">
                      <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                      <span>{msg.weekProposal.summary || (isAr ? 'مقترح جدول الأسبوع' : 'Proposed weekly plan')}</span>
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-4">
                      {msg.weekProposal.schedule.map((splitIdx, dayIdx) => (
                        <span key={dayIdx} className="text-[11px] text-zinc-300">
                          <strong className="text-white">{isAr ? DAYS_OF_WEEK[dayIdx]?.ar : DAYS_OF_WEEK[dayIdx]?.en}:</strong>{' '}
                          {isAr ? SPLIT_TYPES[splitIdx]?.ar : SPLIT_TYPES[splitIdx]?.en}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.appliedWeek ? (
                        <span className="inline-flex items-center gap-1 font-bold text-red-300">
                          <Check className="h-4 w-4" />
                          {isAr ? 'تمت الإضافة لجدول الأسبوع' : 'Added to your week'}
                        </span>
                      ) : confirmingWeekId === msg.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmWeek(msg)}
                            className="kr-btn kr-btn-gold min-h-[38px] px-3 text-xs"
                          >
                            {isAr ? 'نعم، طبّق الجدول' : 'Confirm & apply'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingWeekId(null)}
                            className="kr-btn min-h-[38px] px-3 text-xs"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingWeekId(msg.id)}
                          className="kr-btn kr-btn-blue min-h-[38px] px-3 text-xs"
                        >
                          {isAr ? 'أضف لجدول الأسبوع' : 'Add to my week'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Confirmation-gated Diet Notepad Proposal */}
                {msg.dietProposal && msg.dietProposal.meals.length > 0 && (
                  <div className="mt-3 rounded-xl border border-[#ff1a2c]/35 bg-[#07070a] p-3 text-xs">
                    <p className="flex items-center gap-1.5 font-bold text-[#ff1a2c]">
                      <Utensils className="h-4 w-4" aria-hidden="true" />
                      <span>{msg.dietProposal.summary || (isAr ? 'مقترح وجبات اليوم' : 'Proposed meals')}</span>
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] text-zinc-300 tabular-nums">
                      {msg.dietProposal.meals.map((meal, idx) => (
                        <li key={idx}>
                          <strong className="text-white">
                            {isAr ? MEAL_TYPES[meal.typeIndex]?.ar : MEAL_TYPES[meal.typeIndex]?.en}:
                          </strong>{' '}
                          {meal.name} ({meal.calories} kcal · P{meal.protein}g / C{meal.carbs}g / F{meal.fats}g)
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.appliedDiet ? (
                        <span className="inline-flex items-center gap-1 font-bold text-red-300">
                          <Check className="h-4 w-4" />
                          {isAr ? 'تمت الإضافة لنوتة الأكل' : 'Added to diet notepad'}
                        </span>
                      ) : confirmingDietId === msg.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmDiet(msg)}
                            className="kr-btn kr-btn-gold min-h-[38px] px-3 text-xs"
                          >
                            {isAr ? 'نعم، أضف الوجبات' : 'Confirm & add meals'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingDietId(null)}
                            className="kr-btn min-h-[38px] px-3 text-xs"
                          >
                            {isAr ? 'إلغاء' : 'Cancel'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingDietId(msg.id)}
                          className="kr-btn kr-btn-garnet min-h-[38px] px-3 text-xs"
                        >
                          {isAr ? 'أضف لنوتة النظام الغذائي' : 'Add to diet notepad'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex items-start">
            <div className="rounded-2xl border border-white/10 bg-[#13131a] px-4 py-3 text-sm text-zinc-300">
              {isAr ? 'كابتن KR بيكتبلك الرد...' : 'Captain KR is thinking...'}
            </div>
          </div>
        )}
      </div>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2 border-t border-white/10 bg-[#111116] p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          placeholder={
            isAr
              ? 'اسأل كابتن KR (مصري أو فصحى أو English)...'
              : 'Ask Captain KR (English or Arabic)...'
          }
          aria-label={isAr ? 'رسالتك لكابتن KR' : 'Message Captain KR'}
          className="kr-control min-h-[44px] flex-1 px-3 text-sm"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label={isAr ? 'إرسال' : 'Send'}
          className="kr-btn kr-btn-gold inline-flex h-11 w-11 shrink-0 items-center justify-center"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
