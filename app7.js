// ============================================================
// English for Engineers — app7.js | الاقتراحات 49–58
// واجهة إنجليزية كاملة + أفضل وقت + أهداف شهرية + درس مشترك +
// سجل استماع + سباق قواعد + تقييم بالنجوم + إعادة تعيين التقدم +
// الأكثر طلباً + تذكير قبل النوم. محلي أولاً.
// ============================================================
"use strict";
const R7_VERSION = "ea-v5";

/* ---------- 49 — واجهة إنجليزية كاملة (تبديل عربي/إنجليزي) ---------- */
const R7_I18N = {
  "الرئيسية": "Home", "الدروس": "Lessons", "التحدي": "Challenge", "الأصدقاء": "Friends", "لوحتي": "Board",
  "الملف الشخصي": "Profile", "الإعدادات": "Settings", "الأدمن": "Admin",
  "أهلاً": "Welcome", "أهلاً بك": "Welcome",
  "درس اليوم": "Today's lesson", "تحدي اليوم": "Today's challenge", "أصدقائي": "My friends",
  "لوحة الصدارة": "Leaderboard", "تعلّم": "Learn", "ألعاب": "Games", "أدوات": "Tools",
  "ابحث عن كلمة": "Search a word", "كلماتي الصعبة": "My difficult words",
  "كلماتي المحفوظة": "My saved words", "شهاداتي": "My certificates",
  "تقرير أسبوعي": "Weekly report", "كلمة اليوم": "Word of the day",
  "تذكير يومي": "Daily reminder", "الوضع الليلي": "Dark mode",
  "تسجيل الخروج": "Sign out", "الدخول": "Sign in", "إنشاء حساب": "Create account",
  "البريد الإلكتروني": "Email", "كلمة المرور": "Password", "الاسم": "Name",
  "مستواي": "My level", "نقاطي": "My points", "سلسلتي": "My streak",
  "ابدأ الدرس": "Start lesson", "أكمل الدرس": "Complete lesson",
  "رجوع": "Back", "حفظ": "Save", "إلغاء": "Cancel", "إغلاق": "Close",
  "إنجليزي المهندسين": "English for Engineers",
  "تعلم الإنجليزية خطوة خطوة": "Learn English step by step",
  "أكمل من وين وقفت": "Continue where you left off",
  "مراجعة اليوم": "Today's review", "ابدأ المراجعة": "Start review",
  "الاختبار": "Test", "امتحان": "Exam", "قاموسي": "My dictionary",
  "ملاحظاتي": "My notes", "أخطائي": "My mistakes",
  "شارك التطبيق": "Share the app", "شارك تقدمي": "Share my progress",
  "اسأل الأدمن": "Ask the admin", "عن التطبيق": "About the app",
  "تقاريري": "My reports", "مشاركة وتقدم": "Sharing & progress",
  "الدعم": "Support", "تعلّم بطرق جديدة": "Learn in new ways",
  "قصص ومجتمع": "Stories & community", "تقارير وأدوات": "Reports & tools",
  "أدوات الأدمن": "Admin tools", "الأدمن": "Admin",
  "قناة الفيديو": "Video channel", "دردشة المجموعة": "Group chat",
  "تحدي الأصدقاء": "Friends challenge", "دوري أسبوعي": "Weekly league",
  "غرفة صوتية": "Voice room", "لحظات": "Moments", "المنتدى": "Forum",
  "نقاشات الدروس": "Lesson discussions", "مراجعة الأقران": "Peer reviews",
  "إعلانات": "Announcements", "اقترح كلمة": "Suggest a word",
  "نسخة احتياطية": "Backup", "استعادة": "Restore",
  "تحديث": "Update", "جولة تعريفية": "Tour",
  "صباح الخير": "Good morning", "مساء الخير": "Good evening",
  "واصل التعلم": "Keep learning", "أنت رائع": "You are great",
  "دروس هذا الأسبوع": "This week's lessons", "هدفك اليومي": "Your daily goal",
  "هدفك الأسبوعي": "Your weekly goal", "مهمة الأسبوع": "Weekly task",
  "أكملت": "You completed", "درس": "lesson", "دروس": "lessons",
  "نقطة": "point", "نقاط": "points", "يوم": "day", "أيام": "days",
  "أسبوع": "week", "شهر": "month", "سنة": "year",
  "مبتدئ": "Beginner", "أساسيات": "Basics", "متوسط": "Intermediate", "متقدم": "Advanced",
  "هندسة البرمجيات": "Software Engineering", "تقنية المعلومات": "Information Technology",
  "مصطلحات البرمجة": "Programming Terms", "الاستماع والنطق الصحيح": "Listening & Pronunciation"
};
function r7GetLang() { try { return localStorage.getItem("ea_lang") || "ar"; } catch (e) { return "ar"; } }
function r7SetLang(v) { try { localStorage.setItem("ea_lang", v); } catch (e) {} }
function r7IsEn() { return r7GetLang() === "en"; }
function r7t(s) {
  if (!r7IsEn() || !s) return s;
  if (R7_I18N[s]) return R7_I18N[s];
  return s;
}
function r7ToggleLang() {
  r7SetLang(r7IsEn() ? "ar" : "en");
  try { document.documentElement.lang = r7IsEn() ? "en" : "ar"; document.documentElement.dir = r7IsEn() ? "ltr" : "rtl"; } catch (e) {}
  try { route(); } catch (e) { try { location.reload(); } catch (err) {} }
  toast(r7IsEn() ? "English interface 🇬🇧" : "الواجهة بالعربية 🇸🇦");
}
function r7ApplyLangDir() {
  try {
    document.documentElement.lang = r7IsEn() ? "en" : "ar";
    document.documentElement.dir = r7IsEn() ? "ltr" : "rtl";
  } catch (e) {}
}
function r7EscapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function r7TranslateHTML(html) {
  if (!r7IsEn() || typeof html !== "string") return html;
  let out = html;
  const keys = Object.keys(R7_I18N).sort((a, b) => b.length - a.length);
  keys.forEach((k) => {
    try { out = out.replace(new RegExp("(?<![\\u0600-\\u06FF])" + r7EscapeReg(k) + "(?![\\u0600-\\u06FF])", "g"), R7_I18N[k]); } catch (e) {}
  });
  return out;
}
/* ترجمة نصوص العرض (#view) عبر عقد النصوص فقط — تحافظ على المستمعين
   (addEventListener) ولا تلمس السمات أو أكواد onclick. */
