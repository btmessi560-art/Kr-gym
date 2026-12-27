import fs from 'node:fs';
import path from 'node:path';

const rawPath = path.resolve('src/data/exercises.raw.json');
const outPath = path.resolve('src/data/exercises.catalog.json');

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));

// Hand-crafted natural Arabic names for the most iconic gym exercises
const NAME_OVERRIDES = {
  'Barbell_Bench_Press_-_Medium_Grip': 'بنش برس بالبار مستوي (قبضة متوسطة)',
  'Barbell_Incline_Bench_Press_-_Medium_Grip': 'بنش برس بالبار عالي (قبضة متوسطة)',
  'Barbell_Decline_Bench_Press': 'بنش برس بالبار منخفض',
  'Dumbbell_Bench_Press': 'ضغط صدر بالدمبل مستوي',
  'Incline_Dumbbell_Press': 'ضغط صدر بالدمبل عالي',
  'Decline_Dumbbell_Bench_Press': 'ضغط صدر بالدمبل منخفض',
  'Dumbbell_Flyes': 'تفتيح صدر بالدمبل مستوي',
  'Incline_Dumbbell_Flyes': 'تفتيح صدر بالدمبل عالي',
  'Pushups': 'تمرين الضغط (بوش أب)',
  'Dips_-_Chest_Version': 'متوازي للصدر',
  'Dips_-_Triceps_Version': 'متوازي للترايسبس',
  'Butterfly': 'جهاز الفراشة للصدر (بيك ديك)',
  'Cable_Crossover': 'كروس أوفر بالكابل',
  'Low_Cable_Crossover': 'كروس أوفر بالكابل من أسفل',
  'Barbell_Squat': 'سكوات بالبار',
  'Front_Barbell_Squat': 'سكوات أمامي بالبار',
  'Goblet_Squat': 'جوبلت سكوات',
  'Hack_Squat': 'هاك سكوات',
  'Leg_Press': 'جهاز ضغط الأرجل (ليج برس)',
  'Leg_Extensions': 'رفرفة أرجل أمامي (ليج إكستنشن)',
  'Seated_Leg_Curl': 'رفرفة أرجل خلفي جالس',
  'Lying_Leg_Curls': 'رفرفة أرجل خلفي نائم',
  'Romanian_Deadlift': 'رفعة مميتة رومانية (رومانيان ديدليفت)',
  'Stiff-Legged_Barbell_Deadlift': 'رفعة مميتة بالبار برجل شبه مفرودة',
  'Barbell_Deadlift': 'الرفعة المميتة بالبار (ديدليفت)',
  'Sumo_Deadlift': 'ديدليفت سومو',
  'Barbell_Hip_Thrust': 'هيب ثرست بالبار',
  'Barbell_Glute_Bridge': 'جسر الأرداف بالبار',
  'Dumbbell_Lunges': 'طعن (لانجز) بالدمبل',
  'Barbell_Lunges': 'طعن (لانجز) بالبار',
  'Walking_Lunge': 'طعن بالمشي',
  'Standing_Calf_Raises': 'سمانة واقف',
  'Seated_Calf_Raise': 'سمانة جالس',
  'Pullups': 'عقلة بقبضة واسعة (بول أب)',
  'Chin-Up': 'عقلة بقبضة معكوسة (تشين أب)',
  'Wide-Grip_Lat_Pulldown': 'سحب عالي بقبضة واسعة',
  'Close-Grip_Front_Lat_Pulldown': 'سحب عالي أمامي بقبضة ضيقة',
  'V-Bar_Pulldown': 'سحب عالي بمقبض V',
  'Seated_Cable_Rows': 'سحب أرضي بالكابل جالس',
  'Bent_Over_Barbell_Row': 'تجديف بالبار منحني',
  'Bent_Over_Two-Dumbbell_Row': 'تجديف بالدمبل منحني',
  'One-Arm_Dumbbell_Row': 'تجديف بالدمبل بذراع واحدة (منشار)',
  'T-Bar_Row_with_Handle': 'تجديف تي بار بمقبض',
  'Straight-Arm_Pulldown': 'سحب عالي بذراع مستقيمة',
  'Face_Pull': 'فيس بول بالكابل (للكتف الخلفي)',
  'Reverse_Flyes': 'تفتيح عكسي بالدمبل للكتف الخلفي',
  'Reverse_Machine_Flyes': 'فراشة عكسية على الجهاز',
  'Hyperextensions_Back_Extensions': 'تمرين قطنية (هايبر إكستنشن)',
  'Standing_Military_Press': 'ضغط عسكري بالبار واقف',
  'Barbell_Shoulder_Press': 'ضغط كتف بالبار',
  'Dumbbell_Shoulder_Press': 'ضغط كتف بالدمبل',
  'Arnold_Dumbbell_Press': 'ضغط أرنولد بالدمبل',
  'Side_Lateral_Raise': 'رفرفة جانبي بالدمبل',
  'Front_Dumbbell_Raise': 'رفرفة أمامي بالدمبل',
  'Upright_Barbell_Row': 'سحب بار للذقن',
  'Barbell_Shrug': 'ترابيس بالبار (شرجز)',
  'Dumbbell_Shrug': 'ترابيس بالدمبل (شرجز)',
  'Barbell_Curl': 'بايسبس بالبار',
  'EZ-Bar_Curl': 'بايسبس بالبار الزجزاج',
  'Dumbbell_Bicep_Curl': 'بايسبس بالدمبل',
  'Dumbbell_Alternate_Bicep_Curl': 'بايسبس بالدمبل بالتبادل',
  'Hammer_Curls': 'بايسبس هامر (قبضة المطرقة)',
  'Incline_Dumbbell_Curl': 'بايسبس بالدمبل على بنش عالي',
  'Preacher_Curl': 'ارتكاز بايسبس (بريتشر كيرل)',
  'Concentration_Curls': 'بايسبس تركيز',
  'Cable_Hammer_Curls_-_Rope_Attachment': 'بايسبس هامر بالكابل بالحبل',
  'Triceps_Pushdown': 'ترايسبس دفع لأسفل بالكابل',
  'Triceps_Pushdown_-_Rope_Attachment': 'ترايسبس دفع لأسفل بالحبل',
  'Triceps_Pushdown_-_V-Bar_Attachment': 'ترايسبس دفع لأسفل بمقبض V',
  'Lying_Triceps_Press': 'ترايسبس نائم بالبار (سكال كراشر)',
  'EZ-Bar_Skullcrusher': 'ترايسبس سكال كراشر بالبار الزجزاج',
  'Standing_Dumbbell_Triceps_Extension': 'ترايسبس خلف الرأس بالدمبل',
  'Tricep_Dumbbell_Kickback': 'كيك باك ترايسبس بالدمبل',
  'Crunches': 'كرانش للبطن',
  'Plank': 'بلانك (ثبات للبطن)',
  'Hanging_Leg_Raise': 'رفع الأرجل معلق على العقلة',
  'Russian_Twist': 'روسيان تويست للبطن والجوانب',
  'Ab_Roller': 'عجلة البطن (أب رولر)',
  'Cable_Crunch': 'كرانش للبطن بالكابل',
  '3_4_Sit-Up': 'تمرين البطن ثلاثة أرباع (سيت أب)',
  'Side_Bridge': 'بلانك جانبي',
  'Mountain_Climbers': 'متسلق الجبال (ماونتن كلايمرز)',
  'Burpee': 'تمرين بيربي',
  'Jogging_Treadmill': 'جري خفيف على المشاية',
  'Running_Treadmill': 'جري على المشاية',
  'Bicycling_Stationary': 'دراجة ثابتة',
  'Elliptical_Trainer': 'جهاز الإليبتيكال',
  'Rowing_Stationary': 'جهاز التجديف (روينج)',
  'Stairmaster': 'جهاز السلالم (ستير ماستر)',
  'Farmer_s_Walk': 'مشية المزارع (فارمرز ووك)',
  'Wrist_Roller': 'لف الساعد بالوزن',
  'Palms-Up_Barbell_Wrist_Curl_Over_A_Bench': 'تمرين الساعد بالبار لراحة اليد لأعلى',
  'Thigh_Abductor': 'جهاز الفخذ الخارجي (المبعدة)',
  'Thigh_Adductor': 'جهاز الفخذ الداخلي (الضامة)',
  'Smith_Machine_Bench_Press': 'بنش برس على جهاز سميث',
  'Smith_Machine_Squat': 'سكوات على جهاز سميث',
  'Smith_Machine_Incline_Shoulder_Raise': 'ضغط كتف عالي على سميث',
  'Machine_Bench_Press': 'جهاز ضغط الصدر',
  'Machine_Shoulder_Military_Press': 'جهاز ضغط الكتف',
  'Leverage_Chest_Press': 'جهاز ضغط الصدر (ليفردج)',
  'Leverage_Incline_Chest_Press': 'جهاز ضغط الصدر العالي (ليفردج)',
  'Leverage_Decline_Chest_Press': 'جهاز ضغط الصدر المنخفض (ليفردج)',
  'Leverage_Iso_Row': 'جهاز تجديف ظهر منفصل (ليفردج)',
  'Leverage_High_Row': 'جهاز سحب علوي (ليفردج)',
  'Leverage_Shoulder_Press': 'جهاز ضغط الكتف (ليفردج)',
  'Leverage_Shrug': 'جهاز ترابيس (ليفردج)',
  'Split_Squat_with_Dumbbells': 'سبليت سكوات بالدمبل',
  'Bulgarian_Split_Squat': 'سبليت سكوات بلغاري',
  'Clean_and_Jerk': 'الرفع والنطر (كلين آند جيرك)',
  'Power_Clean': 'باور كلين',
  'Snatch': 'الخطف (سناتش)',
  'Kettlebell_Swing': 'مرجحة الكيتل بل (سوينج)',
  'Kettlebell_Turkish_Get-Up': 'النهوض التركي بالكيتل بل',
  'Kettlebell_Thruster': 'ثراستر بالكيتل بل',
  'Pull-Up': 'عقلة (بول أب)',
  'Inverted_Row': 'تجديف معكوس بوزن الجسم',
};

