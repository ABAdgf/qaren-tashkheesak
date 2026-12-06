/* قارن تشخيصك admin — price-report moderation queue, leads, directory stats, Gemini AI check.
 * The AI verdict is ADVISORY ONLY: the admin always decides approve/reject.
 * Approving a report does NOT change a price automatically — the admin
 * updates data.js after confirming the price. The Gemini key lives in
 * localStorage only and is never sent to the repo or to any server other
 * than Google's Generative Language API. */
(function () {
  "use strict";
  var KEY = "tashkheesak_gemini_key";
  var REP_KEY = "tashkheesak_reports_v1";
  var cfg = window.TASHKHEESAK_CONFIG || {};
  var allReports = [];
  var leads = [];

  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    setTimeout(function () { el.classList.remove("show"); }, 3500);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function fmt(n) { return Number(n).toLocaleString("ar-EG") + " ج.م"; }

  function lsRead(key) { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; } }
  function lsWrite(key, arr) { localStorage.setItem(key, JSON.stringify(arr)); }
  function sbHeaders() {
    return {
      "apikey": cfg.supabaseAnonKey,
      "Authorization": "Bearer " + cfg.supabaseAnonKey,
      "Content-Type": "application/json",
      "Prefer": "return=minimal"
    };
  }

  function setReportStatus(report, status) {
    if (window.TASHKHEESAK.useSupabase) {
      // No silent local fallback: with dashboard-only moderation the anon
      // key cannot change shared rows, and pretending otherwise would lie
      // to the admin. The caller shows the dashboard hint on failure.
      return fetch(cfg.supabaseUrl + "/rest/v1/price_reports?id=eq." + encodeURIComponent(report.id), {
        method: "PATCH", headers: sbHeaders(), body: JSON.stringify({ status: status })
      }).then(function (r) { if (!r.ok) throw new Error("supabase " + r.status); return true; });
    }
    return Promise.resolve(setReportStatusLocal(report, status));
  }
  function setReportStatusLocal(report, status) {
    var arr = lsRead(REP_KEY);
    var i = arr.findIndex(function (r) { return r.id === report.id || (r.created_at === report.created_at && r.target === report.target && r.price === report.price); });
    if (i !== -1) { arr[i].status = status; lsWrite(REP_KEY, arr); }
    return true;
  }
  function deleteReport(report) {
    if (window.TASHKHEESAK.useSupabase) {
      // Fail closed, same as setReportStatus above — no silent local-only
      // delete that pretends the shared row is gone.
      return fetch(cfg.supabaseUrl + "/rest/v1/price_reports?id=eq." + encodeURIComponent(report.id), { method: "DELETE", headers: sbHeaders() })
        .then(function (r) { if (!r.ok) throw new Error("supabase " + r.status); return true; });
    }
    return Promise.resolve(deleteReportLocal(report));
  }
  function deleteReportLocal(report) {
    var arr = lsRead(REP_KEY).filter(function (r) { return !(r.id === report.id || (r.created_at === report.created_at && r.target === report.target && r.price === report.price)); });
    lsWrite(REP_KEY, arr);
    return true;
  }

  function countPriced() {
    var lab = 0, rad = 0;
    Object.keys(LAB_PRICES).forEach(function (tid) { lab += Object.keys(LAB_PRICES[tid]).length; });
    Object.keys(RAD_PRICES).forEach(function (sid) { rad += Object.keys(RAD_PRICES[sid]).length; });
    return { lab: lab, rad: rad };
  }

  function renderStats() {
    var pending = allReports.filter(function (r) { return r.status === "pending"; }).length;
    var approved = allReports.filter(function (r) { return r.status === "approved"; }).length;
    var rejected = allReports.filter(function (r) { return r.status === "rejected"; }).length;
    var c = countPriced();
    document.getElementById("statGrid").innerHTML =
      '<div class="stat-box"><b>' + TESTS.length + '</b>تحليل في الدليل</div>' +
      '<div class="stat-box"><b>' + LABS.length + '</b>معمل ومستشفى</div>' +
      '<div class="stat-box"><b>' + CENTRES.length + '</b>مركز أشعة</div>' +
      '<div class="stat-box"><b>' + c.lab + '</b>سعر تحاليل موثّق</div>' +
      '<div class="stat-box"><b>' + c.rad + '</b>سعر أشعة موثّق</div>' +
      '<div class="stat-box"><b>' + pending + '</b>بلاغ بانتظار المراجعة</div>' +
      '<div class="stat-box"><b>' + approved + '</b>بلاغ معتمد</div>' +
      '<div class="stat-box"><b>' + rejected + '</b>بلاغ مرفوض</div>' +
      '<div class="stat-box"><b>' + leads.length + '</b>ليد (طلب تأكيد سعر)</div>';
    document.getElementById("backendLine").textContent = window.TASHKHEESAK.useSupabase
      ? "الخلفية: Supabase — " + cfg.supabaseUrl
      : "الخلفية: localStorage على هذا المتصفح (وضع العرض بدون إعداد).";
  }

  function renderQueue() {
    var el = document.getElementById("tab-queue");
    var pending = allReports.filter(function (r) { return r.status === "pending"; });
    var done = allReports.filter(function (r) { return r.status !== "pending"; });
    function itemHtml(r) {
      return '<div class="q-item" data-rid="' + esc(r.id || r.created_at) + '">' +
        "<div><b>" + esc(r.target || "—") + '</b> <span class="muted">· ' + esc(r.created_at || "") + "</span></div>" +
        "<div><b>" + fmt(r.price) + "</b> · " + esc(r.lab_centre || "بدون معمل/مركز") + "</div>" +
        "<div><b>" + esc(r.name || "بدون اسم") + "</b></div>" +
        '<p class="muted">مصدر السعر: ' + esc(r.source || "—") + "</p>" +
        '<div class="ai-box"></div>' +
        '<div class="row">' +
        (r.status === "pending"
          ? '<button class="btn ok" data-act="approve" type="button">✓ اعتماد (ثم حدّث data.js)</button>' +
            '<button class="btn danger" data-act="reject" type="button">✕ رفض</button>'
          : '<span class="muted">الحالة: ' + (r.status === "approved" ? "معتمد" : "مرفوض") + '</span>') +
        '<button class="btn ghost" data-act="ai" type="button">🤖 فحص AI</button>' +
        '<button class="btn ghost" data-act="delete" type="button">حذف</button>' +
        "</div></div>";
    }
    el.innerHTML =
      "<h3>بانتظار المراجعة (" + pending.length + ")</h3>" +
      (pending.length ? pending.map(itemHtml).join("") : '<p class="muted">مفيش بلاغات بانتظار المراجعة.</p>') +
      "<h3>تمت مراجعتها (" + done.length + ")</h3>" +
      (done.length ? done.map(itemHtml).join("") : '<p class="muted">لسه مفيش بلاغات تمت مراجعتها.</p>');
  }

  function renderLeads() {
    var el = document.getElementById("tab-leads");
    el.innerHTML = "<h3>طلبات تأكيد السعر (" + leads.length + ")</h3>" +
      (leads.length ? leads.map(function (l) {
        return '<div class="q-item"><div><b>' + esc(l.name || "—") + "</b> · " + esc(l.phone || "") + '</div>' +
          "<div class='muted'>" + esc(l.target || "—") + " · " + esc(l.created_at || "") + "</div>" +
          (l.question ? "<p>" + esc(l.question) + "</p>" : "") + "</div>";
      }).join("") : '<p class="muted">لسه مفيش طلبات تأكيد سعر.</p>');
  }

  function renderDirectory() {
    var el = document.getElementById("tab-directory");
    var labRows = LABS.map(function (l) {
      var priced = TESTS.filter(function (x) { return LAB_PRICES[x.id] && LAB_PRICES[x.id][l.id]; }).length;
      return '<div class="q-item"><b>' + esc(l.nameAr) + " / " + esc(l.name) + "</b><div class='muted'>" + priced + " سعر موثّق من " + TESTS.length + " تحليل · الخط الساخن: " + (l.hotline || "غير موثّق") + " · سحب منزلي: " + (l.homeSample === true ? "متاح" : "غير موثّق") + "</div></div>";
    }).join("");
    var centreRows = CENTRES.map(function (c) {
      var priced = SCANS.filter(function (s) { return RAD_PRICES[s.id] && RAD_PRICES[s.id][c.id]; }).length;
      return '<div class="q-item"><b>' + esc(c.nameAr) + " / " + esc(c.name) + "</b><div class='muted'>" + priced + " سعر موثّق من " + SCANS.length + " فحص · المنطقة: " + esc(c.areaAr) + " · تليفون: " + (c.phone || c.whatsapp || "غير موثّق") + "</div></div>";
    }).join("");
    el.innerHTML = "<h3>المعامل (" + LABS.length + ")</h3>" + labRows + "<h3>مراكز الأشعة (" + CENTRES.length + ")</h3>" + centreRows;
  }

  function refresh() {
    window.TASHKHEESAK.invalidate();
    Promise.all([window.TASHKHEESAK.loadAllReports(), window.TASHKHEESAK.loadLeads()]).then(function (res) {
      allReports = res[0]; leads = res[1];
      renderStats(); renderQueue(); renderLeads(); renderDirectory();
    });
  }

  /* ---------- Gemini AI check (advisory only) ---------- */
  function aiCheck(report, box) {
    var key = localStorage.getItem(KEY);
    if (!key) {
      box.innerHTML = '<div class="ai-verdict">مفيش مفتاح Gemini محفوظ. الصق مفتاحك في قسم "فحص AI" تحت، وبعدين جرّب تاني. الفحص اختياري — تقدر تعتمد أو ترفض من غيره.</div>';
      return;
    }
    box.innerHTML = '<div class="ai-verdict">جارٍ فحص البلاغ مع Gemini…</div>';
    var prompt = "You are a moderation assistant for a medical price-comparison platform in Egypt. " +
      "Judge whether this user-submitted price report looks PLAUSIBLE and useful, or SPAM / FAKE / GIBBERISH / an advertisement. " +
      "Consider: is the price in a plausible range for this test/scan in Egypt (2026 EGP)? Is the source credible? " +
      "Answer in Arabic, briefly: verdict (معقول / مشبوه / سبام), confidence, and one line why. Do not decide for the admin — this is advisory only.\n\n" +
      "Test/scan: " + (report.target || "?") + "\nLab/centre: " + (report.lab_centre || "?") + "\nReported price: " + report.price + " EGP\nSource: " + (report.source || "none") + "\nReporter: " + (report.name || "anonymous");
    fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var text = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0] && j.candidates[0].content.parts[0].text;
        box.innerHTML = '<div class="ai-verdict"><b>رأي Gemini (استشاري — القرار ليك):</b>\n' + esc(text || "مفيش رد واضح من Gemini.") + "</div>";
      })
      .catch(function (err) {
        box.innerHTML = '<div class="ai-verdict">فحص Gemini فشل: ' + esc(err.message) + ". تأكد إن المفتاح صحيح وإن عندك إنترنت.</div>";
      });
  }

  /* ---------- wire up ---------- */
  // No PIN gate on purpose: any PIN shipped in a public repo is public.
  // In Supabase mode the buttons below fail closed — moderation happens
  // from the Supabase dashboard (see the note at the top of this page).
  refresh();

  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (t2) { t2.classList.remove("active"); });
      tab.classList.add("active");
      ["queue", "leads", "directory"].forEach(function (name) {
        document.getElementById("tab-" + name).classList.toggle("hidden", name !== tab.getAttribute("data-tab"));
      });
    });
  });

  document.getElementById("adminBody").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var item = btn.closest(".q-item");
    var rid = item.getAttribute("data-rid");
    var report = allReports.find(function (r) { return String(r.id || r.created_at) === rid; });
    if (!report) return;
    var act = btn.getAttribute("data-act");
    if (act === "approve") setReportStatus(report, "approved").then(function () { toast("تم اعتماد البلاغ ✓ — افتكر تحدّث السعر في data.js"); refresh(); }).catch(function () { toast("ممنوع من الموقع العام — راجع من لوحة تحكم Supabase"); });
    if (act === "reject") setReportStatus(report, "rejected").then(function () { toast("تم رفض البلاغ"); refresh(); }).catch(function () { toast("ممنوع من الموقع العام — راجع من لوحة تحكم Supabase"); });
    if (act === "delete") {
      if (confirm("متأكد إنك عايز تحذف البلاغ ده نهائيًا؟")) deleteReport(report).then(function () { toast("تم الحذف"); refresh(); }).catch(function () { toast("ممنوع من الموقع العام — احذف من لوحة تحكم Supabase"); });
    }
    if (act === "ai") aiCheck(report, item.querySelector(".ai-box"));
  });

  document.getElementById("saveKeyBtn").addEventListener("click", function () {
    var k = document.getElementById("gemKey").value.trim();
    if (!k) { document.getElementById("keyStatus").textContent = "الصق المفتاح الأول."; return; }
    localStorage.setItem(KEY, k);
    document.getElementById("keyStatus").textContent = "تم حفظ المفتاح في متصفحك بس (localStorage). مش موجود في الريبو ولا بيتبعت لأي سيرفر غير Google.";
    document.getElementById("gemKey").value = "";
  });
  document.getElementById("clearKeyBtn").addEventListener("click", function () {
    localStorage.removeItem(KEY);
    document.getElementById("keyStatus").textContent = "تم مسح المفتاح من المتصفح.";
  });
  if (localStorage.getItem(KEY)) document.getElementById("keyStatus").textContent = "في مفتاح محفوظ في متصفحك بالفعل.";
})();