function r7TranslateView() {
  if (!r7IsEn()) return;
  try {
    const root = document.getElementById("view");
    if (!root || !document.createTreeWalker) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach((tn) => {
      const p = tn.parentElement;
      if (!p) return;
      if (p.closest("script, style, textarea, input, select")) return;
      if (p.getAttribute && p.getAttribute("dir") === "ltr") return;
      const t = tn.nodeValue;
      if (!t || !/[\u0600-\u06FF]/.test(t)) return;
      const nt = r7TranslateHTML(t);
      if (nt !== t) tn.nodeValue = nt;
    });
    root.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      const ph = el.getAttribute("placeholder");
      if (ph && /[\u0600-\u06FF]/.test(ph)) el.setAttribute("placeholder", r7TranslateHTML(ph));
    });
  } catch (e) {}
}
/* ترجمة عناوين وأسماء أقسام الدرج + تسميات التنقل السفلي */
if (typeof EA_DRAWER_FNS !== "undefined" && !window.__r7DrawerWrapped) {
  window.__r7DrawerWrapped = true;
  const origDrawerSections = drawerSections;
  window.drawerSections = function () {
    const secs = origDrawerSections();
    if (!r7IsEn()) return secs;
    return secs.map((s) => ({
      title: r7t(s.title),
      items: (s.items || []).map((it) => ({ ...it, name: r7TranslateHTML(it.name || ""), desc: r7TranslateHTML(it.desc || "") }))
    }));
  };
}
function r7TranslateNavLabels() {
  try {
    document.querySelectorAll(".nav-label").forEach((el) => {
      if (!el.dataset.ar) el.dataset.ar = el.textContent;
      const ar = (el.dataset.ar || "").trim();
      el.textContent = r7IsEn() ? (R7_I18N[ar] || ar) : ar;
    });
    const tag = document.querySelector(".app-tag");
    if (tag) {
      if (!tag.dataset.ar) tag.dataset.ar = tag.textContent;
      tag.textContent = r7IsEn() ? "Learn English step by step" : tag.dataset.ar;
    }
    const langBtn = document.getElementById("langBtn");
    if (langBtn) langBtn.textContent = r7IsEn() ? "ع" : "🌐";
  } catch (e) {}
}

