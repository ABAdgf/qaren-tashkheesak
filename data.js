/* قارن تشخيصك — verified price data (seed)
 * PRICE HONESTY RULE: a price is listed ONLY when it appears in the verified
 * list below. Every non-null price MUST have a `source` naming where it was
 * found. Otherwise the price is null and the UI shows "اتصل للتأكد / call to
 * confirm". Never invent a price.
 *
 * VERIFIED 2026-12-05 — sources:
 *  LABS:
 *   - Vitamin D (25-OH): pricedalil.com 2026 (Borg 870, Mokhtabar 860, Alfa
 *     810, Mabarra 440, 57357 430 "lowest ~430"); wiifaq.com (Shams 680).
 *   - Al Mokhtabar prices: pricesworld.net 2026.
 *   - Alfa prices: priceslive.net 2026.
 *   - Al Borg prices: wiifaq.com + drug-prices.com snippets 2026.
 *  RADIOLOGY (vudoctor.org guides, Nov–Dec 2026; prices indicative):
 *   - Nile Scan (Maadi): Maadi guide — MRI brain 3613, knee 3825, spine
 *     3613, shoulder 3825, abdomen 4930; CT brain 1445, chest 2295,
 *     shoulder 2125, abdomen+pelvis 4675, sinuses 2295.
 *   - Lumbar MRI (no contrast): Mega Scan 1300, Egy Scan 3500,
 *     Prestige Scan 3600 (lumbar guide; also lists Cairo Scan 2000 —
 *     NOT seeded, see note in RAD_PRICES).
 *   - B.Care (Dokki): CT brain from 600 (bcareclinics.com Faisal guide,
 *     Nov 2026 — "starting prices at B.Care Dokki").
 *  Hotlines (official, public): Borg 19911, Mokhtabar 19014, Alfa 16191,
 *  57357 19663. Nile Scan booking 19656 (vudoctor Maadi guide).
 *  B.Care WhatsApp 01020114714 (bcareclinics.com, their own site).
 *  Home sampling "available" only for Mokhtabar / Borg / Alfa (verified
 *  generally); null otherwise. All other phones/home flags are null.
 */
const LABS = [
  { id: "borg", name: "Al Borg", nameAr: "البرج", hotline: "19911", homeSample: true },
  { id: "mokhtabar", name: "Al Mokhtabar", nameAr: "المختبر", hotline: "19014", homeSample: true },
  { id: "alfa", name: "Alfa", nameAr: "ألفا", hotline: "16191", homeSample: true },
  { id: "shams", name: "Al Shams", nameAr: "الشمس", hotline: null, homeSample: null },
  { id: "mabarra", name: "Mabarra Al Asafra", nameAr: "مبرة العصافرة", hotline: null, homeSample: null },
  { id: "h57357", name: "57357 Hospital", nameAr: "مستشفى 57357", hotline: "19663", homeSample: null, note: "Children's cancer hospital — lab prices from pricedalil.com", noteAr: "مستشفى سرطان الأطفال — أسعار المعمل من pricedalil.com" }
];

/* fasting: null = ask the lab; "none" = no fasting needed; "8h"/"12h" = standard fast.
 * Only standard, well-known fasting rules are stated here. */
