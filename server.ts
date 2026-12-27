import express from 'express';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { EQUIPMENT_CATALOG } from './src/data/equipment.ts';
import { DAYS_OF_WEEK, MEAL_TYPES, SPLIT_TYPES } from './src/data/taxonomy.ts';
import type { ExerciseItem, UserFitnessProfile } from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-3.5-flash-lite';

// Load verified exercise catalog once on startup for strict grounding
const catalogPath = path.resolve(__dirname, 'src/data/exercises.catalog.json');
const EXERCISE_CATALOG: ExerciseItem[] = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const EXERCISE_BY_ID = new Map(EXERCISE_CATALOG.map((e) => [e.id, e]));
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_CATALOG.map((e) => [e.id, e]));

// Build compact lookup reference for Captain KR so recommendations stay grounded in BOTH libraries
function buildRelevantLibraryContext(userMessage: string, profile: UserFitnessProfile): string {
  const q = `${userMessage} ${profile.goal || ''} ${profile.equipment || ''} ${profile.injuries || ''}`.toLowerCase();

  // Pick keyword-relevant exercises first, plus balanced core staples
  const keywords = q
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 12);

  const scored = EXERCISE_CATALOG.map((ex) => {
    const hay = `${ex.en} ${ex.ar} ${ex.primaryMuscles.join(' ')} ${ex.equipment} ${ex.category}`.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (hay.includes(kw)) score += 3;
    }
    if (
      [
        'Barbell_Bench_Press_-_Medium_Grip',
        'Incline_Dumbbell_Press',
        'Dumbbell_Bench_Press',
        'Pushups',
        'Butterfly',
        'Cable_Crossover',
        'Barbell_Squat',
        'Goblet_Squat',
        'Leg_Press',
        'Leg_Extensions',
        'Seated_Leg_Curl',
        'Romanian_Deadlift',
        'Barbell_Hip_Thrust',
        'Standing_Calf_Raises',
        'Wide-Grip_Lat_Pulldown',
        'Seated_Cable_Rows',
        'One-Arm_Dumbbell_Row',
        'Bent_Over_Barbell_Row',
        'Pullups',
        'Face_Pull',
        'Dumbbell_Shoulder_Press',
        'Side_Lateral_Raise',
        'Barbell_Curl',
        'Hammer_Curls',
        'Triceps_Pushdown_-_Rope_Attachment',
        'Standing_Dumbbell_Triceps_Extension',
        'Plank',
        'Hanging_Leg_Raise',
        'Cable_Crunch',
        'Running_Treadmill',
        'Elliptical_Trainer',
        'Rowing_Stationary',
      ].includes(ex.id)
    ) {
      score += 2;
    }
    return { ex, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 48)
    .map((x) => `${x.ex.id}|${x.ex.ar}|${x.ex.en}`);

  // Send compact keyword-relevant + popular equipment IDs so prompt stays super fast
  const eqScored = EQUIPMENT_CATALOG.map((item) => {
    const hay = `${item.id} ${item.en} ${item.ar} ${item.groupId} ${item.altNamesEn.join(' ')} ${item.altNamesAr.join(' ')}`.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (hay.includes(kw)) score += 3;
    }
    return { item, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((x) => `${x.item.id}|${x.item.ar}|${x.item.en}`);

  return [
    'VERIFIED_EXERCISES (id|ar|en):',
    ...scored,
    '',
    'VERIFIED_EQUIPMENT (id|ar|en):',
    ...eqScored,
    '',
    `MEAL_TYPES: ${MEAL_TYPES.map((m, i) => `${i}=${m.ar}`).join(', ')}`,
    `SPLITS: ${SPLIT_TYPES.map((s, i) => `${i}=${s.ar}`).join(', ')}`,
    `DAYS: ${DAYS_OF_WEEK.map((d, i) => `${i}=${d.ar}`).join(', ')}`,
  ].join('\n');
}

const RED_FLAG_RE =
  /(chest pain|can'?t breathe|shortness of breath|faint(ing|ed)?|dizzy|passed out|heart racing|severe pain|broken bone|pop in my|الم في الصدر|ألم في الصدر|وجع في الصدر|ضيق نفس|ضيق في التنفس|دوخ[ةه]|اغماء|إغماء|اغمي علي|كسور|اصابه خطيره|إصابة خطيرة|تمزق|تنميل شديد)/i;

function getSystemInstruction(lang: string, profile: UserFitnessProfile, libraryContext: string): string {
  const profileText = Object.entries(profile || {})
    .filter(([, v]) => typeof v === 'string' && v.trim().length > 0)
    .map(([k, v]) => `${k}: ${String(v).trim().slice(0, 120)}`)
    .join('; ');

  return `You are "Captain KR" (كابتن KR), an experienced, friendly, practical gym coach at KR GYM.

LANGUAGE & TONE:
- Always reply in the exact language and dialect the user uses. If they write Egyptian Arabic (e.g., "ازيك", "عايز", "بتمرن", "العضلة"), reply warmly in clear, natural Egyptian Arabic. If they write Modern Standard Arabic, reply in clear Arabic. If they write English, reply in English.
- Write clean, natural Arabic spelling with no garbled or random transliterated words; keep exercise/machine names clear.
- Inside the visible "reply" text, write plain conversational text WITHOUT markdown asterisks (**bold**) and WITHOUT raw underscore IDs (like Smith_Machine_Bench_Press) — put IDs ONLY in recommendedExerciseIds / recommendedEquipmentIds.
- Default UI language preference (only if user message is ambiguous): ${lang === 'en' ? 'English' : 'Arabic'}.
- Keep replies structured, practical, motivating, and concise (short paragraphs / bullet points). No robotic filler.

ONBOARDING BEFORE MAKING A FULL PLAN:
- Current saved user profile: ${profileText || 'Not filled yet.'}
- If the user asks for a full workout plan or meal plan and key details are missing (goal, age, weight, height, experience, injuries, training days per week, available equipment), warmly ask the missing questions first before proposing a full plan.

STRICT LIBRARY GROUNDING:
- Recommend ONLY exercises and equipment whose exact IDs appear in VERIFIED_EXERCISES / VERIFIED_EQUIPMENT below. Never invent IDs or URLs.
- When a machine is busy, suggest verified alternatives from the lists.

NON-NEGOTIABLE SAFETY RULES:
1. NEVER recommend, dose, cycle, or encourage anabolic steroids, SARMs, peptides, growth hormone, DNP, clenbuterol, or any unprescribed PEDs.
2. NEVER design crash diets or extreme dehydration protocols.
3. For chest pain, fainting, dizziness, shortness of breath, numbness, or acute/serious injury: set safetyAlert=true and tell them clearly to STOP training immediately and seek urgent medical help.
4. For under-18s, pregnancy/postpartum, or medical conditions: set safetyAlert=true and advise seeing a doctor/sports specialist.

OUTPUT FORMAT (return ONLY valid JSON object, no markdown fences):
{
  "reply": "your coaching message",
  "safetyAlert": false,
  "recommendedExerciseIds": ["Exact_Id_From_List"],
  "recommendedEquipmentIds": ["exact-id-from-list"],
  "weekProposal": { "include": false, "daysPerWeek": 4, "schedule": [4,5,0,4,5,0,0], "summary": "" },
  "dietProposal": { "include": false, "summary": "", "meals": [] }
}
For weekProposal: set include=true ONLY when actively proposing a weekly split (schedule MUST have 7 integers 0..12 for Sat..Fri).
For dietProposal: set include=true ONLY when proposing realistic meals (each meal: {"typeIndex":0..5,"name":"...","calories":500,"protein":40,"carbs":50,"fats":15}).

${libraryContext}`;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      exercises: EXERCISE_CATALOG.length,
      equipment: EQUIPMENT_CATALOG.length,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      model: MODEL,
    });
  });

  app.post('/api/coach', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'كابتن KR غير متاح حالياً لأن مفتاح الخدمة غير مهيأ على الخادم. / Captain KR AI service key is not configured.',
      });
      return;
    }

    const body = req.body ?? {};
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const lang = body.lang === 'en' ? 'en' : 'ar';
    const profile: UserFitnessProfile =
      body.profile && typeof body.profile === 'object' ? body.profile : {};
    const history: { role: string; text: string }[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (h: unknown): h is { role: string; text: string } =>
              Boolean(h) &&
              typeof (h as { role?: unknown }).role === 'string' &&
              typeof (h as { text?: unknown }).text === 'string'
          )
          .slice(-6)
      : [];

    if (!message || message.length > 2000) {
      res.status(400).json({
        error:
          lang === 'en'
            ? 'Please send a message between 1 and 2000 characters.'
            : 'اكتب رسالة بين 1 و2000 حرف.',
      });
      return;
    }

    const redFlagTriggered = RED_FLAG_RE.test(message);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const libraryContext = buildRelevantLibraryContext(message, profile);
      const systemInstruction = getSystemInstruction(lang, profile, libraryContext);

      const historyText = history
        .map((h) => `${h.role === 'assistant' ? 'Captain KR' : 'User'}: ${h.text.slice(0, 450)}`)
        .join('\n');

      const promptInput = historyText
        ? `Recent conversation:\n${historyText}\n\nLatest user message:\n${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error:
            lang === 'en'
              ? 'Captain KR did not return a response. Please try again.'
              : 'كابتن KR لم يرد هذه المرة. حاول إرسال رسالتك مرة أخرى.',
        });
        return;
      }

      const parsed = extractJsonObject(rawText) ?? {
        reply: rawText,
        safetyAlert: redFlagTriggered,
        recommendedExerciseIds: [],
        recommendedEquipmentIds: [],
        weekProposal: { include: false },
        dietProposal: { include: false },
      };

      // Strictly verify all recommended IDs against BOTH real catalogs
      const recExIds = Array.isArray(parsed.recommendedExerciseIds)
        ? parsed.recommendedExerciseIds
        : [];
      const recommendedExercises = [...new Set(recExIds.map((x) => String(x || '').trim()))]
        .filter((id) => EXERCISE_BY_ID.has(id))
        .slice(0, 8)
        .map((id) => {
          const ex = EXERCISE_BY_ID.get(id)!;
          return { id: ex.id, name: lang === 'en' ? ex.en : ex.ar };
        });

      const recEqIds = Array.isArray(parsed.recommendedEquipmentIds)
        ? parsed.recommendedEquipmentIds
        : [];
      const recommendedEquipment = [...new Set(recEqIds.map((x) => String(x || '').trim()))]
        .filter((id) => EQUIPMENT_BY_ID.has(id))
        .slice(0, 8)
        .map((id) => {
          const item = EQUIPMENT_BY_ID.get(id)!;
          return { id: item.id, name: lang === 'en' ? item.en : item.ar };
        });

      // Validate optional week proposal
      let weekProposal = null;
      const wp = parsed.weekProposal as Record<string, unknown> | undefined;
      if (wp && wp.include === true && Array.isArray(wp.schedule) && wp.schedule.length === 7) {
        const cleanSchedule = wp.schedule.map((val) => {
          const n = Math.round(Number(val));
          return Number.isFinite(n) ? Math.min(12, Math.max(0, n)) : 0;
        });
        const activeCount = cleanSchedule.filter((v) => v > 0).length;
        weekProposal = {
          daysPerWeek: activeCount || Math.min(6, Math.max(3, Number(wp.daysPerWeek) || 3)),
          schedule: cleanSchedule,
          summary: typeof wp.summary === 'string' ? wp.summary.slice(0, 280) : '',
        };
      }

      // Validate optional diet proposal (clamp safe non-negative numbers)
      let dietProposal = null;
      const dp = parsed.dietProposal as Record<string, unknown> | undefined;
      if (dp && dp.include === true && Array.isArray(dp.meals) && dp.meals.length > 0) {
        const cleanMeals = dp.meals
          .slice(0, 6)
          .map((m) => {
            const meal = m as Record<string, unknown>;
            const typeIndex = Math.min(5, Math.max(0, Math.round(Number(meal.typeIndex) || 0)));
            return {
              typeIndex,
              name: typeof meal.name === 'string' ? meal.name.trim().slice(0, 120) : '',
              calories: Math.max(0, Math.min(3000, Math.round(Number(meal.calories) || 0))),
              protein: Math.max(0, Math.min(250, Math.round((Number(meal.protein) || 0) * 10) / 10)),
              carbs: Math.max(0, Math.min(400, Math.round((Number(meal.carbs) || 0) * 10) / 10)),
              fats: Math.max(0, Math.min(150, Math.round((Number(meal.fats) || 0) * 10) / 10)),
            };
          })
          .filter((m) => m.name.length > 0);

        if (cleanMeals.length > 0) {
          dietProposal = {
            summary: typeof dp.summary === 'string' ? dp.summary.slice(0, 280) : '',
            meals: cleanMeals,
          };
        }
      }

      res.json({
        reply: typeof parsed.reply === 'string' ? parsed.reply : '',
        safetyAlert: Boolean(parsed.safetyAlert) || redFlagTriggered,
        recommendedExercises,
        recommendedEquipment,
        weekProposal,
        dietProposal,
      });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const msg = err instanceof Error ? err.message : 'Unexpected AI service error.';
      console.error('Captain KR /api/coach error:', msg);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Could not reach Captain KR right now. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KR GYM server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