/* ---------- 50 + 53 — أفضل وقت للتعلم + سجل الاستماع (في الملف الشخصي) ---------- */
function r7ProfileExtrasHTML() {
  let bestHour = "";
  try {
    const hours = r4Get("ea_open_hours", []);
    if (hours.length) {
      const counts = {};
      hours.forEach((h) => { counts[h] = (counts[h] || 0) + 1; });
      let top = null, topN = 0;
      Object.keys(counts).forEach((h) => { if (counts[h] > topN) { topN = counts[h]; top = h; } });
      if (top !== null) bestHour = `<div class="task-row"><div>⏰ <b>أفضل وقت تتعلم فيه:</b> الساعة ${top}:00 <small class="muted">(${topN} مرة من آخر ${hours.length} فتحة)</small></div></div>`;
    }
  } catch (e) {}
  let listenMin = 0;
  try { listenMin = parseFloat(localStorage.getItem("ea_listen_min") || "0") || 0; } catch (e) {}
  const listen = `<div class="task-row"><div>🎧 <b>سجل الاستماع:</b> ${Math.floor(listenMin)} دقيقة استماع إجمالاً <small class="muted">(من النطق والسرد داخل التطبيق)</small></div></div>`;
  return `<div class="card"><h3>📊 إحصائياتك الشخصية</h3>${bestHour || `<p class="muted">⏰ أفضل وقت للتعلم يظهر بعد عدة أيام من الاستخدام.</p>`}${listen}</div>`;
}
/* 53 — عدّاد دقائق الاستماع: كل نطق يضيف كلماته/150 دقيقة */
if (typeof speak === "function" && !window.__r7SpeakWrapped) {
  window.__r7SpeakWrapped = true;
  const _r7Speak = speak;
  window.speak = function (text, lang) {
    try {
      const words = String(text || "").split(/\s+/).filter(Boolean).length;
      const prev = parseFloat(localStorage.getItem("ea_listen_min") || "0") || 0;
      localStorage.setItem("ea_listen_min", String(prev + words / 150));
    } catch (e) {}
    return _r7Speak(text, lang);
  };
}

/* ---------- 51 — أهدافي الشهرية (حلقة تقدم في الرئيسية) ---------- */
function r7MonthKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }
function r7MonthXp() {
  const key = r7MonthKey();
  let sum = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf("ea_xp_today_" + key) === 0) sum += parseInt(localStorage.getItem(k) || "0", 10) || 0;
    }
  } catch (e) {}
  return sum;
}
function r7MonthGoalHTML() {
  const goal = r4Get("ea_month_goal", 0) || 0;
  const xp = r7MonthXp();
  const pct = goal > 0 ? Math.min(100, Math.round((xp / goal) * 100)) : 0;
  const C = 2 * Math.PI * 26;
  const ring = `<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--border)" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(pct / 100) * C} ${C}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="var(--text)">${pct}%</text></svg>`;
  return `<div class="card"><div style="display:flex;align-items:center;gap:12px">${ring}<div><b>🎯 هدفي الشهري (${r7MonthKey()})</b><p class="muted">${goal > 0 ? `${xp} / ${goal} نقطة هذا الشهر` : "لم تحدد هدفاً شهرياً بعد — حدده من هنا:"}</p></div></div>
  <div class="input-row"><input id="r7MonthGoalInput" type="number" min="100" max="10000" step="100" placeholder="مثال: 1500" value="${goal || ""}"><button class="btn small" onclick="r7SaveMonthGoal()">حفظ الهدف 🎯</button></div></div>`;
}
function r7SaveMonthGoal() {
  const v = parseInt(((document.getElementById("r7MonthGoalInput") || {}).value || "0"), 10);
  if (!v || v < 100) { toast("اكتب هدفاً من 100 نقطة فأكثر."); return; }
  r4Set("ea_month_goal", v);
  toast("حُفظ هدفك الشهري: " + v + " نقطة 🎯");
  try { route(); } catch (e) {}
}

