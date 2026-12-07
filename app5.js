// ============================================================
// English for Engineers — app5.js | الاقتراحات 13–20
// قاموس ناطق، دفتر ملاحظات، رسم تقدمي أسبوعي، راجع أخطائي،
// تذكير بوقتي المفضل، الوضع الليلي التلقائي، نسخة سحابية تلقائية،
// اختبار استماع لتحديد المستوى. يتدهور بسلاسة بدون سيرفر.
// ============================================================
"use strict";

/* ---------- 18 — السمة التلقائية (تتبع الجهاز) ---------- */
function r5SetTheme(v) {
  try {
    localStorage.setItem("ea_theme", v);
    applyTheme();
    toast(v === "auto" ? "🌗 سمة تلقائية — تتبع جهازك" : v === "dark" ? "🌙 السمة المظلمة" : "☀️ السمة الفاتحة");
  } catch (e) {}
}
try {
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => { try { if (getTheme() === "auto") applyTheme(); } catch (e) {} };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
} catch (e) {}

/* ---------- 17 — تذكير بوقتي المفضل ---------- */
function r5SaveRemindHour() {
  const v = ((document.getElementById("remindHourInput") || {}).value || "").trim();
  try { localStorage.setItem("ea_remind_hour", v); } catch (e) {}
  toast(v ? "⏰ تم حفظ وقت التذكير: " + v : "⏰ تم إيقاف التذكير اليومي");
}
function r5SetReminders(v) {
  try { localStorage.setItem("ea_reminders_on", v); } catch (e) {}
  toast(v === "1" ? "🔔 التذكيرات مفعّلة" : "🔕 التذكيرات متوقفة");
}
function r5RemindGo() { try { localStorage.setItem("ea_remind_done_" + new Date().toISOString().slice(0, 10), "1"); } catch (e) {} setNav("daily"); }
function r5RemindDismiss() { try { localStorage.setItem("ea_remind_done_" + new Date().toISOString().slice(0, 10), "1"); } catch (e) {} const b = document.getElementById("r5RemindBanner"); if (b) b.remove(); }

/* ---------- 19 — نسخة احتياطية سحابية تلقائية (عمود backup إن وُجد) ---------- */
let r5CloudLastTry = 0;
async function r5CloudBackup() {
  try {
    if (typeof sb === "undefined" || !sb || DEMO) return;
    if (typeof me === "undefined" || !me || r4IsGuest()) return;
    const now = Date.now();
    if (now - r5CloudLastTry < 5 * 60 * 1000) return;
    let unsupported = false;
    try { unsupported = localStorage.getItem("ea_cloud_backup_unsupported") === "1"; } catch (e) {}
    if (unsupported) return;
    r5CloudLastTry = now;
    try { r4AutoSave(); } catch (e) {}
    const snap = r4Get("ea_autosave_v1", null);
    if (!snap) return;
    const res = await sb.from("profiles").update({ backup: snap }).eq("id", me.id);
    if (res.error) {
      const msg = String((res.error && res.error.message) || "");
      if (msg.indexOf("backup") !== -1 || msg.indexOf("column") !== -1 || msg.indexOf("PGRST204") !== -1) {
        try { localStorage.setItem("ea_cloud_backup_unsupported", "1"); } catch (e) {}
      }
    }
  } catch (e) { /* تجاهل بصمت — النسخة المحلية موجودة دائماً */ }
}

/* ---------- 20 — اختبار استماع ضمن اختبار تحديد المستوى ---------- */
try {
  if (typeof placementQuestions === "function") {
    const _placementQuestions = placementQuestions;
    placementQuestions = function () {
      const qs = _placementQuestions();
      try {
        const pool = ALL_LESSONS.flatMap((l) => l.vocab);
        const rand = rng(Date.now() % 100000);
        const mkListen = (level) => {
          const w = shuffle(pool, rand)[0];
          const opts = shuffle([w.ar].concat(shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)), rand);
          return { level: level, listen: true, prompt: `🔊 <b>استمع للكلمة</b> ثم اختر معناها الصحيح:<br><button class="btn blue small" onclick="speak('${esc(w.en).replace(/'/g, "\\'")}')">🔊 استمع للكلمة</button>`, options: opts, answer: w.ar };
        };
        if (qs.length >= 10) { qs[8] = mkListen("intermediate"); qs[9] = mkListen("advanced"); }
      } catch (e) { /* أبقِ الأسئلة الأصلية */ }
      return qs;
    };
  }
} catch (e) { /* تجاهل */ }

