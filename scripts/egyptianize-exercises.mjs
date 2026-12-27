import 'dotenv/config';
import fs from 'node:fs';
import { GoogleGenAI } from '@google/genai';

const MODEL = 'gemini-3.5-flash-lite';
const CATALOG_PATH = 'src/data/exercises.catalog.json';

const GLOSSARY = `
You are an expert Egyptian gym coach translating English exercise names into the MOST COMMON, NATURAL, WIDELY USED Egyptian gym Arabic names (المصطلحات المنتشرة في جيمات مصر).

STRICT RULES:
1. Natural Arabic word order (NO literal English word order like "بالدمبل ضغط صدر", write "بنش برس بالدمبل مستوي" or "ضغط صدر مستوي بالدمبل").
2. Keep short, clear, recognizable names used by Egyptian gym-goers:
   - Bench Press -> بنش برس (مستوي / عالي / ديكلاين أو منخفض)
   - Incline -> عالي (مائل) / Decline -> منخفض (ديكلاين) / Flat -> مستوي
   - Dumbbell Flyes / Fly -> تفتيح بالدمبل / Cable Crossover -> كروس أوفر بالكابل
   - Pec Deck / Butterfly -> فراشة (بيك ديك)
   - Pushups -> ضغط (بوش أب)
   - Dips -> متوازي (ديبس)
   - Pullups / Chinups -> عقلة (قبضة واسعة / عكسية / ضيقة)
   - Lat Pulldown -> سحب عالي (لات بول داون)
   - Seated Cable Row -> سحب أرضي بالكابل
   - Bent-Over Barbell Row -> سحب بار منحني (روينج بالبار)
   - One-Arm Dumbbell Row -> منشار بالدمبل (تجديف ذراع واحد)
   - T-Bar Row -> سحب تي بار
   - Face Pull -> فيس بول بالكابل
   - Shrugs -> ترابيس (شرجز)
   - Deadlift -> ديدليفت (رفعة مميتة) / Romanian Deadlift -> ديدليفت روماني
   - Squat -> سكوات / Front Squat -> سكوات أمامي / Hack Squat -> هاك سكوات / Goblet Squat -> جوبلت سكوات
   - Leg Press -> ليج برس (ضغط أرجل) / Leg Extension -> أمامية رجل (ليج إكستنشن)
   - Seated/Lying Leg Curl -> خلفية رجل جالس/نائم (ليج كيرل)
   - Calf Raise -> سمانة (واقف / جالس)
   - Lunges -> طعن (لانجز) / Split Squat -> سكوات سبليت (بلغاري أو طعن ثابت)
   - Hip Thrust / Glute Bridge -> هيب ثرست / جسر أرداف
   - Thigh Abductor -> خارجي فخذ (أبداكتور) / Thigh Adductor -> ضامة (أداكتور)
   - Overhead/Military/Shoulder Press -> ضغط كتف (أوفرهيد برس / عسكري)
   - Lateral Raise -> رفرفة جانبي / Front Raise -> رفرفة أمامي / Rear Delt -> رفرفة خلفي
   - Upright Row -> سحب للذقن (أب رايت رو)
   - Bicep Curl -> بايسبس (كيرل) / Hammer Curl -> هامر / Preacher Curl -> بايسبس على بنش بريتشر / Concentration Curl -> بايسبس تركيز
   - Triceps Pushdown -> ترايسبس بوش داون (دفع لأسفل) / Skull Crusher -> ترايسبس نائم للرأس (سكال كراشر) / Kickback -> كيك باك ترايسبس
   - Wrist Curl -> ساعد (ريست كيرل)
   - Crunch -> كرانش بطن / Plank -> بلانك / Sit-up -> بطن كامل (سيت أب) / Leg Raise -> رفع أرجل للبطن / Russian Twist -> روسيان تويست
   - EZ Bar -> بار زجزاج / Trap Bar -> تراب بار (سداسي)
   - Band -> أستك مقاومة / Kettlebell -> كيتل بل / Medicine Ball -> كرة طبية / Exercise Ball -> كرة سويسرية / Foam Roll (SMR) -> فك عضلي بالفوم رولر
   - Battling Ropes -> حبال قتالية (باتل روبس)
   - Jumping Jacks -> قفز فتح وضم (جامبنج جاكس) / Butt Kicks -> جري بكعب للخلف / Burpees -> بيربي / Sprints -> سبرنتات (جري سريع)
   - Stretching -> إطالة
3. NEVER leave untranslated English phrases or awkward literal prepositions (NO "مع بقبضة", NO "Against", NO "Behind", NO "On Knees", NO "Multiple Response", NO "with" or "and"). Keep optional parenthetical Egyptian gym nicknames short and Arabic (e.g. "بنش برس بالبار مستوي (قبضة متوسطة)", "بارت إطالة" -> "إطالة"). Use NO Latin letters except standard acronyms if truly clearer (preferably pure Arabic — e.g. GHD, TRX, Zottman -> زوتمان).
4. Return ONLY a JSON object mapping each exact "id" to its clean Egyptian Arabic name string.
`;

