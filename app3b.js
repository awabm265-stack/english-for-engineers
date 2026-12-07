"use strict";
/* =====================================================================
   app3b.js — «إنجليزي المهندسين» — الجولة الثالثة (ج): الاقتراحات 127–156
   Feature agent C2. المالك الوحيد لهذا الملف. لا يعدّل أي ملف آخر.
   المسارات: window.EA_ROUTES (معرّفات r3-*) + أقسام الدرج EA_DRAWER_FNS.
   كل مصفوفات المحتوى محمية بـ typeof (يملؤها وكيل المحتوى في content.js)؛
   عند غيابها تُستخدم عيّنات مدمجة صغيرة حتى تعمل الأقسام فوراً، وتُستبدل
   تلقائياً بمحتوى content.js متى وُجد. كل مكالمات Supabase داخل try/catch
   مع بديل localStorage، ولا ينهار أي قسم عند خطأ في السيرفر.
   ===================================================================== */

/* ---------------- أدوات عامة (بادئة r3b) ---------------- */

var r3bTimerId = null;

function r3bResetView() {
  if (r3bTimerId) { clearInterval(r3bTimerId); r3bTimerId = null; }
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  r3bRecStop(true);
}

function r3bBack(label) {
  return `<button class="btn ghost small" onclick="r3bResetView();setNav('home')">← ${label || "رجوع"}</button>`;
}

function r3bIsAdmin() {
  try { return !!(typeof me !== "undefined" && me && me.is_admin); } catch (e) { return false; }
}

function r3bIsDemo() {
  try { return typeof DEMO !== "undefined" ? !!DEMO : true; } catch (e) { return true; }
}