/* ---------- 13 — قاموسي الناطق ---------- */
function r5RenderDict() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📖 قاموسي الناطق</h2>
  <p class="muted">اكتب أي كلمة إنجليزية — تسمع نطقها وتشاهدها في جملة، وتحفظها إن أردت.</p>
  <label>الكلمة الإنجليزية</label>
  <div class="input-row"><input id="r5DictInput" placeholder="مثال: beautiful" dir="ltr"><button class="btn" onclick="r5DictLookup()">بحث 🔍</button></div>
  <div id="r5DictOut"></div></div>`;
  const inp = document.getElementById("r5DictInput");
  if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") r5DictLookup(); });
}
function r5DictLookup() {
  const raw = ((document.getElementById("r5DictInput") || {}).value || "").trim();
  const word = raw.toLowerCase().replace(/[^a-z' -]/g, "");
  const out = document.getElementById("r5DictOut");
  if (!out) return;
  if (word.length < 2) { out.innerHTML = `<p class="muted">اكتب كلمة إنجليزية أولاً (حرفان على الأقل).</p>`; return; }
  let w = null;
  try { w = (typeof findWord === "function" ? findWord(word) : null); } catch (e) {}
  if (!w) {
    try {
      const all = [].concat(allLessons().flatMap((l) => l.vocab), DAILY_WORDS, COMPUTER_DAILY_WORDS, ENGINEERING_DAILY_WORDS);
      w = all.find((x) => (x.en || "").toLowerCase() === word) || null;
    } catch (e) {}
  }
  if (w) {
    const fav = (typeof isFav === "function" ? isFav(w.en) : false);
    out.innerHTML = `<div class="word-card"><span class="en-word">${esc(w.en)}</span><span class="ar">${esc(w.ar)}</span><small class="muted">${esc(w.pron || "")}</small><p style="margin-top:10px">${esc(w.ex || "")}<br><small class="muted">${esc(w.exAr || "")}</small></p><div class="listen-controls"><button class="btn" onclick="speak('${esc(w.en).replace(/'/g, "\\'")}')">🔊 نطق الكلمة</button><button class="btn navy" onclick="speak('${esc(w.ex || w.en).replace(/'/g, "\\'")}')">🗣️ اسمع الجملة</button><button class="btn ghost" onclick="toggleFav('${esc(w.en)}',this)">${fav ? "⭐ محفوظة" : "☆ حفظ في المفضلة"}</button></div></div>`;
  } else {
    out.innerHTML = `<div class="word-card"><span class="en-word">${esc(word)}</span><span class="ar">غير موجودة في دروسك بعد</span><p style="margin-top:10px">I use the word “${esc(word)}” every day.<br><small class="muted">جملة مثال: أستخدم كلمة «${esc(word)}» كل يوم.</small></p><div class="listen-controls"><button class="btn" onclick="speak('${esc(word).replace(/'/g, "\\'")}')">🔊 نطق الكلمة</button><button class="btn ghost" onclick="r5DictSaveCustom('${esc(word).replace(/'/g, "\\'")}')">☆ حفظ في المفضلة</button></div></div>`;
  }
}
function r5DictSaveCustom(en) {
  try {
    const list = getFavs();
    if (list.some((x) => (x.en || "").toLowerCase() === en.toLowerCase())) return toast("⭐ الكلمة محفوظة أصلاً");
    list.push({ en: en, ar: "(أضف المعنى بنفسك)", pron: "", ex: "I use the word '" + en + "' every day.", exAr: "أستخدم هذه الكلمة كل يوم." });
    saveFavs(list);
    toast("⭐ حُفظت في «كلماتي المحفوظة»");
  } catch (e) { toast("⚠️ تعذّر الحفظ"); }
}