function extractJsonObject(raw) {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from model response: ' + cleaned.slice(0, 200));
  }
}

async function translateBatch(ai, batch, batchNum, totalBatches) {
  const payload = batch.map((e) => ({
    id: e.id,
    en: e.en,
    eq: e.equipment,
    m: e.primaryMuscles[0] || '',
    cat: e.category,
  }));

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resp = await ai.interactions.create({
        model: MODEL,
        system_instruction: GLOSSARY,
        input: `Translate all ${payload.length} exercises below to natural Egyptian gym Arabic. Return ONLY a JSON object { "<id>": "<arabic name>" }:\n${JSON.stringify(payload)}`,
        response_format: { type: 'text', mime_type: 'application/json' },
        generation_config: { thinking_level: 'minimal' },
      });

      const raw =
        (resp.output_text) ||
        (resp.outputs || []).filter((o) => o.type === 'text').map((o) => o.text).join('') ||
        '';

      const map = extractJsonObject(raw);
      let hit = 0;
      for (const e of batch) {
        if (typeof map[e.id] === 'string' && map[e.id].trim().length >= 2) {
          hit++;
        }
      }
      if (hit < batch.length * 0.9) {
        throw new Error(`Batch ${batchNum}: only got ${hit}/${batch.length} entries`);
      }
      console.log(`Batch ${batchNum}/${totalBatches} done (${hit}/${batch.length})`);
      return map;
    } catch (err) {
      console.warn(`Batch ${batchNum} attempt ${attempt} failed:`, err.message);
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function main() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const exercises = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));

  const BATCH_SIZE = 60;
  const batches = [];
  for (let i = 0; i < exercises.length; i += BATCH_SIZE) {
    batches.push(exercises.slice(i, i + BATCH_SIZE));
  }

  console.log(`Translating ${exercises.length} exercises in ${batches.length} batches (concurrency 4)...`);
  const merged = {};
  const CONCURRENCY = 4;
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const slice = batches.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      slice.map((b, idx) => translateBatch(ai, b, i + idx + 1, batches.length))
    );
    for (const r of results) Object.assign(merged, r);
  }

  let updatedNames = 0;
  let fixedTypos = 0;

  for (const ex of exercises) {
    if (typeof merged[ex.id] === 'string' && merged[ex.id].trim().length >= 2) {
      ex.ar = merged[ex.id].trim().replace(/\s+/g, ' ');
      updatedNames++;
    }

    // Fix systematic Arabic grammar typos in instructionsAr
    if (Array.isArray(ex.instructionsAr)) {
      ex.instructionsAr = ex.instructionsAr.map((line) => {
        let fixed = line;
        if (fixed.startsWith('تخذ ')) {
          fixed = 'اتخذ ' + fixed.slice(4);
          fixedTypos++;
        }
        fixed = fixed
          .replaceAll('وثبّت وزن الجسم جيداً', 'وثبّت جسمك جيداً')
          .replaceAll('وثبّت الأداة جيداً', 'وثبّت جسمك والأداة جيداً')
          .replaceAll('ثبّت وزن الجسم', 'ثبّت جسمك')
          .replaceAll('اضبط وضع جسمك وثبّت أخرى', 'اضبط وضع جسمك جيداً');
        return fixed;
      });
    }
  }

  fs.writeFileSync(CATALOG_PATH, JSON.stringify(exercises, null, 2) + '\n', 'utf8');
  console.log(`Saved ${updatedNames}/${exercises.length} Egyptian Arabic exercise names. Fixed ${fixedTypos} typos.`);

  // Quick quality audit
  const stillWeird = exercises.filter((e) => /(مع\s+بقبضة|Against|Behind|On Knees|Multiple Response|single response|Skull Crusher|Russian Twists)/i.test(e.ar));
  const latinCount = exercises.filter((e) => /[a-zA-Z]{3,}/.test(e.ar)).length;
  console.log(`Post-check -> Latin 3+ char words: ${latinCount}, Remaining weird tokens: ${stillWeird.length}`);
  if (stillWeird.length) console.log('Weird sample:', stillWeird.slice(0, 10).map((x) => `${x.id}: ${x.ar}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