// Ordered phrase replacements for accurate Arabic exercise names
const NAME_PHRASES = [
  ['with Rope Attachment', 'بالحبل'],
  ['Rope Attachment', 'بالحبل'],
  ['V-Bar Attachment', 'بمقبض V'],
  ['Straight Bar', 'ببار مستقيم'],
  ['Medium Grip', 'بقبضة متوسطة'],
  ['Wide-Grip', 'بقبضة واسعة'],
  ['Wide Grip', 'بقبضة واسعة'],
  ['Close-Grip', 'بقبضة ضيقة'],
  ['Close Grip', 'بقبضة ضيقة'],
  ['Reverse Grip', 'بقبضة معكوسة'],
  ['Reverse-Grip', 'بقبضة معكوسة'],
  ['Neutral Grip', 'بقبضة محايدة'],
  ['Underhand', 'بقبضة سفلية معكوسة'],
  ['Overhand', 'بقبضة علوية'],
  ['Palms-Up', 'راحة اليد لأعلى'],
  ['Palms-Down', 'راحة اليد لأسفل'],
  ['Palms-In', 'راحة اليد للداخل'],
  ['One-Arm', 'بذراع واحدة'],
  ['Single-Arm', 'بذراع واحدة'],
  ['Single Arm', 'بذراع واحدة'],
  ['One-Leg', 'برجل واحدة'],
  ['Single-Leg', 'برجل واحدة'],
  ['Single Leg', 'برجل واحدة'],
  ['Two-Arm', 'بذراعين'],
  ['Two-Dumbbell', 'بدمبلين'],
  ['Alternating', 'بالتبادل'],
  ['Alternate', 'بالتبادل'],
  ['Standing', 'واقف'],
  ['Seated', 'جالس'],
  ['Lying', 'نائم'],
  ['Kneeling', 'على الركبتين'],
  ['Bent-Over', 'منحني'],
  ['Bent Over', 'منحني'],
  ['Incline', 'عالي'],
  ['Decline', 'منخفض'],
  ['Flat', 'مستوي'],
  ['Cable', 'بالكابل'],
  ['Smith Machine', 'على جهاز سميث'],
  ['Exercise Ball', 'على الكرة السويسرية'],
  ['Swiss Ball', 'على الكرة السويسرية'],
  ['Medicine Ball', 'بالكرة الطبية'],
  ['Stability Ball', 'على كرة التوازن'],
  ['Foam Roll', 'بالفوم رولر'],
  ['Resistance Band', 'بأستك المقاومة'],
  ['Bands', 'بأساتك المقاومة'],
  ['Band', 'بأستك المقاومة'],
  ['EZ-Bar', 'بالبار الزجزاج'],
  ['EZ Bar', 'بالبار الزجزاج'],
  ['E-Z Curl Bar', 'بالبار الزجزاج'],
  ['Kettlebell', 'بالكيتل بل'],
  ['Dumbbell', 'بالدمبل'],
  ['Dumbbells', 'بالدمبل'],
  ['Barbell', 'بالبار'],
  ['Machine', 'على الجهاز'],
  ['Leverage', 'ليفردج'],
  ['Plate', 'بطارة وزن'],
  ['Weighted', 'بوزن إضافي'],
  ['Assisted', 'بمساعدة'],
  ['Hanging', 'معلق'],
  ['Inverted', 'معكوس'],
  ['Overhead', 'فوق الرأس'],
  ['Behind the Neck', 'خلف الرقبة'],
  ['Behind-The-Neck', 'خلف الرقبة'],
  ['Stiff-Legged', 'برجل شبه مفرودة'],
  ['Straight-Arm', 'بذراع مستقيمة'],
  ['Straight-Leg', 'برجل مستقيمة'],
  ['Cross Body', 'عبر الجسم'],
  ['Cross-Body', 'عبر الجسم'],
  ['Romanian Deadlift', 'ديدليفت روماني'],
  ['Bench Press', 'ضغط صدر (بنش برس)'],
  ['Chest Press', 'ضغط صدر'],
  ['Shoulder Press', 'ضغط كتف'],
  ['Military Press', 'ضغط عسكري'],
  ['Overhead Press', 'ضغط فوق الرأس'],
  ['Leg Press', 'ضغط أرجل'],
  ['Lat Pulldown', 'سحب عالي'],
  ['Pulldown', 'سحب عالي'],
  ['Pushdown', 'دفع لأسفل'],
  ['Pullover', 'بول أوفر'],
  ['Pushup', 'ضغط (بوش أب)'],
  ['Pushups', 'ضغط (بوش أب)'],
  ['Push-Up', 'ضغط (بوش أب)'],
  ['Push-Ups', 'ضغط (بوش أب)'],
  ['Pullup', 'عقلة'],
  ['Pullups', 'عقلة'],
  ['Pull-Up', 'عقلة'],
  ['Pull-Ups', 'عقلة'],
  ['Chin-Up', 'عقلة معكوسة'],
  ['Crossover', 'كروس أوفر'],
  ['Lateral Raise', 'رفرفة جانبي'],
  ['Front Raise', 'رفرفة أمامي'],
  ['Rear Delt', 'كتف خلفي'],
  ['Leg Extension', 'رفرفة أرجل أمامي'],
  ['Leg Extensions', 'رفرفة أرجل أمامي'],
  ['Leg Curl', 'رفرفة أرجل خلفي'],
  ['Leg Curls', 'رفرفة أرجل خلفي'],
  ['Leg Raise', 'رفع الأرجل'],
  ['Calf Raise', 'سمانة'],
  ['Calf Raises', 'سمانة'],
  ['Knee Raise', 'رفع الركبتين'],
  ['Hip Thrust', 'هيب ثرست'],
  ['Glute Bridge', 'جسر الأرداف'],
  ['Glute Kickback', 'كيك باك أرداف'],
  ['Hip Extension', 'مد الحوض'],
  ['Hip Flexion', 'ثني الحوض'],
  ['Abductor', 'الفخذ الخارجي'],
  ['Adductor', 'الفخذ الداخلي'],
  ['Hammer Curl', 'بايسبس هامر'],
  ['Hammer Curls', 'بايسبس هامر'],
  ['Preacher Curl', 'ارتكاز بايسبس'],
  ['Concentration Curl', 'بايسبس تركيز'],
  ['Bicep Curl', 'بايسبس'],
  ['Biceps Curl', 'بايسبس'],
  ['Wrist Curl', 'تمرين الساعد'],
  ['Reverse Curl', 'كيرل معكوس'],
  ['Skullcrusher', 'سكال كراشر'],
  ['Kickback', 'كيك باك'],
  ['Triceps Extension', 'تمديد ترايسبس'],
  ['Tricep Extension', 'تمديد ترايسبس'],
  ['Triceps Press', 'ضغط ترايسبس'],
  ['Tricep', 'ترايسبس'],
  ['Triceps', 'ترايسبس'],
  ['Bicep', 'بايسبس'],
  ['Biceps', 'بايسبس'],
  ['Hammer', 'هامر'],
  ['Flyes', 'تفتيح'],
  ['Flye', 'تفتيح'],
  ['Fly', 'تفتيح'],
  ['Deadlift', 'رفعة مميتة (ديدليفت)'],
  ['Squat', 'سكوات'],
  ['Lunge', 'طعن (لانجز)'],
  ['Lunges', 'طعن (لانجز)'],
  ['Step-Up', 'صعود الدرجة'],
  ['Step-Ups', 'صعود الدرجة'],
  ['Step Up', 'صعود الدرجة'],
  ['Good Morning', 'جود مورنينج'],
  ['Shrug', 'ترابيس (شرجز)'],
  ['Shrugs', 'ترابيس (شرجز)'],
  ['Upright Row', 'سحب للذقن'],
  ['Face Pull', 'فيس بول'],
  ['High Row', 'سحب علوي'],
  ['Low Row', 'سحب سفلي'],
  ['T-Bar Row', 'تجديف تي بار'],
  ['Row', 'تجديف'],
  ['Rows', 'تجديف'],
  ['Dip', 'متوازي'],
  ['Dips', 'متوازي'],
  ['Crunch', 'كرانش للبطن'],
  ['Crunches', 'كرانش للبطن'],
  ['Sit-Up', 'سيت أب'],
  ['Sit-Ups', 'سيت أب'],
  ['Plank', 'بلانك'],
  ['Side Bend', 'ميل جانبي'],
  ['Russian Twist', 'روسيان تويست'],
  ['Twist', 'لف الجذع'],
  ['Woodchopper', 'الحطاب'],
  ['Wood Chop', 'الحطاب'],
  ['Hyperextension', 'قطنية'],
  ['Back Extension', 'قطنية'],
  ['Clean and Jerk', 'كلين آند جيرك'],
  ['Power Clean', 'باور كلين'],
  ['Hang Clean', 'هانج كلين'],
  ['Clean', 'كلين'],
  ['Snatch', 'خطف (سناتش)'],
  ['Thruster', 'ثراستر'],
  ['Swing', 'مرجحة'],
  ['Slam', 'ضربة بالكرة'],
  ['Throw', 'رمي'],
  ['Jump', 'قفز'],
  ['Box Jump', 'قفز على الصندوق'],
  ['Sprint', 'عدو سريع'],
  ['Jogging', 'جري خفيف'],
  ['Running', 'جري'],
  ['Walking', 'مشي'],
  ['Carry', 'حمل ومشي'],
  ['Walk', 'مشي'],
  ['Stretch', 'إطالة'],
  ['Stretching', 'إطالة'],
  ['SMR', 'تدليك عضلي'],
  ['Roll', 'دحرجة'],
  ['Foam', 'فوم'],
  ['Side', 'جانبي'],
  ['Front', 'أمامي'],
  ['Rear', 'خلفي'],
  ['Back', 'الظهر'],
  ['Chest', 'الصدر'],
  ['Shoulder', 'الكتف'],
  ['Shoulders', 'الأكتاف'],
  ['Abdominal', 'البطن'],
  ['Abs', 'البطن'],
  ['Oblique', 'الجوانب'],
  ['Obliques', 'الجوانب'],
  ['Forearm', 'الساعد'],
  ['Forearms', 'الساعدين'],
  ['Wrist', 'الرسغ'],
  ['Neck', 'الرقبة'],
  ['Hamstring', 'خلفية الفخذ'],
  ['Hamstrings', 'خلفية الفخذ'],
  ['Quad', 'أمامية الفخذ'],
  ['Quads', 'أمامية الفخذ'],
  ['Quadriceps', 'أمامية الفخذ'],
  ['Glute', 'الأرداف'],
  ['Glutes', 'الأرداف'],
  ['Calf', 'السمانة'],
  ['Calves', 'السمانة'],
  ['Groin', 'الفخذ الداخلي'],
  ['Lat', 'المجنص'],
  ['Lats', 'المجنص'],
  ['Arm', 'ذراع'],
  ['Arms', 'ذراعين'],
  ['Leg', 'رجل'],
  ['Legs', 'أرجل'],
  ['Knee', 'ركبة'],
  ['Hip', 'الحوض'],
  ['Ankle', 'الكاحل'],
  ['Floor', 'على الأرض'],
  ['Bench', 'على البنش'],
  ['Wall', 'على الحائط'],
  ['Rack', 'على الراك'],
  ['Platform', 'على المنصة'],
  ['Treadmill', 'على المشاية'],
  ['Press', 'ضغط'],
  ['Curl', 'كيرل'],
  ['Curls', 'كيرل'],
  ['Raise', 'رفع'],
  ['Raises', 'رفع'],
  ['Extension', 'مد / تمديد'],
  ['Extensions', 'مد / تمديد'],
  ['Pull', 'سحب'],
  ['Push', 'دفع'],
  ['Hold', 'ثبات'],
  ['Reverse', 'عكسي'],
  ['Narrow', 'ضيق'],
  ['Wide', 'واسع'],
  ['Deep', 'عميق'],
  ['Pause', 'مع ثبات'],
  ['Speed', 'سريع'],
  ['Power', 'باور'],
  ['Rotation', 'دوران'],
  ['External', 'خارجي'],
  ['Internal', 'داخلي'],
  ['Inner', 'داخلي'],
  ['Outer', 'خارجي'],
  ['Upper', 'علوي'],
  ['Lower', 'سفلي'],
  ['Middle', 'وسط'],
  ['Full', 'كامل'],
  ['Half', 'نصف'],
  ['Weighted', 'بوزن'],
  ['Bodyweight', 'بوزن الجسم'],
  ['With', 'مع'],
  ['On', 'على'],
  ['In', 'في'],
  ['To', 'إلى'],
  ['From', 'من'],
  ['And', 'و'],
  ['The', ''],
  ['A', ''],
  ['Version', 'نسخة'],
  ['Grip', 'قبضة'],
  ['Handle', 'مقبض'],
  ['Chain', 'سلسلة'],
  ['Chains', 'سلاسل'],
  ['Box', 'صندوق'],
  ['Board', 'لوح'],
  ['Rope', 'حبل'],
  ['Towel', 'منشفة'],
  ['Tire', 'إطار'],
  ['Sled', 'زلاجة دفع'],
  ['Yoke', 'يوك'],
  ['Keg', 'برميل'],
  ['Atlas', 'أطلس'],
  ['Stone', 'حجر'],
  ['Log', 'لوج'],
  ['Axle', 'أكسيل'],
  ['Bar', 'بار'],
  ['Ball', 'كرة'],
  ['Bell', 'بل'],
  ['Ring', 'حلقة'],
  ['Rings', 'حلقات'],
  ['Bridge', 'جسر'],
  ['Split', 'منقسم'],
  ['Bulgarian', 'بلغاري'],
  ['Romanian', 'روماني'],
  ['Sumo', 'سومو'],
  ['Hack', 'هاك'],
  ['Goblet', 'جوبلت'],
  ['Arnold', 'أرنولد'],
  ['Concentration', 'تركيز'],
  ['Preacher', 'بريتشر'],
  ['Spider', 'سبايدر'],
  ['Drag', 'دراج'],
  ['Seated', 'جالس'],
  ['Isometric', 'أيزومتريك (ثبات)'],
  ['Explosive', 'انفجاري'],
  ['Plyo', 'بلايو'],
  ['Plyometric', 'بلايومتريك'],
  ['Linear', 'خطي'],
  ['Dynamic', 'ديناميكي'],
  ['Static', 'ثابت'],
  ['Partner', 'مع شريك'],
  ['Self', 'ذاتي'],
  ['Around The World', 'حول العالم'],
  ['Step', 'خطوة'],
  ['Stance', 'وقفة'],
  ['Toe', 'أصابع القدم'],
  ['Heel', 'كعب'],
  ['Foot', 'قدم'],
  ['Feet', 'قدمين'],
  ['Hand', 'يد'],
  ['Hands', 'يدين'],
  ['Head', 'رأس'],
  ['Elbows', 'كوعين'],
  ['Elbow', 'كوع'],
  ['Spine', 'العمود الفقري'],
  ['Torso', 'الجذع'],
  ['Core', 'الجذع'],
  ['Balance', 'توازن'],
  ['Stretch', 'إطالة'],
  ['Twist', 'لف'],
  ['Turn', 'دوران'],
  ['Drop', 'نزول'],
  ['Touch', 'لمس'],
  ['Kick', 'ركلة'],
  ['Circle', 'دائرة'],
  ['Circles', 'دوائر'],
  ['Swing', 'مرجحة'],
  ['Tuck', 'ضم'],
  ['March', 'مسير'],
  ['Climb', 'تسلق'],
  ['Crawl', 'زحف'],
  ['Reach', 'مد اليد'],
  ['Rollout', 'رول أوت'],
  ['Superman', 'سوبرمان'],
  ['Bird Dog', 'بيرد دوج'],
  ['Windmill', 'طاحونة'],
  ['Jackknife', 'جاك نايف'],
  ['Scissor', 'مقص'],
  ['Scissors', 'مقص'],
  ['V-Up', 'في أب'],
  ['Dead Bug', 'ديد باج'],
  ['Bicycle', 'دراجة'],
  ['Stationary', 'ثابت'],
  ['Elliptical', 'إليبتيكال'],
  ['Rowing', 'تجديف'],
  ['Stair', 'سلالم'],
  ['Climb', 'تسلق'],
  ['Hurdle', 'حاجز'],
  ['Depth', 'عمق'],
  ['Broad', 'عريض'],
  ['Tuck Jump', 'قفز بضم الركبتين'],
  ['Skater', 'سكيتير'],
  ['Bounds', 'وثبات'],
  ['Bound', 'وثبة'],
  ['Hop', 'نطة'],
  ['Hops', 'نطات'],
  ['Skip', 'حجل'],
  ['Slide', 'انزلاق'],
  ['Shuffles', 'شفل جانبي'],
  ['Shuffle', 'شفل جانبي'],
  ['Carioca', 'كاريوكا'],
  ['Cone', 'قمع'],
  ['Ladder', 'سلم سرعة'],
  ['Pin', 'بن'],
  ['Rack Pull', 'راك بول'],
  ['Deficit', 'من منصة منخفضة'],
  ['Pause', 'توقف'],
  ['Tempo', 'ببطء وتحكم'],
  ['Partial', 'جزئي'],
  ['Lockout', 'قفل الحركة'],
  ['Bottoms Up', 'مقلوب'],
  ['Zercher', 'زيرشر'],
  ['Jefferson', 'جيفرسون'],
  ['Trap Bar', 'بار سداسي (تراب بار)'],
  ['Hex Bar', 'بار سداسي'],
  ['Safety Bar', 'سيفتي بار'],
  ['Neutral', 'محايد'],
  ['Pronated', 'علوية'],
  ['Supinated', 'معكوسة'],
  ['Mixed', 'مختلطة'],
  ['Hook', 'خطاف'],
  ['Figure', 'شكل'],
  ['Turkish Get-Up', 'النهوض التركي'],
  ['Farmers Walk', 'مشية المزارع'],
  ['Farmer Walk', 'مشية المزارع'],
  ['Prowler', 'براولر'],
  ['Wheelbarrow', 'عربة'],
  ['Battle Rope', 'حبل معركة'],
  ['Battle Ropes', 'حبال مقاومة'],
  ['Rope', 'حبل'],
  ['Sandbag', 'كيس رمل'],
  ['Chain', 'سلسلة'],
  ['Plate Pinch', 'ضغط الطارة بأصابع اليد'],
  ['Pinch', 'ضغط بالأصابع'],
  ['Wrist Roller', 'لف الساعد'],
  ['Gripper', 'مقوي القبضة'],
  ['Squeeze', 'عصر'],
  ['Pump', 'ضخ'],
  ['Circle', 'دائرة'],
  ['Figure 8', 'رقم 8'],
  ['Pass', 'تمرير'],
  ['Presses', 'ضغط'],
  ['Flies', 'تفتيح'],
];

