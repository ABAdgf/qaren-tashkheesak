/* قارن تشخيصك — repo tests (node, no dependencies). Run: node test-app.js
 * All checks must pass. The price allowlists below are the VERIFIED prices
 * from the 2026-12-05 brief — any price not in the list fails the test. */
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("  PASS  " + name); }
  else { fail++; console.log("  FAIL  " + name + (detail ? " — " + detail : "")); }
}
function read(f) { return fs.readFileSync(path.join(DIR, f), "utf8"); }

const { LABS, TESTS, LAB_PRICES, CENTRES, SCANS, RAD_PRICES, RANGES, RANGE_NOTES, REPORTS_SEED } = require("./data.js");
const { I18N } = require("./i18n.js");

/* ---- VERIFIED PRICE ALLOWLISTS (2026-12-05 brief) ---- */
const LAB_ALLOW = {
  "vitd|borg": 870, "vitd|mokhtabar": 860, "vitd|alfa": 810, "vitd|shams": 680, "vitd|mabarra": 440, "vitd|h57357": 430,
  "cbc|mokhtabar": 50, "cbc|alfa": 165,
  "hgb|mokhtabar": 20, "hgb|borg": 80,
  "wbc|mokhtabar": 20,
  "iron|mokhtabar": 50,
  "urine|mokhtabar": 35, "urine|borg": 50,
  "urine-ca|mokhtabar": 50,
  "urine-acetone|mokhtabar": 15,
  "urine-albumin|mokhtabar": 15,
  "urine-preg|mokhtabar": 30, "urine-preg|alfa": 30,
  "urine-protein|mokhtabar": 60,
  "urine-sugar|mokhtabar": 20,
  "sugar-fasting|mokhtabar": 30, "sugar-fasting|borg": 40,
  "sugar-random|alfa": 75,
  "hba1c|mokhtabar": 80, "hba1c|alfa": 84,
  "glucose-curve|mokhtabar": 90,
  "afp|mokhtabar": 90, "afp|borg": 90,
  "cea|mokhtabar": 90, "cea|borg": 90,
  "psa|mokhtabar": 100,
  "tsh|mokhtabar": 70, "tsh|alfa": 175,
  "free-t3t4|mokhtabar": 60,
  "total-t3t4|mokhtabar": 50,
  "cholesterol|mokhtabar": 30,
  "cholesterol-full|mokhtabar": 40,
  "lipids-total|mokhtabar": 30,
  "triglycerides|mokhtabar": 50,
  "creatinine|mokhtabar": 40,
  "urea|mokhtabar": 35,
  "uric-acid|mokhtabar": 30,
  "gfr|mokhtabar": 70,
  "semen|mokhtabar": 90,
  "preg-digital|alfa": 100,
  "preg-blood|alfa": 30,
  "liver-functions|alfa": 250
};
const RAD_ALLOW = {
  "mri-brain|nile": 3613, "mri-knee|nile": 3825, "mri-spine|nile": 3613,
  "mri-shoulder|nile": 3825, "mri-abdomen|nile": 4930,
  "mri-lumbar|mega": 1300, "mri-lumbar|egy": 3500, "mri-lumbar|prestige": 3600,
  "ct-brain|nile": 1445, "ct-brain|bcare": 600,
  "ct-chest|nile": 2295, "ct-shoulder|nile": 2125,
  "ct-abdomen-pelvis|nile": 4675, "ct-sinuses|nile": 2295
};