/* ---------- 52 — درس مشترك مع صديق ---------- */
function r7StartJoint(friendId) {
  try { sessionStorage.setItem("r7_joint_friend", friendId); } catch (e) {}
  setNav("r7-joint");
}
async function r7RenderJoint() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🤝 درس مشترك مع صديق</h2><p class="muted">اختار صديقاً ودرساً — تتقدمان فيه معاً، ويرى كل منكما تقدم الآخر.</p>
  <div id="r7JointBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  const box = document.getElementById("r7JointBox");
  let friends = [];
  try { const fr = await loadFriends(); friends = (fr && fr.accepted) || []; } catch (e) {}
  let board = [];
  try { board = await loadBoard(); } catch (e) {}
  const preId = (() => { try { return sessionStorage.getItem("r7_joint_friend") || ""; } catch (e) { return ""; } })();
  const saved = r4Get("ea_joint_v1", null);
  const lessons = allLessons();
  box.innerHTML = `
  ${saved ? `<div class="card accent"><b>الدرس المشترك الحالي:</b> ${esc(saved.lessonTitle)} مع ${esc(saved.friendName)}<p class="muted">تقدمك: ${saved.myDone ? "✅ أكملت الدرس" : "⏳ لم تكمله بعد"} • تقدم صديقك: ${saved.friendDone ? "✅ أكمله" : "⏳ لم يكمله بعد"}</p><button class="btn small" onclick="openLesson('${esc(saved.lessonId)}')">افتح الدرس 📖</button> <button class="btn small ghost" onclick="r7JointCancel()">إلغاء الدرس المشترك ✕</button></div>` : ""}
  <label>الصديق</label><select id="r7JointFriend">${friends.map((f) => `<option value="${esc(f.id || f.username)}" ${String(f.id) === preId || f.username === preId ? "selected" : ""}>${esc(f.username || f.id)}</option>`).join("") || `<option value="">لا أصدقاء مقبولين بعد</option>`}</select>
  <label>الدرس</label><select id="r7JointLesson">${lessons.map((l) => `<option value="${esc(l.id)}">${esc(l.titleAr)} — ${esc(l.titleEn)}</option>`).join("")}</select>
  <button class="btn" onclick="r7JointSave()">ابدأ الدرس المشترك 🤝</button>
  <p class="muted">ملاحظة: تقدم صديقك يُقرأ من لوحة الصدارة عند فتح الصفحة — إن لم يظهر بعد، فصديقك لم يكمل الدرس بعد.</p>`;
  if (saved) {
    try {
      const f = board.find((p) => p.id === saved.friendId || p.username === saved.friendName);
      if (f) {
        const friendDone = (f.lessons_completed || []).includes(saved.lessonId);
        const myDone = doneLessons().includes(saved.lessonId);
        if (friendDone !== saved.friendDone || myDone !== saved.myDone) {
          r4Set("ea_joint_v1", { ...saved, friendDone, myDone });
          r7RenderJoint();
        }
      }
    } catch (e) {}
  }
}
function r7JointSave() {
  const friendSel = document.getElementById("r7JointFriend");
  const lessonSel = document.getElementById("r7JointLesson");
  if (!friendSel || !friendSel.value) { toast("أضف صديقاً أولاً."); return; }
  const lesson = lessonById(lessonSel.value);
  const friendName = friendSel.options[friendSel.selectedIndex].text;
  r4Set("ea_joint_v1", { friendId: friendSel.value, friendName, lessonId: lesson.id, lessonTitle: lesson.titleAr, myDone: doneLessons().includes(lesson.id), friendDone: false, date: todayStr() });
  toast("بدأ الدرس المشترك مع " + friendName + " 🤝");
  r7RenderJoint();
}
function r7JointCancel() {
  if (!confirm("إلغاء الدرس المشترك الحالي؟")) return;
  try { localStorage.removeItem("ea_joint_v1"); } catch (e) {}
  r7RenderJoint();
}