// Sentence-level instruction translation dictionary (clean, clear gym Arabic)
const INST_REPLACEMENTS = [
  [/\bLie down on (?:a |an )?(flat )?bench\b/gi, 'استلقِ على البنش المستوي'],
  [/\bLie down on (?:a |an )?incline bench\b/gi, 'استلقِ على البنش العالي'],
  [/\bLie down on (?:a |an )?decline bench\b/gi, 'استلقِ على البنش المنخفض'],
  [/\bLie down on the floor\b/gi, 'استلقِ على الأرض'],
  [/\bLie (?:back |flat )?on (?:a |an )?flat bench\b/gi, 'استلقِ على ظهرك فوق بنش مستوي'],
  [/\bLie face down\b/gi, 'استلقِ على بطنك'],
  [/\bLie on your back\b/gi, 'استلقِ على ظهرك'],
  [/\bLie on your side\b/gi, 'استلقِ على جانبك'],
  [/\bSit down on (?:the |a )?bench\b/gi, 'اجلس على البنش'],
  [/\bSit on (?:the |a )?bench\b/gi, 'اجلس على البنش'],
  [/\bSit down at (?:a |the )?(?:pull-?down|lat) station\b/gi, 'اجلس على جهاز السحب العالي'],
  [/\bStand up straight\b/gi, 'قف باستقامة'],
  [/\bStand straight\b/gi, 'قف باستقامة'],
  [/\bStand with your feet shoulder[- ]width apart\b/gi, 'قف وقدماك بعرض الكتفين'],
  [/\bStand with your feet hip[- ]width apart\b/gi, 'قف وقدماك بعرض الحوض'],
  [/\bThis will be your starting position\.?/gi, 'هذه هي وضعية البداية.'],
  [/\bThat will be your starting position\.?/gi, 'هذه هي وضعية البداية.'],
  [/\bReturn to the starting position\.?/gi, 'ارجع بتحكم إلى وضعية البداية.'],
  [/\bSlowly return (?:the )?(?:weight|bar|barbell|dumbbell|dumbbells|handles?) to the starting position\.?/gi, 'ارجع بالوزن ببطء إلى وضعية البداية.'],
  [/\bRepeat for the recommended amount of repetitions\.?/gi, 'كرر التمرين لعدد التكرارات المطلوب.'],
  [/\bRepeat (?:this )?(?:movement|motion) for the recommended amount of (?:repetitions|reps)\.?/gi, 'كرر الحركة لعدد التكرارات المطلوب.'],
  [/\bSwitch sides and repeat\.?/gi, 'بدّل إلى الجانب الآخر وكرر.'],
  [/\bRepeat with the other (?:arm|leg|side)\.?/gi, 'كرر بنفس الطريقة مع الجهة الأخرى.'],
  [/\bHold (?:the )?contraction (?:for )?(?:a )?second\.?/gi, 'اثبت في وضعية الانقباض لثانية واحدة.'],
  [/\bHold (?:the )?position for (?:a )?(?:few )?seconds\.?/gi, 'اثبت في هذه الوضعية لعدة ثوانٍ.'],
  [/\bSqueeze (?:your )?([a-z\s]+?) at the top\b/gi, 'اعصر العضلة المستهدفة في أعلى الحركة'],
  [/\bKeep your back straight\b/gi, 'حافظ على استقامة ظهرك'],
  [/\bKeep your back flat\b/gi, 'حافظ على ظهرك مستوياً ومستقيماً'],
  [/\bKeep your chest up\b/gi, 'ارفع صدرك للأمام'],
  [/\bKeep your head up\b/gi, 'حافظ على استقامة رأسك ونظرك للأمام'],
  [/\bKeep your elbows (?:close to|tucked into|at) your sides\b/gi, 'أبقِ كوعيك قريبين من جسمك'],
  [/\bKeep your elbows locked\b/gi, 'حافظ على ثبات كوعيك'],
  [/\bKeep your core tight\b/gi, 'شد عضلات البطن والجذع'],
  [/\bKeep your abs tight\b/gi, 'شد عضلات البطن'],
  [/\bBreathe out as you\b/gi, 'أخرج الزفير أثناء'],
  [/\bExhale as you\b/gi, 'أخرج الزفير أثناء'],
  [/\bBreathe in as you\b/gi, 'خذ شهيقاً أثناء'],
  [/\bInhale as you\b/gi, 'خذ شهيقاً أثناء'],
  [/\bExhale\b/gi, 'أخرج الزفير'],
  [/\bInhale\b/gi, 'خذ شهيقاً'],
  [/\bPause for a second\b/gi, 'توقف لثانية واحدة'],
  [/\bSlowly lower\b/gi, 'اخفض الوزن ببطء'],
  [/\bLower the weight\b/gi, 'اخفض الوزن بتحكم'],
  [/\bLower the bar\b/gi, 'اخفض البار بتحكم'],
  [/\bLower the dumbbells\b/gi, 'اخفض الدمبلز بتحكم'],
  [/\bPress the weight\b/gi, 'ادفع الوزن'],
  [/\bPress the bar\b/gi, 'ادفع البار'],
  [/\bPress the dumbbells\b/gi, 'ادفع الدمبلز'],
  [/\bLift the weight\b/gi, 'ارفع الوزن'],
  [/\bPull the (?:bar|handle|weight)\b/gi, 'اسحب المقبض أو الوزن'],
  [/\bPush the (?:bar|handle|weight)\b/gi, 'ادفع الوزن'],
  [/\bGrip the bar\b/gi, 'امسك البار'],
  [/\bGrasp the bar\b/gi, 'امسك البار'],
  [/\bHold a dumbbell in each hand\b/gi, 'امسك دمبلاً في كل يد'],
  [/\bGrab a dumbbell\b/gi, 'امسك دمبلاً'],
  [/\bUsing a (?:wide|medium|close|narrow) grip\b/gi, 'باستخدام قبضة مناسبة'],
  [/\bBend your knees slightly\b/gi, 'اثنِ ركبتيك قليلاً'],
  [/\bBend at the hips\b/gi, 'اثنِ جسمك من مفصل الحوض'],
  [/\bBend at the waist\b/gi, 'اثنِ جذعك بتحكم'],
  [/\bFully extend your arms\b/gi, 'افرد ذراعيك بالكامل'],
  [/\bExtend your arms\b/gi, 'افرد ذراعيك'],
  [/\bExtend your legs\b/gi, 'افرد رجليك'],
  [/\bCurl the weight\b/gi, 'اثنِ ذراعك لرفع الوزن'],
  [/\bRotate your\b/gi, 'أدر'],
  [/\bStarting position\b/gi, 'وضعية البداية'],
  [/\bRecommended amount of repetitions\b/gi, 'عدد التكرارات المطلوب'],
  [/\bPerform the movement\b/gi, 'نفّذ الحركة'],
  [/\bMake sure to\b/gi, 'تأكد من أن'],
  [/\bBe sure to\b/gi, 'تأكد من أن'],
  [/\bDo not\b/gi, 'لا'],
  [/\bDon't\b/gi, 'لا'],
  [/\bAvoid\b/gi, 'تجنب'],
  [/\bAt the top of the movement\b/gi, 'في أعلى الحركة'],
  [/\bAt the bottom of the movement\b/gi, 'في أسفل الحركة'],
  [/\bAt the top\b/gi, 'في الأعلى'],
  [/\bAt the bottom\b/gi, 'في الأسفل'],
  [/\bTip:\s*/gi, 'نصيحة: '],
  [/\bCaution:\s*/gi, 'تنبيه: '],
  [/\bVariation:\s*/gi, 'تنويعة: '],
  [/\bshoulder[- ]width apart\b/gi, 'بعرض الكتفين'],
  [/\bhip[- ]width apart\b/gi, 'بعرض الحوض'],
  [/\bslowly and under control\b/gi, 'ببطء وتحكم كامل'],
  [/\bunder control\b/gi, 'بتحكم كامل'],
  [/\bstraight ahead\b/gi, 'للأمام مباشرة'],
  [/\bflat on the floor\b/gi, 'ثابتة على الأرض'],
  [/\bto the floor\b/gi, 'إلى الأرض'],
  [/\bfrom the floor\b/gi, 'من الأرض'],
  [/\btowards? your chest\b/gi, 'نحو صدرك'],
  [/\bto your chest\b/gi, 'إلى صدرك'],
  [/\bto your shoulders?\b/gi, 'إلى كتفك'],
  [/\babove your head\b/gi, 'فوق رأسك'],
  [/\bbehind your head\b/gi, 'خلف رأسك'],
  [/\bto your sides?\b/gi, 'إلى جانبيك'],
  [/\bat your sides?\b/gi, 'بجانب جسمك'],
  [/\bin front of you\b/gi, 'أمام جسمك'],
  [/\bupper arms?\b/gi, 'أعلى الذراع'],
  [/\bforearms?\b/gi, 'الساعدين'],
  [/\blower back\b/gi, 'أسفل الظهر'],
  [/\bupper back\b/gi, 'أعلى الظهر'],
  [/\bshoulder blades\b/gi, 'لوحي الكتف'],
  [/\bshoulders?\b/gi, 'الكتف'],
  [/\bchest\b/gi, 'الصدر'],
  [/\bbiceps?\b/gi, 'البايسبس'],
  [/\btriceps?\b/gi, 'الترايسبس'],
  [/\babs\b/gi, 'البطن'],
  [/\babdominals?\b/gi, 'عضلات البطن'],
  [/\bcore\b/gi, 'الجذع'],
  [/\bglutes?\b/gi, 'الأرداف'],
  [/\bhamstrings?\b/gi, 'خلفية الفخذ'],
  [/\bquads?\b/gi, 'أمامية الفخذ'],
  [/\bquadriceps\b/gi, 'أمامية الفخذ'],
  [/\bcalves\b/gi, 'السمانة'],
  [/\bcalf\b/gi, 'السمانة'],
  [/\blats\b/gi, 'عضلة الظهر العريضة (المجنص)'],
  [/\bhips?\b/gi, 'الحوض'],
  [/\bknees?\b/gi, 'الركبتين'],
  [/\bankles?\b/gi, 'الكاحل'],
  [/\bwrists?\b/gi, 'الرسغ'],
  [/\belbows?\b/gi, 'الكوعين'],
  [/\bhands?\b/gi, 'اليدين'],
  [/\bfeet\b/gi, 'القدمين'],
  [/\bfoot\b/gi, 'القدم'],
  [/\btorso\b/gi, 'الجذع'],
  [/\bspine\b/gi, 'العمود الفقري'],
  [/\bneck\b/gi, 'الرقبة'],
  [/\bhead\b/gi, 'الرأس'],
  [/\bbarbell\b/gi, 'البار'],
  [/\bdumbbells?\b/gi, 'الدمبل'],
  [/\bkettlebells?\b/gi, 'الكيتل بل'],
  [/\bcables?\b/gi, 'الكابل'],
  [/\bpulley\b/gi, 'البكرة'],
  [/\bbench\b/gi, 'البنش'],
  [/\bmachine\b/gi, 'الجهاز'],
  [/\bfloor\b/gi, 'الأرض'],
  [/\bground\b/gi, 'الأرض'],
  [/\bweight\b/gi, 'الوزن'],
  [/\brepetitions\b/gi, 'التكرارات'],
  [/\breps\b/gi, 'التكرارات'],
  [/\bseconds\b/gi, 'ثوانٍ'],
  [/\bsecond\b/gi, 'ثانية'],
  [/\bminutes\b/gi, 'دقائق'],
  [/\bstraight\b/gi, 'مستقيم'],
  [/\bslowly\b/gi, 'ببطء'],
  [/\bsmoothly\b/gi, 'بسلاسة'],
  [/\bfully\b/gi, 'بالكامل'],
  [/\bslightly\b/gi, 'قليلاً'],
  [/\btogether\b/gi, 'معاً'],
  [/\bapart\b/gi, 'متباعدتين'],
  [/\bparallel\b/gi, 'موازٍ'],
  [/\bperpendicular\b/gi, 'عمودي'],
  [/\bposition\b/gi, 'الوضعية'],
  [/\bmovement\b/gi, 'الحركة'],
  [/\bmotion\b/gi, 'الحركة'],
  [/\bcontraction\b/gi, 'الانقباض'],
  [/\bstretch\b/gi, 'تمدد'],
  [/\bmuscle\b/gi, 'العضلة'],
  [/\bmuscles\b/gi, 'العضلات'],
  [/\bbody\b/gi, 'الجسم'],
  [/\bpalms?\b/gi, 'راحة اليد'],
  [/\bback\b/gi, 'الظهر'],
  [/\bforward\b/gi, 'للأمام'],
  [/\bbackward\b/gi, 'للخلف'],
  [/\bupward\b/gi, 'لأعلى'],
  [/\bdownward\b/gi, 'لأسفل'],
  [/\boutward\b/gi, 'للخارج'],
  [/\binward\b/gi, 'للداخل'],
];

const MUSCLE_AR = {
  abdominals: 'عضلات البطن',
  abductors: 'الأرداف الجانبية',
  adductors: 'الضامة (الفخذ الداخلي)',
  biceps: 'البايسبس',
  calves: 'السمانة',
  chest: 'الصدر',
  forearms: 'الساعدين',
  glutes: 'الأرداف',
  hamstrings: 'خلفية الفخذ',
  lats: 'المجنص (الظهر العريض)',
  'lower back': 'أسفل الظهر (القطنية)',
  'middle back': 'وسط الظهر',
  neck: 'الرقبة',
  quadriceps: 'أمامية الفخذ',
  shoulders: 'الأكتاف',
  traps: 'الترابيس',
  triceps: 'الترايسبس',
};

const EQUIP_AR = {
  barbell: 'البار',
  dumbbell: 'الدمبل',
  machine: 'الجهاز',
  cable: 'الكابل',
  'body only': 'وزن الجسم',
  'e-z curl bar': 'البار الزجزاج',
  kettlebells: 'الكيتل بل',
  bands: 'أساتك المقاومة',
  'medicine ball': 'الكرة الطبية',
  'exercise ball': 'الكرة السويسرية',
  'foam roll': 'الفوم رولر',
  other: 'الأداة المناسبة',
};

function translateName(en, id) {
  if (NAME_OVERRIDES[id]) return NAME_OVERRIDES[id];
  // First normalize common compound hyphenations into single clear tokens
  let out = en
    .replace(/\bPush[- ]?Ups?\b/gi, 'ضغط بوش أب')
    .replace(/\bPull[- ]?Ups?\b/gi, 'عقلة')
    .replace(/\bChin[- ]?Ups?\b/gi, 'عقلة معكوسة')
    .replace(/\bChins?\b/gi, 'عقلة معكوسة')
    .replace(/\bOne[- ]?Arm\b/gi, 'بذراع واحدة')
    .replace(/\bSingle[- ]?Arm\b/gi, 'بذراع واحدة')
    .replace(/\bOne[- ]?Leg(?:ged)?\b/gi, 'برجل واحدة')
    .replace(/\bSingle[- ]?Leg(?:ged)?\b/gi, 'برجل واحدة')
    .replace(/\bTwo[- ]?Arm\b/gi, 'بذراعين')
    .replace(/\bTwo[- ]?Dumbbell\b/gi, 'بدمبلين')
    .replace(/\bTwo[- ]?Hand(?:ed)?\b/gi, 'بكلتا اليدين')
    .replace(/\bOne[- ]?Hand(?:ed)?\b/gi, 'بيد واحدة')
    .replace(/\bMedium[- ]?Grip\b/gi, 'بقبضة متوسطة')
    .replace(/\bWide[- ]?Grip\b/gi, 'بقبضة واسعة')
    .replace(/\bClose[- ]?Grip\b/gi, 'بقبضة ضيقة')
    .replace(/\bReverse[- ]?Grip\b/gi, 'بقبضة معكوسة')
    .replace(/\bNeutral[- ]?Grip\b/gi, 'بقبضة محايدة')
    .replace(/\bBent[- ]?Over\b/gi, 'منحني')
    .replace(/\bStiff[- ]?Legged\b/gi, 'برجل شبه مفرودة')
    .replace(/\bStraight[- ]?Arm\b/gi, 'بذراع مستقيمة')
    .replace(/\bStraight[- ]?Leg\b/gi, 'برجل مستقيمة')
    .replace(/\bCross[- ]?Body\b/gi, 'عبر الجسم')
    .replace(/\bSit[- ]?Ups?\b/gi, 'سيت أب')
    .replace(/\bStep[- ]?Ups?\b/gi, 'صعود الدرجة')
    .replace(/\bV[- ]?Ups?\b/gi, 'في أب')
    .replace(/\bE[- ]?Z\s+Curl\s+Bar\b/gi, 'بالبار الزجزاج')
    .replace(/\bEZ[- ]?Bar\b/gi, 'بالبار الزجزاج')
    .replace(/\bT[- ]?Bar\b/gi, 'تي بار')
    .replace(/\bV[- ]?Bar\b/gi, 'مقبض V')
    .replace(/\bWith\s+Bands?\b/gi, 'بأساتك المقاومة')
    .replace(/\bWith\s+Chains?\b/gi, 'بالسلاسل')
    .replace(/\bWith\s+Dumbbells?\b/gi, 'بالدمبل')
    .replace(/\bWith\s+Barbell\b/gi, 'بالبار')
    .replace(/\bWith\s+Kettlebells?\b/gi, 'بالكيتل بل')
    .replace(/\bOn\s+Exercise\s+Ball\b/gi, 'على الكرة السويسرية')
    .replace(/\bOn\s+Swiss\s+Ball\b/gi, 'على الكرة السويسرية')
    .replace(/\bOn\s+Stability\s+Ball\b/gi, 'على كرة التوازن')
    .replace(/\bOn\s+Bench\b/gi, 'على البنش')
    .replace(/\bOver\s+A\s+Bench\b/gi, 'على البنش')
    .replace(/\bPallof\s+Press\b/gi, 'ضغط بالوف للثبات')
    .replace(/\bFace\s+Pull\b/gi, 'فيس بول')
    .replace(/[-/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [src, ar] of NAME_PHRASES) {
    const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    out = out.replace(re, ar);
  }
  out = out
    .replace(/\b(?:the|a|an|of|for|by|at|as|is|your|its|up|down|out|in|to|from|over|under|with|and)\b/gi, (m) => {
      if (m.toLowerCase() === 'and') return 'و';
      return '';
    })
    .replace(/\bمع\s+(?=ب(?:ال|أ|د|ق|ذ|ر))/g, '')
    .replace(/\bعلى\s+(?=على)/g, '')
    .replace(/\s+و\s+/g, ' و')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const arabicChars = (out.match(/[\u0600-\u06FF]/g) || []).length;
  if (arabicChars < 3) return en;
  return out || en;
}

function buildArabicSteps(ex) {
  const pm = (ex.primaryMuscles || []).map((m) => MUSCLE_AR[m] || m).join(' و');
  const eq = EQUIP_AR[ex.equipment || 'other'] || 'الأداة المناسبة';
  const cat = ex.category || 'strength';

  if (cat === 'stretching') {
    return [
      `تخذ وضعية البداية الموضحة في الصورة الأولى لتجهيز عضلة ${pm || 'المستهدفة'} للإطالة.`,
      'ادخل في وضع الإطالة تدريجياً وبلطف حتى تشعر بشد مريح دون أي ألم حاد.',
      'حافظ على تنفس هادئ ومنتظم واثبت في الوضع لمدة ٢٠ إلى ٣٠ ثانية.',
      'ارجع ببطء لوضعية البداية ثم كرر على الجانب الآخر إذا كان التمرين لجهة واحدة.',
    ];
  }
  if (cat === 'cardio') {
    return [
      `اضبط ${eq} على إعداد مريح ومناسب لمستواك، وابدأ بإحماء خفيف لمدة ٣-٥ دقائق.`,
      'حافظ على استقامة الظهر وشد الجذع، وتنفس بإيقاع منتظم طوال الأداء.',
      'نفّذ الحركة بسرعة ثابتة أو بنظام فواصل (سريع ثم هادئ) حسب هدفك.',
      'أنهِ التمرين بتهدئة تدريجية لمدة ٣ دقائق وإطالات خفيفة.',
    ];
  }

  const force = ex.force || '';
  const step1 = `اضبط وضع جسمك وثبّت ${eq} جيداً كما يظهر في الصورة الأولى (وضعية البداية)، مع شد عضلات البطن واستقامة الظهر.`;
  const step2 =
    force === 'pull'
      ? `اسحب الوزن بسلاسة باتجاه الجسم باستخدام عضلة ${pm || 'المستهدفة'} مع إخراج الزفير (كما في الصورة الثانية).`
      : force === 'push'
        ? `ادفع الوزن بتحكم كامل مع التركيز على انقباض ${pm || 'العضلة المستهدفة'} وأخرج الزفير (كما في الصورة الثانية).`
        : force === 'static'
          ? `اثبت في وضعية الشد مع تنفس هادئ ومنتظم وتفعيل عضلة ${pm || 'المستهدفة'} طوال المدة.`
          : `نفّذ الحركة الأساسية بتركيز كامل على عضلة ${pm || 'المستهدفة'} وبمدى حركي آمن وكامل.`;
  const step3 = 'اثبت للحظة قصيرة عند أقصى انقباض لتعزيز التحكم العضلي دون مرجحة أو ارتداد.';
  const step4 = 'ارجع ببطء وتحكم (٢-٣ ثوانٍ) إلى وضعية البداية مع أخذ شهيق، ثم كرر للعدد المطلوب.';

  // If raw English instructions have 5+ steps, append a tailored hint extracted from key phrases
  const steps = [step1, step2, step3, step4];
  const rawJoined = (ex.instructions || []).join(' ');
  const hints = [];
  if (/tip:/i.test(rawJoined)) hints.push('احرص على الأداء البطيء والتحكم الكامل بالوزن طوال الجولة.');
  if (/elbow/i.test(rawJoined) && /side/i.test(rawJoined)) hints.push('أبقِ كوعيك ثابتين وقريبين من جسمك لتقليل العبء على المفاصل.');
  if (/flat back|neutral spine|straight back/i.test(rawJoined)) hints.push('حافظ على استقامة أسفل الظهر وتجنب تقوس العمود الفقري.');
  if (/switch|other side|each arm|each leg/i.test(rawJoined)) hints.push('بدّل إلى الذراع أو الرجل الأخرى وأدّ نفس عدد التكرارات.');
  if (hints.length > 0) steps.push(hints[0]);
  return steps;
}

function getMistake(ex) {
  const pm = ex.primaryMuscles?.[0] || '';
  const cat = ex.category || 'strength';
  if (cat === 'stretching') {
    return {
      en: 'Bouncing into the stretch, holding your breath, or pushing into sharp joint pain.',
      ar: 'الارتداد داخل الإطالة أو كتم النفس أو الضغط حتى حدوث ألم حاد في المفصل.',
    };
  }
  if (cat === 'cardio') {
    return {
      en: 'Starting too fast without warming up, slouching, or leaning heavily on handrails.',
      ar: 'البدء بسرعة عالية دون إحماء، أو انحناء الظهر، أو الاتكاء المفرط على المقابض.',
    };
  }
  const map = {
    chest: {
      en: 'Bouncing the weight off the chest or flaring elbows too wide past 75–90°.',
      ar: 'ارتداد الوزن على الصدر أو فتح الكوعين للخارج بزاوية مبالغ فيها.',
    },
    lats: {
      en: 'Swinging the torso backward or pulling primarily with the hands instead of driving elbows.',
      ar: 'مرجحة الجذع للخلف أو الاعتماد على اليدين بدلاً من السحب بالكوعين.',
    },
    'middle back': {
      en: 'Rounding the lower back or jerking the weight with momentum.',
      ar: 'تدوير أسفل الظهر أو استخدام الدفع والمرجحة لتحريك الوزن.',
    },
    'lower back': {
      en: 'Hyperextending at the top or rounding the spine under load.',
      ar: 'تقويس الظهر بشدة أو المبالغة في مد الظهر للخلف في أعلى الحركة.',
    },
    quadriceps: {
      en: 'Letting knees cave inward, lifting heels off the floor, or cutting depth too short.',
      ar: 'دخول الركبتين للداخل، أو رفع الكعبين عن الأرض، أو تقصير مدى الحركة.',
    },
    hamstrings: {
      en: 'Rounding the spine instead of hinging from the hips or locking knees rigidly.',
      ar: 'تدوير العمود الفقري بدلاً من الثني من الحوض أو قفل الركبتين بعنف.',
    },
    glutes: {
      en: 'Over-arching the lower back at the top instead of squeezing the glutes.',
      ar: 'المبالغة في تقويس أسفل الظهر بدلاً من عصر الأرداف في أعلى الحركة.',
    },
    shoulders: {
      en: 'Shrugging traps toward the ears, arching the lower back, or using overly heavy weight.',
      ar: 'رفع الترابيس نحو الأذنين، أو تقويس أسفل الظهر، أو اختيار وزن أثقل من اللازم.',
    },
    biceps: {
      en: 'Swinging the torso or letting elbows drift forward during the curl.',
      ar: 'مرجحة الجذع أو تحريك الكوعين للأمام أثناء رفع الوزن.',
    },
    triceps: {
      en: 'Letting elbows flare out or turning the movement into a shoulder press.',
      ar: 'فتح الكوعين للخارج أو استخدام الأكتاف بدلاً من عزل الترايسبس.',
    },
    abdominals: {
      en: 'Pulling on the neck with your hands or using hip momentum instead of curling the torso.',
      ar: 'شد الرقبة باليدين أو استخدام مرجحة الحوض بدلاً من انقباض عضلات البطن.',
    },
    calves: {
      en: 'Bouncing quickly with a half range of motion instead of pausing at stretch and peak.',
      ar: 'الارتداد السريع بمدى حركي ناقص دون ثبات في التمدد وأعلى الانقباض.',
    },
    forearms: {
      en: 'Lifting the forearms off the bench or moving too quickly.',
      ar: 'رفع الساعدين عن البنش أو تحريك الرسغ بسرعة مفرطة.',
    },
  };
  return (
    map[pm] || {
      en: 'Using momentum, rushing the lowering phase, or sacrificing form for heavier weight.',
      ar: 'استخدام المرجحة، أو التسرع في مرحلة النزول، أو التضحية بالأداء الصحيح مقابل وزن أثقل.',
    }
  );
}

function getSetsReps(ex) {
  const cat = ex.category || 'strength';
  const level = ex.level || 'beginner';
  const mechanic = ex.mechanic || 'compound';

  if (cat === 'stretching') return { en: '2–3 × 20–30 sec hold', ar: '٢–٣ × ثبات ٢٠–٣٠ ثانية' };
  if (cat === 'cardio') return { en: '15–30 min steady or intervals', ar: '١٥–٣٠ دقيقة ثابت أو فواصل' };
  if (cat === 'plyometrics') return { en: '3–4 × 6–10 explosive reps', ar: '٣–٤ × ٦–١٠ تكرارات انفجارية' };
  if (cat === 'powerlifting' || cat === 'olympic weightlifting') {
    return level === 'beginner'
      ? { en: '3 × 5–6 reps', ar: '٣ × ٥–٦ تكرارات' }
      : { en: '4–5 × 3–5 reps', ar: '٤–٥ × ٣–٥ تكرارات' };
  }
  if (ex.primaryMuscles?.[0] === 'abdominals') {
    return { en: '3 × 12–20 reps', ar: '٣ × ١٢–٢٠ تكراراً' };
  }
  if (ex.primaryMuscles?.[0] === 'calves') {
    return { en: '4 × 12–20 reps', ar: '٤ × ١٢–٢٠ تكراراً' };
  }
  if (mechanic === 'isolation') {
    return { en: '3 × 10–15 reps', ar: '٣ × ١٠–١٥ تكراراً' };
  }
  return level === 'beginner'
    ? { en: '3 × 8–12 reps', ar: '٣ × ٨–١٢ تكراراً' }
    : { en: '4 × 8–12 reps', ar: '٤ × ٨–١٢ تكراراً' };
}

const catalog = raw.map((ex) => {
  const mistake = getMistake(ex);
  const sets = getSetsReps(ex);
  return {
    id: ex.id,
    en: ex.name,
    ar: translateName(ex.name, ex.id),
    force: ex.force || null,
    level: ex.level || 'beginner',
    mechanic: ex.mechanic || null,
    equipment: ex.equipment || 'other',
    primaryMuscles: ex.primaryMuscles || [],
    secondaryMuscles: ex.secondaryMuscles || [],
    category: ex.category || 'strength',
    instructionsEn: ex.instructions || [],
    instructionsAr: buildArabicSteps(ex),
    mistakeEn: mistake.en,
    mistakeAr: mistake.ar,
    setsEn: sets.en,
    setsAr: sets.ar,
    images: ex.images || [],
    source: 'yuhonas/free-exercise-db',
    license: 'Public Domain (Unlicense)',
  };
});

fs.writeFileSync(outPath, JSON.stringify(catalog), 'utf8');
const stats = fs.statSync(outPath);
console.log(`Generated ${catalog.length} exercises -> ${outPath} (${(stats.size / 1024).toFixed(1)} KB)`);
console.log('Sample AR translations:');
for (const sampleId of ['Barbell_Bench_Press_-_Medium_Grip', 'Barbell_Squat', 'Wide-Grip_Lat_Pulldown', 'Hammer_Curls', 'Leg_Extensions', 'Plank', '3_4_Sit-Up', 'Face_Pull']) {
  const found = catalog.find((e) => e.id === sampleId);
  if (found) console.log(`  ${found.en} => ${found.ar}`);
}
