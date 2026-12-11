// ============================================================
// English for Engineers — app4.js | الاقتراحات 1–12 + أدوات مشتركة
// وضع آمن، حفظ تلقائي، إعادة محاولة ذكية، Splash + تثبيت، جولة،
// إعادة اختبار المستوى، اسأل الأدمن، مشاركة + QR، بطاقة تقدمي، ضيف.
// كل شيء يتدهور بسلاسة بدون سيرفر. لا يمس config.js.
// ============================================================
"use strict";

/* ---------- أدوات مشتركة ---------- */
function r4Get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } }
function r4Set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }
function r4Sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function r4UserKey(base) { try { return base + "_" + (typeof me !== "undefined" && me && me.id ? me.id : "anon"); } catch (e) { return base + "_anon"; } }
function r4Download(filename, text, mime) {
  try {
    if (typeof r3bDownload === "function") { r3bDownload(filename, text, mime); return; }
    const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  } catch (e) { toast("⚠️ تعذّر التنزيل في هذا المتصفح"); }
}
function r4Empty(icon, title, hint, btnLabel, btnNav) {
  return `<div class="empty-state"><div class="big">${icon || "📭"}</div><h3>${esc(title || "لا شيء هنا بعد")}</h3><p class="muted">${esc(hint || "")}</p>${btnLabel && btnNav ? `<button class="btn" onclick="setNav('${btnNav}')">${esc(btnLabel)}</button>` : ""}</div>`;
}
function r4IsGuest() { try { return sessionStorage.getItem("ea_guest") === "1"; } catch (e) { return false; } }

/* ---------- 1 — الوضع الآمن: لا شاشة بيضاء أبداً ---------- */
let r4SafeShownAt = 0;
function r4SafeFallback(msg) {
  try {
    const now = Date.now();
    if (now - r4SafeShownAt < 3000) return;
    r4SafeShownAt = now;
    const v = document.getElementById("view");
    if (!v) return;
    v.innerHTML = `<div class="card center"><div class="big">⚠️</div><h2>حصل خطأ غير متوقع</h2><p class="muted">${esc(msg || "التطبيق واجه مشكلة — تقدّمك محفوظ على هاتفك، ولن يضيع.")}</p><button class="btn" onclick="setNav('home')">🏠 رجوع للرئيسية</button><button class="btn ghost" onclick="location.reload()">🔄 إعادة المحاولة (تحديث الصفحة)</button></div>`;
  } catch (e) { /* آخر ملاذ: لا نكسر شيئاً */ }
}
if (typeof window !== "undefined") {
  window.addEventListener("error", (e) => {
    try {
      const v = document.getElementById("view");
      if (v && !v.innerHTML.trim()) r4SafeFallback("تعذّر تحميل الصفحة — جرّب إعادة المحاولة.");
      else if (e && e.message) toast("⚠️ حصل خطأ صغير — إذا تكرر أعد تحميل الصفحة");
    } catch (err) { /* تجاهل */ }
  });
  window.addEventListener("unhandledrejection", () => {
    try { const v = document.getElementById("view"); if (v && !v.innerHTML.trim()) r4SafeFallback("تعذّر تحميل البيانات — جرّب إعادة المحاولة."); } catch (e) { /* تجاهل */ }
  });
  // كاشف الشاشة البيضاء: بعد التحميل بثوانٍ، إن بقيت الصفحة فارغة اعرض بطاقة آمنة
  window.addEventListener("load", () => {
    setTimeout(() => {
      try {
        const v = document.getElementById("view");
        const splash = document.getElementById("splash");
        if (v && !v.innerHTML.trim() && !(splash && !splash.classList.contains("hide"))) r4SafeFallback("الصفحة لم تتحمل — اضغط إعادة المحاولة.");
      } catch (e) { /* تجاهل */ }
    }, 4000);
  });
}
// تغليف نقاط الدخول: أي خطأ أثناء التنقل أو التشغيل يرجع للرئيسية بدل البياض
try {
  if (typeof setNav === "function") {
    const _setNav = setNav;
    setNav = function (n) {
      try { r4AutoSave(); } catch (e) { /* تجاهل */ }
      try {
        document.body.classList.toggle("wide-grid", ["home", "profile", "board", "games"].indexOf(n) !== -1);
        return _setNav(n);
      } catch (e) { r4SafeFallback("تعذّر فتح هذا القسم — جرّب قسماً آخر."); }
    };
  }
} catch (e) { /* تجاهل */ }
try {
  if (typeof startApp === "function") {
    const _startApp = startApp;
    startApp = async function () {
      try { return await _startApp(); } catch (e) { r4SafeFallback("تعذّر تشغيل التطبيق — اضغط إعادة المحاولة."); }
    };
  }
} catch (e) { /* تجاهل */ }
try {
  if (typeof route === "function") {
    const _route = route;
    route = function () {
      try {
        if (r4IsGuest() && (typeof me === "undefined" || !me)) { me = r4GuestUser(); r4GuestPing(); }
        return _route();
      } catch (e) { r4SafeFallback("تعذّر عرض الصفحة — جرّب الرجوع للرئيسية."); }
    };
  }
} catch (e) { /* تجاهل */ }