const TESTS = [
  { id: "vitd", name: "Vitamin D (25-OH)", nameAr: "فيتامين د (25-OH)", category: "vitamins", fasting: null },
  { id: "cbc", name: "Complete Blood Count (CBC)", nameAr: "صورة دم كاملة", category: "blood", fasting: null },
  { id: "hgb", name: "Hemoglobin", nameAr: "هيموجلوبين", category: "blood", fasting: null },
  { id: "wbc", name: "White Blood Cells", nameAr: "كرات دم بيضاء", category: "blood", fasting: null },
  { id: "iron", name: "Serum Iron", nameAr: "حديد بالدم", category: "blood", fasting: null },
  { id: "urine", name: "Complete Urinalysis", nameAr: "تحليل بول كامل", category: "urine", fasting: null },
  { id: "urine-ca", name: "Urine Calcium", nameAr: "كالسيوم بالبول", category: "urine", fasting: null },
  { id: "urine-acetone", name: "Urine Acetone", nameAr: "أسيتون بالبول", category: "urine", fasting: null },
  { id: "urine-albumin", name: "Urine Albumin", nameAr: "زلال بالبول", category: "urine", fasting: null },
  { id: "urine-preg", name: "Urine Pregnancy Test", nameAr: "حمل بالبول", category: "urine", fasting: null },
  { id: "urine-protein", name: "Urine Protein", nameAr: "بروتين بالبول", category: "urine", fasting: null },
  { id: "urine-sugar", name: "Urine Sugar", nameAr: "سكر بالبول", category: "urine", fasting: null },
  { id: "sugar-fasting", name: "Fasting / Postprandial Sugar", nameAr: "سكر صائم / فاطر", category: "sugar", fasting: "8h" },
  { id: "sugar-random", name: "Random Blood Sugar", nameAr: "سكر عشوائي", category: "sugar", fasting: "none" },
  { id: "hba1c", name: "HbA1c (Glycated Hemoglobin)", nameAr: "سكر تراكمي HbA1c", category: "sugar", fasting: "none" },
  { id: "glucose-curve", name: "Glucose Tolerance Curve (5 samples)", nameAr: "منحنى سكر (5 عينات)", category: "sugar", fasting: "8h" },
  { id: "afp", name: "AFP (Alpha-Fetoprotein)", nameAr: "AFP", category: "tumour", fasting: null },
  { id: "cea", name: "CEA (Carcinoembryonic Antigen)", nameAr: "CEA", category: "tumour", fasting: null },
  { id: "psa", name: "PSA (Prostate-Specific Antigen)", nameAr: "PSA", category: "tumour", fasting: null },
  { id: "tsh", name: "TSH", nameAr: "TSH", category: "hormones", fasting: null },
  { id: "free-t3t4", name: "Free T3 / T4", nameAr: "Free T3 / T4", category: "hormones", fasting: null },
  { id: "total-t3t4", name: "Total T3 / T4", nameAr: "Total T3 / T4", category: "hormones", fasting: null },
  { id: "cholesterol", name: "Cholesterol", nameAr: "كوليسترول", category: "lipids", fasting: "12h" },
  { id: "cholesterol-full", name: "Full Cholesterol Panel", nameAr: "كوليسترول كامل", category: "lipids", fasting: "12h" },
  { id: "lipids-total", name: "Total Lipids", nameAr: "دهون كلية", category: "lipids", fasting: "12h" },
  { id: "triglycerides", name: "Triglycerides", nameAr: "دهون ثلاثية", category: "lipids", fasting: "12h" },
  { id: "creatinine", name: "Creatinine", nameAr: "كرياتينين", category: "kidney", fasting: null },
  { id: "urea", name: "Urea", nameAr: "بولينا (يوريا)", category: "kidney", fasting: null },
  { id: "uric-acid", name: "Uric Acid", nameAr: "حمض بوليك (يوريك أسيد)", category: "kidney", fasting: null },
  { id: "gfr", name: "GFR (Glomerular Filtration Rate)", nameAr: "GFR (معدل الترشيح الكبيبي)", category: "kidney", fasting: null },
  { id: "semen", name: "Semen Analysis", nameAr: "تحليل سائل منوي", category: "other", fasting: null },
  { id: "preg-digital", name: "Quantitative Pregnancy Test (β-hCG)", nameAr: "حمل رقمي", category: "other", fasting: null },
  { id: "preg-blood", name: "Blood Pregnancy Test", nameAr: "حمل بالدم", category: "other", fasting: null },
  { id: "liver-functions", name: "Liver Function Tests", nameAr: "وظائف كبد", category: "other", fasting: null }
];

