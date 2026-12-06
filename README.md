# قارن تشخيصك | Qaren Tashkheesak — Compare Lab Test & Scan Prices in Egypt

**Problem in one line:** In Egypt, the same lab test or MRI can cost 2–3× more at one lab/centre than another, and there is no place to compare — patients call around one by one or just pay whatever the first place quotes.

## Proof nothing solves it

Checked 2026-12-05 (Arabic + English search):

- **Vezeeta app** — shows individual lab test prices inside its booking flow, per lab, with no panel totals and no radiology comparison table. You can't build a test panel and see which lab is cheapest overall.
- **VuDoctor (vudoctor.org)** — publishes per-centre guide articles with indicative prices (that's where our radiology prices come from) and package offers, but there is no side-by-side comparator: no scan × centre table, no cheapest-first ranking.
- **Labs' own sites/apps** (Al Borg, Al Mokhtabar, Alfa…) show only their own prices — by design they never show a competitor.
- **Facebook groups / Google** are unstructured, unverifiable and full of outdated prices.

No "price-comparison site for diagnostics in Egypt" exists. The gap is the *cross-provider* layer: build your test panel, see every lab's total cheapest-first; pick a scan, see every centre's price side by side.

## What قارن تشخيصك does

**Tab 1 — Lab tests (التحاليل):**
- Directory of 34 real lab tests (CBC, HbA1c, Vitamin D, TSH, lipids, tumour markers…) with search + category filters.
- Build your test panel; the app shows **per-lab totals, cheapest first**, with savings vs. the most expensive lab. Labs that don't price the whole panel are ranked after complete labs and flagged — a partial total never poses as the cheapest.
- Fasting note per test where standard (HbA1c: no fasting; fasting sugar: 8h; lipids: 12h); otherwise "اسأل المعمل".
- Home-sampling flag (verified only for Al Borg / Al Mokhtabar / Alfa) and official hotlines (Borg 19911, Mokhtabar 19014, Alfa 16191, 57357 19663) with tap-to-call.

**Tab 2 — Radiology (الأشعة):**
- Pick scan type (MRI / CT / X-ray / Ultrasound) + body part + contrast toggle; a price table across 8 centres, cheapest first, each price with its source link and verification date.
- Centre cards with area, address (where verified), booking phone (Nile Scan 19656) / WhatsApp (B.Care 01020114714).
- "Typical ranges in Egypt" info section (X-ray 300–800, CT 1,500–4,000, MRI 3,000–6,000 EGP; MRI with contrast 1,400–3,500) — informational only, never seeded as a centre price.

**Both tabs:**
- **"بلّغ عن سعر مختلف"** — report a different price (stored as pending in Supabase `price_reports` or localStorage; appears only after admin approval).
- **"اطلب تأكيد السعر"** — lead form per lab/centre (Supabase `tashkheesak_leads` or localStorage).
- **Admin panel** (`admin.html`, not linked publicly): moderation queue for price reports, leads, directory stats, and an advisory Gemini AI plausibility check (key in localStorage only). In local-demo mode the buttons edit this browser's copy only; shared-data moderation happens from the Supabase dashboard (no PIN is shipped — a PIN in a public repo is public). Approving a report never changes a price automatically — the admin updates `data.js` after confirming.
- **Bilingual** Arabic (default, RTL) + English, full i18n parity.

## Honesty rules (baked into the code, enforced by tests)

1. **No invented prices.** A price is listed only when it appears in the verified list (see `data.js` header + `test-app.js` allowlists). Otherwise the cell is `null` and the UI shows "اتصل للتأكد / call to confirm". At launch: 48 priced lab cells + 14 priced radiology cells out of 210 + 136.
2. **Every price carries its source + verification date (5 December 2026)**, shown next to the price.
3. **Prices are indicative** — the disclaimer "الأسعار استرشادية — أكّد بالتليفون قبل ما تروح" appears on every results view.
4. **No invented phone numbers.** Only verified hotlines/WhatsApp are shown; everything else is null and the UI says so.
5. **Zero seeded reports.** The platform launches with an empty moderation queue — reports only come from real visitors.

## Data sources (all verified 2026-12-05)

- **Lab prices:** pricedalil.com (Vitamin D), wiifaq.com (Al Shams Vitamin D; Al Borg), pricesworld.net (Al Mokhtabar), priceslive.net (Alfa), drug-prices.com (Al Borg snippets).
- **Radiology prices:** vudoctor.org guides — Maadi centres (Nile Scan), lumbar MRI, CT prices in Egypt, Fifth Settlement centres (Nov–Dec 2026); bcareclinics.com Faisal guide (B.Care Dokki, Nov 2026).
- **Freshness policy:** prices re-checked against sources on 2026-12-05. Lab prices change with offers — re-verify monthly and whenever a user reports a different price. Radiology prices are indicative by the sources' own admission.

## Customer + pricing

- **Patients: free, forever.** The directory, panel builder and comparison cost nothing.
- **Labs & centres pay:** EGP 100–300 per booked panel / scan (a patient who requested a price confirmation or booked through the site) or EGP 1,500–4,000/month for a featured listing. Basic listing is free for all providers so the directory stays complete.
- **Why they'd pay:** labs already spend heavily on acquisition and discounting (Vitamin D alone ranges 430–870 EGP across labs — a 2× spread patients currently discover by calling around). A lab that pays to acquire a patient on Facebook will pay the same or less for a verified-intent booking from a comparison site. Radiology centres run package offers constantly — a booked scan is worth far more than the lead fee.

## How to run locally

```bash
cd 2026-12-05-qaren-tashkheesak
python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no CDN dependencies — pure HTML/CSS/JS, system fonts. Works from any static host (GitHub Pages, Vercel, Netlify).

Admin panel: open `admin.html` for the local-demo queue and stats. To moderate shared reports/leads, use the Supabase dashboard (Table Editor) with your own login — the public site cannot moderate, by design (no PIN is shipped: any PIN in a public repo is public).

## Supabase (optional — the demo works without it)

By default the app stores price reports + leads in the browser's `localStorage`, so the live demo works with zero config. To share data across visitors:

1. The tables `price_reports` + `tashkheesak_leads` already exist in Supabase project `lexffvkbiixkyqtlrznc` (applied 2026-12-05 from `schema.sql`, RLS on). Note: this project already has a Qaren-owned `leads` table, so this app uses `tashkheesak_leads` — do not rename either.
2. Paste your project **anon** key into `config.js` (`window.TASHKHEESAK_CONFIG` — the URL is already filled in).
3. When the key is present the app reads/writes Supabase REST (`/rest/v1/price_reports`, `/rest/v1/tashkheesak_leads`) and falls back to localStorage if Supabase is unreachable.

Never put a `service_role` key in `config.js`. The Gemini key for the admin AI check is pasted in the admin panel and stored in `localStorage` only.

## Tests

```bash
node test-app.js
```

Checks data integrity, price honesty (every price must be in the verified allowlists, with source), phone honesty (only verified numbers), totals math, cheapest-first ordering, i18n parity, required files, no secret-like strings, and feature wiring.

## Honest limitations

- **Cold start:** prices cover 48 of 210 lab cells and 14 of 136 radiology cells. Coverage grows only as sources are checked and visitors report prices. Most cells honestly say "call to confirm" — that is the point, not a bug.
- **Prices must be re-verified by phone before going**; labs change prices with offers and insurance contracts, and the radiology sources themselves call their prices indicative.
- **Vezeeta competition risk:** Vezeeta already has lab booking + in-app prices; if it adds panel totals or a radiology table, this product's edge shrinks to independence (it is not owned by any lab) and breadth (all labs/centres, not just Vezeeta partners).
- **Moderation is dashboard-only, not PIN-gated:** no PIN is shipped in the repo (a public repo cannot keep a PIN secret); shared-data moderation requires a Supabase login, and RLS restricts update/delete/lead-reads to the authenticated role.
- **One unseeded row:** the lumbar-MRI guide also lists "كيرو سكان — مدينة نصر — 2,000 جنيه". It was not seeded because the verified brief named only Mega/Egy/Prestige for lumbar MRI and the centre name spelling (كيرو vs كايرو سكان) needs confirming first — see the note in `data.js`.

## Live demo

- Demo: https://abadgf.github.io/qaren-tashkheesak/ (GitHub Pages — pending repo creation)
- Repo: https://github.com/ABAdgf/qaren-tashkheesak (pending creation)