/* ---------- 2 — حفظ تلقائي + نسخة احتياطية ---------- */
function r4GetPrefs() {
  try {
    return {
      theme: localStorage.getItem("ea_theme") || "light",
      accent: localStorage.getItem("ea_accent") || "en-US",
      lang: localStorage.getItem("ea_lang") || "ar",
      remindHour: localStorage.getItem("ea_remind_hour") || "",
      reminders: localStorage.getItem("ea_reminders_on") || "1",
      monthGoal: parseInt(localStorage.getItem("ea_month_goal") || "500", 10) || 500
    };
  } catch (e) { return {}; }
}
function r4ApplyPrefs(p) {
  if (!p) return;
  try {
    if (p.theme) localStorage.setItem("ea_theme", p.theme);
    if (p.accent) localStorage.setItem("ea_accent", p.accent);
    if (p.lang) localStorage.setItem("ea_lang", p.lang);
    if (p.remindHour !== undefined) localStorage.setItem("ea_remind_hour", p.remindHour);
    if (p.reminders !== undefined) localStorage.setItem("ea_reminders_on", p.reminders);
    if (p.monthGoal) localStorage.setItem("ea_month_goal", String(p.monthGoal));
    if (typeof applyTheme === "function") applyTheme();
  } catch (e) { /* تجاهل */ }
}
function r4GetNotes() { return r4Get(r4UserKey("ea_notes"), []); }
function r4SaveNotes(a) { return r4Set(r4UserKey("ea_notes"), Array.isArray(a) ? a.slice(0, 200) : []); }
function r4GetMistakes() { return r4Get(r4UserKey("ea_mistakes"), []); }
function r4SaveMistakes(a) { return r4Set(r4UserKey("ea_mistakes"), Array.isArray(a) ? a.slice(0, 100) : []); }
function r4RecordMistake(entry) {
  try {
    if (!entry || !entry.correct) return;
    const list = r4GetMistakes();
    const today = (typeof todayStr === "function" ? todayStr() : new Date().toISOString().slice(0, 10));
    const same = list.find((m) => m.q === entry.q && m.correct === entry.correct);
    if (same) { same.date = today; same.times = (same.times || 1) + 1; }
    else list.unshift({ type: entry.type || "quiz", q: entry.q, correct: entry.correct, chosen: entry.chosen || "", where: entry.where || "", en: entry.en || "", date: today, times: 1 });
    r4SaveMistakes(list.slice(0, 100));
  } catch (e) { /* تجاهل */ }
}
function r4AutoSave() {
  try {
    if (typeof me === "undefined" || !me) return false;
    const data = {
      savedAt: new Date().toISOString(), me: me,
      hearts: (typeof heartsState === "function" ? heartsState() : null),
      stages: (typeof doneStages === "function" ? doneStages() : []),
      hard: (typeof getHard === "function" ? getHard() : []),
      favs: (typeof getFavs === "function" ? getFavs() : []),
      srs: (typeof getSrs === "function" ? getSrs() : {}),
      weeklog: (typeof getWeekLog === "function" ? getWeekLog() : []),
      certs: (typeof getCerts === "function" ? getCerts() : []),
      goal: (typeof getDailyGoal === "function" ? getDailyGoal() : 50),
      notes: r4GetNotes(), mistakes: r4GetMistakes(), prefs: r4GetPrefs()
    };
    return r4Set("ea_autosave_v1", data);
  } catch (e) { return false; }
}
function r4RestoreAutoSave() {
  try {
    const data = r4Get("ea_autosave_v1", null);
    if (!data || !data.me) { toast("⚠️ لا توجد نسخة تلقائية محفوظة بعد"); return; }
    if (typeof me !== "undefined" && me) {
      me.xp = data.me.xp || 0; me.streak = data.me.streak || 0;
      me.lessons_completed = data.me.lessons_completed || [];
      me.badges = data.me.badges || []; me.level = data.me.level || me.level;
    }
    if (data.hearts && typeof saveHearts === "function") saveHearts(data.hearts);
    if (data.stages && typeof saveDoneStages === "function") saveDoneStages(data.stages);
    if (data.hard && typeof saveHard === "function") saveHard(data.hard);
    if (data.favs && typeof saveFavs === "function") saveFavs(data.favs);
    if (data.srs && typeof saveSrs === "function") saveSrs(data.srs);
    if (data.weeklog) { try { localStorage.setItem((typeof weekLogKey === "function" ? weekLogKey() : "ea_weeklog"), JSON.stringify(data.weeklog)); } catch (e) {} }
    if (data.certs && typeof saveCerts === "function") saveCerts(data.certs);
    if (data.notes) r4SaveNotes(data.notes);
    if (data.mistakes) r4SaveMistakes(data.mistakes);
    if (data.prefs) r4ApplyPrefs(data.prefs);
    if (typeof persistMe === "function") persistMe();
    toast("✅ تمت الاستعادة من النسخة التلقائية (" + (data.savedAt || "").slice(0, 10) + ")");
    setNav("home");
  } catch (e) { toast("⚠️ تعذّرت الاستعادة من النسخة التلقائية"); }
}
function r4RenderAutoSave() {
  const data = r4Get("ea_autosave_v1", null);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>💾 النسخة الاحتياطية التلقائية</h2>
  <p class="muted">التطبيق يحفظ تقدمك تلقائياً على هذا الهاتف كل دقيقة وعند كل تغيير مهم — النقاط، الدروس، القلوب، الكلمات الصعبة والمحفوظة، المراجعة، الشهادات، الملاحظات والأخطاء.</p>
  ${data ? `<p>آخر حفظ تلقائي: <b>${esc((data.savedAt || "").replace("T", " ").slice(0, 16))}</b></p><p class="muted">النقاط وقتها: <b>${(data.me && data.me.xp) || 0} XP</b> • الدروس: <b>${((data.me && data.me.lessons_completed) || []).length}</b></p><button class="btn" onclick="r4RestoreAutoSave()">♻️ استعادة هذه النسخة</button>` : `<p class="muted">لا توجد نسخة تلقائية بعد — ستظهر هنا بعد أول حفظ تلقائي.</p>`}
  <button class="btn navy" onclick="exportProgress()">⬇️ تنزيل نسخة احتياطية كملف</button></div>`;
}
setInterval(() => { try { r4AutoSave(); } catch (e) {} }, 60000);
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { try { if (document.hidden) r4AutoSave(); } catch (e) {} });
  window.addEventListener("beforeunload", () => { try { r4AutoSave(); } catch (e) {} });
}

/* ---------- 3 — إعادة محاولة ذكية لحفظ Supabase ---------- */
function r4QueueSave() { try { localStorage.setItem("ea_save_pending", JSON.stringify({ at: Date.now() })); } catch (e) {} }
function r4FlushSaveQueue() {
  try {
    if (!localStorage.getItem("ea_save_pending")) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    localStorage.removeItem("ea_save_pending");
    if (typeof _r4PersistOrig === "function") _r4PersistOrig().then((ok) => { if (ok === false) r4QueueSave(); }).catch(() => r4QueueSave());
  } catch (e) { /* تجاهل */ }
}
var _r4PersistOrig = null;
try {
  if (typeof persistMe === "function") {
    _r4PersistOrig = persistMe;
    persistMe = async function () {
      if (r4IsGuest()) return true; // الضيف: حفظ محلي فقط
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const ok = await _r4PersistOrig();
          if (ok !== false) { r4FlushSaveQueue(); if (typeof r5CloudBackup === "function") { try { r5CloudBackup(); } catch (e) {} } return true; }
        } catch (e) { /* أعد المحاولة */ }
        await r4Sleep(600 * (attempt + 1));
      }
      r4QueueSave();
      toast("📶 يُحفظ عند عودة النت — تقدمك محفوظ على هاتفك ولن يضيع");
      return false;
    };
  }
} catch (e) { /* تجاهل */ }
if (typeof window !== "undefined") {
  window.addEventListener("online", () => { try { r4FlushSaveQueue(); toast("📶 عاد النت — جارٍ حفظ تقدمك على السيرفر"); } catch (e) {} });
}

/* ---------- 4 — شاشة البداية + تثبيت التطبيق ---------- */
let r4BipEvent = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    try { e.preventDefault(); } catch (err) {}
    r4BipEvent = e;
    try { document.querySelectorAll("#installBtn").forEach((b) => { b.style.display = ""; }); } catch (err) {}
  });
  window.addEventListener("appinstalled", () => {
    r4BipEvent = null;
    try { document.querySelectorAll("#installBtn").forEach((b) => { b.style.display = "none"; }); } catch (err) {}
  });
  window.addEventListener("load", () => {
    setTimeout(() => { try { const s = document.getElementById("splash"); if (s) s.classList.add("hide"); } catch (e) {} }, 800);
    setTimeout(() => { try { if (typeof me !== "undefined" && me && me.status === "approved" && !r4Get("ea_tour_done", 0)) r4ShowTour(0); } catch (e) {} }, 1500);
    // 44 — فحص نسخة جديدة من sw.js
    try {
      fetch("sw.js", { cache: "no-store" }).then((r) => r.text()).then((t) => {
        const m = t.match(/ea-v(\d+)/); if (!m) return;
        const v = "ea-v" + m[1];
        let seen = ""; try { seen = localStorage.getItem("ea_sw_seen") || ""; } catch (e) {}
        if (seen && seen !== v) r4ShowUpdateBanner(v);
        try { localStorage.setItem("ea_sw_seen", v); } catch (e) {}
      }).catch(() => {});
    } catch (e) {}
  });
}
function r4InstallApp() {
  try {
    if (!r4BipEvent) { toast("📲 من متصفح كروم: القائمة ⋮ ← «إضافة إلى الشاشة الرئيسية»"); return; }
    r4BipEvent.prompt();
    if (r4BipEvent.userChoice) r4BipEvent.userChoice.then(() => { r4BipEvent = null; }).catch(() => {});
  } catch (e) { toast("📲 جرّب من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»"); }
}
function r4ShowUpdateBanner(v) {
  try {
    if (document.getElementById("r4UpdateBanner")) return;
    const d = document.createElement("div");
    d.className = "update-banner"; d.id = "r4UpdateBanner";
    d.innerHTML = `🎉 نسخة جديدة متاحة (${esc(v)}) — حدّث التطبيق <button onclick="location.reload()">حدّث الآن</button> <button onclick="this.parentElement.remove()" style="background:none;color:#111">✕</button>`;
    document.body.appendChild(d);
  } catch (e) {}
}

/* ---------- 5 — جولة تعريفية (3 خطوات، مرة واحدة) ---------- */
const R4_TOUR_STEPS = [
  { ico: "📚", title: "ابدأ بالدرس", text: "من الرئيسية اضغط «المرحلة التالية» — كل درس 8 كلمات بشرح وتمارين ونطق." },
  { ico: "🎯", title: "تحدي اليوم", text: "50 كلمة جديدة كل يوم — أكمل التحدي لتحافظ على سلسلتك 🔥 وتجمع النقاط." },
  { ico: "👥", title: "الأصدقاء والصدارة", text: "أضف أصدقاءك بالمعرّف من الإعدادات، وشاهد نقاطهم في لوحة الصدارة — ونافسهم!" }
];
let r4TourStep = 0;
function r4ShowTour(step) {
  r4TourStep = step || 0;
  try {
    const old = document.getElementById("tourBack"); if (old) old.remove();
    const s = R4_TOUR_STEPS[r4TourStep];
    const d = document.createElement("div");
    d.className = "tour-back"; d.id = "tourBack";
    d.innerHTML = `<div class="tour-card"><div class="big">${s.ico}</div><h2>${esc(s.title)}</h2><p class="muted">${esc(s.text)}</p><p class="muted">خطوة ${r4TourStep + 1} من 3</p>${r4TourStep < 2 ? `<button class="btn" onclick="r4ShowTour(${r4TourStep + 1})">التالي ←</button>` : `<button class="btn" onclick="r4TourClose()">ابدأ التعلم 🚀</button>`}<button class="btn ghost" onclick="r4TourClose()">تخطَّ الجولة</button></div>`;
    document.body.appendChild(d);
  } catch (e) { /* تجاهل */ }
}
function r4TourClose() { try { const d = document.getElementById("tourBack"); if (d) d.remove(); r4Set("ea_tour_done", 1); } catch (e) {} }

/* ---------- 8 — إعادة اختبار المستوى بعد إكمال مستوى ---------- */
function r4StartRetest(levelId) { window.R4_RETEST = true; window.R4_RETEST_LEVEL = levelId; renderPlacement(); }
try {
  if (typeof finishPlacement === "function") {
    const _finishPlacement = finishPlacement;
    finishPlacement = function (levelId) {
      if (window.R4_RETEST && typeof me !== "undefined" && me && me.status === "approved") {
        const doneLevel = window.R4_RETEST_LEVEL || levelId;
        try { localStorage.setItem("ea_retest_" + doneLevel, "1"); } catch (e) {}
        me.level = levelId;
        window.R4_RETEST = false; window.R4_RETEST_LEVEL = null;
        if (typeof persistMe === "function") persistMe();
        toast("🎓 مستواك الجديد: " + (typeof levelOf === "function" ? levelOf(levelId).nameAr : levelId));
        setNav("home");
        return;
      }
      return _finishPlacement(levelId);
    };
  }
} catch (e) { /* تجاهل */ }

/* ---------- 9 + 30 — اسأل الأدمن / بلاغ عن خطأ في درس ---------- */
function r4ReportLesson(lessonId) { window.R4_ASK_LESSON = lessonId; setNav("r4-ask-admin"); }
function r4RenderAskAdmin() {
  const lesson = (window.R4_ASK_LESSON && typeof lessonById === "function") ? lessonById(window.R4_ASK_LESSON) : null;
  const mine = r4Get("ea_admin_questions_outbox", []);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>❓ اسأل الأدمن</h2>
  <p class="muted">سؤالك يصل للأدمن (أواب) عبر التطبيق مباشرة — بدون أي رقم هاتف.</p>
  ${lesson ? `<p>📚 عن درس: <b>${esc(lesson.titleAr)}</b></p>` : ""}
  <label>سؤالك / بلاغك</label><textarea id="r4AskText" rows="4" placeholder="اكتب سؤالك هنا..."></textarea>
  <label>النوع</label><select id="r4AskKind"><option value="question">سؤال</option><option value="report">بلاغ عن خطأ</option></select>
  <button class="btn" onclick="r4SendQuestion()">إرسال للأدمن 📩</button>
  <h3 style="margin-top:14px">أسئلتي السابقة</h3>
  ${mine.length ? mine.map((q) => `<div class="task-row"><div><b>${q.kind === "report" ? "🐛 بلاغ" : "❓ سؤال"}</b><span class="muted" style="display:block">${esc(q.question)}</span><small class="muted">${esc((q.created_at || "").slice(0, 10))}</small></div></div>`).join("") : `<p class="muted">لا أسئلة بعد — اكتب أول سؤال لك.</p>`}</div>`;
}
async function r4SendQuestion() {
  const text = ((document.getElementById("r4AskText") || {}).value || "").trim();
  if (text.length < 3) return toast("✏️ اكتب سؤالك أولاً");
  const kind = (document.getElementById("r4AskKind") || {}).value || "question";
  const lessonId = window.R4_ASK_LESSON || null;
  const row = { user_id: me.id, username: me.username, question: text, lesson_id: lessonId, kind: kind, status: "new" };
  let sent = false;
  try { if (typeof sb !== "undefined" && sb && !DEMO) { const res = await sb.from("admin_questions").insert(row); if (!res.error) sent = true; } } catch (e) {}
  if (!sent) {
    const out = r4Get("ea_admin_questions_outbox", []);
    out.unshift({ ...row, created_at: new Date().toISOString() });
    r4Set("ea_admin_questions_outbox", out.slice(0, 50));
    toast("💾 حُفظ سؤالك على الهاتف — سيصل الأدمن عند تشغيل التحديث");
  } else toast("✅ وصل سؤالك للأدمن — سيرد عليك قريباً");
  window.R4_ASK_LESSON = null;
  r4RenderAskAdmin();
}
async function r4SendAdminMsg() {
  try {
    const to = (document.getElementById("r4MsgTo") || {}).value || "";
    const body = ((document.getElementById("r4MsgBody") || {}).value || "").trim();
    if (!to) return toast("✏️ اختر العضو أولاً");
    if (body.length < 2) return toast("✏️ اكتب الرسالة أولاً");
    if (typeof sb === "undefined" || !sb || DEMO) return toast("⚠️ الرسائل الخاصة تحتاج السيرفر — شغّل part13-r4.sql أولاً");
    const res = await sb.from("admin_messages").insert({ to_user: to, from_admin: me.id, body: body, is_read: false });
    if (res.error) return toast("⚠️ لم تُرسل — تأكد أن part13-r4.sql شُغِّل: " + res.error.message);
    document.getElementById("r4MsgBody").value = "";
    toast("✅ وصلت رسالتك للعضو");
  } catch (e) { toast("⚠️ تعذّر إرسال الرسالة"); }
}
async function r4FillMyMsgs() {
  try {
    const box = document.getElementById("r4MyMsgs"); if (!box) return;
    if (typeof me === "undefined" || !me || r4IsGuest()) return;
    if (typeof sb === "undefined" || !sb || DEMO) return;
    const res = await sb.from("admin_messages").select("*").eq("to_user", me.id).eq("is_read", false).order("created_at", { ascending: false }).limit(3);
    const msgs = res.data || [];
    if (!msgs.length) return;
    box.innerHTML = msgs.map((m) => `<div class="card" style="border-color:var(--amber)"><h3>✉️ رسالة من الأدمن</h3><p>${esc(m.body)}</p><button class="btn small" onclick="r4MarkMsgsRead()">تمت القراءة ✓</button></div>`).join("");
  } catch (e) { /* تجاهل — الجدول غير موجود بعد */ }
}
async function r4MarkMsgsRead() {
  try { if (typeof sb !== "undefined" && sb && !DEMO && typeof me !== "undefined" && me) await sb.from("admin_messages").update({ is_read: true }).eq("to_user", me.id).eq("is_read", false); } catch (e) {}
  const box = document.getElementById("r4MyMsgs"); if (box) box.innerHTML = "";
}
function r4MarkAnswered(id) {
  try {
    const a = r4Get("ea_answered_qs", []);
    if (!a.includes(id)) a.push(id);
    r4Set("ea_answered_qs", a);
    if (typeof renderAdmin === "function") renderAdmin();
  } catch (e) {}
}
async function r4AdminExtrasHTML() {
  try {
    if (typeof me === "undefined" || !me || !me.is_admin) return "";
    let html = `<h3 style="margin-top:12px">💬 أسئلة الأعضاء وبلاغات الأخطاء</h3>`;
    const local = r4Get("ea_admin_questions_outbox", []);
    let server = [];
    try { if (typeof sb !== "undefined" && sb && !DEMO) { const res = await sb.from("admin_questions").select("*").order("created_at", { ascending: false }).limit(20); server = res.data || []; } } catch (e) {}
    const answered = r4Get("ea_answered_qs", []);
    const rows = [];
    server.forEach((q) => rows.push({ user: q.username, text: q.question, kind: q.kind, lesson: q.lesson_id, date: q.created_at, id: String(q.id), src: "server" }));
    local.forEach((q, i) => rows.push({ user: q.username, text: q.question, kind: q.kind, lesson: q.lesson_id, date: q.created_at, id: "local-" + i, src: "local" }));
    if (!rows.length) html += `<p class="muted">لا أسئلة أو بلاغات بعد.</p>`;
    else html += rows.map((r) => `<div class="task-row"><div><b>${esc(r.user || "?")}</b> <span class="pill">${r.kind === "report" ? "🐛 بلاغ" : "❓ سؤال"}</span>${r.lesson ? ` <span class="muted">درس: ${esc(r.lesson)}</span>` : ""}<span class="muted" style="display:block">${esc(r.text)}</span><small class="muted">${esc((r.date || "").slice(0, 10))}${r.src === "local" ? " • على هذا الهاتف" : ""}</small></div>${answered.includes(r.id) ? "<b>✅ تمت</b>" : `<button class="btn small ghost" onclick="r4MarkAnswered('${esc(r.id)}')">تمت الإجابة ✓</button>`}</div>`).join("");
    let board = [];
    try { if (typeof loadBoard === "function") board = await loadBoard(true); } catch (e) {}
    html += `<h3 style="margin-top:14px">✉️ رسالة خاصة لعضو معين</h3><p class="muted">تصل العضو في الرئيسية عند فتحه التطبيق. تحتاج جدول admin_messages (part13).</p><label>العضو</label><select id="r4MsgTo">${board.map((u) => `<option value="${esc(u.id)}">${esc(u.username)}</option>`).join("")}</select><label>الرسالة</label><textarea id="r4MsgBody" rows="3" placeholder="اكتب رسالتك الخاصة هنا..."></textarea><button class="btn" onclick="r4SendAdminMsg()">إرسال الرسالة ✉️</button>`;
    let ratings = [];
    try { if (typeof sb !== "undefined" && sb && !DEMO) { const res = await sb.from("lesson_ratings").select("lesson_id, stars"); ratings = res.data || []; } } catch (e) {}
    html += `<h3 style="margin-top:14px">⭐ تقييمات الدروس</h3>`;
    if (!ratings.length) html += `<p class="muted">لا تقييمات بعد — تظهر هنا متوسط نجوم كل درس بعد أن يقيّمها الأعضاء.</p>`;
    else {
      const agg = {};
      ratings.forEach((r) => { agg[r.lesson_id] = agg[r.lesson_id] || { sum: 0, n: 0 }; agg[r.lesson_id].sum += r.stars; agg[r.lesson_id].n++; });
      html += Object.keys(agg).map((id) => {
        const l = (typeof lessonById === "function" ? lessonById(id) : null);
        const a = agg[id];
        return `<div class="task-row"><div><b>${esc(l ? l.titleAr : id)}</b><span class="muted">متوسط التقييم</span></div><b>⭐ ${(a.sum / a.n).toFixed(1)} (${a.n})</b></div>`;
      }).join("");
    }
    return html;
  } catch (e) { return ""; }
}