/* بطاقة «للأدمن فقط» — تُعرض بدل القسم عند غير الأدمن. ترجع true إن عُرضت. */
function r3bNeedAdmin(title) {
  if (r3bIsAdmin()) return false;
  view.innerHTML = `<div class="card center">${r3bBack()}
    <div class="big">🔒</div><h2>${esc(title || "أدوات الأدمن")}</h2>
    <p class="muted">هذا القسم للأدمن فقط — إذا كنت الأدمن سجّل دخول بحساب الأدمن أولاً.</p>
    <button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
  return true;
}

function r3bEmpty(what) {
  return `<div class="banner warn">⚠️ ${esc(what || "لا يوجد محتوى بعد")} — سيظهر هنا فور إضافة المحتوى.</div>`;
}

/* نطق خاص بنا بسرعة متغيرة (speak() في app.js سرعته ثابتة 0.85). */
function r3bSpeak(text, rate, auto) {
  if (!text) return;
  if (auto && r3bDataSaver()) return; /* وضع توفير البيانات يمنع النطق التلقائي */
  try {
    if (!window.speechSynthesis) { toast("🔇 النطق غير متاح على هذا الجهاز"); return; }
    if (typeof speakSafe === "function") {
      speakSafe(text, (typeof getAccent === "function") ? getAccent() : "en-US", { rate: rate || 0.85 });
      return;
    }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = (typeof getAccent === "function") ? getAccent() : "en-US";
    u.rate = rate || 0.85;
    u.onerror = function (ev) { if (ev && ev.error && ev.error !== "canceled" && ev.error !== "not-allowed") toast("🔇 تعذّر تشغيل الصوت — تأكد أن صوتاً إنجليزياً مثبّتاً على جهازك"); };
    speechSynthesis.speak(u);
  } catch (e) { toast("🔇 تعذّر النطق"); }
}

/* نص إنجليزي مع قراءة بيونية عند تفعيلها: أول حرفين من كل كلمة بخط عريض. */
function r3bEnHtml(text) {
  var s = esc(String(text == null ? "" : text));
  if (!document.body.classList.contains("bionic") || s.indexOf("&") !== -1) return s;
  return s.split(" ").map(function (w) {
    if (w.length <= 2) return "<b>" + w + "</b>";
    return "<b>" + w.slice(0, 2) + "</b>" + w.slice(2);
  }).join(" ");
}

/* مضاعف الوقت الإضافي في الاختبارات الموقوتة (اقتراح 145): 1 أو 1.5 أو 2. */
function r3bTimeMult() {
  try {
    var v = parseFloat(localStorage.getItem("ea3b_a11y_time") || "1");
    return (v === 1.5 || v === 2) ? v : 1;
  } catch (e) { return 1; }
}

function r3bDataSaver() {
  try { return localStorage.getItem("ea3b_a11y_datasaver") === "1"; } catch (e) { return false; }
}

function r3bFmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? "0" + m : "" + m) + ":" + (s < 10 ? "0" + s : "" + s);
}

/* مؤقت تنازلي يعرض في عنصر بالمعرّف elId ويستدعي onDone عند الصفر. */
function r3bStartTimer(seconds, elId, onDone) {
  r3bClearTimerOnly();
  var left = Math.round(seconds);
  var el = document.getElementById(elId);
  function tick() {
    var node = document.getElementById(elId);
    if (node) node.textContent = r3bFmtTime(left);
    if (left <= 0) {
      r3bClearTimerOnly();
      if (typeof onDone === "function") onDone();
      return;
    }
    left--;
  }
  tick();
  r3bTimerId = setInterval(tick, 1000);
}
function r3bClearTimerOnly() { if (r3bTimerId) { clearInterval(r3bTimerId); r3bTimerId = null; } }

/* عدّ الكلمات في نص (لعدّاد IELTS الحي). */
function r3bWordCount(text) {
  var t = String(text || "").trim();
  return t ? t.split(/\s+/).length : 0;
}

/* تنزيل ملف من المتصفح (للتصدير 156). */
function r3bDownload(filename, text, mime) {
  try {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.URL.revokeObjectURL(a.href); a.remove(); }, 500);
  } catch (e) { toast("⚠️ تعذّر تنزيل الملف على هذا الجهاز"); }
}

/* محلل CSV صغير يدعم الحقول المقتبسة بعلامتي تنصيص. */
function r3bCsvParse(text) {
  var rows = [], row = [], cur = "", inQ = false;
  var s = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (inQ) {
      if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.map(function (r) { return r.map(function (x) { return String(x).trim(); }); })
    .filter(function (r) { return r.some(function (x) { return x !== ""; }); });
}

function r3bCsvEscape(v) {
  var s = String(v == null ? "" : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/* ---------------- تسجيل صوتي ذاتي (MediaRecorder) — 132 / 135 ---------------- */
var r3bRec = { mr: null, chunks: [], url: null, active: false };
function r3bRecStop(silent) {
  try {
    if (r3bRec.mr && r3bRec.active) r3bRec.mr.stop();
    if (r3bRec.mr && r3bRec.mr.stream) r3bRec.mr.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
  } catch (e) {}
  r3bRec.active = false;
  if (!silent) { var b = document.getElementById("r3bRecBtn"); if (b) b.textContent = "🎙️ سجّل نفسك"; }
}
async function r3bRecToggle(audioId) {
  var btn = document.getElementById("r3bRecBtn");
  if (r3bRec.active) { r3bRecStop(); if (btn) btn.textContent = "🎙️ سجّل نفسك"; return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast("⚠️ التسجيل غير متاح على هذا الجهاز/المتصفح"); return; }
  try {
    var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    r3bRec.chunks = [];
    var mr = new MediaRecorder(stream);
    r3bRec.mr = mr; r3bRec.active = true;
    mr.ondataavailable = function (e) { if (e.data && e.data.size) r3bRec.chunks.push(e.data); };
    mr.onstop = function () {
      try {
        var blob = new Blob(r3bRec.chunks, { type: mr.mimeType || "audio/webm" });
        if (r3bRec.url) URL.revokeObjectURL(r3bRec.url);
        r3bRec.url = URL.createObjectURL(blob);
        var a = document.getElementById(audioId);
        if (a) { a.src = r3bRec.url; a.classList.remove("hidden"); }
        toast("✅ تم التسجيل — اسمع نفسك وقارن");
      } catch (e) {}
    };
    mr.start();
    if (btn) btn.textContent = "⏹️ إيقاف التسجيل";
    toast("🎙️ يسجّل الآن… تكلّم بوضوح");
  } catch (e) { toast("⚠️ لم يُسمح بالميكروفون — فعّل الإذن من إعدادات المتصفح"); }
}

/* ---------------- إمكانية الوصول (139–148): تطبيق الحالات المحفوظة ---------------- */
var r3bA11yDefs = [
  { key: "ea3b_a11y_dyslexic", cls: "dyslexic" },
  { key: "ea3b_a11y_contrast", cls: "high-contrast" },
  { key: "ea3b_a11y_bionic", cls: "bionic" },
  { key: "ea3b_a11y_linefocus", cls: "line-focus" },
  { key: "ea3b_a11y_motion", cls: "reduce-motion" },
  { key: "ea3b_a11y_datasaver", cls: "data-saver" },
  { key: "ea3b_a11y_onehand", cls: "one-hand" },
  { key: "ea3b_a11y_simple", cls: "simple-mode" }
];
function r3bApplyA11y() {
  try {
    r3bA11yDefs.forEach(function (d) {
      document.body.classList.toggle(d.cls, localStorage.getItem(d.key) === "1");
    });
    if (localStorage.getItem("ea3b_a11y_srlabels") === "1") r3bApplySrLabels();
  } catch (e) {}
}
function r3bA11ySet(key, cls, on) {
  try { localStorage.setItem(key, on ? "1" : "0"); } catch (e) {}
  document.body.classList.toggle(cls, !!on);
  toast(on ? "✅ تم التفعيل" : "تم الإيقاف");
}
function r3bA11yTimeSet(mult) {
  try { localStorage.setItem("ea3b_a11y_time", String(mult)); } catch (e) {}
  toast("✅ الوقت الإضافي: " + (mult === 1 ? "بدون" : mult + "x") + " — يُطبَّق على مؤقتاتنا الموقوتة");
}
/* 143: تسميات قارئ الشاشة — نضيف aria-label لكل زر داخل العرض يفتقدها. */
function r3bApplySrLabels() {
  try {
    document.querySelectorAll("#view button").forEach(function (b) {
      if (!b.getAttribute("aria-label")) {
        var t = (b.textContent || "").trim().replace(/\s+/g, " ");
        if (t) b.setAttribute("aria-label", t);
      }
    });
  } catch (e) {}
}
/* تُستدعى في نهاية كل عرض من عروضنا. */
function r3bAfterRender() {
  try { if (localStorage.getItem("ea3b_a11y_srlabels") === "1") r3bApplySrLabels(); } catch (e) {}
}

/* ---------------- Supabase: دروس مخصصة (نفس شكل saveCustomLesson في app.js) ---------------- */
/* الشكل: {id, track, level, title_ar, title_en, lecture, grammar,
   vocab:[{en,ar,pron,ex,exAr}], created_by} — لا نستدعي saveCustomLesson
   مباشرة لأنه يقرأ حقول نموذج الأدمن. */
async function r3bInsertCustomLesson(rec) {
  if (r3bIsDemo()) {
    try {
      var list = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]");
      list.push(rec);
      localStorage.setItem("ea_custom_lessons", JSON.stringify(list));
    } catch (e) {}
  } else {
    try {
      var res = await sb.from("custom_lessons").insert(rec);
      if (res && res.error) throw res.error;
    } catch (e) {
      try {
        var list2 = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]");
        list2.push(rec);
        localStorage.setItem("ea_custom_lessons", JSON.stringify(list2));
      } catch (e2) {}
      toast("⚠️ لم يُحفظ على السيرفر — حُفظ على جهازك فقط: " + (e && e.message ? e.message : ""));
      return false;
    }
  }
  try { if (typeof loadCustomLessons === "function") await loadCustomLessons(); } catch (e) {}
  return true;
}
async function r3bUpdateCustomLesson(id, patch) {
  if (r3bIsDemo()) {
    try {
      var list = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]");
      var i = list.findIndex(function (r) { return r.id === id; });
      if (i > -1) { Object.assign(list[i], patch); localStorage.setItem("ea_custom_lessons", JSON.stringify(list)); }
    } catch (e) {}
  } else {
    try {
      var res = await sb.from("custom_lessons").update(patch).eq("id", id);
      if (res && res.error) throw res.error;
    } catch (e) { toast("⚠️ لم يُحفظ التعديل على السيرفر: " + (e && e.message ? e.message : "")); return false; }
  }
  try { if (typeof loadCustomLessons === "function") await loadCustomLessons(); } catch (e) {}
  return true;
}

/* ---------------- الحضور (153): تسجيل فتح اليوم ---------------- */
var r3bOpenLoggedFor = "";
async function r3bLogOpen() {
  var day = "";
  try { day = (typeof todayStr === "function") ? todayStr() : new Date().toISOString().slice(0, 10); } catch (e) { day = new Date().toISOString().slice(0, 10); }
  var uid = null;
  try { uid = (typeof me !== "undefined" && me && me.id) ? me.id : null; } catch (e) {}
  if (!uid || r3bOpenLoggedFor === day + ":" + uid) return;
  r3bOpenLoggedFor = day + ":" + uid;
  try {
    var log = JSON.parse(localStorage.getItem("ea3b_opens") || "{}");
    if (!log[uid]) log[uid] = [];
    if (log[uid].indexOf(day) === -1) log[uid].push(day);
    localStorage.setItem("ea3b_opens", JSON.stringify(log));
  } catch (e) {}
  if (r3bIsDemo()) return;
  try { await sb.from("daily_opens").upsert({ user_id: uid, day: day }, { onConflict: "user_id,day" }); }
  catch (e) { /* الجدول غير موجود بعد (part10) — يكفي سجل الجهاز */ }
}

/* ---------------- الجدولة (151): إخفاء الدروس المجدولة من القائمة ---------------- */
function r3bSchedDate(id) {
  try { return localStorage.getItem("ea3b_scheduled_" + id) || ""; } catch (e) { return ""; }
}
function r3bIsSchedHidden(id) {
  var d = r3bSchedDate(id);
  if (!d) return false;
  try { return new Date(d + "T00:00:00") > new Date(new Date().toISOString().slice(0, 10) + "T00:00:00"); }
  catch (e) { return false; }
}
/* تُستدعى عند فتح الرئيسية (خطاف EA_HOME_HTML) فتُخفي الدروس المجدولة من
   مصفوفة customLessons في الذاكرة حتى يحين موعدها. */
function r3bApplyScheduleFilter() {
  try {
    if (typeof customLessons !== "undefined" && Array.isArray(customLessons) && customLessons.length) {
      customLessons = customLessons.filter(function (l) { return !r3bIsSchedHidden(l.id); });
    }
  } catch (e) {}
}

/* =====================================================================
   بيانات احتياطية مدمجة — تُستخدم فقط إذا لم يعرّف content.js المصفوفة
   (وكيل المحتوى يملؤها في content.js حسب عقد المحتوى في BUILD-SPEC).
   ===================================================================== */

/* 127 — SHADOW_LINES [{en,ar}] */
var r3bFbShadow = [
  { en: "Hello, how are you today?", ar: "مرحباً، كيف حالك اليوم؟" },
  { en: "I am learning English every day.", ar: "أتعلّم الإنجليزية كل يوم." },
  { en: "The computer is fast and easy to use.", ar: "الحاسوب سريع وسهل الاستخدام." },
  { en: "Please open the file and read it.", ar: "من فضلك افتح الملف واقرأه." },
  { en: "I work as a software engineer.", ar: "أعمل مهندس برمجيات." },
  { en: "Can you help me with this problem?", ar: "هل يمكنك مساعدتي في هذه المشكلة؟" },
  { en: "The internet is slow today.", ar: "الإنترنت بطيء اليوم." },
  { en: "I drink coffee in the morning.", ar: "أشرب القهوة في الصباح." },
  { en: "She writes code for a mobile app.", ar: "هي تكتب كوداً لتطبيق هاتف." },
  { en: "We meet every Monday at nine.", ar: "نجتمع كل يوم اثنين في التاسعة." },
  { en: "This book is very interesting.", ar: "هذا الكتاب ممتع جداً." },
  { en: "I need to save my work now.", ar: "أحتاج أن أحفظ عملي الآن." },
  { en: "The weather is nice and sunny.", ar: "الطقس جميل ومشمس." },
  { en: "He speaks English very well.", ar: "هو يتحدث الإنجليزية جيداً جداً." },
  { en: "Please send me the report by email.", ar: "من فضلك أرسل لي التقرير بالبريد." },
  { en: "I am happy to learn new things.", ar: "أنا سعيد بتعلم أشياء جديدة." },
  { en: "The password is wrong, try again.", ar: "كلمة المرور خاطئة، حاول مرة أخرى." },
  { en: "We will start the meeting in five minutes.", ar: "سنبدأ الاجتماع بعد خمس دقائق." },
  { en: "Thank you for your help and your time.", ar: "شكراً لمساعدتك ووقتك." },
  { en: "Practice makes perfect, keep going.", ar: "الممارسة تصنع الإتقان، واصل التقدم." }
];
function r3bShadowLines() {
  try { if (typeof SHADOW_LINES !== "undefined" && Array.isArray(SHADOW_LINES) && SHADOW_LINES.length) return SHADOW_LINES; } catch (e) {}
  return r3bFbShadow;
}

/* 128/129 — SONGS [{id,title,artist,lines:[{en,blank}]}] */
var r3bFbSongs = [
  { id: "s1", title: "Morning Code", artist: "Study Beats", lines: [
    { en: "I wake up early with the sun", blank: false },
    { en: "Open my laptop, the day has begun", blank: true },
    { en: "Write a little code, line by line", blank: false },
    { en: "Fix the bugs, and I feel fine", blank: false },
    { en: "Coffee in my cup, music in my ear", blank: true },
    { en: "English words are getting clear", blank: false },
    { en: "Step by step, I learn and grow", blank: false },
    { en: "Every day I learn, I know", blank: true }
  ]},
  { id: "s2", title: "Hello World", artist: "Study Beats", lines: [
    { en: "Hello world, I am here to stay", blank: false },
    { en: "Learning English more and more each day", blank: true },
    { en: "Words and sounds, they dance in my mind", blank: false },
    { en: "A brand new language, so easy to find", blank: false },
    { en: "I speak with friends from far away", blank: false },
    { en: "We talk and laugh in English all day", blank: true },
    { en: "Mistakes are fine, they help me grow", blank: false },
    { en: "Hello world, now I know", blank: true }
  ]}
];
function r3bSongs() {
  try { if (typeof SONGS !== "undefined" && Array.isArray(SONGS) && SONGS.length) return SONGS; } catch (e) {}
  return r3bFbSongs;
}

/* 130 — NEWS_LEVELS [{id,title,levels:{l1,l2,l3},questions:[{q,opts,a}]}] */
var r3bFbNewsLevels = [
  { id: "nl1", title: "A Robot Helps Doctors", levels: {
    l1: { text: "A new robot helps doctors in a big hospital. The robot can carry medicine to sick people. Doctors say the robot is fast and safe. It works day and night.", words: [{ en: "robot", ar: "روبوت" }, { en: "hospital", ar: "مستشفى" }, { en: "medicine", ar: "دواء" }, { en: "safe", ar: "آمن" }] },
    l2: { text: "A new robot is helping doctors in a large hospital in the city. The robot carries medicine to patients and brings test results back to the doctors. Hospital managers say the robot is fast, safe, and never gets tired. It can work day and night without stopping.", words: [{ en: "patient", ar: "مريض" }, { en: "results", ar: "نتائج" }, { en: "manager", ar: "مدير" }, { en: "tired", ar: "متعب" }] },
    l3: { text: "A new robotic assistant is transforming daily work at a major city hospital. The machine delivers medicine to patients, transports laboratory samples, and returns test results to doctors within minutes. Hospital administrators say the system reduces waiting times and allows medical staff to spend more time with patients, while operating continuously without fatigue.", words: [{ en: "transforming", ar: "يُحوّل / يغيّر" }, { en: "laboratory", ar: "مختبر" }, { en: "administrators", ar: "إداريون" }, { en: "fatigue", ar: "إرهاق" }] }
  }, questions: [
    { q: "What does the robot carry?", opts: ["Food", "Medicine", "Books", "Clothes"], a: 1 },
    { q: "When does the robot work?", opts: ["Only at night", "Only on Mondays", "Day and night", "Never"], a: 2 }
  ]},
  { id: "nl2", title: "The Sun Gives Us Power", levels: {
    l1: { text: "The sun gives us light and heat. Now it also gives us power. Big panels on roofs take power from the sun. This power is clean and good for the Earth.", words: [{ en: "power", ar: "طاقة / كهرباء" }, { en: "panels", ar: "ألواح" }, { en: "roof", ar: "سقف" }, { en: "clean", ar: "نظيف" }] },
    l2: { text: "The sun gives us light and heat, and now it also gives us electricity. Solar panels on the roofs of houses and schools collect energy from sunlight. This energy is clean, it does not pollute the air, and it can lower the cost of electricity for families.", words: [{ en: "solar", ar: "شمسي" }, { en: "collect", ar: "يجمع" }, { en: "pollute", ar: "يلوّث" }, { en: "lower", ar: "يخفّض" }] },
    l3: { text: "Solar energy is becoming one of the cheapest sources of electricity in many countries. Photovoltaic panels convert sunlight directly into power, and new battery systems store that energy for use at night. Experts say falling costs and cleaner air make solar power a central part of the future energy mix, especially in sunny regions.", words: [{ en: "photovoltaic", ar: "كهروضوئي" }, { en: "convert", ar: "يحوّل" }, { en: "battery", ar: "بطارية" }, { en: "experts", ar: "خبراء" }] }
  }, questions: [
    { q: "Where are solar panels put?", opts: ["Under the ground", "On roofs", "In the sea", "In cars"], a: 1 },
    { q: "Why is solar power good?", opts: ["It is clean", "It is loud", "It is slow", "It is dirty"], a: 0 }
  ]}
];
function r3bNewsLevels() {
  try { if (typeof NEWS_LEVELS !== "undefined" && Array.isArray(NEWS_LEVELS) && NEWS_LEVELS.length) return NEWS_LEVELS; } catch (e) {}
  return r3bFbNewsLevels;
}

/* 131 — EMAIL_TEMPLATES [{id,title,parts:[{label,en}]}] */
var r3bFbEmails = [
  { id: "e1", title: "طلب إجازة", parts: [
    { label: "الافتتاح", en: "Dear Mr. Ahmed," },
    { label: "الطلب", en: "I am writing to request three days of annual leave, from Sunday to Tuesday next week." },
    { label: "السبب باختصار", en: "I need to travel to visit my family, and my work is already covered by my colleague Sara." },
    { label: "الختام", en: "Thank you very much for your understanding. Best regards, Awab" }
  ]},
  { id: "e2", title: "طلب اجتماع", parts: [
    { label: "الافتتاح", en: "Dear Team," },
    { label: "الطلب", en: "Could we please meet on Wednesday at 10 a.m. to discuss the new project?" },
    { label: "التفاصيل", en: "The meeting will take about thirty minutes, and I will share the plan before we meet." },
    { label: "الختام", en: "Thank you for your time. Kind regards, Awab" }
  ]},
  { id: "e3", title: "اعتذار عن تأخير", parts: [
    { label: "الافتتاح", en: "Dear Ms. Mona," },
    { label: "الاعتذار", en: "I am sorry for the delay in sending the report." },
    { label: "السبب والحل", en: "We found a small problem in the data, and I will send the correct report tomorrow morning." },
    { label: "الختام", en: "Thank you for your patience. Sincerely, Awab" }
  ]},
  { id: "e4", title: "التقديم على وظيفة", parts: [
    { label: "الافتتاح", en: "Dear Hiring Manager," },
    { label: "التعريف", en: "I am writing to apply for the Social Media Specialist position at your company." },
    { label: "الخبرة", en: "I have two years of experience in content creation and social media management." },
    { label: "الختام", en: "Thank you for considering my application. I look forward to hearing from you. Best regards, Awab" }
  ]}
];
function r3bEmails() {
  try { if (typeof EMAIL_TEMPLATES !== "undefined" && Array.isArray(EMAIL_TEMPLATES) && EMAIL_TEMPLATES.length) return EMAIL_TEMPLATES; } catch (e) {}
  return r3bFbEmails;
}

/* 132 — PRESENTATIONS [{id,title,open,transitions,qa}] */
var r3bFbPresent = [
  { id: "pr1", title: "عرض مشروع جديد", open: "Good morning, everyone. Today I will show you our new app and how it helps people learn English.", transitions: ["First, let me show you the problem.", "Now, let us look at the solution.", "Next, I will show you a short example.", "Finally, let me finish with our plan."], qa: ["What is the main idea of your project?", "How much time will this project take?", "What problems did you face?"] },
  { id: "pr2", title: "عرض نتائج العمل", open: "Hello, and thank you for coming. Today I will share the results of our work this month.", transitions: ["Let us start with the good news.", "Moving on to the numbers.", "This brings me to the next point.", "To sum up, we did very well."], qa: ["Can you explain this number?", "What will you do next month?", "Who helped you in this work?"] },
  { id: "pr3", title: "عرض فكرة لزملائك", open: "Hi everyone. I have a small idea, and I think it can make our work easier.", transitions: ["First, the idea is very simple.", "Second, it costs almost nothing.", "Let me give you one example.", "In short, we save time and effort."], qa: ["Why is your idea better?", "What do you need from us?", "When can we start?"] }
];
function r3bPresentations() {
  try { if (typeof PRESENTATIONS !== "undefined" && Array.isArray(PRESENTATIONS) && PRESENTATIONS.length) return PRESENTATIONS; } catch (e) {}
  return r3bFbPresent;
}

/* 133 — INTERVIEW_QS [{q,followups,tip}] */
var r3bFbInterview = [
  { q: "Tell me about yourself.", followups: ["What are you most proud of in your work?", "Why did you choose this field?"], tip: "ابدأ باسمك ودراستك ثم خبرتك في جملتين قصيرتين." },
  { q: "Why do you want this job?", followups: ["What do you know about our company?", "What can you give us in the first month?"], tip: "اربط بين مهاراتك واحتياج الشركة، لا تقل «أحتاج وظيفة» فقط." },
  { q: "What are your strengths?", followups: ["Can you give an example?", "How does this strength help the team?"], tip: "اذكر قوة واحدة مع مثال حقيقي قصير." },
  { q: "What is your biggest weakness?", followups: ["What are you doing to improve it?", "Did this weakness cause a problem before?"], tip: "اختر ضعفاً حقيقياً صغيراً وقل كيف تعالجه." },
  { q: "Tell me about a challenge you faced.", followups: ["How did you solve the problem?", "What did you learn from it?"], tip: "استخدم: الموقف ← المشكلة ← ما فعلته ← النتيجة." },
  { q: "Where do you see yourself in five years?", followups: ["What skills do you want to learn?", "Do you want to lead a team one day?"], tip: "أظهر طموحاً واقعياً مرتبطاً بالوظيفة." },
  { q: "Why should we hire you?", followups: ["What makes you different from other candidates?", "Can you start soon?"], tip: "لخّص مهارتك الأقوى + مثال + حماسك للعمل." },
  { q: "Describe a time you worked in a team.", followups: ["What was your role in the team?", "What happened when you disagreed?"], tip: "ركّز على دورك أنت، لا على الفريق كله." },
  { q: "How do you handle pressure?", followups: ["Give an example of a busy week.", "What do you do first when work is too much?"], tip: "اذكر طريقة عملية: ترتيب الأولويات ثم التنفيذ خطوة بخطوة." },
  { q: "What is your experience with computers?", followups: ["Which programs can you use well?", "Did you build any project yourself?"], tip: "اذكر برامج ومشاريع حقيقية بأسمائها." },
  { q: "Do you prefer working alone or in a team?", followups: ["When do you like to work alone?", "How do you share your work with others?"], tip: "أجب بتوازن: الاثنان حسب طبيعة المهمة." },
  { q: "Do you have any questions for us?", followups: ["What would you like to know about the team?", "Would you like to know about training?"], tip: "اسأل دائماً سؤالاً واحداً على الأقل — يدل على اهتمامك." }
];
function r3bInterviewQs() {
  try { if (typeof INTERVIEW_QS !== "undefined" && Array.isArray(INTERVIEW_QS) && INTERVIEW_QS.length) return INTERVIEW_QS; } catch (e) {}
  return r3bFbInterview;
}

/* 136 — IELTS_WORDS [{en,ar,ex,level:"common"|"medium"|"hard"}] — 60 كلمة */
var r3bFbIelts = [
  ["important", "مهم", "English is important for my job.", "common"],
  ["different", "مختلف", "This method is different and better.", "common"],
  ["increase", "يزيد / زيادة", "The number of users will increase.", "common"],
  ["develop", "يطوّر", "We need to develop new skills.", "common"],
  ["problem", "مشكلة", "We must solve this problem together.", "common"],
  ["solution", "حل", "This is a good solution for us.", "common"],
  ["example", "مثال", "Let me give you an example.", "common"],
  ["result", "نتيجة", "The result was very good.", "common"],
  ["change", "يتغيّر / تغيير", "Technology changes our life.", "common"],
  ["support", "يدعم", "My family supports my study.", "common"],
  ["education", "تعليم", "Education opens many doors.", "common"],
  ["government", "حكومة", "The government builds new schools.", "common"],
  ["environment", "بيئة", "We must protect the environment.", "common"],
  ["technology", "تكنولوجيا", "Technology helps students learn.", "common"],
  ["community", "مجتمع", "Our community works together.", "common"],
  ["available", "متاح / متوفر", "The book is available online.", "common"],
  ["necessary", "ضروري", "Practice is necessary to learn.", "common"],
  ["difficult", "صعب", "This question is difficult for me.", "common"],
  ["opportunity", "فرصة", "This job is a great opportunity.", "common"],
  ["experience", "خبرة / تجربة", "I have three years of experience.", "common"],
  ["significant", "كبير / مهم", "There was a significant change in prices.", "medium"],
  ["essential", "أساسي", "Good internet is essential for study.", "medium"],
  ["benefit", "فائدة / يستفيد", "Reading has many benefits.", "medium"],
  ["reduce", "يقلّل", "We should reduce plastic use.", "medium"],
  ["achieve", "يحقّق", "Hard work helps you achieve your goals.", "medium"],
  ["consider", "يعتبر / يأخذ في الاعتبار", "Please consider my application.", "medium"],
  ["maintain", "يحافظ على", "It is hard to maintain a good habit.", "medium"],
  ["require", "يتطلّب", "This job requires patience.", "medium"],
  ["encourage", "يشجّع", "Teachers encourage students to read.", "medium"],
  ["prevent", "يمنع", "Exercise prevents many diseases.", "medium"],
  ["influence", "يؤثر / تأثير", "Social media influences young people.", "medium"],
  ["various", "متنوع", "There are various ways to learn.", "medium"],
  ["consequence", "نتيجة / عاقبة", "Every action has a consequence.", "medium"],
  ["fundamental", "أساسي / جوهري", "Reading is a fundamental skill.", "medium"],
  ["reliable", "موثوق", "This is a reliable source of news.", "medium"],
  ["efficient", "فعّال / كفؤ", "This app is efficient and easy.", "medium"],
  ["approach", "أسلوب / يقترب من", "We need a new approach to teach.", "medium"],
  ["phenomenon", "ظاهرة", "This is a common phenomenon today.", "medium"],
  ["obvious", "واضح", "It is obvious that he is happy.", "medium"],
  ["controversial", "مثير للجدل", "This is a controversial topic.", "medium"],
  ["inevitable", "لا مفر منه / حتمي", "Change is inevitable in life.", "hard"],
  ["comprehensive", "شامل", "This is a comprehensive report.", "hard"],
  ["substantial", "كبير / جوهري", "There was a substantial increase.", "hard"],
  ["deteriorate", "يتدهور", "Air quality will deteriorate without action.", "hard"],
  ["undermine", "يقوّض / يضعف", "Lies undermine trust between people.", "hard"],
  ["feasible", "ممكن / قابل للتنفيذ", "This plan is feasible and cheap.", "hard"],
  ["profound", "عميق", "War has a profound effect on people.", "hard"],
  ["plausible", "معقول / مقبول", "That is a plausible explanation.", "hard"],
  ["ambiguous", "غامض / ملتبس", "His answer was ambiguous.", "hard"],
  ["meticulous", "دقيق جداً", "She is meticulous in her work.", "hard"],
  ["pragmatic", "عملي / واقعي", "We need a pragmatic solution.", "hard"],
  ["resilient", "مرن / يتعافى بسرعة", "Children are resilient and strong.", "hard"],
  ["scrutinize", "يفحص بدقة", "Please scrutinize the report first.", "hard"],
  ["inequality", "عدم مساواة", "Inequality is a big problem.", "hard"],
  ["legislation", "تشريع / قوانين", "New legislation protects workers.", "hard"],
  ["sustainable", "مستدام", "We need sustainable energy.", "hard"],
  ["infrastructure", "بنية تحتية", "Good infrastructure helps the economy.", "hard"],
  ["simultaneously", "في نفس الوقت", "He can work and study simultaneously.", "hard"],
  ["nevertheless", "مع ذلك", "It was hard; nevertheless, we finished.", "hard"]
];
function r3bIeltsWords() {
  try { if (typeof IELTS_WORDS !== "undefined" && Array.isArray(IELTS_WORDS) && IELTS_WORDS.length) return IELTS_WORDS; } catch (e) {}
  return r3bFbIelts.map(function (w) { return { en: w[0], ar: w[1], ex: w[2], level: w[3] }; });
}

/* 137 — PHRASEBOOK [{place,phrases:[{en,ar}]}] */
var r3bFbPhrases = [
  { place: "المطار", phrases: [
    { en: "Where is the check-in desk?", ar: "أين مكتب تسجيل الوصول؟" },
    { en: "I have one bag to check in.", ar: "لدي حقيبة واحدة للتسجيل." },
    { en: "What time does my flight leave?", ar: "متى تغادر رحلتي؟" },
    { en: "Is my flight delayed?", ar: "هل رحلتي متأخرة؟" },
    { en: "Where is gate number five?", ar: "أين البوابة رقم خمسة؟" },
    { en: "I need a window seat, please.", ar: "أريد مقعداً بجانب النافذة من فضلك." }
  ]},
  { place: "الفندق", phrases: [
    { en: "I have a reservation for two nights.", ar: "لدي حجز لمدة ليلتين." },
    { en: "Can I have the key, please?", ar: "هل يمكنني الحصول على المفتاح من فضلك؟" },
    { en: "The air conditioner is not working.", ar: "المكيف لا يعمل." },
    { en: "What time is breakfast?", ar: "متى وقت الإفطار؟" },
    { en: "Could I have an extra towel?", ar: "هل يمكنني الحصول على منشفة إضافية؟" },
    { en: "I would like to check out, please.", ar: "أريد تسجيل المغادرة من فضلك." }
  ]},
  { place: "الاجتماع", phrases: [
    { en: "Let us start the meeting.", ar: "لنبدأ الاجتماع." },
    { en: "I agree with your idea.", ar: "أوافق على فكرتك." },
    { en: "Could you explain that again?", ar: "هل يمكنك شرح ذلك مرة أخرى؟" },
    { en: "In my opinion, this plan works.", ar: "في رأيي، هذه الخطة تنجح." },
    { en: "Let me check and get back to you.", ar: "دعني أتحقق وأعود إليك." },
    { en: "Thank you all for your time.", ar: "شكراً لكم جميعاً على وقتكم." }
  ]},
  { place: "المطعم", phrases: [
    { en: "A table for two, please.", ar: "طاولة لشخصين من فضلك." },
    { en: "Could I see the menu?", ar: "هل يمكنني رؤية القائمة؟" },
    { en: "I would like a glass of water.", ar: "أريد كوب ماء." },
    { en: "This is delicious, thank you.", ar: "هذا لذيذ، شكراً." },
    { en: "Could I have the bill, please?", ar: "هل يمكنني الحصول على الفاتورة من فضلك؟" },
    { en: "Is service included?", ar: "هل الخدمة مشمولة؟" }
  ]},
  { place: "المقابلة", phrases: [
    { en: "Thank you for this opportunity.", ar: "شكراً على هذه الفرصة." },
    { en: "I am a fast learner.", ar: "أنا سريع التعلم." },
    { en: "I work well in a team.", ar: "أعمل جيداً ضمن فريق." },
    { en: "My greatest strength is patience.", ar: "أكبر نقاط قوتي هي الصبر." },
    { en: "I am ready to start soon.", ar: "أنا مستعد للبدء قريباً." },
    { en: "It was nice to meet you.", ar: "سعدت بلقائك." }
  ]}
];
function r3bPhrasebook() {
  try { if (typeof PHRASEBOOK !== "undefined" && Array.isArray(PHRASEBOOK) && PHRASEBOOK.length) return PHRASEBOOK; } catch (e) {}
  return r3bFbPhrases;
}

/* 138 — THIRTY_DAY_PLAN [{day,task,kind}] — يولَّد إن غاب من content.js */
function r3bThirtyPlan() {
  try { if (typeof THIRTY_DAY_PLAN !== "undefined" && Array.isArray(THIRTY_DAY_PLAN) && THIRTY_DAY_PLAN.length) return THIRTY_DAY_PLAN; } catch (e) {}
  var kinds = [
    ["words", "احفظ 10 كلمات جديدة من تحدي اليوم"], ["lesson", "أكمل درساً واحداً كاملاً"],
    ["review", "راجع كلماتك الصعبة"], ["listen", "استمع لقصة قصيرة مرتين"],
    ["speak", "درّب التظليل: 5 جمل بصوت عالٍ"], ["words", "احفظ 10 كلمات من مسار الكمبيوتر"],
    ["lesson", "أكمل درساً من مسار الهندسة"], ["review", "راجع بطاقات SRS المستحقة"]
  ];
  var plan = [];
  for (var d = 1; d <= 29; d++) {
    var k = kinds[(d - 1) % kinds.length];
    plan.push({ day: d, task: "اليوم " + d + ": " + k[1], kind: k[0] });
  }
  plan.push({ day: 30, task: "اليوم 30: الاختبار الشامل — 10 أسئلة من كل ما تعلمته", kind: "review" });
  return plan;
}

/* 134 — مواضيع كتابة IELTS (Task 2) — مدمجة، بلا مصدر خارجي */
var r3bIeltsPrompts = [
  "Some people think that learning English online is better than learning in a classroom. Do you agree or disagree?",
  "Many young people spend too much time on social media. What are the causes, and what are the effects on their study?",
  "Some people say that computers will replace teachers in the future. To what extent do you agree or disagree?",
  "It is better for students to learn practical skills, like programming, than academic subjects. Do you agree or disagree?"
];

/* 135 — بطاقات تحدث IELTS (Part 2) — مدمجة */
var r3bIeltsCards = [
  { topic: "Describe a person who taught you something important", points: ["Who is this person?", "What did they teach you?", "Why was it important for you?"] },
  { topic: "Describe a place you like to study", points: ["Where is this place?", "What do you do there?", "Why do you like it?"] },
  { topic: "Describe a skill you want to learn", points: ["What is the skill?", "Why do you want to learn it?", "How will you learn it?"] },
  { topic: "Describe a time you helped someone", points: ["Who did you help?", "What did you do?", "How did you feel?"] },
  { topic: "Describe a website or app you use a lot", points: ["What is it?", "What do you use it for?", "Why is it useful?"] },
  { topic: "Describe a job you would like to have", points: ["What is the job?", "What skills does it need?", "Why do you want it?"] }
];

/* =====================================================================
   العروض 127–138 — إنجليزي متخصص
   ===================================================================== */

/* 127 — التظليل (Shadowing): اسمع الجملة وأعدها فوراً بفارق ثانية. */
var r3bShadowIdx = 0, r3bShadowDone = 0;
function renderR3bShadow() {
  r3bResetView(); r3bLogOpen();
  var lines = r3bShadowLines();
  if (!lines.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>🎧 التظليل (Shadowing)</h2>${r3bEmpty("لا توجد جمل تظليل بعد")}</div>`; return; }
  if (r3bShadowIdx >= lines.length) r3bShadowIdx = 0;
  var l = lines[r3bShadowIdx];
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>🎧 التظليل (Shadowing)</h2>
    <p class="muted">اسمع الجملة، ثم أعدها فوراً بنفس الإيقاع — بعد ثانية واحدة من انتهاء الصوت يأتي دورك. جملة بجملة حتى يطابق إيقاعك إيقاع المتحدث.</p>
    <p class="muted">الجملة <b>${r3bShadowIdx + 1}</b> من <b>${lines.length}</b> • أعدتَ <b>${r3bShadowDone}</b> جملة</p>
    <div class="progress"><i style="width:${Math.round(((r3bShadowIdx) / lines.length) * 100)}%"></i></div>
    <div class="accent-box"><p class="en-sentence focus-line" dir="ltr">${r3bEnHtml(l.en)}</p><p class="ar">${esc(l.ar || "")}</p></div>
    <div class="grid2">
      <button class="btn navy" onclick="r3bShadowPlay()">🔊 اسمع الجملة</button>
      <button class="btn green" id="r3bShadowSaid" onclick="r3bShadowSaid()" disabled>✅ قلتها — التالية</button>
    </div>
    <p class="muted center" id="r3bShadowPrompt">اضغط «اسمع الجملة» أولاً.</p>
    <div class="grid2">
      <button class="btn ghost" onclick="r3bShadowIdx=Math.max(0,r3bShadowIdx-1);renderR3bShadow()">← السابقة</button>
      <button class="btn ghost" onclick="r3bShadowIdx=(r3bShadowIdx+1)%${lines.length};renderR3bShadow()">تخطي →</button>
    </div></div>`;
  r3bAfterRender();
}
function r3bShadowPlay() {
  var lines = r3bShadowLines();
  var l = lines[r3bShadowIdx];
  if (!l) return;
  var p = document.getElementById("r3bShadowPrompt");
  if (p) p.textContent = "👂 اسمع جيداً…";
  /* يمر عبر speakSafe (إلغاء + فاصل آمن) — إصلاح 2026-12-07: النسخة
     المباشرة cancel() ثم speak() كانت تُسقط الجملة بصمت في أندرويد. */
  if (typeof speakSafe === "function") {
    speakSafe(l.en, (typeof getAccent === "function") ? getAccent() : "en-US", {
      rate: 0.85,
      onend: function () {
        setTimeout(function () {
          var p2 = document.getElementById("r3bShadowPrompt");
          if (p2) p2.innerHTML = "🎤 <b>دورك الآن — كرّر الجملة فوراً بنفس الإيقاع!</b>";
          var b = document.getElementById("r3bShadowSaid");
          if (b) b.disabled = false;
        }, 1000);
      }
    });
    return;
  }
  try {
    if (!window.speechSynthesis) { toast("🔇 النطق غير متاح"); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(l.en);
    u.lang = (typeof getAccent === "function") ? getAccent() : "en-US";
    u.rate = 0.85;
    u.onend = function () {
      setTimeout(function () {
        var p2 = document.getElementById("r3bShadowPrompt");
        if (p2) p2.innerHTML = "🎤 <b>دورك الآن — كرّر الجملة فوراً بنفس الإيقاع!</b>";
        var b = document.getElementById("r3bShadowSaid");
        if (b) b.disabled = false;
      }, 1000);
    };
    speechSynthesis.speak(u);
  } catch (e) { toast("🔇 تعذّر النطق"); }
}
function r3bShadowSaid() {
  r3bShadowDone++;
  var lines = r3bShadowLines();
  if (r3bShadowDone % lines.length === 0 && r3bShadowDone > 0) {
    try { if (typeof awardXp === "function") awardXp(15, "أكملت جولة تظليل"); } catch (e) {}
    toast("🎉 أكملت كل الجمل! +15 XP");
  }
  r3bShadowIdx = (r3bShadowIdx + 1) % lines.length;
  renderR3bShadow();
}

/* 128 — أغنية اليوم: أكمل الكلمات الناقصة أثناء الاستماع. */
var r3bSongIdx = 0;
function r3bSongOfDay() {
  var songs = r3bSongs();
  if (!songs.length) return null;
  var d = "";
  try { d = (typeof todayStr === "function") ? todayStr() : new Date().toISOString().slice(0, 10); } catch (e) { d = new Date().toISOString().slice(0, 10); }
  var h = 0;
  for (var i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) >>> 0;
  return songs[h % songs.length];
}
function renderR3bSong() {
  r3bResetView(); r3bLogOpen();
  var songs = r3bSongs();
  if (!songs.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>🎵 أغنية اليوم</h2>${r3bEmpty("لا توجد أغانٍ بعد")}</div>`; return; }
  if (r3bSongIdx >= songs.length) r3bSongIdx = 0;
  var s = songs[r3bSongIdx];
  var isToday = r3bSongOfDay() && r3bSongOfDay().id === s.id;
  var html = `<div class="card">${r3bBack()}
    <h2>🎵 أغنية اليوم ${isToday ? '<span class="pill">أغنية اليوم</span>' : ""}</h2>
    <p class="muted">أكمل الكلمات الناقصة وأنت تستمع — اضغط «اسمع السطر» ثم اكتب الكلمة المفقودة.</p>
    <h3>${esc(s.title)} <span class="muted">— ${esc(s.artist || "")}</span></h3>`;
  s.lines.forEach(function (ln, i) {
    var words = String(ln.en || "").split(" ");
    var last = words[words.length - 1] || "";
    var shown = ln.blank ? words.slice(0, -1).join(" ") : ln.en;
    html += `<div class="task-row" id="r3bSongLine${i}"><div style="flex:1"><p class="en-sentence" dir="ltr">${r3bEnHtml(shown)}${ln.blank ? ' <span class="pill">؟؟؟</span>' : ""}</p></div>
      <button class="btn small" onclick="r3bSongPlayLine(${i})">🔊</button></div>`;
    if (ln.blank) {
      html += `<div class="input-row"><input id="r3bSongIn${i}" placeholder="اكتب الكلمة الناقصة هنا" dir="ltr">
        <button class="btn small green" onclick="r3bSongCheck(${i},${JSON.stringify(last)})">تحقق</button>
        <span id="r3bSongOk${i}" class="muted"></span></div>`;
    }
  });
  html += `<div class="grid2">
    <button class="btn navy" id="r3bSongPlayBtn" onclick="r3bPlaySongAll()">🔊 اسمع الأغنية كاملة</button>
    <button class="btn ghost" id="r3bSongStopBtn" style="display:none" onclick="r3bStopSong()">⏹ إيقاف</button>
    <button class="btn ghost" onclick="r3bSongIdx=(r3bSongIdx+1)%${songs.length};renderR3bSong()">أغنية أخرى →</button>
    </div><p class="muted" id="r3bSongStatus"></p><p class="muted">الأغاني مكتوبة خصيصاً للتطبيق وتُقرأ بصوت جهازك (TTS) — لا حاجة لإنترنت قوي.</p></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
/* تشغيل الأغنية سطراً سطراً (إصلاح 2026-12-07): الجملة الكاملة الطويلة في
   utterance واحدة تُقطع بصمت في Chrome على أندرويد، فنشغّل كل سطر وحده مع
   تمييز السطر الحالي وزر إيقاف وحالة ظاهرة. */
var r3bSongPlaying = false, r3bSongStopReq = false;
function r3bStopSong() {
  r3bSongStopReq = true; r3bSongPlaying = false;
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  try { document.querySelectorAll("[id^='r3bSongLine']").forEach((el) => el.classList.remove("song-playing")); } catch {}
  var st = document.getElementById("r3bSongStatus"); if (st) st.textContent = "⏹ توقف التشغيل.";
  var pb = document.getElementById("r3bSongPlayBtn"); if (pb) pb.style.display = "";
  var sb = document.getElementById("r3bSongStopBtn"); if (sb) sb.style.display = "none";
}
/* تشغيل سطر واحد من الأغنية: يوقف «تشغيل الكل» أولاً — وإلا أكملت
   السلسلة كل السطور وابتلعت نقرة السطر (إصلاح 2026-12-07). */
function r3bSongPlayLine(i) {
  var songs = r3bSongs(); if (!songs.length) return;
  if (r3bSongIdx >= songs.length) r3bSongIdx = 0;
  var s = songs[r3bSongIdx];
  var ln = (s.lines || [])[i]; if (!ln) return;
  r3bStopSong();
  try { document.querySelectorAll("[id^='r3bSongLine']").forEach((el) => el.classList.remove("song-playing")); } catch {}
  var row = document.getElementById("r3bSongLine" + i); if (row) row.classList.add("song-playing");
  var st = document.getElementById("r3bSongStatus"); if (st) st.textContent = "🎵 السطر " + (i + 1) + " من " + s.lines.length;
  r3bSpeak(ln.en, 0.8);
}
function r3bPlaySongAll() {
  var songs = r3bSongs(); if (!songs.length) return;
  if (r3bSongIdx >= songs.length) r3bSongIdx = 0;
  var s = songs[r3bSongIdx];
  if (!window.speechSynthesis) { toast("🔇 النطق غير متاح على هذا الجهاز"); return; }
  r3bSongStopReq = false; r3bSongPlaying = true;
  var pb = document.getElementById("r3bSongPlayBtn"); if (pb) pb.style.display = "none";
  var sb = document.getElementById("r3bSongStopBtn"); if (sb) sb.style.display = "";
  var i = 0;
  function mark(idx) {
    try { document.querySelectorAll("[id^='r3bSongLine']").forEach((el) => el.classList.remove("song-playing")); } catch {}
    var row = document.getElementById("r3bSongLine" + idx); if (row) row.classList.add("song-playing");
    var st = document.getElementById("r3bSongStatus"); if (st) st.textContent = "🎵 يُشغَّل الآن: السطر " + (idx + 1) + " من " + s.lines.length;
  }
  function finish() {
    r3bSongPlaying = false;
    try { document.querySelectorAll("[id^='r3bSongLine']").forEach((el) => el.classList.remove("song-playing")); } catch {}
    var st = document.getElementById("r3bSongStatus"); if (st) st.textContent = "🎉 انتهت الأغنية!";
    if (pb) pb.style.display = ""; if (sb) sb.style.display = "none";
  }
  function next() {
    if (r3bSongStopReq || !r3bSongPlaying) return;
    if (i >= s.lines.length) { finish(); return; }
    mark(i);
    var line = s.lines[i].en; i++;
    if (typeof speakSafe === "function") speakSafe(line, (typeof getAccent === "function") ? getAccent() : "en-US", { rate: 0.8, onend: () => setTimeout(next, 350) });
    else { r3bSpeak(line, 0.8); setTimeout(next, 2500); }
  }
  next();
}
function r3bSongCheck(i, answer) {
  var inp = document.getElementById("r3bSongIn" + i);
  var out = document.getElementById("r3bSongOk" + i);
  if (!inp || !out) return;
  var v = inp.value.trim().toLowerCase().replace(/[^a-z]/g, "");
  var a = String(answer || "").toLowerCase().replace(/[^a-z]/g, "");
  if (v && v === a) { out.innerHTML = "✅ صحيح!"; out.className = "ok"; try { if (typeof awardXp === "function") awardXp(2, "أغنية اليوم"); } catch (e) {} }
  else { out.innerHTML = "❌ ليست هي — حاول مرة أخرى (تلميح: تبدأ بـ «" + String(answer || "").charAt(0) + "»)"; out.className = "wrong"; }
}

/* 129 — كاريوكي: غنِّ مع الكلمات سطراً بسطر. */
var r3bKarIdx = 0, r3bKarLine = 0;
function renderR3bKaraoke() {
  r3bResetView(); r3bLogOpen();
  var songs = r3bSongs();
  if (!songs.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>🎤 كاريوكي إنجليزي</h2>${r3bEmpty("لا توجد أغانٍ بعد")}</div>`; return; }
  if (r3bKarIdx >= songs.length) r3bKarIdx = 0;
  var s = songs[r3bKarIdx];
  if (r3bKarLine >= s.lines.length) r3bKarLine = 0;
  var ln = s.lines[r3bKarLine];
  var html = `<div class="card center">${r3bBack()}
    <h2>🎤 كاريوكي إنجليزي</h2>
    <p class="muted">${esc(s.title)} — ${esc(s.artist || "")} • السطر <b>${r3bKarLine + 1}</b> من <b>${s.lines.length}</b></p>
    <div class="progress"><i style="width:${Math.round(((r3bKarLine + 1) / s.lines.length) * 100)}%"></i></div>
    <div class="accent-box"><p class="en-sentence" dir="ltr" style="font-size:24px">${r3bEnHtml(ln.en)}</p></div>
    <div class="grid2">
      <button class="btn navy" onclick="r3bSpeak(${JSON.stringify(ln.en)},0.8)">🔊 اسمع وغنِّ معه</button>
      <button class="btn green" onclick="r3bKarLine++;if(r3bKarLine>=${s.lines.length}){r3bKarLine=0;toast('🎉 انتهت الأغنية!');}renderR3bKaraoke()">السطر التالي →</button>
    </div>
    <div class="grid2">
      <button class="btn ghost" onclick="r3bKarLine=Math.max(0,r3bKarLine-1);renderR3bKaraoke()">← السطر السابق</button>
      <button class="btn ghost" onclick="r3bKarIdx=(r3bKarIdx+1)%${songs.length};r3bKarLine=0;renderR3bKaraoke()">أغنية أخرى</button>
    </div>
    <p class="muted">غنِّ بصوت عالٍ مع كل سطر — التكرار بصوتك هو ما يثبّت النطق والإيقاع.</p></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}

/* 130 — خبر بثلاثة مستويات: نفس الخبر بمفردات 1000 / 2000 / 3000 كلمة. */
var r3bNewsIdx = 0, r3bNewsLevel = "l1", r3bNewsAnswered = {};
function renderR3bNews() {
  r3bResetView(); r3bLogOpen();
  var items = r3bNewsLevels();
  if (!items.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>📰 خبر بثلاثة مستويات</h2>${r3bEmpty("لا توجد أخبار بعد")}</div>`; return; }
  if (r3bNewsIdx >= items.length) r3bNewsIdx = 0;
  var it = items[r3bNewsIdx];
  var lv = (it.levels && it.levels[r3bNewsLevel]) ? it.levels[r3bNewsLevel] : (it.levels && it.levels.l1);
  if (!lv) { view.innerHTML = `<div class="card">${r3bBack()}<h2>📰 خبر بثلاثة مستويات</h2>${r3bEmpty("هذا الخبر بلا نص")}</div>`; return; }
  var wordsHtml = String(lv.text || "").split(" ").map(function (w) {
    return `<span class="tag" style="cursor:pointer" onclick="r3bNewsTap(this)" data-w="${esc(w.replace(/[^A-Za-z'-]/g, ""))}">${esc(w)}</span>`;
  }).join(" ");
  var lvNames = { l1: "المستوى 1 — مفردات 1000 كلمة", l2: "المستوى 2 — مفردات 2000 كلمة", l3: "المستوى 3 — مفردات 3000 كلمة" };
  var html = `<div class="card">${r3bBack()}
    <h2>📰 خبر بثلاثة مستويات</h2>
    <p class="muted">نفس الخبر بثلاثة مستويات — ابدأ بالسهل وتقدّم. اضغط أي كلمة لتعرف معناها.</p>
    <h3>${esc(it.title)}</h3>
    <div class="tabs">
      <button class="btn small ${r3bNewsLevel === "l1" ? "navy" : "ghost"}" onclick="r3bNewsLevel='l1';renderR3bNews()">مستوى 1</button>
      <button class="btn small ${r3bNewsLevel === "l2" ? "navy" : "ghost"}" onclick="r3bNewsLevel='l2';renderR3bNews()">مستوى 2</button>
      <button class="btn small ${r3bNewsLevel === "l3" ? "navy" : "ghost"}" onclick="r3bNewsLevel='l3';renderR3bNews()">مستوى 3</button>
    </div>
    <p class="muted">${esc(lvNames[r3bNewsLevel] || "")}</p>
    <p class="en-sentence focus-line" dir="ltr" style="line-height:2">${wordsHtml}</p>
    <div class="accent-box" id="r3bNewsMean"><p class="muted">👆 اضغط أي كلمة أعلاه لترى معناها هنا.</p></div>
    <button class="btn small" onclick="r3bSpeak(${JSON.stringify(lv.text || "")},0.8)">🔊 اسمع الخبر</button>
    <h3>❓ اختبار الفهم</h3>`;
  (it.questions || []).forEach(function (q, qi) {
    var key = r3bNewsIdx + ":" + r3bNewsLevel + ":" + qi;
    var done = r3bNewsAnswered[key];
    html += `<div class="card"><p><b>${esc(q.q)}</b></p>`;
    (q.opts || []).forEach(function (o, oi) {
      var cls = "opt";
      if (done != null) { if (oi === q.a) cls += " correct"; else if (oi === done) cls += " wrong"; }
      html += `<button class="${cls}" ${done != null ? "disabled" : ""} onclick="r3bNewsAnswer(${qi},${oi},${q.a})">${esc(o)}</button>`;
    });
    html += `</div>`;
  });
  html += `<button class="btn ghost" onclick="r3bNewsIdx=(r3bNewsIdx+1)%${items.length};renderR3bNews()">خبر آخر →</button></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
function r3bNewsTap(el) {
  var items = r3bNewsLevels();
  var it = items[r3bNewsIdx];
  var lv = it && it.levels ? (it.levels[r3bNewsLevel] || it.levels.l1) : null;
  var w = (el.getAttribute("data-w") || "").toLowerCase();
  var out = document.getElementById("r3bNewsMean");
  if (!out) return;
  var found = null;
  if (lv && lv.words) {
    for (var i = 0; i < lv.words.length; i++) {
      if (String(lv.words[i].en || "").toLowerCase() === w) { found = lv.words[i]; break; }
    }
  }
  if (found) {
    out.innerHTML = `<p><b dir="ltr">${esc(found.en)}</b> — ${esc(found.ar || "")}</p>
      <button class="btn small" onclick="r3bSpeak(${JSON.stringify(found.en)},0.8)">🔊 نطق</button>`;
  } else {
    out.innerHTML = `<p><b dir="ltr">${esc(w)}</b> — لا توجد ترجمة محفوظة لهذه الكلمة في هذا المستوى. جرّب مستوى أسهل، أو ابحث عنها في «ابحث عن كلمة».</p>`;
  }
}
function r3bNewsAnswer(qi, oi, correct) {
  var key = r3bNewsIdx + ":" + r3bNewsLevel + ":" + qi;
  r3bNewsAnswered[key] = oi;
  if (oi === correct) { try { if (typeof awardXp === "function") awardXp(5, "فهم خبر"); } catch (e) {} toast("✅ إجابة صحيحة! +5 XP"); }
  else toast("❌ ليست هي — الإجابة الصحيحة مظللة بالأخضر");
  renderR3bNews();
}

/* 131 — قوالب الإيميل + فحص أدب بسيط بقواعد كلمات (ليس ذكاءً اصطناعياً). */
var r3bEmailIdx = 0;
function renderR3bEmail() {
  r3bResetView(); r3bLogOpen();
  var temps = r3bEmails();
  if (!temps.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>✉️ قوالب الإيميل</h2>${r3bEmpty("لا توجد قوالب بعد")}</div>`; return; }
  if (r3bEmailIdx >= temps.length) r3bEmailIdx = 0;
  var t = temps[r3bEmailIdx];
  var draft = "";
  try { draft = localStorage.getItem("ea3b_email_draft_" + t.id) || ""; } catch (e) {}
  var html = `<div class="card">${r3bBack()}
    <h2>✉️ قوالب الإيميل</h2>
    <p class="muted">اكتب إيميلاً كاملاً: افتتاح مهذب + طلب واضح + ختام محترف. القالب التالي مثال — عدّله ليصبح إيميلك أنت.</p>
    <div class="tabs">${temps.map(function (x, i) {
      return `<button class="btn small ${i === r3bEmailIdx ? "navy" : "ghost"}" onclick="r3bEmailIdx=${i};renderR3bEmail()">${esc(x.title)}</button>`;
    }).join("")}</div>
    <h3>${esc(t.title)}</h3>
    ${(t.parts || []).map(function (p) {
      return `<div class="task-row"><div><b>${esc(p.label)}</b><p class="en-sentence" dir="ltr">${esc(p.en)}</p></div>
        <button class="btn small" onclick="r3bSpeak(${JSON.stringify(p.en)},0.8)">🔊</button></div>`;
    }).join("")}
    <h3>✍️ اكتب إيميلك هنا</h3>
    <div class="admin-form">
      <textarea id="r3bEmailText" rows="7" dir="ltr" placeholder="Dear ...,&#10;&#10;I am writing to ...&#10;&#10;Thank you.&#10;Best regards, ..." oninput="r3bEmailCheck()">${esc(draft)}</textarea>
    </div>
    <div id="r3bEmailCheck" class="card"></div>
    <div class="grid2">
      <button class="btn green" onclick="r3bEmailSave(${JSON.stringify(t.id)})">💾 حفظ مسودتي</button>
      <button class="btn ghost" onclick="r3bEmailCopy()">📋 نسخ الإيميل</button>
    </div>
    <p class="muted">فحص الأدب أدناه قائمة تحقق بسيطة بقواعد كلمات (مثل وجود «please» و«thank you») — ليست تقييم ذكاء اصطناعي.</p></div>`;
  view.innerHTML = html;
  r3bEmailCheck();
  r3bAfterRender();
}
function r3bEmailCheck() {
  var box = document.getElementById("r3bEmailCheck");
  var ta = document.getElementById("r3bEmailText");
  if (!box || !ta) return;
  var t = ta.value || "";
  var low = t.toLowerCase();
  var rules = [
    { ok: /^\s*dear\b/i.test(t), label: "يبدأ بتحية مهذبة (Dear …)" },
    { ok: /\bplease\b/.test(low), label: "فيه كلمة «please»" },
    { ok: /\b(thank you|thanks)\b/.test(low), label: "فيه شكر («thank you»)" },
    { ok: /\b(could you|would you|can you|may i)\b/.test(low), label: "الطلب بصيغة مهذبة («could you / would you»)" },
    { ok: /\b(best regards|kind regards|sincerely|thank you)\b/i.test(t), label: "ينتهي بختام محترف (Best regards …)" },
    { ok: !/\b(asap|urgent|now!|i want it)\b/i.test(t) && !/[A-Z]{5,}/.test(t), label: "لا توجد صيغة آمرة أو أحرف كبيرة صارخة (ASAP / NOW)" }
  ];
  var done = rules.filter(function (r) { return r.ok; }).length;
  box.innerHTML = `<h3>✅ قائمة تحقق الأدب — ${done}/${rules.length}</h3>` +
    rules.map(function (r) { return `<p>${r.ok ? "✅" : "⬜"} ${esc(r.label)}</p>`; }).join("") +
    `<p class="muted">${done === rules.length ? "إيميل مهذب ومحترف — أحسنت!" : "أكمل العلامات الفارغة ليصبح إيميلك أكثر أدباً."}</p>`;
}
function r3bEmailSave(id) {
  var ta = document.getElementById("r3bEmailText");
  if (!ta) return;
  try { localStorage.setItem("ea3b_email_draft_" + id, ta.value); } catch (e) {}
  toast("✅ حُفظت مسودتك على جهازك");
}
function r3bEmailCopy() {
  var ta = document.getElementById("r3bEmailText");
  if (!ta || !ta.value.trim()) { toast("✏️ اكتب الإيميل أولاً"); return; }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(function () { toast("📋 تم النسخ"); }, function () { ta.select(); toast("حدّد النص وانسخه يدوياً"); });
    } else { ta.select(); document.execCommand("copy"); toast("📋 تم النسخ"); }
  } catch (e) { toast("⚠️ النسخ غير متاح — حدّد النص يدوياً"); }
}