/* ---------- 54 — سباق القواعد (60 ثانية) ---------- */
const R7_RACE_BANK = [
  { q: "Choose the correct sentence:", options: ["He go to school every day.", "He goes to school every day.", "He going to school every day."], answer: "He goes to school every day." },
  { q: "Choose the correct sentence:", options: ["I am agree with you.", "I agree with you.", "I agreeing with you."], answer: "I agree with you." },
  { q: "Choose the correct word: She ___ a teacher.", options: ["is", "are", "am"], answer: "is" },
  { q: "Choose the correct word: They ___ playing now.", options: ["is", "are", "am"], answer: "are" },
  { q: "Choose the correct sentence:", options: ["I have 20 years.", "I am 20 years old.", "I am 20 years."], answer: "I am 20 years old." },
  { q: "Choose the correct word: This is ___ book.", options: ["a", "an", "the"], answer: "a" },
  { q: "Choose the correct word: ___ apple a day keeps the doctor away.", options: ["A", "An", "The"], answer: "An" },
  { q: "Choose the correct sentence:", options: ["She don't like tea.", "She doesn't like tea.", "She not like tea."], answer: "She doesn't like tea." },
  { q: "Choose the correct word: I ___ to school yesterday.", options: ["go", "went", "goes"], answer: "went" },
  { q: "Choose the correct word: We ___ finished our homework.", options: ["has", "have", "is"], answer: "have" },
  { q: "Choose the correct sentence:", options: ["There is many people here.", "There are many people here.", "There are much people here."], answer: "There are many people here." },
  { q: "Choose the correct word: This book is ___ than that one.", options: ["more good", "better", "best"], answer: "better" },
  { q: "Choose the correct word: I have lived here ___ 2020.", options: ["for", "since", "from"], answer: "since" },
  { q: "Choose the correct word: I have lived here ___ five years.", options: ["since", "for", "from"], answer: "for" },
  { q: "Choose the correct sentence:", options: ["Can you to help me?", "Can you help me?", "You can to help me?"], answer: "Can you help me?" },
  { q: "Choose the correct word: The children ___ in the garden now.", options: ["is playing", "are playing", "plays"], answer: "are playing" },
  { q: "Choose the correct sentence:", options: ["I didn't went to work.", "I didn't go to work.", "I don't went to work."], answer: "I didn't go to work." },
  { q: "Choose the correct word: ___ you like coffee?", options: ["Does", "Do", "Is"], answer: "Do" },
  { q: "Choose the correct word: ___ she speak English?", options: ["Do", "Does", "Is"], answer: "Does" },
  { q: "Choose the correct sentence:", options: ["Let's to go now.", "Let's go now.", "Let's going now."], answer: "Let's go now." }
];
let r7Race = null;
function r7RenderRace() {
  const best = r4Get("ea_grammar_race_best", 0) || 0;
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🏁 سباق القواعد — 60 ثانية</h2><p class="muted">أكبر عدد من إجابات القواعد الصحيحة في دقيقة واحدة. أفضل نتيجة محفوظة: <b>${best}</b></p>
  <button class="btn" onclick="r7RaceStart()">ابدأ السباق 🏁</button>
  <div id="r7RaceBox"></div></div>`;
}
function r7RaceStart() {
  r7Race = { qs: shuffle(R7_RACE_BANK.slice(), rng(Date.now() % 100000)), i: 0, correct: 0, timeLeft: 60, timer: null };
  r7Race.timer = setInterval(() => {
    r7Race.timeLeft--;
    const t = document.getElementById("r7RaceTimer");
    if (t) t.textContent = "⏱️ " + r7Race.timeLeft + " ثانية";
    if (r7Race.timeLeft <= 0) r7RaceEnd();
  }, 1000);
  r7RaceShow();
}
function r7RaceShow() {
  const box = document.getElementById("r7RaceBox");
  if (!box || !r7Race) return;
  if (r7Race.i >= r7Race.qs.length) { r7Race.i = 0; r7Race.qs = shuffle(R7_RACE_BANK.slice(), rng(Date.now() % 100000)); }
  const q = r7Race.qs[r7Race.i];
  box.innerHTML = `<p><b id="r7RaceTimer">⏱️ ${r7Race.timeLeft} ثانية</b> • صحيح: ${r7Race.correct}</p>
  <h3>${esc(q.q)}</h3>
  ${q.options.map((o) => `<button class="btn block" style="text-align:left" onclick="r7RaceAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}
  <div id="r7RaceFeed"></div>`;
}
function r7RaceAnswer(btn, chosen) {
  const q = r7Race.qs[r7Race.i];
  const feed = document.getElementById("r7RaceFeed");
  btn.parentElement.querySelectorAll("button").forEach((b) => { b.disabled = true; });
  if (chosen === q.answer) { r7Race.correct++; btn.style.background = "var(--good)"; if (feed) feed.innerHTML = `<p style="color:var(--good);font-weight:800">✅ صحيح!</p>`; }
  else { btn.style.background = "var(--bad)"; if (feed) feed.innerHTML = `<p style="color:var(--bad);font-weight:800">❌ الصحيح: <b>${esc(q.answer)}</b></p>`; }
  setTimeout(() => { r7Race.i++; r7RaceShow(); }, 700);
}
function r7RaceEnd() {
  if (!r7Race) return;
  clearInterval(r7Race.timer);
  const best = r4Get("ea_grammar_race_best", 0) || 0;
  const score = r7Race.correct;
  const isBest = score > best;
  if (isBest) r4Set("ea_grammar_race_best", score);
  const box = document.getElementById("r7RaceBox");
  if (box) box.innerHTML = `<div class="center"><div class="big">${isBest ? "🏆" : "🏁"}</div><h2>انتهى السباق: ${score} إجابة صحيحة</h2><p class="muted">${isBest ? "🎉 رقم قياسي جديد! أفضل نتيجة سابقة: " + best : "أفضل نتيجة لك: " + best}</p><button class="btn" onclick="r7RaceStart()">العب مجدداً 🏁</button></div>`;
  r7Race = null;
}

/* ---------- 55 — قيّم الدرس بالنجوم ---------- */
function r7RateLessonHTML(lessonId) {
  const mine = (r4Get("ea_ratings", {}) || {})[lessonId] || 0;
  return `<div class="card"><b>⭐ قيّم هذا الدرس</b><p class="muted">رأيك يصل للأدمن ويحسّن الدروس القادمة.</p>
  <div class="stars-row">${[1, 2, 3, 4, 5].map((n) => `<button class="star-btn ${n <= mine ? "on" : ""}" onclick="r7RateLesson('${esc(lessonId)}', ${n})">${n <= mine ? "★" : "☆"}</button>`).join("")}</div>
  ${mine ? `<p class="muted">تقييمك الحالي: ${mine}/5 — يمكنك تغييره في أي وقت.</p>` : ""}</div>`;
}
async function r7RateLesson(lessonId, stars) {
  const all = r4Get("ea_ratings", {}) || {};
  all[lessonId] = stars;
  r4Set("ea_ratings", all);
  try { if (sb && me && !me.guest) await sb.from("lesson_ratings").insert({ lesson_id: lessonId, user_id: me.id, username: me.username, stars }); } catch (e) {}
  toast("شكراً! قيّمت الدرس " + stars + " ⭐");
  try { route(); } catch (e) {}
}

/* ---------- 56 — إعادة تعيين تقدمي ---------- */
function r7ResetProgress() {
  if (!confirm("⚠️ سيتم مسح تقدمك المحلي (الدروس، النقاط المحلية، الكلمات المحفوظة والصعبة، الشارات) — هل أنت متأكد؟")) return;
  if (!confirm("تأكيد أخير: هذا الإجراء لا يمكن التراجع عنه على هذا الهاتف. متأكد؟")) return;
  const keep = ["ea_lang", "ea_theme"];
  const saved = {};
  keep.forEach((k) => { try { const v = localStorage.getItem(k); if (v !== null) saved[k] = v; } catch (e) {} });
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("ea_") === 0) keys.push(k); }
    keys.forEach((k) => { if (!keep.includes(k)) localStorage.removeItem(k); });
  } catch (e) {}
  try {
    if (me) { me.xp = 0; me.level = "beginner"; me.lessons_completed = []; me.streak = 0; me.badges = []; persistMe(); }
  } catch (e) {}
  toast("تمت إعادة تعيين تقدمك — بداية جديدة! 🌱");
  setTimeout(() => { try { location.reload(); } catch (e) {} }, 800);
}