/* ---------- 11 — مشاركة التطبيق + QR (مولّد QR محلي، بدون مكتبات) ---------- */
var R4_QR_ECC_LEN = [7, 10, 15, 20, 26];
var R4_QR_TOTAL_CW = [26, 44, 70, 100, 134];
var R4_QR_ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30]];
function r4qrMul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
function r4qrDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[result.length - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = r4qrMul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = r4qrMul(root, 0x02);
  }
  return result;
}
function r4qrRemainder(data, divisor) {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= r4qrMul(coef, factor); });
  }
  return result;
}
function r4qrEncode(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  let version = 0;
  for (let v = 1; v <= 5; v++) {
    const dataCW = R4_QR_TOTAL_CW[v - 1] - R4_QR_ECC_LEN[v - 1];
    if (4 + 8 + bytes.length * 8 <= dataCW * 8) { version = v; break; }
  }
  if (!version) return null;
  const dataCW = R4_QR_TOTAL_CW[version - 1] - R4_QR_ECC_LEN[version - 1];
  const bb = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1); };
  pushBits(4, 4);
  pushBits(bytes.length, 8);
  bytes.forEach((b) => pushBits(b, 8));
  const capBits = dataCW * 8;
  const term = Math.min(4, capBits - bb.length);
  for (let i = 0; i < term; i++) bb.push(0);
  while (bb.length % 8 !== 0) bb.push(0);
  const data = [];
  for (let i = 0; i < bb.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bb[i + j]; data.push(b); }
  let pad = 0xEC;
  while (data.length < dataCW) { data.push(pad); pad = pad === 0xEC ? 0x11 : 0xEC; }
  const ecc = r4qrRemainder(data, r4qrDivisor(R4_QR_ECC_LEN[version - 1]));
  return { version: version, data: data.concat(ecc) };
}
function r4qrMatrix(text) {
  const enc = r4qrEncode(text);
  if (!enc) return null;
  const ver = enc.version, size = ver * 4 + 17;
  const modules = [], isFunc = [];
  for (let y = 0; y < size; y++) { modules.push(new Array(size).fill(false)); isFunc.push(new Array(size).fill(false)); }
  const getBit = (x, i) => ((x >>> i) & 1) !== 0;
  const set = (x, y, v) => { modules[y][x] = !!v; isFunc[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= size || y >= size) continue;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      set(x, y, dist !== 2 && dist !== 4);
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const aligns = R4_QR_ALIGN[ver - 1];
  for (let i = 0; i < aligns.length; i++) for (let j = 0; j < aligns.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === aligns.length - 1) || (i === aligns.length - 1 && j === 0)) continue;
    const cx = aligns[i], cy = aligns[j];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  // معلومات التنسيق + الوحدة الداكنة — تُرسم قبل وضع البيانات
  // (حتى تُعلَّم كوحدات وظيفية ويتخطاها وضع البيانات، وإلا ابتلعت
  // بتات بيانات ثم استُبدلت بها فانزاح كل البتستريم ولم يُفك الكود)
  const bits = 0x77C4; // مستوى L، قناع 0
  for (let i = 0; i <= 5; i++) set(8, i, getBit(bits, i));
  set(8, 7, getBit(bits, 6));
  set(8, 8, getBit(bits, 7));
  set(7, 8, getBit(bits, 8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, getBit(bits, i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, getBit(bits, i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, getBit(bits, i));
  set(8, size - 8, true); // الوحدة الداكنة: الصف 4V+9، العمود 8 — سوداء دائماً
  const data = enc.data;
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunc[y][x] && bitIndex < data.length * 8) {
          modules[y][x] = getBit(data[bitIndex >>> 3], 7 - (bitIndex & 7));
          bitIndex++;
        }
      }
    }
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!isFunc[y][x] && (x + y) % 2 === 0) modules[y][x] = !modules[y][x];
  return { size: size, modules: modules, version: ver };
}
function r4DrawQR(canvasId, text) {
  const cv = document.getElementById(canvasId);
  if (!cv) return false;
  const qr = r4qrMatrix(text);
  if (!qr) return false;
  const quiet = 4, scale = Math.max(4, Math.floor(260 / (qr.size + quiet * 2)));
  cv.width = (qr.size + quiet * 2) * scale;
  cv.height = cv.width;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = "#000000";
  for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++)
    if (qr.modules[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
  return true;
}
function r4RenderShare() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📣 شارك التطبيق</h2>
  <p class="muted">ادعُ أصدقاءك ليتعلموا معك — الرابط يعمل مجاناً وبدون إعلانات.</p>
  <p dir="ltr" style="word-break:break-all"><b>${esc(APP_LINK)}</b></p>
  <button class="btn" onclick="shareApp()">📣 مشاركة عبر واتساب / النظام</button>
  <button class="btn navy" onclick="r4CopyLink()">📋 نسخ الرابط</button>
  <div class="qr-wrap"><canvas id="qrCanvas" width="260" height="260"></canvas><p class="muted">امسح الكود بكاميرا أي هاتف لفتح التطبيق</p></div>
  <div id="r4QrNote"></div></div>`;
  setTimeout(() => {
    try {
      if (!r4DrawQR("qrCanvas", APP_LINK)) { const n = document.getElementById("r4QrNote"); if (n) n.innerHTML = "<p class='muted'>تعذّر رسم كود QR — انسخ الرابط أعلاه بدلاً منه.</p>"; }
    } catch (e) { const n = document.getElementById("r4QrNote"); if (n) n.innerHTML = "<p class='muted'>تعذّر رسم كود QR — انسخ الرابط أعلاه بدلاً منه.</p>"; }
  }, 50);
}
function r4CopyLink() {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(APP_LINK).then(() => toast("📋 تم نسخ الرابط"), () => toast("الرابط: " + APP_LINK));
    else toast("الرابط: " + APP_LINK);
  } catch (e) { toast("الرابط: " + APP_LINK); }
}

/* ---------- 12 — بطاقة «شارك تقدمي» ---------- */
function r4RenderShareCard() {
  const lvl = (typeof xpLevel === "function" ? xpLevel(me.xp || 0) : { name: "", icon: "" });
  const lessons = (typeof doneLessons === "function" ? doneLessons().length : 0);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🪪 شارك تقدمي</h2>
  <div class="share-card"><div style="font-size:44px">🎓</div><h2>${esc(me.username)}</h2><p>مستواي: <b>${esc(levelOf(me.level).nameAr)}</b> • ${esc(lvl.icon || "")} ${esc(lvl.name || "")}</p>
  <div class="sc-stats"><div class="sc-stat"><b>${me.xp || 0}</b><span>نقطة XP</span></div><div class="sc-stat"><b>${me.streak || 0} 🔥</b><span>سلسلة أيام</span></div><div class="sc-stat"><b>${lessons}</b><span>دروس</span></div><div class="sc-stat"><b>${(me.badges || []).length}</b><span>أوسمة</span></div></div>
  <p style="margin-top:10px;font-size:13px;opacity:.85">ENGLISH PRIME — تعلّم • نافس • تقدّم</p></div>
  <canvas id="pcCanvas" width="900" height="560" style="display:none"></canvas>
  <button class="btn" onclick="r4DownloadProgressCard()">⬇️ تنزيل بطاقتي كصورة</button>
  <button class="btn navy" onclick="r4ShareProgressCard()">📣 مشاركة البطاقة</button></div>`;
}
function r4DrawProgressCard() {
  try {
    const c = document.getElementById("pcCanvas"); if (!c) return null;
    const x = c.getContext("2d");
    const lvl = (typeof xpLevel === "function" ? xpLevel(me.xp || 0) : { name: "" });
    x.fillStyle = "#0f172a"; x.fillRect(0, 0, 900, 560);
    x.strokeStyle = "#f59e0b"; x.lineWidth = 10; x.strokeRect(14, 14, 872, 532);
    x.fillStyle = "#f59e0b"; x.beginPath(); x.arc(450, 130, 62, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#78350f"; x.font = "900 64px Arial"; x.textAlign = "center"; x.fillText("E", 450, 152);
    x.fillStyle = "#ffffff"; x.font = "900 44px Arial"; x.fillText(me.username || "Learner", 450, 260);
    x.fillStyle = "#f59e0b"; x.font = "700 28px Arial"; x.fillText("English for Engineers", 450, 310);
    const stats = [[String(me.xp || 0) + " XP", "النقاط"], [String(me.streak || 0), "سلسلة الأيام"], [String(typeof doneLessons === "function" ? doneLessons().length : 0), "دروس مكتملة"], [String((me.badges || []).length), "أوسمة"]];
    for (let i = 0; i < 4; i++) {
      const cx = 120 + i * 220;
      x.fillStyle = "#ffffff"; x.font = "900 40px Arial"; x.fillText(stats[i][0], cx, 410);
      x.fillStyle = "#f59e0b"; x.font = "700 24px Arial"; x.fillText(stats[i][1], cx, 450);
    }
    x.fillStyle = "#94a3b8"; x.font = "400 22px Arial"; x.fillText("Level: " + (lvl.name || ""), 450, 510);
    return c;
  } catch (e) { return null; }
}
function r4DownloadProgressCard() {
  const c = r4DrawProgressCard();
  if (!c) return toast("⚠️ تعذّر رسم البطاقة في هذا المتصفح");
  try {
    c.toBlob((b) => {
      if (!b) return toast("⚠️ تعذّر إنشاء الصورة");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = "my-progress.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast("⬇️ تم تنزيل بطاقة تقدمك");
    }, "image/png");
  } catch (e) { toast("⚠️ تعذّر تنزيل البطاقة"); }
}
async function r4ShareProgressCard() {
  const c = r4DrawProgressCard();
  if (!c) return toast("⚠️ تعذّر رسم البطاقة في هذا المتصفح");
  try {
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    const file = new File([blob], "my-progress.png", { type: "image/png" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ title: "تقدمي في ENGLISH PRIME", text: "هذا تقدمي في تعلم الإنجليزية! 🎓", files: [file] });
      return;
    }
    r4DownloadProgressCard();
    toast("📋 المشاركة بالملفات غير مدعومة هنا — تم تنزيل الصورة بدلاً منها");
  } catch (e) { r4DownloadProgressCard(); }
}