console.log("== data integrity ==");
check("34 tests seeded", TESTS.length === 34, "got " + TESTS.length);
check("6 labs seeded", LABS.length === 6, "got " + LABS.length);
check("8 radiology centres seeded", CENTRES.length === 8, "got " + CENTRES.length);
check("17 scans seeded", SCANS.length === 17, "got " + SCANS.length);
function uniqueIds(arr, label) {
  var ids = new Set(), dup = false;
  arr.forEach(function (x) { if (ids.has(x.id)) dup = true; ids.add(x.id); });
  check(label + " ids unique", !dup);
}
uniqueIds(TESTS, "test"); uniqueIds(LABS, "lab"); uniqueIds(CENTRES, "centre"); uniqueIds(SCANS, "scan");
var CATS = new Set(["vitamins", "blood", "sugar", "hormones", "tumour", "lipids", "kidney", "urine", "other"]);
var TYPES = new Set(["mri", "ct", "xray", "us"]);
var FASTING = new Set([null, "none", "8h", "12h"]);
var bad = [];
TESTS.forEach(function (x) {
  if (!x.id || !x.name || !x.nameAr) bad.push(x.id + ": missing core field");
  if (!CATS.has(x.category)) bad.push(x.id + ": bad category " + x.category);
  if (!FASTING.has(x.fasting)) bad.push(x.id + ": bad fasting " + x.fasting);
});
LABS.forEach(function (l) {
  if (!l.id || !l.name || !l.nameAr) bad.push(l.id + ": missing core field");
  if (l.hotline !== null && typeof l.hotline !== "string") bad.push(l.id + ": hotline not string/null");
  if (l.homeSample !== null && typeof l.homeSample !== "boolean") bad.push(l.id + ": homeSample not boolean/null");
});
SCANS.forEach(function (s) {
  if (!s.id || !s.part || !s.partAr) bad.push(s.id + ": missing core field");
  if (!TYPES.has(s.type)) bad.push(s.id + ": bad type " + s.type);
  if (typeof s.contrast !== "boolean") bad.push(s.id + ": contrast not boolean");
});
check("every test/lab/scan has core fields + valid enums", bad.length === 0, bad.slice(0, 5).join("; "));

console.log("== price honesty: labs ==");
var labPriced = 0, labBad = [];
Object.keys(LAB_PRICES).forEach(function (tid) {
  Object.keys(LAB_PRICES[tid]).forEach(function (lid) {
    var cell = LAB_PRICES[tid][lid];
    labPriced++;
    var key = tid + "|" + lid;
    if (LAB_ALLOW[key] === undefined) labBad.push(key + ": price not in verified allowlist");
    else if (LAB_ALLOW[key] !== cell.price) labBad.push(key + ": price " + cell.price + " != verified " + LAB_ALLOW[key]);
    if (!cell.source || cell.source.length < 20) labBad.push(key + ": missing/short source");
    if (typeof cell.price !== "number" || cell.price <= 0) labBad.push(key + ": bad price value");
  });
});
check("every lab price is in the verified allowlist with a source", labBad.length === 0, labBad.slice(0, 5).join("; "));
check("exactly 48 priced lab cells (29 Mokhtabar + 8 Alfa + 5 Borg + 6 VitD)", labPriced === 48, "got " + labPriced);
check("no extra lab price cells beyond the allowlist", labPriced === Object.keys(LAB_ALLOW).length, labPriced + " vs allowlist " + Object.keys(LAB_ALLOW).length);

console.log("== price honesty: radiology ==");
var radPriced = 0, radBad = [];
Object.keys(RAD_PRICES).forEach(function (sid) {
  Object.keys(RAD_PRICES[sid]).forEach(function (cid) {
    var cell = RAD_PRICES[sid][cid];
    radPriced++;
    var key = sid + "|" + cid;
    if (RAD_ALLOW[key] === undefined) radBad.push(key + ": price not in verified allowlist");
    else if (RAD_ALLOW[key] !== cell.price) radBad.push(key + ": price " + cell.price + " != verified " + RAD_ALLOW[key]);
    if (!cell.source || cell.source.length < 20) radBad.push(key + ": missing/short source");
    if (!cell.sourceUrl || cell.sourceUrl.indexOf("https://") !== 0) radBad.push(key + ": missing https sourceUrl");
  });
});
check("every radiology price is in the verified allowlist with source + URL", radBad.length === 0, radBad.slice(0, 5).join("; "));
check("exactly 14 priced radiology cells (10 Nile + 3 lumbar + 1 B.Care)", radPriced === 14, "got " + radPriced);
check("no extra radiology price cells beyond the allowlist", radPriced === Object.keys(RAD_ALLOW).length, radPriced + " vs allowlist " + Object.keys(RAD_ALLOW).length);
check("no CT-sinuses 440 seeded as a centre price (centre unknown)", RAD_PRICES["ct-sinuses"] && !Object.values(RAD_PRICES["ct-sinuses"]).some(function (c) { return c.price === 440; }));