/* LAB_PRICES[testId][labId] = { price, source, note?, noteAr? } or missing = null (call to confirm).
 * Price cell count: Mokhtabar 29 + Alfa 8 + Borg 5 + Vitamin D 6 = 48 priced cells. */
var S_VITD_P = "pricedalil.com — أسعار تحليل فيتامين د في مصر 2026 (checked 2026-12-05)";
var S_VITD_W = "wiifaq.com — أسعار تحاليل فيتامين د 2026 (checked 2026-12-05)";
var S_MOKHTABAR = "pricesworld.net — أسعار تحاليل معمل المختبر 2026 (checked 2026-12-05)";
var S_ALFA = "priceslive.net — أسعار تحاليل معمل ألفا 2026 (checked 2026-12-05)";
var S_BORG = "wiifaq.com / drug-prices.com — أسعار تحاليل معمل البرج 2026 (checked 2026-12-05)";

const LAB_PRICES = {
  "vitd": {
    "borg": { price: 870, source: S_VITD_P },
    "mokhtabar": { price: 860, source: S_VITD_P },
    "alfa": { price: 810, source: S_VITD_P },
    "shams": { price: 680, source: S_VITD_W },
    "mabarra": { price: 440, source: S_VITD_P },
    "h57357": { price: 430, source: S_VITD_P, note: "lowest ~430 per source", noteAr: "الأقل تقريبًا حسب المصدر" }
  },
  "cbc": {
    "mokhtabar": { price: 50, source: S_MOKHTABAR },
    "alfa": { price: 165, source: S_ALFA }
  },
  "hgb": {
    "mokhtabar": { price: 20, source: S_MOKHTABAR },
    "borg": { price: 80, source: S_BORG }
  },
  "wbc": { "mokhtabar": { price: 20, source: S_MOKHTABAR } },
  "iron": { "mokhtabar": { price: 50, source: S_MOKHTABAR } },
  "urine": {
    "mokhtabar": { price: 35, source: S_MOKHTABAR },
    "borg": { price: 50, source: S_BORG }
  },
  "urine-ca": { "mokhtabar": { price: 50, source: S_MOKHTABAR } },
  "urine-acetone": { "mokhtabar": { price: 15, source: S_MOKHTABAR } },
  "urine-albumin": { "mokhtabar": { price: 15, source: S_MOKHTABAR } },
  "urine-preg": {
    "mokhtabar": { price: 30, source: S_MOKHTABAR },
    "alfa": { price: 30, source: S_ALFA }
  },
  "urine-protein": { "mokhtabar": { price: 60, source: S_MOKHTABAR } },
  "urine-sugar": { "mokhtabar": { price: 20, source: S_MOKHTABAR } },
  "sugar-fasting": {
    "mokhtabar": { price: 30, source: S_MOKHTABAR },
    "borg": { price: 40, source: S_BORG }
  },
  "sugar-random": { "alfa": { price: 75, source: S_ALFA } },
  "hba1c": {
    "mokhtabar": { price: 80, source: S_MOKHTABAR },
    "alfa": { price: 84, source: S_ALFA }
  },
  "glucose-curve": { "mokhtabar": { price: 90, source: S_MOKHTABAR } },
  "afp": {
    "mokhtabar": { price: 90, source: S_MOKHTABAR },
    "borg": { price: 90, source: S_BORG }
  },
  "cea": {
    "mokhtabar": { price: 90, source: S_MOKHTABAR },
    "borg": { price: 90, source: S_BORG }
  },
  "psa": { "mokhtabar": { price: 100, source: S_MOKHTABAR, note: "from 100 EGP (range 100–160 in source)", noteAr: "يبدأ من 100 جنيه (النطاق في المصدر 100–160)" } },
  "tsh": {
    "mokhtabar": { price: 70, source: S_MOKHTABAR },
    "alfa": { price: 175, source: S_ALFA, note: "from 175 EGP (range 175–180 in source)", noteAr: "يبدأ من 175 جنيه (النطاق في المصدر 175–180)" }
  },
  "free-t3t4": { "mokhtabar": { price: 60, source: S_MOKHTABAR } },
  "total-t3t4": { "mokhtabar": { price: 50, source: S_MOKHTABAR } },
  "cholesterol": { "mokhtabar": { price: 30, source: S_MOKHTABAR } },
  "cholesterol-full": { "mokhtabar": { price: 40, source: S_MOKHTABAR } },
  "lipids-total": { "mokhtabar": { price: 30, source: S_MOKHTABAR } },
  "triglycerides": { "mokhtabar": { price: 50, source: S_MOKHTABAR } },
  "creatinine": { "mokhtabar": { price: 40, source: S_MOKHTABAR } },
  "urea": { "mokhtabar": { price: 35, source: S_MOKHTABAR } },
  "uric-acid": { "mokhtabar": { price: 30, source: S_MOKHTABAR } },
  "gfr": { "mokhtabar": { price: 70, source: S_MOKHTABAR } },
  "semen": { "mokhtabar": { price: 90, source: S_MOKHTABAR } },
  "preg-digital": { "alfa": { price: 100, source: S_ALFA } },
  "preg-blood": { "alfa": { price: 30, source: S_ALFA } },
  "liver-functions": { "alfa": { price: 250, source: S_ALFA, note: "from 250 EGP (range 250–400 in source)", noteAr: "تبدأ من 250 جنيه (النطاق في المصدر 250–400)" } }
};

