import fs from 'node:fs';
import path from 'node:path';

const catalogPath = path.resolve('src/data/exercises.catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

// Delete superseded files in public/exercises-extra
const unused = [
  'High_Knees_0.gif',
  'Hill_Sprints_0.jpg',
  'Jumping_Jacks_0.jpg',
  'Kickboard_Swimming_0.jpg',
  'Shuttle_Runs_0.jpg',
  'Sprints_0.jpg',
  'Swimming_Backstroke_0.jpg',
];
for (const f of unused) {
  const p = path.resolve('public/exercises-extra', f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

const PATCHES = {
  Aqua_Jogging: {
    ar: 'الجري في الماء (أكوا جوجينج)',
    images: ['/exercises-extra/Aqua_Jogging_0.jpg'],
    source: 'Wikimedia Commons (Huntsville Ontario)',
    license: 'CC BY 2.0',
  },
  Assault_Runner: {
    ar: 'المشاية المنحنية (أساولت رانر)',
    images: ['/exercises-extra/Assault_Runner_0.jpg', '/exercises-extra/Assault_Runner_1.jpg'],
    source: 'Wikimedia Commons (Burkhard Mücke)',
    license: 'CC BY-SA 4.0',
  },
  Burpees: {
    ar: 'البيربي (Burpees)',
    images: ['/exercises-extra/Burpees_0.jpg', '/exercises-extra/Burpees_1.jpg'],
    source: 'Wikimedia Commons (Taco fleur)',
    license: 'CC BY-SA 4.0',
  },
  Butt_Kicks: {
    ar: 'ركلات الكعب للخلف (Butt Kicks)',
    images: ['/src/assets/images/butt_kicks_true_1798398062199.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Fan_Bike: {
    ar: 'دراجة الهواء (Fan / Assault Bike)',
    images: ['/exercises-extra/Fan_Bike_0.jpg'],
    source: 'Wikimedia Commons (HybridFitty)',
    license: 'CC BY 4.0',
  },
  High_Knees: {
    ar: 'رفع الركب عالياً (High Knees)',
    images: ['/src/assets/images/butt_kicks_exercise_1798398045888.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Hiking: {
    ar: 'المشي الجبلي (Hiking)',
    images: ['/exercises-extra/Hiking_0.jpg'],
    source: 'Wikimedia Commons (Kafziel)',
    license: 'CC BY-SA 3.0',
  },
  Hill_Sprints: {
    ar: 'عدو سريع صعوداً على مرتفع',
    images: ['/src/assets/images/hill_sprints_exercise_1798398049141.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Jumping_Jacks: {
    ar: 'القفز النجمي (Jumping Jacks)',
    images: ['/src/assets/images/jumping_jacks_exercise_1798398047767.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Kettlebell_Halo: {
    ar: 'هالة الكيتل بل حول الرأس (Halo)',
    images: ['/src/assets/images/kettlebell_halo_exercise_1798398047411.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Kettlebell_Halo_With_Overhead_Extension: {
    ar: 'هالة الكيتل بل مع تمديد ترايسبس فوق الرأس',
    images: ['/src/assets/images/kb_halo_overhead_ext_1798398047092.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Kettlebell_Overhead_Triceps_Extension: {
    ar: 'تمديد الترايسبس فوق الرأس بالكيتل بل',
    images: ['/exercises-extra/Kettlebell_Overhead_Triceps_Extension_0.jpg'],
    source: 'Flickr via Openverse (personaltrainertoronto)',
    license: 'CC BY 2.0',
  },
  Kickboard_Swimming: {
    ar: 'سباحة بلوح الركل (Kickboard)',
    images: ['/src/assets/images/kickboard_swimming_action_1798398065237.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Rowing_On_Water: {
    ar: 'التجديف في الماء (قارب فردي)',
    images: ['/exercises-extra/Rowing_On_Water_0.jpg'],
    source: 'Wikimedia Commons (misgiv.Misgiv)',
    license: 'CC BY 3.0',
  },
  Rucking: {
    ar: 'المشي بحقيبة ثقيلة (Rucking)',
    images: ['/exercises-extra/Rucking_0.jpg'],
    source: 'Wikimedia Commons (U.S. Army / Spc. Elizabeth MacPherson)',
    license: 'Public domain',
  },
  Running_Outdoor: {
    ar: 'الجري في الهواء الطلق',
    images: ['/exercises-extra/Running_Outdoor_0.jpg'],
    source: 'Wikimedia Commons (Peter van der Sluijs)',
    license: 'CC BY-SA 3.0',
  },
  Shadow_Boxing: {
    ar: 'ملاكمة الظل (Shadow Boxing)',
    images: ['/exercises-extra/Shadow_Boxing_0.jpg', '/exercises-extra/Shadow_Boxing_1.jpg'],
    source: 'Wikimedia Commons (SSgt Matthew Davis)',
    license: 'Public domain',
  },
  Shuttle_Runs: {
    ar: 'الجري المكوكي (Shuttle Runs)',
    images: ['/src/assets/images/shuttle_runs_exercise_1798398048984.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Sprints: {
    ar: 'العدو السريع (Sprints)',
    images: ['/src/assets/images/sprints_action_1798398063372.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Swimming_Backstroke: {
    ar: 'السباحة على الظهر (Backstroke)',
    images: ['/src/assets/images/swimming_backstroke_action_1798398063165.jpg'],
    source: 'KR GYM studio illustration',
    license: 'App asset (AI-generated)',
  },
  Swimming_Breaststroke: {
    ar: 'السباحة على الصدر (Breaststroke)',
    images: ['/exercises-extra/Swimming_Breaststroke_0.jpg'],
    source: 'Wikimedia Commons (Adrian Pingstone)',
    license: 'Public domain',
  },
  Swimming_Butterfly: {
    ar: 'سباحة الفراشة (Butterfly)',
    images: ['/exercises-extra/Swimming_Butterfly_0.jpg'],
    source: 'Wikimedia Commons (Isiwal)',
    license: 'CC BY-SA 4.0',
  },
  Swimming_Freestyle: {
    ar: 'السباحة الحرة (Freestyle)',
    images: ['/exercises-extra/Swimming_Freestyle_0.jpg'],
    source: 'Wikimedia Commons (Chris 73)',
    license: 'Public domain',
  },
  Walking_Outdoor: {
    ar: 'المشي السريع في الهواء الطلق',
    images: ['/exercises-extra/Walking_Outdoor_0.jpg'],
    source: 'Wikimedia Commons (WrS.tm.pl)',
    license: 'CC0',
  },
};

let patched = 0;
for (const ex of catalog) {
  const patch = PATCHES[ex.id];
  if (!patch) continue;
  for (const img of patch.images) {
    const diskPath = img.startsWith('/src/')
      ? path.resolve(img.slice(1))
      : path.resolve('public', img.slice(1));
    if (!fs.existsSync(diskPath)) {
      throw new Error(`Missing file on disk for ${ex.id}: ${diskPath}`);
    }
  }
  ex.ar = patch.ar;
  ex.images = patch.images;
  ex.source = patch.source;
  ex.license = patch.license;
  patched++;
}

const stillMissing = catalog.filter((e) => !e.images || e.images.length === 0);
fs.writeFileSync(catalogPath, JSON.stringify(catalog));
console.log(`Patched ${patched} exercises. Total: ${catalog.length}. Missing images: ${stillMissing.length}`);
if (stillMissing.length > 0) {
  console.error('Still missing:', stillMissing.map((e) => e.id));
  process.exit(1);
}