/* ---------- 14 — دفتر ملاحظاتي ---------- */
function r5RenderNotes() {
  const notes = r4GetNotes();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📝 دفتر ملاحظاتي (${notes.length})</h2>
  <p class="muted">قواعدك وملاحظاتك الخاصة — محفوظة على هاتفك فقط.</p>
  <label>عنوان الملاحظة</label><input id="r5NoteTitle" placeholder="مثال: قاعدة المضارع البسيط">
  <label>الملاحظة</label><textarea id="r5NoteBody" rows="4" placeholder="اكتب القاعدة أو الملاحظة هنا..."></textarea>
  <button class="btn" onclick="r5NoteSave()">💾 حفظ الملاحظة</button>
  <button class="btn navy" onclick="r5NotesExport()">⬇️ تصدير دفتري</button>
  <div id="r5NotesList">${r5NotesListHTML()}</div></div>`;
}
function r5NotesListHTML() {
  const notes = r4GetNotes();
  if (!notes.length) return r4Empty("📝", "لا ملاحظات بعد", "اكتب أول قاعدة أو ملاحظة لك أعلاه — ستظهر هنا.");
  return notes.map((n) => `<div class="task-row"><div><b>${esc(n.title || "ملاحظة")}</b><span class="muted" style="display:block;white-space:pre-wrap">${esc(n.body)}</span><small class="muted">${esc((n.date || "").slice(0, 10))}</small></div><button class="btn small ghost" onclick="r5NoteDelete('${n.id}')">حذف ✕</button></div>`).join("");
}
function r5NoteSave() {
  const title = ((document.getElementById("r5NoteTitle") || {}).value || "").trim();
  const body = ((document.getElementById("r5NoteBody") || {}).value || "").trim();
  if (body.length < 2) return toast("✏️ اكتب الملاحظة أولاً");
  const notes = r4GetNotes();
  notes.unshift({ id: "n" + Date.now(), title: title || "ملاحظة", body: body, date: new Date().toISOString() });
  r4SaveNotes(notes);
  toast("💾 حُفظت ملاحظتك");
  r5RenderNotes();
}
function r5NoteDelete(id) { r4SaveNotes(r4GetNotes().filter((n) => n.id !== id)); r5RenderNotes(); }
function r5NotesExport() {
  const notes = r4GetNotes();
  if (!notes.length) return toast("لا ملاحظات لتصديرها");
  const text = notes.map((n) => `# ${n.title}\n${n.body}\n(${(n.date || "").slice(0, 10)})`).join("\n\n");
  r4Download("my-notes-" + todayStr() + ".txt", text, "text/plain;charset=utf-8");
  toast("⬇️ تم تنزيل دفتر ملاحظاتك");
}

/* ---------- 16 — راجع أخطائي ---------- */
function r5RenderMistakes() {
  const list = r4GetMistakes();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🔁 راجع أخطائي (${list.length})</h2>
  <p class="muted">كل إجابة خاطئة تُسجَّل هنا مع الإجابة الصحيحة — راجعها حتى تتقنها.</p>
  ${list.length ? list.map((m, i) => `<div class="task-row"><div><b>${esc(m.q)}</b><span class="muted" style="display:block">الصحيح: <b>${esc(m.correct)}</b>${m.chosen ? ` • اخترت: ${esc(m.chosen)}` : ""}</span><small class="muted">${esc(m.where || "")} • ${esc(m.date || "")}${m.times > 1 ? ` • تكرر ${m.times} مرات` : ""}</small></div><div><button class="btn small" onclick="r5MistakeRetry(${i})">إعادة 🔁</button><button class="btn small ghost" onclick="r5MistakeDone(${i})">أتقنتها ✓</button></div></div>`).join("") : r4Empty("🎉", "لا أخطاء مسجلة!", "عندما تخطئ في تمرين أو امتحان ستظهر الإجابة هنا للمراجعة.", "ابدأ درساً", "home")}
  </div><div id="r5RetryBox"></div>`;
}
function r5MistakeRetry(i) {
  const m = r4GetMistakes()[i];
  if (!m) return;
  const box = document.getElementById("r5RetryBox");
  if (!box) return;
  if (m.en) {
    box.innerHTML = `<div class="card"><h3>🔁 أعد المحاولة: "${esc(m.en)}"</h3><p class="muted">استمع ثم اختر المعنى الصحيح:</p><button class="btn blue small" onclick="speak('${esc(m.en).replace(/'/g, "\\'")}')">🔊 ${esc(m.en)}</button><div id="r5RetryOpts"></div><p class="muted" id="r5RetryFeed"></p></div>`;
    try {
      const pool = allLessons().flatMap((l) => l.vocab);
      const opts = [m.correct].concat(shuffle(pool.filter((x) => x.ar !== m.correct), rng(Date.now() % 100000)).slice(0, 3).map((x) => x.ar));
      const shuffled = shuffle(opts, rng(Date.now() % 99991));
      document.getElementById("r5RetryOpts").innerHTML = shuffled.map((o) => `<button class="opt" onclick="r5RetryAnswer(this,'${esc(o).replace(/'/g, "\\'")}','${esc(m.correct).replace(/'/g, "\\'")}',${i})">${esc(o)}</button>`).join("");
    } catch (e) {}
  } else {
    box.innerHTML = `<div class="card"><h3>📝 مراجعة السؤال</h3><p><b>${esc(m.q)}</b></p><p>الإجابة الصحيحة: <b>${esc(m.correct)}</b></p><p class="muted">احفظها، ثم اضغط «أتقنتها» من القائمة أعلاه لحذفها.</p></div>`;
    box.scrollIntoView({ behavior: "smooth" });
  }
}
function r5RetryAnswer(btn, chosen, correct, i) {
  document.querySelectorAll("#r5RetryOpts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === correct) b.classList.add("correct"); });
  const feed = document.getElementById("r5RetryFeed");
  if (chosen === correct) {
    btn.classList.add("correct");
    if (feed) feed.textContent = "✅ صحيح! أحسنت — خرجت من قائمة الأخطاء";
    try { const m = r4GetMistakes()[i]; if (m && m.en) { srsMark(m.en, true); removeHard(m.en); } } catch (e) {}
    setTimeout(() => { r5MistakeDone(i); }, 900);
  } else {
    btn.classList.add("wrong");
    if (feed) feed.textContent = "❌ الإجابة الصحيحة: " + correct + " — حاول مرة أخرى لاحقاً";
  }
}
function r5MistakeDone(i) {
  const list = r4GetMistakes();
  list.splice(i, 1);
  r4SaveMistakes(list);
  toast("✅ أُزيلت من قائمة الأخطاء");
  r5RenderMistakes();
}

/* ---------- 15 — رسم تقدمي الأسبوعي (يُعرض في الملف الشخصي) ---------- */
function r4ProfileExtrasHTML() {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d.toISOString().slice(0, 10)); }
    const xpPer = days.map((dt) => { try { return parseInt(localStorage.getItem("ea_xp_today_" + dt) || "0", 10) || 0; } catch (e) { return 0; } });
    let log = [];
    try { log = getWeekLog(); } catch (e) {}
    const lessonsPer = days.map((dt) => log.filter((e) => e.date === dt && e.kind === "lesson").length);
    const totalLessons = lessonsPer.reduce((a, b) => a + b, 0);
    const maxXp = Math.max.apply(null, xpPer.concat([1]));
    const dayNames = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const bars = days.map((dt, i) => {
      const dn = dayNames[new Date(dt + "T12:00:00").getDay()];
      return `<div class="week-bar"><b>${xpPer[i]}</b><i style="height:${Math.max(4, Math.round((xpPer[i] / maxXp) * 84))}px"></i><span>${dn}</span></div>`;
    }).join("");
    return `<div class="card"><h3>📊 تقدمي الأسبوعي — آخر 7 أيام</h3><p class="muted">النقاط كل يوم • الدروس هذا الأسبوع: <b>${totalLessons}</b></p><div class="week-bars">${bars}</div></div>`;
  } catch (e) { return ""; }
}