/* 132 — تدريب العرض التقديمي: افتتاحية + انتقالات + أسئلة، مع تسجيل ذاتي. */
var r3bPresIdx = 0, r3bPresTab = "open";
function renderR3bPresent() {
  r3bResetView(); r3bLogOpen();
  var items = r3bPresentations();
  if (!items.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>🎤 تدريب العرض التقديمي</h2>${r3bEmpty("لا توجد عروض بعد")}</div>`; return; }
  if (r3bPresIdx >= items.length) r3bPresIdx = 0;
  var p = items[r3bPresIdx];
  var html = `<div class="card">${r3bBack()}
    <h2>🎤 تدريب العرض التقديمي</h2>
    <p class="muted">درّب الافتتاحية والانتقالات وإجابات الأسئلة — وسجّل نفسك لتسمع أداءك وتقيّمه بنفسك.</p>
    <div class="tabs">${items.map(function (x, i) {
      return `<button class="btn small ${i === r3bPresIdx ? "navy" : "ghost"}" onclick="r3bPresIdx=${i};renderR3bPresent()">${esc(x.title)}</button>`;
    }).join("")}</div>
    <div class="tabs">
      <button class="btn small ${r3bPresTab === "open" ? "navy" : "ghost"}" onclick="r3bPresTab='open';renderR3bPresent()">الافتتاحية</button>
      <button class="btn small ${r3bPresTab === "trans" ? "navy" : "ghost"}" onclick="r3bPresTab='trans';renderR3bPresent()">الانتقالات</button>
      <button class="btn small ${r3bPresTab === "qa" ? "navy" : "ghost"}" onclick="r3bPresTab='qa';renderR3bPresent()">أسئلة وأجوبة</button>
    </div>`;
  if (r3bPresTab === "open") {
    html += `<h3>الافتتاحية — اسمعها ثم قلها بنفسك</h3>
      <div class="accent-box"><p class="en-sentence focus-line" dir="ltr">${r3bEnHtml(p.open)}</p></div>
      <div class="grid2">
        <button class="btn navy" onclick="r3bSpeak(${JSON.stringify(p.open)},0.8)">🔊 اسمع الافتتاحية</button>
        <button class="btn" id="r3bRecBtn" onclick="r3bRecToggle('r3bRecAudio')">🎙️ سجّل نفسك</button>
      </div>
      <audio id="r3bRecAudio" class="hidden" controls style="width:100%"></audio>
      <p class="muted">قيّم نفسك بصراحة بعد التسجيل: هل كان صوتك واضحاً؟ هل توقفت توقفاً مناسباً؟ (لا يوجد تقييم آلي هنا).</p>`;
  } else if (r3bPresTab === "trans") {
    html += `<h3>عبارات الانتقال بين الأفكار</h3>` + (p.transitions || []).map(function (t) {
      return `<div class="task-row"><div><p class="en-sentence" dir="ltr">${esc(t)}</p></div>
        <button class="btn small" onclick="r3bSpeak(${JSON.stringify(t)},0.8)">🔊</button></div>`;
    }).join("") + `<p class="muted">درّب كل عبارة مرتين بصوت عالٍ قبل الانتقال للتي بعدها.</p>`;
  } else {
    html += `<h3>أسئلة متوقعة — أجب بصوتك ثم سجّل إجابتك</h3>` + (p.qa || []).map(function (q, i) {
      return `<div class="card"><p><b>${esc(q)}</b></p>
        <div class="grid2">
          <button class="btn small" onclick="r3bSpeak(${JSON.stringify(q)},0.8)">🔊 اسمع السؤال</button>
          <button class="btn small" id="r3bRecBtn" onclick="r3bRecToggle('r3bRecAudio${i}')">🎙️ سجّل إجابتي</button>
        </div><audio id="r3bRecAudio${i}" class="hidden" controls style="width:100%"></audio></div>`;
    }).join("");
  }
  html += `</div>`;
  view.innerHTML = html;
  r3bAfterRender();
}

/* 133 — مقابلة عمل وهمية: أسئلة متابعة مبنية على كلمات في إجابتك (قواعد، ليست AI). */
var r3bIvwIdx = 0, r3bIvwFollow = "";
function renderR3bInterview() {
  r3bResetView(); r3bLogOpen();
  var qs = r3bInterviewQs();
  if (!qs.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>💼 مقابلة عمل وهمية</h2>${r3bEmpty("لا توجد أسئلة بعد")}</div>`; return; }
  if (r3bIvwIdx >= qs.length) r3bIvwIdx = 0;
  var q = qs[r3bIvwIdx];
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>💼 مقابلة عمل وهمية</h2>
    <p class="muted">أجب بالإنجليزية كتابةً، ثم اضغط «سؤال المتابعة» — يُختار سؤال المتابعة من كلمات في إجابتك (قواعد بسيطة، ليست ذكاءً اصطناعياً).</p>
    <p class="muted">السؤال <b>${r3bIvwIdx + 1}</b> من <b>${qs.length}</b></p>
    <div class="accent-box"><p class="en-sentence" dir="ltr" style="font-size:20px">${r3bEnHtml(q.q)}</p></div>
    <button class="btn small" onclick="r3bSpeak(${JSON.stringify(q.q)},0.8)">🔊 اسمع السؤال</button>
    <div class="admin-form"><textarea id="r3bIvwAns" rows="4" dir="ltr" placeholder="Write your answer in English here..."></textarea></div>
    <div class="grid2">
      <button class="btn navy" onclick="r3bIvwFollowUp()">➡️ سؤال المتابعة</button>
      <button class="btn ghost" onclick="r3bIvwIdx=(r3bIvwIdx+1)%${qs.length};r3bIvwFollow='';renderR3bInterview()">سؤال آخر →</button>
    </div>
    <div id="r3bIvwFollowBox">${r3bIvwFollow ? `<div class="card"><p><b>سؤال المتابعة:</b></p><p class="en-sentence" dir="ltr">${esc(r3bIvwFollow)}</p>
      <button class="btn small" onclick="r3bSpeak(${JSON.stringify(r3bIvwFollow)},0.8)">🔊 اسمعه</button></div>` : ""}</div>
    <div class="banner"><b>💡 نصيحة:</b> ${esc(q.tip || "")}</div>
    <p class="muted">أسئلة المتابعة جاهزة ومكتوبة مسبقاً، ويُختار منها ما يناسب كلمات إجابتك.</p></div>`;
  r3bAfterRender();
}
function r3bIvwFollowUp() {
  var qs = r3bInterviewQs();
  var q = qs[r3bIvwIdx];
  var ans = "";
  var ta = document.getElementById("r3bIvwAns");
  if (ta) ans = ta.value.toLowerCase();
  var f = (q.followups && q.followups.length) ? q.followups[0] : "Can you tell me more about that?";
  if (/\b(team|colleague|together|group)\b/.test(ans)) f = "Can you give an example of working in a team?";
  else if (/\b(challenge|difficult|problem|hard)\b/.test(ans)) f = "How did you solve that problem?";
  else if (/\b(learn|study|course|school|university)\b/.test(ans)) f = "What did you learn from that experience?";
  else if (/\b(leader|lead|manage|manager)\b/.test(ans)) f = "What makes a good leader in your opinion?";
  else if ((q.followups || []).length > 1 && ans.length > 40) f = q.followups[1];
  r3bIvwFollow = f;
  var box = document.getElementById("r3bIvwFollowBox");
  if (box) {
    box.innerHTML = `<div class="card"><p><b>سؤال المتابعة:</b></p><p class="en-sentence" dir="ltr">${esc(f)}</p>
      <button class="btn small" onclick="r3bSpeak(${JSON.stringify(f)},0.8)">🔊 اسمعه</button></div>`;
    r3bAfterRender();
  }
}

/* 134 — مهمة كتابة IELTS: مقال 250 كلمة، مؤقت 40 دقيقة، عدّاد حي، قائمة معايير. */
var r3bIeltsPromptIdx = 0, r3bIeltsTimerOn = false;
function renderR3bIeltsWriting() {
  r3bResetView(); r3bLogOpen();
  var mult = r3bTimeMult();
  var totalSec = Math.round(40 * 60 * mult);
  var draft = "";
  try { draft = localStorage.getItem("ea3b_ielts_essay") || ""; } catch (e) {}
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>✍️ مهمة كتابة IELTS — Task 2</h2>
    <p class="muted">اكتب مقالاً من 250 كلمة على الأقل في 40 دقيقة${mult > 1 ? ` (وقتك الإضافي مفعّل: ${mult}x — لديك ${Math.round(40 * mult)} دقيقة)` : ""}. العدّاد يحسب كلماتك لحظة بلحظة.</p>
    <div class="tabs">${r3bIeltsPrompts.map(function (p, i) {
      return `<button class="btn small ${i === r3bIeltsPromptIdx ? "navy" : "ghost"}" onclick="r3bIeltsPromptIdx=${i};renderR3bIeltsWriting()">موضوع ${i + 1}</button>`;
    }).join("")}</div>
    <div class="accent-box"><p class="en-sentence" dir="ltr">${esc(r3bIeltsPrompts[r3bIeltsPromptIdx])}</p></div>
    <div class="grid2">
      <div class="stat-box"><div class="timer-big" id="r3bIeltsTimer">${r3bFmtTime(totalSec)}</div><span class="muted">الوقت المتبقي</span></div>
      <div class="stat-box"><div class="timer-big" id="r3bIeltsCount">${r3bWordCount(draft)}</div><span class="muted">كلمة (الهدف 250)</span></div>
    </div>
    <div class="grid2">
      <button class="btn navy" id="r3bIeltsStartBtn" onclick="r3bIeltsStartTimer(${totalSec})">⏱️ ابدأ المؤقت</button>
      <button class="btn ghost" onclick="r3bClearTimerOnly();r3bIeltsTimerOn=false;renderR3bIeltsWriting()">إعادة من جديد</button>
    </div>
    <div class="admin-form"><textarea id="r3bIeltsEssay" rows="10" dir="ltr" placeholder="Write your essay here (at least 250 words)..." oninput="r3bIeltsCountLive()">${esc(draft)}</textarea></div>
    <div class="progress"><i id="r3bIeltsBar" style="width:${Math.min(100, Math.round((r3bWordCount(draft) / 250) * 100))}%"></i></div>
    <h3>✅ قائمة تحقق معايير التقييم (Band Descriptors)</h3>
    <div class="admin-form">
      <label><input type="checkbox" id="r3bIeltsC1"> أجبت على السؤال كاملاً ولم أخرج عن الموضوع (Task Achievement)</label>
      <label><input type="checkbox" id="r3bIeltsC2"> أفكاري مرتبة بفقرات واضحة وروابط (Coherence &amp; Cohesion)</label>
      <label><input type="checkbox" id="r3bIeltsC3"> استخدمت مفردات متنوعة ودقيقة (Lexical Resource)</label>
      <label><input type="checkbox" id="r3bIeltsC4"> جمل متنوعة (بسيطة ومركبة) بأخطاء قليلة (Grammar Range &amp; Accuracy)</label>
    </div>
    <button class="btn green" onclick="r3bIeltsSubmit()">📤 إرسال المقال وتقييم نفسي</button>
    <p class="muted">تُحفظ مسودتك على جهازك تلقائياً. التقييم هنا ذاتي بقائمة المعايير — لا يوجد مصحح آلي.</p></div>`;
  r3bAfterRender();
}
function r3bIeltsCountLive() {
  var ta = document.getElementById("r3bIeltsEssay");
  if (!ta) return;
  var n = r3bWordCount(ta.value);
  var c = document.getElementById("r3bIeltsCount");
  if (c) c.textContent = n;
  var bar = document.getElementById("r3bIeltsBar");
  if (bar) bar.style.width = Math.min(100, Math.round((n / 250) * 100)) + "%";
  try { localStorage.setItem("ea3b_ielts_essay", ta.value); } catch (e) {}
}
function r3bIeltsStartTimer(totalSec) {
  if (r3bIeltsTimerOn) return;
  r3bIeltsTimerOn = true;
  var b = document.getElementById("r3bIeltsStartBtn");
  if (b) { b.textContent = "⏱️ المؤقت يعمل…"; b.disabled = true; }
  r3bStartTimer(totalSec, "r3bIeltsTimer", function () {
    r3bIeltsTimerOn = false;
    toast("⏰ انتهى الوقت! أرسل مقالك الآن إن أكملته");
    try { if (typeof playSound === "function") playSound("wrong"); } catch (e) {}
  });
}
function r3bIeltsSubmit() {
  var ta = document.getElementById("r3bIeltsEssay");
  var n = ta ? r3bWordCount(ta.value) : 0;
  var checks = ["r3bIeltsC1", "r3bIeltsC2", "r3bIeltsC3", "r3bIeltsC4"].filter(function (id) {
    var el = document.getElementById(id); return el && el.checked;
  }).length;
  if (n < 250) { toast("⚠️ مقالك " + n + " كلمة — المطلوب 250 على الأقل. أكمل ثم أرسل"); return; }
  try { if (typeof awardXp === "function") awardXp(20, "مقال IELTS"); } catch (e) {}
  try { if (typeof logActivity === "function") logActivity("exam", "كتب مقال IELTS (" + n + " كلمة) ✍️"); } catch (e) {}
  toast("🎉 أحسنت! مقال " + n + " كلمة +20 XP — معايير محققة: " + checks + "/4");
}