/* ---------- Radiology ---------- */
const CENTRES = [
  { id: "nile", name: "Nile Scan", nameAr: "النيل للأشعة", area: "Maadi", areaAr: "المعادي", address: "1 ميدان المحطة، شارع 9، المعادي", addressAr: "1 ميدان المحطة، شارع 9، المعادي", phone: "19656", phoneSource: "vudoctor.org Maadi guide, Dec 2026", whatsapp: null },
  { id: "mega", name: "Mega Scan", nameAr: "ميجا سكان", area: "Gezira / Hadayek El Qobba", areaAr: "الجزيرة / حدائق القبة", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null },
  { id: "egy", name: "Egy Scan", nameAr: "إيجي سكان", area: "New Cairo / Heliopolis", areaAr: "القاهرة الجديدة / مصر الجديدة", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null },
  { id: "prestige", name: "Prestige Scan", nameAr: "برستيج سكان", area: "6th of October — District 3", areaAr: "6 أكتوبر — الحي الثالث", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null },
  { id: "bcare", name: "B.Care", nameAr: "بي كير", area: "Dokki", areaAr: "الدقي", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: "01020114714", whatsappSource: "bcareclinics.com — B.Care's own site, Nov 2026" },
  { id: "cairo", name: "Cairo Scan", nameAr: "كايرو سكان", area: "Nasr City", areaAr: "مدينة نصر", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null },
  { id: "alfa-scan", name: "Alfa Scan", nameAr: "ألفا سكان", area: "Fifth Settlement", areaAr: "التجمع الخامس", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null },
  { id: "misr", name: "Misr Radiology", nameAr: "مصر للأشعة", area: "Fifth Settlement", areaAr: "التجمع الخامس", address: null, addressAr: null, phone: null, phoneSource: null, whatsapp: null }
];