/* ---------- 41 — حساب ضيف (تجربة بدون تسجيل) ---------- */
function r4GuestUser() {
  let id = "";
  try {
    id = sessionStorage.getItem("ea_guest_id") || "";
    if (!id) { id = "guest-" + Date.now(); sessionStorage.setItem("ea_guest_id", id); }
  } catch (e) { id = "guest-" + Date.now(); }
  return { id: id, username: "ضيف", email: "", level: "beginner", status: "approved", is_admin: false, xp: 0, streak: 0, lessons_completed: [], badges: [], daily_done_count: 0, speed_wins: 0, guest: true, created_at: new Date().toISOString() };
}
/* تتبع الضيوف للأدمن (ea-v18): زيارة واحدة لكل جلسة تُسجَّل في guest_visits
   (معرّف جهاز عشوائي ثابت + نوع الجهاز + الوقت — بلا أي بيانات شخصية).
   فشل صامت إن لم يُشغَّل part17 بعد أو لا اتصال. */
function r4GuestDeviceId() {
  try {
    let id = localStorage.getItem("ea_guest_device") || "";
    if (!id) { id = "g-" + Math.random().toString(36).slice(2, 8); localStorage.setItem("ea_guest_device", id); }
    return id;
  } catch (e) { return "g-unknown"; }
}
function r4GuestPing() {
  try {
    if (sessionStorage.getItem("ea_guest_pinged") === "1") return;
    sessionStorage.setItem("ea_guest_pinged", "1");
  } catch (e) {}
  try {
    if (typeof sb === "undefined" || !sb || (typeof DEMO !== "undefined" && DEMO)) return;
    const row = {
      guest_id: r4GuestDeviceId(),
      device: String(navigator.userAgent || "").slice(0, 200),
      lang: String(navigator.language || "")
    };
    const send = (geo) => {
      if (geo) row.device = (row.device + "||" + geo).slice(0, 300);
      try { sb.from("guest_visits").insert(row).then(() => {}, () => {}); } catch (e) {}
    };
    /* البلد والمدينة التقريبية من عنوان الإنترنت — بدون إذن موقع (ea-v19/v20) */
    const geoFetch = (url, pick) => new Promise((resolve) => {
      try {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
        fetch(url, ctrl ? { signal: ctrl.signal } : {})
          .then((r) => r.json())
          .then((d) => { if (timer) clearTimeout(timer); resolve(pick(d) || ""); })
          .catch(() => { if (timer) clearTimeout(timer); resolve(""); });
      } catch (e) { resolve(""); }
    });
    geoFetch("https://ipwho.is/", (d) => (d && d.success && d.country ? d.country + "|" + (d.city || "") : ""))
      .then((geo) => geo || geoFetch("https://ipapi.co/json/", (d) => (d && d.country_name ? d.country_name + "|" + (d.city || "") : "")))
      .then((geo) => send(geo || ""))
      .catch(() => send(""));
  } catch (e) { /* تجاهل */ }
}
function r4GuestLogin() {
  try { sessionStorage.setItem("ea_guest", "1"); } catch (e) {}
  me = r4GuestUser();
  r4GuestPing();
  toast("👋 أهلاً بك كضيف — جرّب الدروس، وأنشئ حساباً لحفظ تقدمك");
  setNav("home");
}
function r4GuestToSignup() {
  try { sessionStorage.removeItem("ea_guest"); sessionStorage.removeItem("ea_guest_id"); } catch (e) {}
  me = null;
  renderAuth();
}
try {
  if (typeof signOut === "function") {
    const _signOut = signOut;
    signOut = function () {
      if (r4IsGuest()) {
        try { sessionStorage.removeItem("ea_guest"); sessionStorage.removeItem("ea_guest_id"); } catch (e) {}
        me = null; renderAuth(); return;
      }
      return _signOut();
    };
  }
} catch (e) { /* تجاهل */ }
try {
  if (typeof logActivity === "function") {
    const _logActivity = logActivity;
    logActivity = async function (kind, text) { if (r4IsGuest()) return; return _logActivity(kind, text); };
  }
} catch (e) { /* تجاهل */ }