/* 135 — بطاقة التحدث IELTS: دقيقة تحضير + دقيقتان تحدث، مع تسجيل. */
var r3bSpeakCardIdx = 0, r3bSpeakPhase = "idle";
function renderR3bIeltsSpeaking() {
  r3bResetView(); r3bLogOpen();
  var mult = r3bTimeMult();
  var card = r3bIeltsCards[r3bSpeakCardIdx];
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>🗣️ بطاقة التحدث IELTS — Part 2</h2>
    <p class="muted">اقرأ البطاقة، حضّر لمدة دقيقة${mult > 1 ? ` (وقتك الإضافي: ${mult}x)` : ""}، ثم تحدث لدقيقتين متواصلتين. سجّل نفسك واسمع أداءك.</p>
    <div class="tabs">${r3bIeltsCards.map(function (c, i) {
      return `<button class="btn small ${i === r3bSpeakCardIdx ? "navy" : "ghost"}" onclick="r3bSpeakCardIdx=${i};r3bSpeakPhase='idle';renderR3bIeltsSpeaking()">بطاقة ${i + 1}</button>`;
    }).join("")}</div>
    <div class="accent-box">
      <p class="en-sentence" dir="ltr" style="font-size:20px">${esc(card.topic)}</p>
      <p class="muted">You should say:</p>
      ${(card.points || []).map(function (p) { return `<p class="en-sentence" dir="ltr">• ${esc(p)}</p>`; }).join("")}
    </div>
    <div class="grid2">
      <div class="stat-box"><div class="timer-big" id="r3bPrepTimer">${r3bFmtTime(Math.round(60 * mult))}</div><span class="muted">دقيقة التحضير</span></div>
      <div class="stat-box"><div class="timer-big" id="r3bTalkTimer">${r3bFmtTime(Math.round(120 * mult))}</div><span class="muted">دقيقتا التحدث</span></div>
    </div>
    <div class="grid2">
      <button class="btn navy" onclick="r3bSpeakPrep(${Math.round(60 * mult)})">📝 ابدأ التحضير (دقيقة)</button>
      <button class="btn green" onclick="r3bSpeakTalk(${Math.round(120 * mult)})">🎙️ ابدأ التحدث (دقيقتان)</button>
    </div>
    <button class="btn" id="r3bRecBtn" onclick="r3bRecToggle('r3bSpeakAudio')">🎙️ سجّل تحدثك</button>
    <audio id="r3bSpeakAudio" class="hidden" controls style="width:100%"></audio>
    <p class="muted" id="r3bSpeakHint">${r3bSpeakPhase === "prep" ? "⏳ حضّر الآن — فكّر في 3 نقاط وابدأ بجملة افتتاحية." : r3bSpeakPhase === "talk" ? "🎙️ تحدث الآن دون توقف حتى ينتهي المؤقت!" : "اضغط «ابدأ التحضير» عندما تكون جاهزاً."}</p>
    <button class="btn ghost" onclick="r3bSpeakPhase='idle';renderR3bIeltsSpeaking()">إعادة البطاقة</button></div>`;
  r3bAfterRender();
}
function r3bSpeakPrep(sec) {
  r3bSpeakPhase = "prep";
  var h = document.getElementById("r3bSpeakHint");
  if (h) h.textContent = "⏳ حضّر الآن — فكّر في 3 نقاط وابدأ بجملة افتتاحية.";
  r3bStartTimer(sec, "r3bPrepTimer", function () { toast("✅ انتهت دقيقة التحضير — ابدأ التحدث الآن!"); });
}
function r3bSpeakTalk(sec) {
  r3bSpeakPhase = "talk";
  var h = document.getElementById("r3bSpeakHint");
  if (h) h.textContent = "🎙️ تحدث الآن دون توقف حتى ينتهي المؤقت!";
  r3bStartTimer(sec, "r3bTalkTimer", function () {
    toast("🎉 انتهت دقيقتا التحدث — أحسنت!");
    try { if (typeof awardXp === "function") awardXp(10, "تحدث IELTS"); } catch (e) {}
  });
}

/* 136 — رزمة مفردات IELTS: 12 مجموعة حسب الصعوبة (شائع/متوسط/صعب)، بطاقات. */
var r3bIeltsLvl = "common", r3bIeltsGrp = 0, r3bIeltsCard = 0, r3bIeltsFlip = false;
function renderR3bIeltsVocab() {
  r3bResetView(); r3bLogOpen();
  var all = r3bIeltsWords();
  var levels = { common: "شائع", medium: "متوسط", hard: "صعب" };
  var list = all.filter(function (w) { return (w.level || "common") === r3bIeltsLvl; });
  var groups = [];
  for (var i = 0; i < list.length; i += 5) groups.push(list.slice(i, i + 5));
  if (!groups.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>📇 رزمة مفردات IELTS</h2>${r3bEmpty("لا توجد كلمات بعد")}</div>`; return; }
  if (r3bIeltsGrp >= groups.length) r3bIeltsGrp = 0;
  var g = groups[r3bIeltsGrp];
  if (r3bIeltsCard >= g.length) r3bIeltsCard = 0;
  var w = g[r3bIeltsCard];
  var html = `<div class="card center">${r3bBack()}
    <h2>📇 رزمة مفردات IELTS</h2>
    <p class="muted">${all.length} كلمة في 12 مجموعة حسب الصعوبة — اضغط البطاقة لقلبها.</p>
    <div class="tabs">${Object.keys(levels).map(function (k) {
      return `<button class="btn small ${k === r3bIeltsLvl ? "navy" : "ghost"}" onclick="r3bIeltsLvl='${k}';r3bIeltsGrp=0;r3bIeltsCard=0;r3bIeltsFlip=false;renderR3bIeltsVocab()">${levels[k]}</button>`;
    }).join("")}</div>
    <div class="tabs">${groups.map(function (x, i) {
      return `<button class="btn small ${i === r3bIeltsGrp ? "navy" : "ghost"}" onclick="r3bIeltsGrp=${i};r3bIeltsCard=0;r3bIeltsFlip=false;renderR3bIeltsVocab()">مجموعة ${i + 1}</button>`;
    }).join("")}</div>
    <p class="muted">المستوى: <b>${levels[r3bIeltsLvl]}</b> • المجموعة ${r3bIeltsGrp + 1} من ${groups.length} • البطاقة ${r3bIeltsCard + 1} من ${g.length}</p>
    <div class="word-card" onclick="r3bIeltsFlip=!r3bIeltsFlip;renderR3bIeltsVocab()" style="cursor:pointer">
      ${r3bIeltsFlip
        ? `<p class="ar" style="font-size:22px">${esc(w.ar)}</p><p class="en-sentence" dir="ltr">${esc(w.ex || "")}</p><p class="muted">اضغط لعرض الكلمة</p>`
        : `<p class="en-word" dir="ltr">${esc(w.en)}</p><p class="muted">اضغط لعرض المعنى والمثال</p>`}
    </div>
    <div class="grid2">
      <button class="btn small" onclick="r3bSpeak(${JSON.stringify(w.en)},0.8)">🔊 نطق الكلمة</button>
      <button class="btn small" onclick="r3bSpeak(${JSON.stringify(w.ex || w.en)},0.8)">🔊 نطق المثال</button>
    </div>
    <div class="grid2">
      <button class="btn ghost" onclick="r3bIeltsCard=(r3bIeltsCard-1+${g.length})%${g.length};r3bIeltsFlip=false;renderR3bIeltsVocab()">← السابقة</button>
      <button class="btn green" onclick="r3bIeltsCard=(r3bIeltsCard+1)%${g.length};r3bIeltsFlip=false;renderR3bIeltsVocab()">التالية →</button>
    </div></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}

/* 137 — دليل العبارات حسب الموقف. */
var r3bPhraseIdx = 0;
function renderR3bPhrasebook() {
  r3bResetView(); r3bLogOpen();
  var book = r3bPhrasebook();
  if (!book.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>🧳 دليل العبارات</h2>${r3bEmpty("لا توجد عبارات بعد")}</div>`; return; }
  if (r3bPhraseIdx >= book.length) r3bPhraseIdx = 0;
  var sec = book[r3bPhraseIdx];
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>🧳 دليل العبارات حسب الموقف</h2>
    <p class="muted">عبارات جاهزة للحياة الحقيقية — اسمعها ورددها قبل أن تحتاجها.</p>
    <div class="tabs">${book.map(function (x, i) {
      return `<button class="btn small ${i === r3bPhraseIdx ? "navy" : "ghost"}" onclick="r3bPhraseIdx=${i};renderR3bPhrasebook()">${esc(x.place)}</button>`;
    }).join("")}</div>
    <h3>${esc(sec.place)}</h3>
    ${(sec.phrases || []).map(function (p) {
      return `<div class="task-row"><div><p class="en-sentence" dir="ltr">${esc(p.en)}</p><p class="ar">${esc(p.ar)}</p></div>
        <button class="btn small" onclick="r3bSpeak(${JSON.stringify(p.en)},0.85)">🔊</button></div>`;
    }).join("")}
    <p class="muted">💡 نصيحة: احفظ عبارتين من كل موقف عن ظهر قلب — تكفيان في أغلب المواقف.</p></div>`;
  r3bAfterRender();
}

/* 138 — تحدي 30 يوماً: مهمة يومية + اختبار شامل في اليوم 30. */
var r3bDay30Quiz = null, r3bDay30Ans = {};
function r3bDay30Done() {
  try { return JSON.parse(localStorage.getItem("ea3b_30day") || "[]"); } catch (e) { return []; }
}
function r3bDay30Save(a) {
  try { localStorage.setItem("ea3b_30day", JSON.stringify(a)); } catch (e) {}
}
function renderR3b30Day() {
  r3bResetView(); r3bLogOpen();
  var plan = r3bThirtyPlan();
  var done = r3bDay30Done();
  var html = `<div class="card">${r3bBack()}
    <h2>🗓️ تحدي 30 يوماً</h2>
    <p class="muted">برنامج ثابت 30 يوماً بمهمة يومية محددة، ينتهي باختبار شامل في اليوم 30. أنجزتَ <b>${done.length}</b> من 30 يوماً.</p>
    <div class="progress"><i style="width:${Math.round((done.length / 30) * 100)}%"></i></div>`;
  if (r3bDay30Quiz) {
    html += `<h3>📝 الاختبار الشامل — اليوم 30</h3>`;
    r3bDay30Quiz.forEach(function (q, qi) {
      var a = r3bDay30Ans[qi];
      html += `<div class="card"><p><b>${esc(q.q)}</b></p>`;
      q.opts.forEach(function (o, oi) {
        var cls = "opt";
        if (a != null) { if (oi === q.a) cls += " correct"; else if (oi === a) cls += " wrong"; }
        html += `<button class="${cls}" ${a != null ? "disabled" : ""} onclick="r3bDay30Answer(${qi},${oi})">${esc(o)}</button>`;
      });
      html += `</div>`;
    });
    var answered = Object.keys(r3bDay30Ans).length;
    var correct = 0;
    r3bDay30Quiz.forEach(function (q, qi) { if (r3bDay30Ans[qi] === q.a) correct++; });
    html += `<p class="center"><b>${answered}/10 أجبت • ${correct} صحيحة</b></p>
      ${answered === 10 ? (correct >= 7 ? `<p class="center ok">🎉 نجحت في التحدي! +50 XP</p>` : `<p class="center muted">أعد المحاولة غداً — راجع كلمات الأسبوع أولاً.</p>`) : ""}
      <button class="btn ghost" onclick="r3bDay30Quiz=null;r3bDay30Ans={};renderR3b30Day()">إخفاء الاختبار</button>`;
  }
  html += `<div class="grid3">` + plan.map(function (d) {
    var isDone = done.indexOf(d.day) !== -1;
    var isTest = d.day === 30;
    return `<button class="btn small ${isDone ? "green" : "ghost"}" onclick="r3bDay30Toggle(${d.day})">${isTest ? "🏁" : "📅"} يوم ${d.day}${isDone ? " ✓" : ""}</button>`;
  }).join("") + `</div>`;
  html += `<p class="muted">اضغط أي يوم لعرض مهمته وتسجيل إنجازه. اليوم 30 يفتح الاختبار الشامل.</p>
    <div id="r3bDay30Detail">${r3bDay30DetailHtml(plan[0])}</div></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