console.log("== phones: only verified numbers ==");
var ALLOWED_PHONES = new Set(["19911", "19014", "16191", "19663", "19656"]);
var phoneBad = [];
LABS.forEach(function (l) { if (l.hotline && !ALLOWED_PHONES.has(l.hotline)) phoneBad.push("lab " + l.id + ": " + l.hotline); });
CENTRES.forEach(function (c) {
  if (c.phone && !ALLOWED_PHONES.has(c.phone)) phoneBad.push("centre " + c.id + ": " + c.phone);
  if (c.whatsapp && c.whatsapp !== "01020114714") phoneBad.push("centre " + c.id + " whatsapp: " + c.whatsapp);
});
check("no invented phone numbers (labs + centres)", phoneBad.length === 0, phoneBad.join("; "));
check("home sampling 'available' only for Borg/Mokhtabar/Alfa", LABS.every(function (l) {
  return (l.homeSample === true) === (["borg", "mokhtabar", "alfa"].indexOf(l.id) !== -1);
}));

console.log("== ranges ==");
var rangeMap = {};
RANGES.forEach(function (r) { rangeMap[r.type] = r; });
check("X-ray range 300–800", rangeMap.xray && rangeMap.xray.min === 300 && rangeMap.xray.max === 800);
check("CT range 1500–4000", rangeMap.ct && rangeMap.ct.min === 1500 && rangeMap.ct.max === 4000);
check("MRI range 3000–6000", rangeMap.mri && rangeMap.mri.min === 3000 && rangeMap.mri.max === 6000);
check("MRI with contrast range 1400–3500", rangeMap["mri-contrast"] && rangeMap["mri-contrast"].min === 1400 && rangeMap["mri-contrast"].max === 3500);
check("range notes mention the 440 CT-sinuses offer (info only)", RANGE_NOTES.some(function (n) { return (n.textAr || "").indexOf("440") !== -1; }));

console.log("== totals math + cheapest-first ==");
function totalsFor(panel) {
  return LABS.map(function (lab) {
    var total = 0, priced = 0, missing = 0;
    panel.forEach(function (tid) {
      var cell = (LAB_PRICES[tid] || {})[lab.id];
      if (cell) { total += cell.price; priced++; } else missing++;
    });
    return { lab: lab, total: total, priced: priced, missing: missing };
  }).sort(function (a, b) {
    var aFull = a.missing === 0, bFull = b.missing === 0;
    if (aFull !== bFull) return aFull ? -1 : 1;
    if (a.missing !== b.missing) return a.missing - b.missing;
    return a.total - b.total;
  });
}
var t1 = totalsFor(["vitd"]);
check("panel [vitd]: cheapest is 57357 at 430", t1[0].lab.id === "h57357" && t1[0].total === 430, "got " + t1[0].lab.id + " " + t1[0].total);
check("panel [vitd]: most expensive is Borg at 870", t1[t1.length - 1].lab.id === "borg" && t1[t1.length - 1].total === 870);
check("panel [vitd]: savings vs max = 440", t1[t1.length - 1].total - t1[0].total === 440);
check("panel [vitd]: all 6 labs price the whole panel", t1.every(function (r) { return r.missing === 0; }));
var t2 = totalsFor(["cbc", "hba1c"]);
check("panel [cbc,hba1c]: cheapest is Mokhtabar at 130", t2[0].lab.id === "mokhtabar" && t2[0].total === 130, "got " + t2[0].lab.id + " " + t2[0].total);
check("panel [cbc,hba1c]: Alfa second at 249", t2[1].lab.id === "alfa" && t2[1].total === 249);
check("panel [cbc,hba1c]: full labs come before partial labs", t2[0].missing === 0 && t2[1].missing === 0 && t2.slice(2).every(function (r) { return r.missing > 0; }));
var t3 = totalsFor(["vitd", "cbc", "hba1c", "tsh"]);
check("panel [vitd,cbc,hba1c,tsh]: Mokhtabar 860+50+80+70=1060", (function () { var r = t3.find(function (x) { return x.lab.id === "mokhtabar"; }); return r && r.total === 1060 && r.missing === 0; })());
check("panel [vitd,cbc,hba1c,tsh]: Alfa 810+165+84+175=1234", (function () { var r = t3.find(function (x) { return x.lab.id === "alfa"; }); return r && r.total === 1234 && r.missing === 0; })());