/* ---------- 42 — احذف حسابي وامسح بياناتي ---------- */
async function r4DeleteAccount() {
  try {
    if (!confirm("⚠️ سيمسح هذا كل بياناتك المحلية (النقاط، الدروس، الكلمات) — هل أنت متأكد؟")) return;
    if (!confirm("تأكيد أخير: حذف الحساب نهائي — لا يمكن التراجع. متابعة؟")) return;
    try { if (typeof sb !== "undefined" && sb && !DEMO && typeof me !== "undefined" && me && !r4IsGuest()) await sb.from("profiles").delete().eq("id", me.id); } catch (e) {}
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("ea_") === 0) keys.push(k); }
      keys.forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch (e) {}
    toast("🗑️ تم مسح بياناتك — لحذف حساب الدخول نهائياً من السيرفر أخبر الأدمن");
    setTimeout(() => location.reload(), 1200);
  } catch (e) { toast("⚠️ تعذّر حذف الحساب"); }
}

/* ---------- 16 — تسجيل الأخطاء تلقائياً (تُعرض في صفحة «راجع أخطائي») ---------- */
function r4WrapAnswer(fnName, getQ, where) {
  try {
    if (typeof window[fnName] !== "function") return;
    const orig = window[fnName];
    window[fnName] = async function (btn, chosen) {
      let q = null;
      try { q = getQ(); } catch (e) {}
      const r = await orig.apply(this, arguments);
      try {
        if (q && q.answer !== undefined && chosen !== q.answer) {
          r4RecordMistake({ type: "quiz", q: String(q.prompt || "").replace(/<[^>]+>/g, " ").trim(), correct: String(q.answer), chosen: String(chosen), where: where, en: "" });
        }
      } catch (e) {}
      return r;
    };
  } catch (e) { /* تجاهل */ }
}
r4WrapAnswer("answerQuiz", () => (typeof lessonState !== "undefined" && lessonState ? lessonState.questions[lessonState.qi] : null), "تمارين الدرس");
r4WrapAnswer("answerWeeklyTest", () => (typeof weeklyTestState !== "undefined" && weeklyTestState ? weeklyTestState.questions[weeklyTestState.qi] : null), "اختبار الأسبوع");
r4WrapAnswer("answerMonthlyExam", () => (typeof monthlyExamState !== "undefined" && monthlyExamState ? monthlyExamState.questions[monthlyExamState.qi] : null), "الامتحان الشهري");
r4WrapAnswer("answerExam", () => (typeof examState !== "undefined" && examState ? examState.questions[examState.qi] : null), "وضع الامتحان");
r4WrapAnswer("answerPlacement", () => (typeof placementState !== "undefined" && placementState ? placementState.questions[placementState.qi] : null), "اختبار تحديد المستوى");
r4WrapAnswer("answerTimed", () => (typeof gameState !== "undefined" && gameState ? gameState.q : null), "تحدي السرعة");
try {
  if (typeof srsMark === "function") {
    const _srsMark = srsMark;
    srsMark = function (en, ok) {
      try {
        if (ok === false) {
          let ar = "";
          try { const w = (typeof findWord === "function" ? findWord(en) : null); if (w) ar = w.ar || ""; } catch (e) {}
          r4RecordMistake({ type: "word", q: "ما معنى كلمة \"" + en + "\"؟", correct: ar || en, chosen: "", where: "مراجعة الكلمات الصعبة", en: en });
        }
      } catch (e) {}
      return _srsMark(en, ok);
    };
  }
} catch (e) { /* تجاهل */ }