function r3bDay30DetailHtml(d) {
  if (!d) return "";
  var done = r3bDay30Done().indexOf(d.day) !== -1;
  return `<div class="card"><h3>اليوم ${d.day}</h3><p>${esc(d.task)}</p>
    <div class="grid2">
      <button class="btn ${done ? "green" : "navy"}" onclick="r3bDay30Toggle(${d.day},true)">${done ? "✅ منجز" : "✔️ سجّل إنجاز اليوم"}</button>
      ${d.day === 30 ? `<button class="btn navy" onclick="r3bDay30StartQuiz()">📝 ابدأ الاختبار الشامل</button>` : ""}
    </div></div>`;
}
function r3bDay30Toggle(day, fromDetail) {
  var done = r3bDay30Done();
  var i = done.indexOf(day);
  if (i === -1) {
    done.push(day);
    try { if (typeof awardXp === "function") awardXp(5, "تحدي 30 يوماً — يوم " + day); } catch (e) {}
    toast("✅ يوم " + day + " منجز! +5 XP");
  } else { done.splice(i, 1); }
  r3bDay30Save(done);
  renderR3b30Day();
  var plan = r3bThirtyPlan();
  var box = document.getElementById("r3bDay30Detail");
  if (box) box.innerHTML = r3bDay30DetailHtml(plan[day - 1]);
}
function r3bDay30StartQuiz() {
  var pool = [];
  try { if (typeof DAILY_WORDS !== "undefined" && Array.isArray(DAILY_WORDS)) pool = pool.concat(DAILY_WORDS); } catch (e) {}
  try { if (typeof WORK_WORDS !== "undefined" && Array.isArray(WORK_WORDS)) pool = pool.concat(WORK_WORDS); } catch (e) {}
  if (pool.length < 10) {
    toast("⚠️ لا توجد كلمات كافية للاختبار بعد");
    return;
  }
  var qs = [];
  var used = {};
  var guard = 0;
  while (qs.length < 10 && guard++ < 200) {
    var w = pool[Math.floor(Math.random() * pool.length)];
    if (!w || !w.en || used[w.en]) continue;
    used[w.en] = true;
    var opts = [w.ar];
    var g2 = 0;
    while (opts.length < 4 && g2++ < 100) {
      var o = pool[Math.floor(Math.random() * pool.length)];
      if (o && o.ar && opts.indexOf(o.ar) === -1) opts.push(o.ar);
    }
    opts.sort(function () { return Math.random() - 0.5; });
    qs.push({ q: "ما معنى: " + w.en + "؟", opts: opts, a: opts.indexOf(w.ar) });
  }
  r3bDay30Quiz = qs; r3bDay30Ans = {};
  renderR3b30Day();
}
function r3bDay30Answer(qi, oi) {
  r3bDay30Ans[qi] = oi;
  var q = r3bDay30Quiz[qi];
  if (oi === q.a) { try { if (typeof awardXp === "function") awardXp(3, "اختبار 30 يوماً"); } catch (e) {} }
  if (Object.keys(r3bDay30Ans).length === 10) {
    var correct = 0;
    r3bDay30Quiz.forEach(function (x, i) { if (r3bDay30Ans[i] === x.a) correct++; });
    if (correct >= 7) { try { if (typeof awardXp === "function") awardXp(50, "أكمل تحدي 30 يوماً"); } catch (e) {} }
  }
  renderR3b30Day();
}