/* contrast: true = the scan can be done with contrast (price shown is WITHOUT contrast). */
const SCANS = [
  { id: "mri-brain", type: "mri", part: "Brain", partAr: "مخ", contrast: true },
  { id: "mri-knee", type: "mri", part: "Knee", partAr: "ركبة", contrast: true },
  { id: "mri-spine", type: "mri", part: "Spine", partAr: "عمود فقري", contrast: true },
  { id: "mri-shoulder", type: "mri", part: "Shoulder", partAr: "كتف", contrast: true },
  { id: "mri-abdomen", type: "mri", part: "Abdomen", partAr: "بطن", contrast: true },
  { id: "mri-lumbar", type: "mri", part: "Lumbar vertebrae", partAr: "فقرات قطنية", contrast: true },
  { id: "ct-brain", type: "ct", part: "Brain", partAr: "مخ", contrast: true },
  { id: "ct-chest", type: "ct", part: "Chest", partAr: "صدر", contrast: true },
  { id: "ct-shoulder", type: "ct", part: "Shoulder", partAr: "كتف", contrast: true },
  { id: "ct-abdomen-pelvis", type: "ct", part: "Abdomen & pelvis", partAr: "بطن وحوض", contrast: true },
  { id: "ct-sinuses", type: "ct", part: "Sinuses", partAr: "جيوب أنفية", contrast: true },
  { id: "xray-chest", type: "xray", part: "Chest", partAr: "صدر", contrast: false },
  { id: "xray-spine", type: "xray", part: "Spine", partAr: "عمود فقري", contrast: false },
  { id: "xray-limb", type: "xray", part: "Limbs", partAr: "أطراف", contrast: false },
  { id: "us-abdomen", type: "us", part: "Abdomen", partAr: "بطن", contrast: false },
  { id: "us-pelvis", type: "us", part: "Pelvis", partAr: "حوض", contrast: false },
  { id: "us-thyroid", type: "us", part: "Thyroid", partAr: "غدة درقية", contrast: false }
];

var S_NILE = "vudoctor.org — دليل أفضل مراكز أشعة في المعادي 2026 — أسعار منشورة على منصة الحجز (checked 2026-12-05)";
var S_LUMBAR = "vudoctor.org — دليل الرنين المغناطيسي على الفقرات القطنية (checked 2026-12-05)";
var S_BCARE = "bcareclinics.com — دليل مراكز أشعة في فيصل، نوفمبر 2026 — أسعار بداية B.Care بالدقي (checked 2026-12-05)";

const RAD_SOURCE_URLS = {
  nile: "https://vudoctor.org/%d9%85%d8%b1%d8%a7%d9%83%d8%b2-%d8%a3%d8%b4%d8%b9%d8%a9-%d9%81%d9%8a-%d8%a7%d9%84%d9%85%d8%b9%d8%a7%d8%af%d9%8a/",
  lumbar: "https://vudoctor.org/%d8%a7%d9%84%d8%b1%d9%86%d9%8a%d9%86-%d8%a7%d9%84%d9%85%d8%ba%d9%86%d8%a7%d8%b7%d9%8a%d8%b3%d9%8a-%d8%b9%d9%84%d9%89-%d8%a7%d9%84%d9%81%d9%82%d8%b1%d8%a7%d8%aa-%d8%a7%d9%84%d9%82%d8%b7%d9%86%d9%8a/",
  bcare: "https://bcareclinics.com/%d9%85%d8%b1%d9%83%d8%b2-%d8%a7%d8%b4%d8%b9%d8%a9-%d9%81%d9%8a-%d9%81%d9%8a%d8%b5%d9%84/",
  ct: "https://vudoctor.org/%d8%a3%d8%b3%d8%b9%d8%a7%d8%b1-%d8%a7%d9%84%d8%a3%d8%b4%d8%b9%d8%a9-%d8%a7%d9%84%d9%85%d9%82%d8%b7%d8%b9%d9%8a%d8%a9-%d9%81%d9%8a-%d9%85%d8%b5%d8%b1/",
  fifth: "https://vudoctor.org/%d9%85%d8%b1%d8%a7%d9%83%d8%b2-%d8%a3%d8%b4%d8%b9%d8%a9-%d8%a7%d9%84%d8%aa%d8%ac%d9%85%d8%b9-%d8%a7%d9%84%d8%ae%d8%a7%d9%85%d8%b3/"
};