/* ---------- أقسام الدرج + المسارات + خطافات الرئيسية ---------- */
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_DRAWER_FNS.push(function () {
  return [
    { title: "مشاركة وتقدم", items: [
      { ico: "📣", nav: "r4-share", name: "شارك التطبيق", desc: "رابط + كود QR" },
      { ico: "🪪", nav: "r4-share-card", name: "شارك تقدمي", desc: "بطاقة نقاطك كصورة" },
      { ico: "💾", nav: "r4-autosave", name: "النسخة التلقائية", desc: "حفظ كل دقيقة + استعادة" }
    ]},
    { title: "الدعم", items: [
      { ico: "❓", nav: "r4-ask-admin", name: "اسأل الأدمن", desc: "سؤال أو بلاغ عن خطأ" }
    ]}
  ];
});
window.EA_ROUTES = window.EA_ROUTES || {};
EA_ROUTES["r4-share"] = r4RenderShare;
EA_ROUTES["r4-share-card"] = r4RenderShareCard;
EA_ROUTES["r4-autosave"] = r4RenderAutoSave;
EA_ROUTES["r4-ask-admin"] = r4RenderAskAdmin;
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
window.EA_HOME_HTML.push(function () {
  try {
    let html = "";
    if (r4IsGuest()) html += `<div class="card" style="border-color:var(--amber)"><h3>👋 أنت تتصفح كضيف</h3><p class="muted">تقدّمك محفوظ على هذا الهاتف فقط. أنشئ حساباً لحفظه ومزامنته والمنافسة مع أصدقائك.</p><button class="btn" onclick="r4GuestToSignup()">أنشئ حساباً 🎓</button></div>`;
    try {
      const done = (typeof doneLessons === "function" ? doneLessons() : []);
      const completed = LEVELS.filter((lv) => {
        const ls = ALL_LESSONS.filter((l) => l.level === lv.id);
        return ls.length && ls.every((l) => done.includes(l.id));
      });
      const pending = completed.find((lv) => { try { return !localStorage.getItem("ea_retest_" + lv.id); } catch (e) { return false; } });
      if (pending) html += `<div class="card" style="border-color:var(--amber)"><h3>🎓 أكملت مستوى «${esc(pending.nameAr)}»!</h3><p class="muted">اختبر نفسك الآن باختبار تحديد مستوى قصير (10 أسئلة مع استماع) لتحديث مستواك.</p><button class="btn" onclick="r4StartRetest('${pending.id}')">🎯 إعادة اختبار المستوى</button></div>`;
    } catch (e) { /* تجاهل */ }
    html += `<div id="r4MyMsgs"></div>`;
    setTimeout(() => { try { r4FillMyMsgs(); } catch (e) {} }, 300);
    return html;
  } catch (e) { return ""; }
});