/* ---------- 57 — الأكثر طلباً ---------- */
async function r7RenderPopular() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🔥 الأكثر طلباً</h2><p class="muted">الدروس الأكثر لعباً — من بيانات الأعضاء عبر السيرفر إن توفرت، وإلا من استخدامك على هذا الهاتف.</p>
  <div id="r7PopBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  const box = document.getElementById("r7PopBox");
  const counts = {};
  const addTitle = (t) => { if (t) counts[t] = (counts[t] || 0) + 1; };
  try {
    const feed = await loadActivity(100);
    (feed || []).forEach((a) => {
      if (!a || a.kind !== "lesson_done") return;
      const m = String(a.text || "").match(/أكمل درس «([^»]+)»/);
      if (m) addTitle(m[1]);
    });
  } catch (e) {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf("ea_lesson_plays_") === 0) {
        const id = k.replace("ea_lesson_plays_", "");
        let title = id;
        try { const l = lessonById(id); if (l) title = l.titleAr; } catch (e) {}
        counts[title] = (counts[title] || 0) + (parseInt(localStorage.getItem(k) || "0", 10) || 0);
      }
    }
  } catch (e) {}
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if (!rows.length) { box.innerHTML = r4Empty("🔥", "لا بيانات بعد", "العب دروساً وستظهر هنا الأكثر طلباً."); return; }
  box.innerHTML = rows.map(([title, n], i) => {
    let lessonId = null;
    try { const l = allLessons().find((x) => x.titleAr === title); if (l) lessonId = l.id; } catch (e) {}
    return `<div class="task-row"><div><b>${i + 1}. ${esc(title)}</b><small class="muted" style="display:block">${n} مرة</small></div>${lessonId ? `<button class="btn small" onclick="openLesson('${esc(lessonId)}')">افتح 📖</button>` : ""}</div>`;
  }).join("");
}
/* عدّاد لعب الدروس (محلي) — يُغلّف openLesson */
if (typeof openLesson === "function" && !window.__r7OpenLessonWrapped) {
  window.__r7OpenLessonWrapped = true;
  const _r7OpenLesson = openLesson;
  window.openLesson = function (id) {
    try {
      const k = "ea_lesson_plays_" + id;
      localStorage.setItem(k, String((parseInt(localStorage.getItem(k) || "0", 10) || 0) + 1));
    } catch (e) {}
    return _r7OpenLesson(id);
  };
}