console.log("== radiology ordering ==");
function radRows(scanId) {
  return CENTRES.map(function (c) { return { centre: c, cell: (RAD_PRICES[scanId] || {})[c.id] || null }; })
    .sort(function (a, b) {
      if (!a.cell && !b.cell) return 0;
      if (!a.cell) return 1;
      if (!b.cell) return -1;
      return a.cell.price - b.cell.price;
    });
}
var r1 = radRows("mri-lumbar");
check("lumbar MRI: cheapest Mega Scan 1300", r1[0].centre.id === "mega" && r1[0].cell.price === 1300);
check("lumbar MRI: Egy 3500 before Prestige 3600", r1[1].centre.id === "egy" && r1[2].centre.id === "prestige");
check("lumbar MRI: unpriced centres last", r1.slice(3).every(function (r) { return !r.cell; }));
var r2 = radRows("ct-brain");
check("CT brain: cheapest B.Care 600", r2[0].centre.id === "bcare" && r2[0].cell.price === 600);
check("CT brain: Nile second 1445", r2[1].centre.id === "nile" && r2[1].cell.price === 1445);
check("X-ray chest: zero priced centres (honest empty state)", radRows("xray-chest").every(function (r) { return !r.cell; }));

console.log("== honesty: zero seeded reports ==");
check("REPORTS_SEED is empty", Array.isArray(REPORTS_SEED) && REPORTS_SEED.length === 0, "got " + (REPORTS_SEED && REPORTS_SEED.length));

console.log("== i18n parity ==");
const arKeys = Object.keys(I18N.ar).sort();
const enKeys = Object.keys(I18N.en).sort();
check("AR and EN have the same keys", JSON.stringify(arKeys) === JSON.stringify(enKeys),
  "ar-only: " + arKeys.filter(function (k) { return !I18N.en[k]; }).join(",") + " | en-only: " + enKeys.filter(function (k) { return !I18N.ar[k]; }).join(","));
check("at least 90 i18n keys", arKeys.length >= 90, "got " + arKeys.length);
let empty = arKeys.filter(function (k) { return !I18N.ar[k] || !I18N.en[k]; });
check("no empty translations", empty.length === 0, empty.join(","));

console.log("== files exist ==");
["index.html", "admin.html", "app.js", "admin.js", "data.js", "i18n.js", "config.js", "styles.css", "schema.sql", "README.md", "linkedin-post-draft.md", "version.json"].forEach(function (f) {
  check("file exists: " + f, fs.existsSync(path.join(DIR, f)));
});