/* =====================================================================
   إمكانية الوصول 139–148 — مركز واحد بمفاتيح تضيف أصنافاً للجسم
   وتُحفظ في localStorage (ea3b_a11y_*). تعريف الأصناف نفسها في styles.css
   (وكيل الأنماط). لا ننزّل أي خط خارجي.
   ===================================================================== */
function renderR3bA11y() {
  r3bResetView(); r3bLogOpen();
  function on(key) { try { return localStorage.getItem(key) === "1"; } catch (e) { return false; } }
  function tgl(key, cls, title, desc) {
    return `<div class="task-row"><div><b>${title}</b><span class="muted">${desc}</span></div>
      <input type="checkbox" ${on(key) ? "checked" : ""} onchange="r3bA11ySet('${key}','${cls}',this.checked);if('${key}'==='ea3b_a11y_srlabels'&&this.checked)r3bApplySrLabels()" aria-label="${title}"></div>`;
  }
  var time = "1";
  try { time = localStorage.getItem("ea3b_a11y_time") || "1"; } catch (e) {}
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>♿ إمكانية الوصول</h2>
    <p class="muted">اختر ما يناسبك — تُحفظ اختياراتك على جهازك وتُطبَّق فوراً في كل أقسام التطبيق.</p>
    ${tgl("ea3b_a11y_dyslexic", "dyslexic", "139 — خط صديق لعسر القراءة", "خط نظام مألوف وواضح مع تباعد أوسع بين الأسطر والحروف — بلا تنزيل خطوط خارجية.")}
    ${tgl("ea3b_a11y_contrast", "high-contrast", "140 — تباين عالٍ", "نص أوضح وحدود أقوى لقراءة أسهل.")}
    ${tgl("ea3b_a11y_bionic", "bionic", "141 — قراءة بيونية (Bionic)", "أول حرفين من كل كلمة إنجليزية بخط عريض في أقسامنا لتوجيه العين.")}
    ${tgl("ea3b_a11y_linefocus", "line-focus", "142 — مسطرة تركيز السطر", "تظليل السطر الذي تقرأه في نصوصنا الطويلة.")}
    ${tgl("ea3b_a11y_srlabels", "", "143 — تسميات قارئ الشاشة", "نضيف تسمية منطوقة (aria-label) لأزرار أقسامنا لتعمل مع قارئ الشاشة. ملاحظة صادقة: هذا يحسّن أقسامنا فقط ولا يعني شهادة TalkBack كاملة للتطبيق.")}
    ${tgl("ea3b_a11y_motion", "reduce-motion", "144 — تقليل الحركة", "إيقاف الحركات والاحتفالات المتحركة في أقسامنا.")}
    <div class="task-row"><div><b>145 — وقت إضافي في الاختبارات الموقوتة</b><span class="muted">يطبَّق على مؤقتاتنا فقط (كتابة وتحدث IELTS): 1.5x أو 2x من الوقت.</span></div>
      <div class="tabs">
        <button class="btn small ${time === "1" ? "navy" : "ghost"}" onclick="r3bA11yTimeSet(1);renderR3bA11y()">بدون</button>
        <button class="btn small ${time === "1.5" ? "navy" : "ghost"}" onclick="r3bA11yTimeSet(1.5);renderR3bA11y()">1.5x</button>
        <button class="btn small ${time === "2" ? "navy" : "ghost"}" onclick="r3bA11yTimeSet(2);renderR3bA11y()">2x</button>
      </div></div>
    ${tgl("ea3b_a11y_datasaver", "data-saver", "146 — وضع توفير البيانات", "يمنع النطق التلقائي والتحميل المسبق في أقسامنا — النطق يعمل فقط عند الضغط على زر الاستماع.")}
    ${tgl("ea3b_a11y_onehand", "one-hand", "147 — وضع اليد الواحدة", "الأزرار المهمة تنتقل لأسفل الشاشة في متناول الإبهام.")}
    ${tgl("ea3b_a11y_simple", "simple-mode", "148 — الوضع المبسط", "أزرار كبيرة وخيارات أقل، يعتمد على الصوت أكثر من القراءة.")}
    <p class="muted">تُحفظ كل الخيارات في مفاتيح ea3b_a11y_* على جهازك.</p></div>`;
  r3bAfterRender();
}

/* =====================================================================
   أدوات الأدمن 149–156
   ===================================================================== */

/* 149 — استيراد كلمات CSV (أدمن): لصق أو ملف → معاينة → درس مخصص. */
var r3bCsvRows = [];
function renderR3bCsvImport() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("استيراد كلمات CSV")) return;
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>📥 استيراد كلمات CSV</h2>
    <p class="muted">الصق قائمة (كلمة، ترجمة، مثال) أو ارفع ملف CSV — عاينها أولاً ثم احفظها كدرس مخصص. المعاينة تعمل محلياً بلا سيرفر.</p>
    <div class="admin-form">
      <label>عنوان الدرس الجديد</label>
      <input id="r3bCsvTitle" placeholder="مثال: كلمات الكمبيوتر — الجزء 1">
      <label>المسار</label>
      <select id="r3bCsvTrack"><option value="general">عام</option><option value="computer">كمبيوتر</option><option value="engineering">هندسة برمجيات</option></select>
      <label>المستوى</label>
      <select id="r3bCsvLevel"><option value="beginner">مبتدئ</option><option value="basics" selected>يعرف شوية أساسيات</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option></select>
      <label>القائمة — سطر لكل كلمة: word, translation, example</label>
      <textarea id="r3bCsvText" rows="8" dir="ltr" placeholder="keyboard, لوحة المفاتيح, I use the keyboard every day.&#10;mouse, فأرة, Click the mouse to open the file."></textarea>
      <div class="grid2">
        <button class="btn navy" onclick="r3bCsvPreview()">👁️ معاينة</button>
        <label class="btn ghost" style="text-align:center;cursor:pointer">📁 ارفع ملف CSV<input type="file" accept=".csv,text/csv,text/plain" class="hidden" onchange="r3bCsvFile(this)"></label>
      </div>
    </div>
    <div id="r3bCsvPreview"></div>
    <button class="btn green" id="r3bCsvSaveBtn" onclick="r3bCsvSave()" disabled>💾 حفظ كدرس مخصص</button></div>`;
  r3bAfterRender();
}
function r3bCsvFile(input) {
  var f = input.files && input.files[0];
  if (!f) return;
  var r = new FileReader();
  r.onload = function () {
    var ta = document.getElementById("r3bCsvText");
    if (ta) ta.value = String(r.result || "");
    r3bCsvPreview();
  };
  r.readAsText(f);
}
function r3bCsvPreview() {
  var ta = document.getElementById("r3bCsvText");
  var rows = r3bCsvParse(ta ? ta.value : "");
  r3bCsvRows = rows.filter(function (r) { return r[0]; }).map(function (r) {
    return { en: r[0] || "", ar: r[1] || "", ex: r[2] || "" };
  });
  var box = document.getElementById("r3bCsvPreview");
  var btn = document.getElementById("r3bCsvSaveBtn");
  if (!box) return;
  if (!r3bCsvRows.length) { box.innerHTML = `<p class="muted">⚠️ لم نجد أي سطر صالح — اكتب سطراً لكل كلمة بصيغة: كلمة, ترجمة, مثال</p>`; if (btn) btn.disabled = true; return; }
  box.innerHTML = `<h3>المعاينة — ${r3bCsvRows.length} كلمة</h3>` +
    r3bCsvRows.slice(0, 30).map(function (w) {
      return `<div class="task-row"><div><b dir="ltr">${esc(w.en)}</b><span class="muted">${esc(w.ar)}${w.ex ? " — " + esc(w.ex) : ""}</span></div></div>`;
    }).join("") +
    (r3bCsvRows.length > 30 ? `<p class="muted">… و${r3bCsvRows.length - 30} كلمة أخرى ستُحفظ أيضاً.</p>` : "");
  if (btn) btn.disabled = false;
}
async function r3bCsvSave() {
  var title = document.getElementById("r3bCsvTitle");
  var track = document.getElementById("r3bCsvTrack");
  var level = document.getElementById("r3bCsvLevel");
  if (!r3bCsvRows.length) { toast("✏️ اعرض المعاينة أولاً"); return; }
  if (!title || !title.value.trim()) { toast("✏️ اكتب عنوان الدرس أولاً"); return; }
  var vocab = r3bCsvRows.map(function (w) { return { en: w.en, ar: w.ar, pron: "", ex: w.ex, exAr: "" }; });
  var rec = {
    id: "x" + Date.now().toString(36),
    track: track ? track.value : "general",
    level: level ? level.value : "basics",
    title_ar: title.value.trim(),
    title_en: "",
    lecture: "",
    grammar: "",
    vocab: vocab,
    created_by: (typeof me !== "undefined" && me && me.id) ? me.id : null
  };
  var ok = await r3bInsertCustomLesson(rec);
  if (ok) {
    toast("✅ تمت إضافة الدرس «" + rec.title_ar + "» — " + vocab.length + " كلمة");
    try { if (typeof logActivity === "function") logActivity("lesson_start", "أضاف الأدمن درساً من CSV «" + rec.title_ar + "» 📥"); } catch (e) {}
    r3bCsvRows = [];
    renderR3bCsvImport();
  }
}