/* RAD_PRICES[scanId][centreId] = { price, source, sourceUrl, note?, noteAr? }.
 * NOTE: the same lumbar guide also lists "كيرو سكان — مدينة نصر — 2000 جنيه".
 * It was NOT seeded because the verified brief listed only Mega/Egy/Prestige
 * for lumbar MRI; the admin can add it after confirming the centre name
 * (كيرو سكان vs كايرو سكان) and the branch. */
const RAD_PRICES = {
  "mri-brain": { "nile": { price: 3613, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "mri-knee": { "nile": { price: 3825, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "mri-spine": { "nile": { price: 3613, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "mri-shoulder": { "nile": { price: 3825, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "mri-abdomen": { "nile": { price: 4930, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "mri-lumbar": {
    "mega": { price: 1300, source: S_LUMBAR, sourceUrl: RAD_SOURCE_URLS.lumbar },
    "egy": { price: 3500, source: S_LUMBAR, sourceUrl: RAD_SOURCE_URLS.lumbar },
    "prestige": { price: 3600, source: S_LUMBAR, sourceUrl: RAD_SOURCE_URLS.lumbar }
  },
  "ct-brain": {
    "nile": { price: 1445, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile },
    "bcare": { price: 600, source: S_BCARE, sourceUrl: RAD_SOURCE_URLS.bcare, note: "starting price at B.Care Dokki", noteAr: "سعر بداية في B.Care بالدقي" }
  },
  "ct-chest": { "nile": { price: 2295, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "ct-shoulder": { "nile": { price: 2125, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "ct-abdomen-pelvis": { "nile": { price: 4675, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } },
  "ct-sinuses": { "nile": { price: 2295, source: S_NILE, sourceUrl: RAD_SOURCE_URLS.nile } }
};

/* Typical price ranges — informational only, NOT per-centre prices.
 * Sources: vudoctor.org MRI/CT guides + Fifth Settlement guide, Nov–Dec 2026.
 * The CT-sinuses 440 EGP offer (Dar El Salam, Cairo) has no centre name in
 * the source, so it stays here and is never seeded as a centre price. */
const RANGES = [
  { type: "xray", min: 300, max: 800, note: "per region, without contrast", noteAr: "للمنطقة الواحدة، بدون صبغة" },
  { type: "ct", min: 1500, max: 4000, note: "per region; complex scans with contrast up to 3,500+", noteAr: "للمنطقة الواحدة؛ الفحوصات المعقدة بالصبغة حتى 3,500+" },
  { type: "mri", min: 3000, max: 6000, note: "per region, without contrast", noteAr: "للمنطقة الواحدة، بدون صبغة" },
  { type: "mri-contrast", min: 1400, max: 3500, note: "MRI with contrast — total, varies by centre", noteAr: "رنين بالصبغة — الإجمالي، حسب المركز" }
];
const RANGE_NOTES = [
  { text: "CT brain offers start from 600 EGP (B.Care Dokki).", textAr: "عروض الأشعة المقطعية على المخ بتبدأ من 600 جنيه (B.Care بالدقي)." },
  { text: "CT sinuses offer from 440 EGP in Dar El Salam, Cairo — centre name not given in the source.", textAr: "عرض أشعة مقطعية على الجيوب الأنفية من 440 جنيه في دار السلام، القاهرة — المصدر مش ذاكر اسم المركز." },
  { text: "MRI with contrast adds roughly 300–500 EGP on a knee MRI (per guides).", textAr: "الصبغة بتزوّد سعر رنين الركبة حوالي 300–500 جنيه (حسب الأدلة)." }
];

/* HONESTY RULE: the price-report seed is EMPTY on purpose. Reports only
 * appear when real visitors submit them and an admin approves them. */
const REPORTS_SEED = [];

if (typeof module !== "undefined") module.exports = { LABS, TESTS, LAB_PRICES, CENTRES, SCANS, RAD_PRICES, RANGES, RANGE_NOTES, RAD_SOURCE_URLS, REPORTS_SEED };