console.log("== html wiring ==");
const index = read("index.html");
["config.js", "data.js", "i18n.js", "app.js", "styles.css", "testGrid", "labTab", "radTab", "radType", "radPart", "contrastSeg", "totalsTable", "rangesTable", "reportForm", "leadForm", "panelList"].forEach(function (s) {
  check("index.html references " + s, index.indexOf(s) !== -1);
});
const admin = read("admin.html");
["config.js", "data.js", "app.js", "admin.js", "tab-queue", "tab-leads", "tab-directory", "gemKey"].forEach(function (s) {
  check("admin.html references " + s, admin.indexOf(s) !== -1);
});
check("admin.html has no PIN gate", admin.indexOf("pinInput") === -1 && admin.indexOf("pinCard") === -1);
check("admin.html is not linked anywhere from index.html", index.indexOf("admin.html") === -1);
check("index.html is RTL Arabic by default", /<html lang="ar" dir="rtl">/.test(index));
check("index.html carries the indicative-prices disclaimer", /data-i18n="disclaimer"/.test(index));

console.log("== no secrets in repo ==");
const allSrc = ["index.html", "admin.html", "app.js", "admin.js", "data.js", "i18n.js", "config.js", "styles.css", "schema.sql", "README.md"].map(read).join("\n");
const secretPatterns = [
  [/AIza[0-9A-Za-z_-]{10,}/, "Google API key pattern"],
  [/sk-[A-Za-z0-9]{10,}/, "OpenAI-style key"],
  [/eyJ[A-Za-z0-9_-]{10,}\.eyJ/, "JWT token"],
  [/supabase\.co\/.*anon.*[A-Za-z0-9]{20,}/i, "Supabase anon key value"],
  [/password\s*[:=]\s*["'][^"']{4,}["']/i, "hardcoded password"]
];
secretPatterns.forEach(function (p) {
  // No admin PIN is shipped anymore (a PIN in a public repo is public),
  // so no carve-out here: any hardcoded password fails.
  check("no " + p[1], !p[0].test(allSrc));
});
const cfgSrc = read("config.js");
check("config.js has the real Supabase project URL", /lexffvkbiixkyqtlrznc\.supabase\.co/.test(cfgSrc));
check("config.js ships an empty anon-key placeholder", /supabaseAnonKey:\s*""\s*,/.test(cfgSrc));
check("config.js uses window.TASHKHEESAK_CONFIG", cfgSrc.indexOf("window.TASHKHEESAK_CONFIG") !== -1);
check("config.js ships no admin PIN", cfgSrc.indexOf("adminPin") === -1);

console.log("== app features ==");
const appSrc = read("app.js") + read("admin.js");
check("app.js has lab panel totals (cheapest-first)", /labTotals/.test(appSrc) && /missing === 0/.test(appSrc));
check("app.js has price-report submission", /saveReport/.test(appSrc));
check("app.js has lead submission", /saveLead/.test(appSrc));
check("app.js has Supabase REST wiring (price_reports + tashkheesak_leads)", /rest\/v1\/price_reports/.test(appSrc) && /rest\/v1\/tashkheesak_leads/.test(appSrc));
check("app.js has localStorage fallback", /localStorage/.test(appSrc));
check("app.js has contrast toggle", /contrastSeg/.test(appSrc) && /radState\.contrast/.test(appSrc));
check("admin.js has Gemini check", /generativelanguage\.googleapis\.com/.test(read("admin.js")));
check("admin.js marks AI verdict advisory", /advisory/i.test(read("admin.js")));
check("app.js guards index-only wiring (safe to load on admin.html)", /if \(document\.getElementById\("testGrid"\)\)/.test(read("app.js")));
check("app.js exposes window.TASHKHEESAK unconditionally", /window\.TASHKHEESAK = \{/.test(read("app.js")));
check("styles.css has mobile breakpoint", /@media \(max-width: 640px\)/.test(read("styles.css")));
check("schema.sql creates price_reports + tashkheesak_leads (not Qaren's leads)", /create table if not exists public\.price_reports/.test(read("schema.sql")) && /create table if not exists public\.tashkheesak_leads/.test(read("schema.sql")));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