/* 150 — قوالب دروس جاهزة (أدمن): انسخ بنية درس واملأها بمحتوى جديد. */
var r3bTplIdx = 0;
function renderR3bTemplates() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("قوالب دروس جاهزة")) return;
  var lessons = [];
  try { if (typeof ALL_LESSONS !== "undefined" && Array.isArray(ALL_LESSONS)) lessons = ALL_LESSONS.slice(); } catch (e) {}
  if (!lessons.length) { view.innerHTML = `<div class="card">${r3bBack()}<h2>📋 قوالب دروس جاهزة</h2>${r3bEmpty("لا توجد دروس لنسخ بنيتها بعد")}</div>`; return; }
  if (r3bTplIdx >= lessons.length) r3bTplIdx = 0;
  var tpl = lessons[r3bTplIdx];
  var vocabCount = (tpl.vocab || []).length;
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>📋 قوالب دروس جاهزة</h2>
    <p class="muted">اختر درساً موجوداً لنسخ بنيته (شرح + قواعد + عدد كلمات)، ثم املأها بمحتوى جديد واحفظها كدرس مخصص.</p>
    <label>القالب (الدرس الأصلي)</label>
    <div class="admin-form"><select id="r3bTplSel" onchange="r3bTplIdx=this.selectedIndex;renderR3bTemplates()">
      ${lessons.map(function (l, i) { return `<option value="${i}" ${i === r3bTplIdx ? "selected" : ""}>${esc(l.titleAr || l.titleEn || l.id)}</option>`; }).join("")}
    </select></div>
    <div class="banner">بنية القالب: شرح «${esc((tpl.lecture || "").slice(0, 60))}…» • قواعد: ${tpl.grammar ? "موجودة" : "لا توجد"} • عدد الكلمات: ${vocabCount}</div>
    <div class="admin-form">
      <label>عنوان الدرس الجديد</label>
      <input id="r3bTplTitle" placeholder="مثال: كلمات الشبكات — الجزء 1">
      <label>الشرح الجديد (يمكنك تعديل شرح القالب)</label>
      <textarea id="r3bTplLecture" rows="3">${esc(tpl.lecture || "")}</textarea>
      <label>القواعد الجديدة</label>
      <textarea id="r3bTplGrammar" rows="2">${esc(tpl.grammar || "")}</textarea>
      <label>الكلمات الجديدة — سطر لكل كلمة: en | ar | مثال</label>
      <textarea id="r3bTplVocab" rows="8" dir="ltr" placeholder="router | موجّه | The router connects our network."></textarea>
    </div>
    <button class="btn green" onclick="r3bTplSave()">💾 حفظ كدرس مخصص</button></div>`;
  r3bAfterRender();
}
async function r3bTplSave() {
  var lessons = [];
  try { if (typeof ALL_LESSONS !== "undefined" && Array.isArray(ALL_LESSONS)) lessons = ALL_LESSONS; } catch (e) {}
  var tpl = lessons[r3bTplIdx];
  if (!tpl) return;
  var title = document.getElementById("r3bTplTitle");
  var lecture = document.getElementById("r3bTplLecture");
  var grammar = document.getElementById("r3bTplGrammar");
  var vocabTa = document.getElementById("r3bTplVocab");
  if (!title || !title.value.trim()) { toast("✏️ اكتب عنوان الدرس الجديد"); return; }
  var vocab = String(vocabTa ? vocabTa.value : "").split("\n").map(function (line) {
    var p = line.split("|").map(function (x) { return x.trim(); });
    return p[0] ? { en: p[0], ar: p[1] || "", pron: "", ex: p[2] || "", exAr: "" } : null;
  }).filter(Boolean);
  if (!vocab.length) { toast("✏️ اكتب كلمة واحدة على الأقل بصيغة: en | ar | مثال"); return; }
  var rec = {
    id: "x" + Date.now().toString(36),
    track: tpl.track || "general",
    level: tpl.level || "basics",
    title_ar: title.value.trim(),
    title_en: "",
    lecture: lecture ? lecture.value.trim() : "",
    grammar: grammar ? grammar.value.trim() : "",
    vocab: vocab,
    created_by: (typeof me !== "undefined" && me && me.id) ? me.id : null
  };
  var ok = await r3bInsertCustomLesson(rec);
  if (ok) {
    toast("✅ تم إنشاء الدرس «" + rec.title_ar + "» من قالب «" + (tpl.titleAr || "") + "»");
    try { if (typeof logActivity === "function") logActivity("lesson_start", "أنشأ الأدمن درساً من قالب «" + rec.title_ar + "» 📋"); } catch (e) {}
    renderR3bTemplates();
  }
}

/* 151 — جدولة المحتوى (أدمن): تاريخ نشر لدرس مخصص. */
async function renderR3bSchedule() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("جدولة المحتوى")) return;
  view.innerHTML = `<div class="card">${r3bBack()}<h2>📅 جدولة المحتوى</h2><p class="muted">جارٍ تحميل الدروس المخصصة…</p></div>`;
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) { lessons = []; }
  if (!lessons.length) {
    view.innerHTML = `<div class="card">${r3bBack()}<h2>📅 جدولة المحتوى</h2>${r3bEmpty("لا توجد دروس مخصصة لجدولتها بعد — أضف درساً من «استيراد CSV» أو «قوالب الدروس» أولاً")}</div>`;
    return;
  }
  var today = "";
  try { today = (typeof todayStr === "function") ? todayStr() : new Date().toISOString().slice(0, 10); } catch (e) { today = new Date().toISOString().slice(0, 10); }
  var html = `<div class="card">${r3bBack()}
    <h2>📅 جدولة المحتوى</h2>
    <p class="muted">حدد تاريخ نشر لكل درس مخصص. الدرس المجدول يظهر هنا بعلامة «مجدول» ويُخفى من قائمة الدروس حتى يحين موعده (يُطبَّق عند فتح الرئيسية). يُحفظ التاريخ على جهازك، وعلى السيرفر في عمود <span dir="ltr">custom_lessons.publish_at</span> إن وُجد.</p>`;
  lessons.forEach(function (l) {
    var d = r3bSchedDate(l.id);
    var hidden = r3bIsSchedHidden(l.id);
    html += `<div class="task-row"><div><b>${esc(l.titleAr)}</b><span class="muted">${esc(l.titleEn || "")} • ${(l.vocab || []).length} كلمة ${d ? (hidden ? "• <span class='pill'>⏳ مجدول — يُنشر " + esc(d) + "</span>" : "• <span class='pill'>✅ منشور منذ " + esc(d) + "</span>") : "• بلا جدولة (منشور الآن)"}</span></div>
      <div class="input-row"><input type="date" id="r3bSched_${esc(l.id)}" value="${esc(d)}" min="${esc(today)}">
      <button class="btn small navy" onclick="r3bSchedSave('${esc(l.id)}')">حفظ التاريخ</button>
      ${d ? `<button class="btn small ghost" onclick="r3bSchedClear('${esc(l.id)}')">إلغاء الجدولة</button>` : ""}</div></div>`;
  });
  html += `</div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
async function r3bSchedSave(id) {
  var inp = document.getElementById("r3bSched_" + id);
  var d = inp ? inp.value : "";
  if (!d) { toast("✏️ اختر التاريخ أولاً"); return; }
  try { localStorage.setItem("ea3b_scheduled_" + id, d); } catch (e) {}
  if (!r3bIsDemo()) {
    try {
      var res = await sb.from("custom_lessons").update({ publish_at: d + "T00:00:00Z" }).eq("id", id);
      if (res && res.error) throw res.error;
    } catch (e) {
      toast("⚠️ حُفظ التاريخ على جهازك فقط — عمود publish_at غير موجود على السيرفر بعد (يحتاج part10)");
    }
  }
  r3bApplyScheduleFilter();
  toast("✅ تمت جدولة الدرس ليوم " + d);
  renderR3bSchedule();
}
async function r3bSchedClear(id) {
  try { localStorage.removeItem("ea3b_scheduled_" + id); } catch (e) {}
  if (!r3bIsDemo()) {
    try { await sb.from("custom_lessons").update({ publish_at: null }).eq("id", id); } catch (e) {}
  }
  toast("تم إلغاء الجدولة — الدرس منشور الآن");
  renderR3bSchedule();
}

/* 152 — تقرير قابل للطباعة: تقرير تقدم نظيف للطباعة. */
async function renderR3bPrintReport() {
  r3bResetView(); r3bLogOpen();
  var myXp = 0, myLevel = "", doneN = 0, totalN = 0, weekXp = 0, todayXp = 0;
  try { myXp = (typeof me !== "undefined" && me && me.xp) ? me.xp : 0; } catch (e) {}
  try { myLevel = (typeof xpLevel === "function") ? xpLevel(myXp).nameAr : ""; } catch (e) {}
  try { doneN = (typeof doneLessons === "function") ? doneLessons().length : 0; } catch (e) {}
  try { totalN = (typeof totalLessons === "function") ? totalLessons() : 0; } catch (e) {}
  try { weekXp = (typeof xpThisWeek === "function") ? xpThisWeek() : 0; } catch (e) {}
  try { todayXp = (typeof xpToday === "function") ? xpToday() : 0; } catch (e) {}
  var name = "";
  try { name = (typeof me !== "undefined" && me && me.username) ? me.username : "المتعلم"; } catch (e) { name = "المتعلم"; }
  var dateStr = "";
  try { dateStr = (typeof todayStr === "function") ? todayStr() : new Date().toISOString().slice(0, 10); } catch (e) { dateStr = new Date().toISOString().slice(0, 10); }
  var html = `<div class="card">${r3bBack()}
    <h2>🖨️ تقرير التقدم القابل للطباعة</h2>
    <p class="muted">تقرير نظيف للطباعة — اضغط زر الطباعة واختر «حفظ PDF» من نافذة الطباعة إن أردت نسخة إلكترونية.</p>
    <button class="btn navy" onclick="window.print()">🖨️ طباعة / حفظ PDF</button></div>
    <div class="card print-area">
      <h2 style="text-align:center">تقرير تقدم — إنجليزي المهندسين</h2>
      <p style="text-align:center" class="muted">${esc(name)} • ${esc(dateStr)}</p>
      <div class="grid3">
        <div class="stat-box"><div class="timer-big">${myXp}</div><span class="muted">نقاط XP</span></div>
        <div class="stat-box"><div class="timer-big">${esc(myLevel)}</div><span class="muted">المستوى</span></div>
        <div class="stat-box"><div class="timer-big">${doneN}/${totalN}</div><span class="muted">دروس مكتملة</span></div>
        <div class="stat-box"><div class="timer-big">${weekXp}</div><span class="muted">نقاط هذا الأسبوع</span></div>
        <div class="stat-box"><div class="timer-big">${todayXp}</div><span class="muted">نقاط اليوم</span></div>
        <div class="stat-box"><div class="timer-big">${r3bDay30Done().length}/30</div><span class="muted">أيام تحدي 30 يوماً</span></div>
      </div>
      <p class="muted">أُعدّ هذا التقرير من بيانات التطبيق — English for Engineers.</p>`;
  if (r3bIsAdmin()) {
    html += `<h3>👥 كل الأعضاء (الأدمن فقط)</h3><p class="muted">جارٍ تحميل القائمة…</p><div id="r3bPrintBoard"></div>`;
  }
  html += `</div>`;
  view.innerHTML = html;
  if (r3bIsAdmin()) {
    try {
      var board = (typeof loadBoard === "function") ? await loadBoard(true) : [];
      var box = document.getElementById("r3bPrintBoard");
      if (box) {
        box.innerHTML = board.length ? board.map(function (u, i) {
          return `<div class="task-row"><div><b>${i + 1}. ${esc(u.username || "")}</b><span class="muted">${u.xp || 0} XP • ${((u.lessons_completed || []).length)} دروس • 🔥 ${u.streak || 0}</span></div></div>`;
        }).join("") : `<p class="muted">لا أعضاء معتمدين بعد.</p>`;
      }
    } catch (e) {}
  }
  r3bAfterRender();
}

/* 153 — سجل الحضور (أدمن): تقويم من فتح التطبيق كل يوم ومن غاب. */
async function renderR3bAttendance() {
  r3bResetView();
  if (r3bNeedAdmin("سجل الحضور")) return;
  r3bLogOpen();
  view.innerHTML = `<div class="card">${r3bBack()}<h2>📅 سجل الحضور</h2><p class="muted">جارٍ تحميل الحضور…</p></div>`;
  var users = [];
  try { users = (typeof loadBoard === "function") ? await loadBoard(true) : []; } catch (e) { users = []; }
  var days = [];
  try {
    var now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now.getTime() - i * 86400000);
      days.push(d.toISOString().slice(0, 10));
    }
  } catch (e) {}
  var opens = {};
  var serverOk = false;
  if (!r3bIsDemo()) {
    try {
      var res = await sb.from("daily_opens").select("user_id,day").gte("day", days[0]).lte("day", days[days.length - 1]);
      if (res && res.error) throw res.error;
      (res.data || []).forEach(function (r) {
        if (!opens[r.user_id]) opens[r.user_id] = {};
        opens[r.user_id][r.day] = true;
      });
      serverOk = true;
    } catch (e) { serverOk = false; }
  }
  if (!serverOk) {
    try {
      var local = JSON.parse(localStorage.getItem("ea3b_opens") || "{}");
      Object.keys(local).forEach(function (uid) {
        opens[uid] = {};
        local[uid].forEach(function (d) { opens[uid][d] = true; });
      });
    } catch (e) {}
  }
  var html = `<div class="card">${r3bBack()}
    <h2>📅 سجل الحضور — آخر 7 أيام</h2>
    <p class="muted">✅ فتح التطبيق • — غائب. ${serverOk ? "المصدر: جدول daily_opens على السيرفر." : "⚠️ جدول daily_opens غير موجود بعد (يحتاج ملف SQL part10) — يعمل الآن على جهازك فقط، ويُعرض ما سُجّل محلياً."}</p>`;
  if (!users.length) { html += r3bEmpty("لا أعضاء معتمدين بعد"); }
  else {
    html += `<div style="overflow-x:auto"><table><tr><th>العضو</th>${days.map(function (d) { return `<th>${esc(d.slice(5))}</th>`; }).join("")}<th>أيام الحضور</th></tr>`;
    users.forEach(function (u) {
      var n = 0;
      html += `<tr><td><b>${esc(u.username || "")}</b>${u.is_admin ? " 👑" : ""}</td>` +
        days.map(function (d) {
          var p = !!(opens[u.id] && opens[u.id][d]);
          if (p) n++;
          return `<td class="center">${p ? "✅" : "—"}</td>`;
        }).join("") + `<td class="center"><b>${n}/7</b></td></tr>`;
    });
    html += `</table></div>`;
  }
  html += `<button class="btn green" onclick="r3bLogOpen();toast('✅ تم تسجيل حضورك اليوم');renderR3bAttendance()">✔️ سجّل حضوري اليوم</button></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}

/* 154 — إدارة الكلمات (أدمن): تعديل/حذف/دمج الكلمات المكررة. */
async function renderR3bWordsMgmt() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("إدارة الكلمات")) return;
  view.innerHTML = `<div class="card">${r3bBack()}<h2>🔤 إدارة الكلمات</h2><p class="muted">جارٍ تحميل الكلمات…</p></div>`;
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) { lessons = []; }
  var sugg = [];
  try { if (typeof loadApprovedSuggestions === "function") sugg = await loadApprovedSuggestions() || []; } catch (e) { sugg = []; }
  var counts = {};
  lessons.forEach(function (l) {
    (l.vocab || []).forEach(function (w) {
      var k = String(w.en || "").trim().toLowerCase();
      if (k) counts[k] = (counts[k] || 0) + 1;
    });
  });
  var dups = Object.keys(counts).filter(function (k) { return counts[k] > 1; });
  var html = `<div class="card">${r3bBack()}
    <h2>🔤 إدارة الكلمات</h2>
    <p class="muted">عدّل أو احذف أي كلمة في الدروس المخصصة. الكلمات المكررة تظهر بعلامة «مكررة» — ادمجها بضغطة واحدة (تُبقي الأولى وتحذف الباقي).</p>
    ${dups.length ? `<div class="banner warn">⚠️ كلمات مكررة (${dups.length}): ${dups.map(esc).join("، ")} <button class="btn small navy" onclick="r3bWordsMergeDups()">🔀 دمج كل المكررات</button></div>` : `<p class="muted">✅ لا كلمات مكررة في الدروس المخصصة.</p>`}`;
  if (!lessons.length) html += r3bEmpty("لا توجد دروس مخصصة بعد");
  lessons.forEach(function (l) {
    html += `<h3>📚 ${esc(l.titleAr)} <span class="muted">(${(l.vocab || []).length} كلمة)</span></h3>`;
    (l.vocab || []).forEach(function (w, wi) {
      var k = String(w.en || "").trim().toLowerCase();
      var dup = counts[k] > 1;
      html += `<div class="task-row"><div style="flex:1">
        <div class="input-row"><input id="r3bW_${esc(l.id)}_${wi}_en" value="${esc(w.en || "")}" dir="ltr" style="flex:1">
        <input id="r3bW_${esc(l.id)}_${wi}_ar" value="${esc(w.ar || "")}" style="flex:1"></div>
        <input id="r3bW_${esc(l.id)}_${wi}_ex" value="${esc(w.ex || "")}" dir="ltr" placeholder="مثال (اختياري)" style="width:100%">
        ${dup ? `<span class="pill">مكررة ×${counts[k]}</span>` : ""}</div>
        <div><button class="btn small green" onclick="r3bWordSave('${esc(l.id)}',${wi})">حفظ</button>
        <button class="btn small ghost" onclick="r3bWordDelete('${esc(l.id)}',${wi})">حذف</button></div></div>`;
    });
  });
  if (sugg.length) {
    html += `<h3>💡 كلمات مقترحة ومعتمدة (${sugg.length})</h3>`;
    sugg.forEach(function (s) {
      html += `<div class="task-row"><div><b dir="ltr">${esc(s.en || "")}</b><span class="muted">${esc(s.ar || "")}${s.ex ? " — " + esc(s.ex) : ""}</span></div>
        <button class="btn small ghost" onclick="r3bSuggDelete('${esc(s.id)}')">حذف</button></div>`;
    });
  }
  html += `</div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