/* ---------- 58 — تذكير المراجعة قبل النوم | 51 — خطافات الرئيسية ---------- */
function r7HomeHooksHTML() {
  let out = r7MonthGoalHTML();
  try {
    const h = new Date().getHours();
    const remindersOn = r4Get("ea_reminders_on", true);
    const doneToday = r4Get("ea_bedtime_done_" + todayStr(), false);
    const hasDue = (() => { try { return srsDueList().length > 0 || getHard().length > 0; } catch (e) { return false; } })();
    if (h >= 21 && remindersOn && !doneToday && hasDue) {
      out += `<div class="card accent"><b>🌙 قبل النوم — مراجعة سريعة</b><p class="muted">لديك كلمات تنتظر المراجعة. 5 دقائق الآن تثبّت ما تعلمته اليوم.</p><button class="btn" onclick="r7BedtimeDone()">راجع الآن 📕</button> <button class="btn small ghost" onclick="r7BedtimeSkip()">لاحقاً</button></div>`;
    }
  } catch (e) {}
  return out;
}
function r7BedtimeDone() { r4Set("ea_bedtime_done_" + todayStr(), true); setNav("hard"); }
function r7BedtimeSkip() { r4Set("ea_bedtime_done_" + todayStr(), true); try { route(); } catch (e) {} }

/* ---------- التسجيل: الدرج + المسارات + خطافات الرئيسية ---------- */
if (typeof EA_DRAWER_FNS !== "undefined") {
  EA_DRAWER_FNS.push(function () {
    return [
      { title: "أهدافي وتقدمي", items: [
        { ico: "🤝", nav: "r7-joint", name: "درس مشترك مع صديق", desc: "تتقدمان فيه سوا" },
        { ico: "🏁", nav: "r7-grammar-race", name: "سباق القواعد", desc: "60 ثانية ضد الوقت" },
        { ico: "🔥", nav: "r7-popular", name: "الأكثر طلباً", desc: "الدروس الأكثر لعباً" }
      ] }
    ];
  });
}
if (typeof EA_ROUTES !== "undefined") {
  Object.assign(EA_ROUTES, {
    "r7-joint": r7RenderJoint,
    "r7-grammar-race": r7RenderRace,
    "r7-popular": r7RenderPopular
  });
}
if (typeof EA_HOME_HTML !== "undefined") {
  EA_HOME_HTML.push(function () { return r7HomeHooksHTML(); });
  EA_HOME_HTML.push(function () { return ""; });
}
/* ترجمة تسميات التنقل السفلي + اتجاه الصفحة بعد كل تنقل */
if (typeof route === "function" && !window.__r7RouteWrapped) {
  window.__r7RouteWrapped = true;
  const _r7Route = route;
  window.route = function (n) {
    r7ApplyLangDir();
    const r = _r7Route(n);
    try { r7TranslateNavLabels(); } catch (e) {}
    try { r7TranslateView(); } catch (e) {}
    return r;
  };
}
/* تطبيق اللغة/الاتجاه عند التحميل */
r7ApplyLangDir();