/* ---------- أقسام الدرج + المسارات + خطاف الرئيسية ---------- */
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_DRAWER_FNS.push(function () {
  return [
    { title: "أدواتي", items: [
      { ico: "📖", nav: "r5-dict", name: "قاموسي الناطق", desc: "أي كلمة: نطق + جملة + حفظ" },
      { ico: "📝", nav: "r5-notes", name: "دفتر ملاحظاتي", desc: "قواعدك وملاحظاتك" },
      { ico: "🔁", nav: "r5-mistakes", name: "راجع أخطائي", desc: "أخطاؤك مع الإجابة الصحيحة" }
    ]}
  ];
});
EA_ROUTES["r5-dict"] = r5RenderDict;
EA_ROUTES["r5-notes"] = r5RenderNotes;
EA_ROUTES["r5-mistakes"] = r5RenderMistakes;
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
window.EA_HOME_HTML.push(function () {
  try {
    if ((localStorage.getItem("ea_reminders_on") || "1") !== "1") return "";
    const hour = localStorage.getItem("ea_remind_hour") || "";
    if (!hour) return "";
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    if (localStorage.getItem("ea_remind_done_" + today)) return "";
    const parts = hour.split(":");
    const target = new Date(now);
    target.setHours(parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0, 0, 0);
    if (now < target) return "";
    return `<div class="card" id="r5RemindBanner" style="border-color:var(--amber)"><h3>⏰ وقتك المفضل للتعلم!</h3><p class="muted">وصلت الساعة ${esc(hour)} — وقت التعلم الذي اخترته. ابدأ تحدي اليوم وحافظ على سلسلتك 🔥</p><button class="btn" onclick="r5RemindGo()">🎯 ابدأ تحدي اليوم</button><button class="btn ghost" onclick="r5RemindDismiss()">لاحقاً</button></div>`;
  } catch (e) { return ""; }
});