async function r3bWordSave(lessonId, wi) {
  var en = document.getElementById("r3bW_" + lessonId + "_" + wi + "_en");
  var ar = document.getElementById("r3bW_" + lessonId + "_" + wi + "_ar");
  var ex = document.getElementById("r3bW_" + lessonId + "_" + wi + "_ex");
  if (!en || !en.value.trim()) { toast("✏️ الكلمة الإنجليزية فارغة"); return; }
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) {}
  var raw = null;
  if (r3bIsDemo()) {
    try { raw = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]"); } catch (e) { raw = []; }
  }
  var lesson = lessons.find(function (l) { return l.id === lessonId; });
  if (!lesson || !lesson.vocab || !lesson.vocab[wi]) { toast("⚠️ لم نجد الكلمة"); return; }
  var vocab = lesson.vocab.slice();
  vocab[wi] = { en: en.value.trim(), ar: ar ? ar.value.trim() : "", pron: vocab[wi].pron || "", ex: ex ? ex.value.trim() : "", exAr: vocab[wi].exAr || "" };
  var ok = await r3bUpdateCustomLessonRaw(lessonId, vocab, raw);
  if (ok) { toast("✅ تم حفظ التعديل"); renderR3bWordsMgmt(); }
}
async function r3bWordDelete(lessonId, wi) {
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) {}
  var lesson = lessons.find(function (l) { return l.id === lessonId; });
  if (!lesson || !lesson.vocab || !lesson.vocab[wi]) return;
  var vocab = lesson.vocab.slice();
  var removed = vocab.splice(wi, 1)[0];
  var ok = await r3bUpdateCustomLessonRaw(lessonId, vocab, null);
  if (ok) { toast("تم حذف «" + (removed.en || "") + "»"); renderR3bWordsMgmt(); }
}
async function r3bUpdateCustomLessonRaw(lessonId, vocab, raw) {
  if (r3bIsDemo()) {
    try {
      var list = raw || JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]");
      var i = list.findIndex(function (r) { return r.id === lessonId; });
      if (i > -1) { list[i].vocab = vocab; localStorage.setItem("ea_custom_lessons", JSON.stringify(list)); }
    } catch (e) { return false; }
  } else {
    try {
      var res = await sb.from("custom_lessons").update({ vocab: vocab }).eq("id", lessonId);
      if (res && res.error) throw res.error;
    } catch (e) { toast("⚠️ لم يُحفظ على السيرفر: " + (e && e.message ? e.message : "")); return false; }
  }
  try { if (typeof loadCustomLessons === "function") await loadCustomLessons(); } catch (e) {}
  return true;
}
async function r3bWordsMergeDups() {
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) {}
  var seen = {};
  var merged = 0;
  var raw = null;
  if (r3bIsDemo()) { try { raw = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]"); } catch (e) { raw = []; } }
  for (var li = 0; li < lessons.length; li++) {
    var l = lessons[li];
    var vocab = (l.vocab || []).filter(function (w) {
      var k = String(w.en || "").trim().toLowerCase();
      if (!k) return true;
      if (seen[k]) { merged++; return false; }
      seen[k] = true;
      return true;
    });
    if (vocab.length !== (l.vocab || []).length) await r3bUpdateCustomLessonRaw(l.id, vocab, raw);
  }
  toast(merged ? ("🔀 تم دمج " + merged + " كلمة مكررة") : "لا توجد مكررات");
  renderR3bWordsMgmt();
}
async function r3bSuggDelete(id) {
  if (r3bIsDemo()) {
    try {
      var list = JSON.parse(localStorage.getItem("ea_sugg_approved") || "[]").filter(function (s) { return String(s.id) !== String(id); });
      localStorage.setItem("ea_sugg_approved", JSON.stringify(list));
    } catch (e) {}
  } else {
    try { await sb.from("word_suggestions").delete().eq("id", id); }
    catch (e) { toast("⚠️ تعذّر الحذف على السيرفر"); return; }
  }
  toast("تم حذف الكلمة المقترحة");
  renderR3bWordsMgmt();
}

/* 155 — موافقة جماعية (أدمن): اعتماد كل الطلبات المعلقة بضغطة واحدة. */
async function renderR3bBulkApprove() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("موافقة جماعية")) return;
  view.innerHTML = `<div class="card">${r3bBack()}<h2>✅ موافقة جماعية</h2><p class="muted">جارٍ تحميل الطلبات المعلقة…</p></div>`;
  var pending = [];
  try { if (typeof loadPending === "function") pending = await loadPending() || []; } catch (e) { pending = []; }
  var maxUsers = 10;
  try { maxUsers = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.MAX_USERS) ? APP_CONFIG.MAX_USERS : 10; } catch (e) {}
  var approvedN = 0;
  try { var b = (typeof loadBoard === "function") ? await loadBoard(true) : []; approvedN = b.length; } catch (e) {}
  var room = Math.max(0, maxUsers - approvedN);
  var html = `<div class="card">${r3bBack()}
    <h2>✅ موافقة جماعية</h2>
    <p class="muted">اعتماد كل طلبات الانضمام المعلقة بضغطة واحدة. الأعضاء المعتمدون الآن: <b>${approvedN}/${maxUsers}</b> — الأماكن المتبقية: <b>${room}</b>.</p>
    ${pending.length ? pending.map(function (u) {
      return `<div class="task-row"><div><b>${esc(u.username || "")}</b><span class="muted">${esc(u.email || "")}</span></div></div>`;
    }).join("") : `<p class="muted">✅ لا طلبات بانتظار الموافقة.</p>`}
    <button class="btn green" ${!pending.length ? "disabled" : ""} onclick="r3bBulkApproveGo()">✅ اعتماد الكل (${pending.length})</button>
    <div id="r3bBulkResult"></div>
    <p class="muted">إن امتلأت الأماكن (${maxUsers} أشخاص) يتوقف الاعتماد تلقائياً عند الحد.</p></div>`;
  view.innerHTML = html;
  r3bAfterRender();
}
async function r3bBulkApproveGo() {
  var pending = [];
  try { if (typeof loadPending === "function") pending = await loadPending() || []; } catch (e) { pending = []; }
  var maxUsers = 10;
  try { maxUsers = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.MAX_USERS) ? APP_CONFIG.MAX_USERS : 10; } catch (e) {}
  var approvedN = 0;
  try { var b = (typeof loadBoard === "function") ? await loadBoard(true) : []; approvedN = b.length; } catch (e) {}
  var done = 0;
  for (var i = 0; i < pending.length; i++) {
    if (approvedN + done >= maxUsers) break;
    try { if (typeof setApproval === "function") await setApproval(pending[i].id, true); done++; }
    catch (e) { /* تابع مع الباقين */ }
  }
  /* ملاحظة: setApproval يستدعي renderAdmin() الذي يعيد رسم العرض بلوحة
     الأدمن عند غياب #adminBox — لذلك نعيد رسم هذا القسم هنا بالنتيجة. */
  renderR3bBulkApprove();
  var box = document.getElementById("r3bBulkResult");
  toast(done ? ("✅ تم اعتماد " + done + " من " + pending.length) : "⚠️ لم يُعتمد أحد — تحقق من الأماكن المتبقية");
}

/* 156 — تصدير المحتوى (أدمن): كل الدروس المخصصة كملف JSON/CSV. */
async function renderR3bExport() {
  r3bResetView(); r3bLogOpen();
  if (r3bNeedAdmin("تصدير المحتوى")) return;
  view.innerHTML = `<div class="card">${r3bBack()}<h2>💾 تصدير المحتوى</h2><p class="muted">جارٍ تحميل الدروس المخصصة…</p></div>`;
  var lessons = [];
  try { if (typeof loadCustomLessons === "function") lessons = await loadCustomLessons() || []; } catch (e) { lessons = []; }
  var totalWords = lessons.reduce(function (n, l) { return n + ((l.vocab || []).length); }, 0);
  var dateStr = "";
  try { dateStr = (typeof todayStr === "function") ? todayStr() : new Date().toISOString().slice(0, 10); } catch (e) { dateStr = new Date().toISOString().slice(0, 10); }
  view.innerHTML = `<div class="card">${r3bBack()}
    <h2>💾 تصدير المحتوى</h2>
    <p class="muted">نسخة احتياطية من كل الدروس المخصصة: <b>${lessons.length} درساً</b> • <b>${totalWords} كلمة</b>. يعمل محلياً بلا سيرفر. احتفظ بالملف في مكان آمن.</p>
    ${lessons.length ? lessons.map(function (l) {
      return `<div class="task-row"><div><b>${esc(l.titleAr)}</b><span class="muted">${esc(l.titleEn || "")} • ${(l.vocab || []).length} كلمة</span></div></div>`;
    }).join("") : r3bEmpty("لا توجد دروس مخصصة لتصديرها بعد")}
    <div class="grid2">
      <button class="btn navy" ${!lessons.length ? "disabled" : ""} onclick="r3bExportJson('${esc(dateStr)}')">⬇️ تنزيل JSON</button>
      <button class="btn navy" ${!lessons.length ? "disabled" : ""} onclick="r3bExportCsv('${esc(dateStr)}')">⬇️ تنزيل CSV</button>
    </div></div>`;
  r3bAfterRender();
}
async function r3bExportData() {
  try { if (typeof loadCustomLessons === "function") return await loadCustomLessons() || []; } catch (e) { return []; }
}
async function r3bExportJson(dateStr) {
  var lessons = await r3bExportData();
  r3bDownload("english-for-engineers-lessons-" + dateStr + ".json", JSON.stringify(lessons, null, 2), "application/json;charset=utf-8");
  toast("✅ تم تنزيل نسخة JSON الاحتياطية");
}
async function r3bExportCsv(dateStr) {
  var lessons = await r3bExportData();
  var lines = ["lesson_title,word_en,word_ar,example"];
  lessons.forEach(function (l) {
    (l.vocab || []).forEach(function (w) {
      lines.push([r3bCsvEscape(l.titleAr), r3bCsvEscape(w.en), r3bCsvEscape(w.ar), r3bCsvEscape(w.ex || "")].join(","));
    });
  });
  r3bDownload("english-for-engineers-lessons-" + dateStr + ".csv", lines.join("\n"), "text/csv;charset=utf-8");
  toast("✅ تم تنزيل نسخة CSV الاحتياطية");
}

/* =====================================================================
   التسجيل: المسارات + أقسام الدرج + خطاف الرئيسية
   ===================================================================== */
window.EA_ROUTES = window.EA_ROUTES || {};
EA_ROUTES["r3-shadow"] = renderR3bShadow;
EA_ROUTES["r3-song"] = renderR3bSong;
EA_ROUTES["r3-karaoke"] = renderR3bKaraoke;
EA_ROUTES["r3-news-levels"] = renderR3bNews;
EA_ROUTES["r3-email"] = renderR3bEmail;
EA_ROUTES["r3-present"] = renderR3bPresent;
EA_ROUTES["r3-interview"] = renderR3bInterview;
EA_ROUTES["r3-ielts-writing"] = renderR3bIeltsWriting;
EA_ROUTES["r3-ielts-speaking"] = renderR3bIeltsSpeaking;
EA_ROUTES["r3-ielts-vocab"] = renderR3bIeltsVocab;
EA_ROUTES["r3-phrasebook"] = renderR3bPhrasebook;
EA_ROUTES["r3-30day"] = renderR3b30Day;
EA_ROUTES["r3-a11y"] = renderR3bA11y;
EA_ROUTES["r3-csv-import"] = renderR3bCsvImport;
EA_ROUTES["r3-templates"] = renderR3bTemplates;
EA_ROUTES["r3-schedule"] = renderR3bSchedule;
EA_ROUTES["r3-print-report"] = renderR3bPrintReport;
EA_ROUTES["r3-attendance"] = renderR3bAttendance;
EA_ROUTES["r3-words-mgmt"] = renderR3bWordsMgmt;
EA_ROUTES["r3-bulk-approve"] = renderR3bBulkApprove;
EA_ROUTES["r3-export"] = renderR3bExport;

window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_DRAWER_FNS.push(function () {
  /* قسم «أدوات الأدمن» لا يُرجَع إطلاقاً لغير الأدمن — العنوان نفسه مخفي،
     وليس العناصر فقط. «تقرير قابل للطباعة» تقرير شخصي (بياناتي أنا) فينتقل
     لقسم «تقاريري» الظاهر للجميع. */
  var secs = [
    { title: "إنجليزي متخصص", items: [
      { ico: "🎧", nav: "r3-shadow", name: "التظليل (Shadowing)", desc: "اسمع وأعد فوراً بنفس الإيقاع" },
      { ico: "🎵", nav: "r3-song", name: "أغنية اليوم", desc: "أكمل الكلمات الناقصة" },
      { ico: "🎤", nav: "r3-karaoke", name: "كاريوكي إنجليزي", desc: "غنِّ سطراً بسطر" },
      { ico: "📰", nav: "r3-news-levels", name: "خبر بثلاثة مستويات", desc: "نفس الخبر بثلاثة مستويات" },
      { ico: "✉️", nav: "r3-email", name: "قوالب الإيميل", desc: "إيميل محترف + فحص أدب" },
      { ico: "🎤", nav: "r3-present", name: "تدريب العرض التقديمي", desc: "افتتاحية وانتقالات وأسئلة" },
      { ico: "💼", nav: "r3-interview", name: "مقابلة عمل وهمية", desc: "أسئلة متابعة من إجابتك" },
      { ico: "✍️", nav: "r3-ielts-writing", name: "كتابة IELTS", desc: "مقال 250 كلمة بمؤقت" },
      { ico: "🗣️", nav: "r3-ielts-speaking", name: "تحدث IELTS", desc: "بطاقة + دقيقة تحضير" },
      { ico: "📇", nav: "r3-ielts-vocab", name: "مفردات IELTS", desc: "12 مجموعة بطاقات" },
      { ico: "🧳", nav: "r3-phrasebook", name: "دليل العبارات", desc: "مطار، فندق، اجتماع…" },
      { ico: "🗓️", nav: "r3-30day", name: "تحدي 30 يوماً", desc: "مهمة يومية + اختبار شامل" }
    ]},
    { title: "إمكانية الوصول", items: [
      { ico: "♿", nav: "r3-a11y", name: "إمكانية الوصول", desc: "خط أوضح، تباين، وقت إضافي…" }
    ]},
  ];
  if (r3bIsAdmin()) {
    secs.push({ title: "أدوات الأدمن", items: [
      { ico: "📥", nav: "r3-csv-import", name: "استيراد كلمات CSV", desc: "لصق أو ملف → درس جديد" },
      { ico: "📋", nav: "r3-templates", name: "قوالب دروس جاهزة", desc: "انسخ بنية درس واملأها" },
      { ico: "📅", nav: "r3-schedule", name: "جدولة المحتوى", desc: "تاريخ نشر للدرس" },
      { ico: "🖨️", nav: "r3-print-report", name: "تقرير قابل للطباعة", desc: "تقرير تقدم نظيف للطباعة" },
      { ico: "📅", nav: "r3-attendance", name: "سجل الحضور", desc: "من فتح التطبيق ومن غاب" },
      { ico: "🔤", nav: "r3-words-mgmt", name: "إدارة الكلمات", desc: "تعديل وحذف ودمج المكرر" },
      { ico: "✅", nav: "r3-bulk-approve", name: "موافقة جماعية", desc: "اعتماد كل المعلّقين" },
      { ico: "💾", nav: "r3-export", name: "تصدير المحتوى", desc: "نسخة JSON/CSV احتياطية" }
    ]});
  } else {
    secs.push({ title: "تقاريري", items: [
      { ico: "🖨️", nav: "r3-print-report", name: "تقرير قابل للطباعة", desc: "تقرير تقدم نظيف للطباعة" }
    ]});
  }
  return secs;
});

/* خطاف الرئيسية: يسجّل فتح اليوم (153) ويخفي الدروس المجدولة (151) —
   يعمل بصمت ولا يضيف أي محتوى مرئي. */
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
window.EA_HOME_HTML.push(function () {
  try { r3bLogOpen(); } catch (e) {}
  try { r3bApplyScheduleFilter(); } catch (e) {}
  return "";
});

/* تطبيق حالات إمكانية الوصول المحفوظة فور تحميل الملف. */
try { r3bApplyA11y(); } catch (e) {}
