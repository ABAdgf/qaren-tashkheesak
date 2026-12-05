/* قارن تشخيصك — main app. Vanilla JS, no frameworks.
 * Persistence: localStorage by default (demo works with zero config).
 * If window.TASHKHEESAK_CONFIG has a Supabase URL + anon key, price
 * reports and leads are read/written through Supabase REST instead
 * (tables: price_reports, tashkheesak_leads).
 * Prices always come from data.js (verified directory data). */
(function () {
  "use strict";

  var LANG_KEY = "tashkheesak_lang";
  var PANEL_KEY = "tashkheesak_panel_v1";
  var REP_KEY = "tashkheesak_reports_v1";
  var LEAD_KEY = "tashkheesak_leads_v1";

  var lang = localStorage.getItem(LANG_KEY) || "ar";
  var cfg = (window.TASHKHEESAK_CONFIG || {});
  var useSupabase = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  var panel = JSON.parse(localStorage.getItem(PANEL_KEY) || "[]");
  var reportsCache = null;
  var leadsCache = null;

  function t(key) {
    var d = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    return d;
  }
  function labName(l) { return lang === "ar" ? l.nameAr : l.name; }
  function testName(x) { return lang === "ar" ? x.nameAr : x.name; }
  function centreName(c) { return lang === "ar" ? c.nameAr : c.name; }
  function centreArea(c) { return lang === "ar" ? c.areaAr : c.area; }
  function scanPart(s) { return lang === "ar" ? s.partAr : s.part; }
  function cellNote(cell) { return lang === "ar" ? (cell.noteAr || cell.note || "") : (cell.note || ""); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function fmtPrice(p) {
    if (p === null || p === undefined) return null;
    return p.toLocaleString(lang === "ar" ? "ar-EG" : "en-US") + " " + (lang === "ar" ? "ج.م" : "EGP");
  }
  function labPrice(testId, labId) {
    var row = LAB_PRICES[testId];
    return row ? (row[labId] || null) : null;
  }
  function radPrice(scanId, centreId) {
    var row = RAD_PRICES[scanId];
    return row ? (row[centreId] || null) : null;
  }
  function fastingLabel(test) {
    if (test.fasting === "none") return t("lab.fasting.none");
    if (test.fasting === "8h") return t("lab.fasting.8h");
    if (test.fasting === "12h") return t("lab.fasting.12h");
    return t("lab.fasting.ask");
  }

  /* ---------- storage layer ---------- */
  function sbHeaders() {
    return {
      "apikey": cfg.supabaseAnonKey,
      "Authorization": "Bearer " + cfg.supabaseAnonKey,
      "Content-Type": "application/json",
      "Prefer": "return=minimal"
    };
  }
  function lsRead(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  function lsWrite(key, arr) { localStorage.setItem(key, JSON.stringify(arr)); }

  function saveReport(report) {
    report.status = "pending";
    report.created_at = new Date().toISOString();
    if (!useSupabase) {
      var arr = lsRead(REP_KEY); arr.push(report); lsWrite(REP_KEY, arr);
      reportsCache = null;
      return Promise.resolve(true);
    }
    return fetch(cfg.supabaseUrl + "/rest/v1/price_reports", { method: "POST", headers: sbHeaders(), body: JSON.stringify(report) })
      .then(function (r) { if (!r.ok) throw new Error("supabase " + r.status); reportsCache = null; return true; })
      .catch(function () {
        var arr2 = lsRead(REP_KEY); arr2.push(report); lsWrite(REP_KEY, arr2);
        reportsCache = null; return true;
      });
  }
  function saveLead(lead) {
    lead.created_at = new Date().toISOString();
    if (!useSupabase) {
      var arr = lsRead(LEAD_KEY); arr.push(lead); lsWrite(LEAD_KEY, arr);
      return Promise.resolve(true);
    }
    return fetch(cfg.supabaseUrl + "/rest/v1/tashkheesak_leads", { method: "POST", headers: sbHeaders(), body: JSON.stringify(lead) })
      .then(function (r) { if (!r.ok) throw new Error("supabase " + r.status); return true; })
      .catch(function () {
        var arr2 = lsRead(LEAD_KEY); arr2.push(lead); lsWrite(LEAD_KEY, arr2); return true;
      });
  }
  function loadAllReports() {
    if (reportsCache) return Promise.resolve(reportsCache);
    if (!useSupabase) { reportsCache = lsRead(REP_KEY); return Promise.resolve(reportsCache); }
    return fetch(cfg.supabaseUrl + "/rest/v1/price_reports?select=*&order=created_at.desc", { headers: sbHeaders() })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("supabase " + r.status)); })
      .then(function (rows) { reportsCache = rows; return rows; })
      .catch(function () { reportsCache = lsRead(REP_KEY); return reportsCache; });
  }
  function loadLeads() {
    if (leadsCache) return Promise.resolve(leadsCache);
    if (!useSupabase) { leadsCache = lsRead(LEAD_KEY); return Promise.resolve(leadsCache); }
    return fetch(cfg.supabaseUrl + "/rest/v1/tashkheesak_leads?select=*&order=created_at.desc", { headers: sbHeaders() })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("supabase " + r.status)); })
      .then(function (rows) { leadsCache = rows; return rows; })
      .catch(function () { leadsCache = lsRead(LEAD_KEY); return leadsCache; });
  }

  /* ---------- lab panel + totals ---------- */
  var labState = { q: "", cat: "all" };
  var CATS = ["vitamins", "blood", "sugar", "hormones", "tumour", "lipids", "kidney", "urine", "other"];

  function filteredTests() {
    return TESTS.filter(function (x) {
      if (labState.cat !== "all" && x.category !== labState.cat) return false;
      if (labState.q) {
        var q = labState.q.toLowerCase();
        var hay = (x.name + " " + x.nameAr).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  /* Per-lab totals for the current panel. Labs that price the WHOLE panel
   * come first (sorted by total); labs with missing prices follow (sorted
   * by fewest missing, then total). The "cheapest" badge is only given to
   * a lab that prices the whole panel — a partial total must never pose
   * as the cheapest. */
  function labTotals() {
    return LABS.map(function (lab) {
      var total = 0, priced = 0, missing = 0;
      panel.forEach(function (tid) {
        var cell = labPrice(tid, lab.id);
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

  function renderTestGrid() {
    var list = filteredTests();
    var grid = document.getElementById("testGrid");
    document.getElementById("testCount").textContent = list.length;
    document.getElementById("noTests").classList.toggle("hidden", list.length > 0);
    grid.innerHTML = list.map(function (x) {
      var inPanel = panel.indexOf(x.id) !== -1;
      var pricedLabs = LABS.filter(function (l) { return labPrice(x.id, l.id); });
      var minCell = null, minLab = null;
      pricedLabs.forEach(function (l) {
        var c = labPrice(x.id, l.id);
        if (!minCell || c.price < minCell.price) { minCell = c; minLab = l; }
      });
      var priceLine = minCell
        ? t("lab.noteFrom") + " <b>" + fmtPrice(minCell.price) + "</b> · " + esc(labName(minLab)) + (cellNote(minCell) ? " (" + esc(cellNote(minCell)) + ")" : "")
        : '<span class="call-cell">' + t("lab.callConfirm") + "</span>";
      return '<article class="card' + (inPanel ? " sel" : "") + '">' +
        '<div class="card-top"><span class="badge">' + t("cat." + x.category) + "</span>" +
        '<span class="rating-line">' + esc(fastingLabel(x)) + "</span></div>" +
        "<h3>" + esc(testName(x)) + "</h3>" +
        '<div class="test-price">' + priceLine + "</div>" +
        '<div class="src-line">' + (minCell ? esc(t("lab.source")) + ": " + esc(minCell.source) : "") + "</div>" +
        '<div class="card-actions">' +
        '<button class="btn small" type="button" data-add="' + x.id + '">' + (inPanel ? "✓ " : "") + t(inPanel ? "lab.added" : "lab.add") + "</button>" +
        "</div></article>";
    }).join("");
  }

  function renderChips() {
    var wrap = document.getElementById("labCatChips");
    wrap.innerHTML = ["all"].concat(CATS).map(function (cat) {
      return '<button type="button" class="chip' + (labState.cat === cat ? " active" : "") + '" data-cat="' + cat + '">' + t("cat." + cat) + "</button>";
    }).join("");
  }

  function renderPanel() {
    var listEl = document.getElementById("panelList");
    var emptyEl = document.getElementById("panelEmpty");
    var totalsWrap = document.getElementById("totalsWrap");
    document.getElementById("panelCount").textContent = panel.length ? "(" + panel.length + " " + t("lab.testsInPanel") + ")" : "";
    if (!panel.length) {
      listEl.innerHTML = "";
      emptyEl.classList.remove("hidden");
      totalsWrap.classList.add("hidden");
      return;
    }
    emptyEl.classList.add("hidden");
    totalsWrap.classList.remove("hidden");
    listEl.innerHTML = panel.map(function (tid) {
      var x = TESTS.find(function (y) { return y.id === tid; });
      if (!x) return "";
      return '<div class="panel-item"><span class="pname">' + esc(testName(x)) + '</span>' +
        '<span class="pfast">' + esc(fastingLabel(x)) + "</span>" +
        '<button class="btn ghost small" type="button" data-remove="' + x.id + '">' + t("lab.remove") + "</button></div>";
    }).join("");
    renderTotals();
  }

  function renderTotals() {
    var rows = labTotals();
    var complete = rows.filter(function (r) { return r.missing === 0; });
    var maxTotal = complete.length ? Math.max.apply(null, complete.map(function (r) { return r.total; })) : null;
    var html = "<thead><tr><th>" + t("lab.lab") + "</th><th>" + t("lab.total") + "</th><th>" + t("lab.savings") + "</th><th>" + t("lab.phone") + " / " + t("lab.homeSample") + "</th></tr></thead><tbody>";
    rows.forEach(function (r, i) {
      var isCheapest = r.missing === 0 && i === 0;
      var totalCell = r.missing === 0
        ? '<span class="price-cell">' + fmtPrice(r.total) + "</span>" + (isCheapest ? '<span class="win-tag">' + t("lab.cheapest") + "</span>" : "")
        : '<span class="price-cell">' + fmtPrice(r.total) + '</span> <span class="muted">(' + r.priced + "/" + panel.length + " · " + r.missing + " " + t("lab.missingPrices") + ")</span>";
      var saveCell = (r.missing === 0 && maxTotal !== null && r.total < maxTotal)
        ? '<b style="color:var(--ok)">' + fmtPrice(maxTotal - r.total) + "</b>"
        : "—";
      var contact = r.lab.hotline
        ? '<a href="tel:' + r.lab.hotline + '" dir="ltr">' + r.lab.hotline + "</a>"
        : '<span class="muted">' + t("lab.noPhone") + "</span>";
      contact += "<br><span class='muted'>" + (r.lab.homeSample === true ? "✓ " + t("lab.homeSample") : r.lab.homeSample === false ? "" : t("lab.homeSampleUnknown")) + "</span>";
      html += "<tr" + (isCheapest ? ' class="cheapest-row"' : "") + "><td><b>" + esc(labName(r.lab)) + "</b>" +
        (r.lab.noteAr || r.lab.note ? '<br><span class="muted">' + esc(lang === "ar" ? (r.lab.noteAr || "") : (r.lab.note || "")) + "</span>" : "") +
        (r.missing > 0 ? '<br><span class="muted">' + t("lab.missingNote") + "</span>" : "") +
        "</td><td>" + totalCell + "</td><td>" + saveCell + "</td><td>" + contact + "</td></tr>";
    });
    html += "</tbody>";
    document.getElementById("totalsTable").innerHTML = html;
  }

  function togglePanel(id) {
    var i = panel.indexOf(id);
    if (i !== -1) panel.splice(i, 1);
    else panel.push(id);
    localStorage.setItem(PANEL_KEY, JSON.stringify(panel));
    renderTestGrid();
    renderPanel();
  }

  /* ---------- radiology ---------- */
  var radState = { type: "mri", scanId: "mri-brain", contrast: "off" };

  function scansForType(type) {
    return SCANS.filter(function (s) { return s.type === type; });
  }
  function renderRadParts() {
    var sel = document.getElementById("radPart");
    var list = scansForType(radState.type);
    if (!list.some(function (s) { return s.id === radState.scanId; })) radState.scanId = list[0].id;
    sel.innerHTML = list.map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === radState.scanId ? " selected" : "") + ">" + esc(scanPart(s)) + "</option>";
    }).join("");
    var scan = SCANS.find(function (s) { return s.id === radState.scanId; });
    document.getElementById("contrastSeg").parentElement.parentElement.style.display = scan.contrast ? "" : "none";
    document.getElementById("contrastNote").textContent = t(radState.contrast === "on" ? "rad.contrastNoteOn" : "rad.contrastNote");
  }

  function renderRadTable() {
    var scan = SCANS.find(function (s) { return s.id === radState.scanId; });
    document.getElementById("radScanTitle").textContent = t("type." + scan.type) + " — " + scanPart(scan) + (scan.contrast && radState.contrast === "on" ? " (" + t("rad.contrastOn") + ")" : scan.contrast ? " (" + t("rad.contrastOff") + ")" : "");
    var rows = CENTRES.map(function (c) {
      return { centre: c, cell: radPrice(scan.id, c.id) };
    }).sort(function (a, b) {
      if (!a.cell && !b.cell) return 0;
      if (!a.cell) return 1;
      if (!b.cell) return -1;
      return a.cell.price - b.cell.price;
    });
    var priced = rows.filter(function (r) { return r.cell; });
    var wrap = document.getElementById("radTableWrap");
    document.getElementById("radEmpty").classList.toggle("hidden", priced.length > 0);
    if (!priced.length) { wrap.innerHTML = ""; return; }
    var html = '<table class="cmp"><thead><tr><th>' + t("rad.centre") + '</th><th>' + t("rad.area") + '</th><th>' + t("rad.price") + '</th><th>' + t("lab.source") + '</th><th>' + t("rad.phone") + '</th></tr></thead><tbody>';
    rows.forEach(function (r, i) {
      var c = r.centre;
      var isCheapest = r.cell && i === 0;
      var priceCell = r.cell
        ? '<span class="price-cell">' + fmtPrice(r.cell.price) + "</span>" + (cellNote(r.cell) ? "<small>" + esc(cellNote(r.cell)) + "</small>" : "") + (isCheapest ? '<span class="win-tag">' + t("rad.cheapest") + "</span>" : "")
        : '<span class="call-cell">' + t("lab.callConfirm") + "</span>";
      var srcCell = r.cell
        ? esc(r.cell.source) + (r.cell.sourceUrl ? ' · <a href="' + esc(r.cell.sourceUrl) + '" target="_blank" rel="noopener">' + t("rad.sourceLink") + "</a>" : "") + "<br><span class='muted'>" + t("lab.verified") + "</span>"
        : "—";
      var contact = "";
      if (c.phone) contact += '<a href="tel:' + c.phone + '" dir="ltr">' + c.phone + "</a>";
      if (c.whatsapp) contact += (contact ? "<br>" : "") + '<a href="https://wa.me/2' + c.whatsapp.replace(/^0/, "") + '" target="_blank" rel="noopener" dir="ltr">' + c.whatsapp + " 💬</a>";
      if (!contact) contact = '<span class="muted">—</span>';
      html += "<tr><td><b>" + esc(centreName(c)) + "</b>" + (c.address ? '<br><span class="muted">' + esc(c.address) + "</span>" : "") + "</td>" +
        "<td>" + esc(centreArea(c)) + "</td><td>" + priceCell + "</td><td>" + srcCell + "</td><td>" + contact + "</td></tr>";
    });
    html += "</tbody></table>";
    wrap.innerHTML = html;
  }

  function renderRanges() {
    var html = "<thead><tr><th>" + t("rad.type") + "</th><th>" + t("rad.rangesTitle") + "</th><th>" + t("lab.source") + "</th></tr></thead><tbody>";
    var labels = { xray: "type.xray", ct: "type.ct", mri: "type.mri", "mri-contrast": "type.mri" };
    RANGES.forEach(function (rg) {
      html += "<tr><td><b>" + t(labels[rg.type]) + (rg.type === "mri-contrast" ? " (" + t("rad.contrastOn") + ")" : "") + "</b></td>" +
        "<td><b>" + fmtPrice(rg.min) + " – " + fmtPrice(rg.max) + "</b><br><span class='muted'>" + esc(lang === "ar" ? rg.noteAr : rg.note) + "</span></td>" +
        "<td><span class='muted'>vudoctor.org, Nov–Dec 2026</span></td></tr>";
    });
    html += "</tbody>";
    document.getElementById("rangesTable").innerHTML = html;
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3500);
  }

  /* ---------- i18n apply ---------- */
  function applyI18nTo(root) {
    root.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
  }
  function applyI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.getElementById("langToggle").textContent = lang === "ar" ? "English" : "العربية";
    applyI18nTo(document);
    renderChips();
    renderTestGrid();
    renderPanel();
    renderRadParts();
    renderRadTable();
    renderRanges();
  }

  /* ---------- forms ---------- */
  function submitReport(e) {
    e.preventDefault();
    var target = document.getElementById("rpTarget").value.trim();
    var price = Number(document.getElementById("rpPrice").value);
    if (!target) { toast(t("report.needTarget")); return; }
    if (!price || price <= 0) { toast(t("report.needPrice")); return; }
    saveReport({
      target: target,
      lab_centre: document.getElementById("rpLab").value.trim(),
      price: price,
      source: document.getElementById("rpSource").value.trim(),
      name: document.getElementById("rpName").value.trim()
    }).then(function () {
      toast(t("report.sent"));
      document.getElementById("reportForm").reset();
    });
  }
  function submitLead(e) {
    e.preventDefault();
    var name = document.getElementById("ldName").value.trim();
    var phone = document.getElementById("ldPhone").value.trim();
    if (!name) { toast(t("lead.needName")); return; }
    if (!/^\+?[0-9\s-]{8,}$/.test(phone)) { toast(t("lead.needPhone")); return; }
    saveLead({
      target: document.getElementById("ldTarget").value.trim(),
      name: name, phone: phone,
      question: document.getElementById("ldQ").value.trim()
    }).then(function () {
      toast(t("lead.sent"));
      document.getElementById("leadForm").reset();
    });
  }

  /* ---------- wire up (index page only — admin.html reuses this file for its storage layer) ---------- */
  if (document.getElementById("testGrid")) {
  document.getElementById("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem(LANG_KEY, lang);
    applyI18n();
  });
  document.querySelectorAll("[data-main-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var tab = btn.getAttribute("data-main-tab");
      document.querySelectorAll("[data-main-tab]").forEach(function (b) { b.classList.toggle("active", b === btn); });
      document.getElementById("labTab").classList.toggle("hidden", tab !== "lab");
      document.getElementById("radTab").classList.toggle("hidden", tab !== "rad");
    });
  });
  document.getElementById("labSearch").addEventListener("input", function (e) { labState.q = e.target.value.trim(); renderTestGrid(); });
  document.getElementById("labCatChips").addEventListener("click", function (e) {
    var cat = e.target.getAttribute("data-cat");
    if (!cat) return;
    labState.cat = cat; renderChips(); renderTestGrid();
  });
  document.getElementById("testGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (b) togglePanel(b.getAttribute("data-add"));
  });
  document.getElementById("panelList").addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (b) togglePanel(b.getAttribute("data-remove"));
  });
  document.getElementById("clearPanelBtn").addEventListener("click", function () {
    panel = []; localStorage.setItem(PANEL_KEY, "[]");
    renderTestGrid(); renderPanel();
  });
  document.getElementById("radType").addEventListener("change", function (e) {
    radState.type = e.target.value;
    renderRadParts(); renderRadTable();
  });
  document.getElementById("radPart").addEventListener("change", function (e) {
    radState.scanId = e.target.value;
    renderRadParts(); renderRadTable();
  });
  document.getElementById("contrastSeg").addEventListener("click", function (e) {
    var b = e.target.closest("[data-contrast]");
    if (!b) return;
    radState.contrast = b.getAttribute("data-contrast");
    document.querySelectorAll("#contrastSeg .seg-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
    renderRadParts(); renderRadTable();
  });
  document.getElementById("reportForm").addEventListener("submit", submitReport);
  document.getElementById("leadForm").addEventListener("submit", submitLead);
  } // end index-only wiring

  /* ---------- boot (index page only) ---------- */
  var isIndex = !!document.getElementById("testGrid");
  if (isIndex) {
    var labPriced = 0;
    Object.keys(LAB_PRICES).forEach(function (tid) { labPriced += Object.keys(LAB_PRICES[tid]).length; });
    var radPriced = 0;
    Object.keys(RAD_PRICES).forEach(function (sid) { radPriced += Object.keys(RAD_PRICES[sid]).length; });
    document.getElementById("statTests").textContent = TESTS.length;
    document.getElementById("statLabs").textContent = LABS.length;
    document.getElementById("statCentres").textContent = CENTRES.length;
    document.getElementById("statPrices").textContent = labPriced + radPriced;
    document.getElementById("backendNote").textContent = useSupabase ? "Supabase ●" : "Local demo ●";
    applyI18n();
  }

  /* expose a small API for admin.html (always, even on admin.html itself) */
  window.TASHKHEESAK = {
    loadAllReports: loadAllReports,
    loadLeads: loadLeads,
    useSupabase: useSupabase,
    config: cfg,
    labs: LABS,
    tests: TESTS,
    centres: CENTRES,
    scans: SCANS,
    invalidate: function () { reportsCache = null; leadsCache = null; }
  };
})();
