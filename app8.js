// ============================================================
// English for Engineers — app8.js | الاقتراحات 59–70
// جملة اليوم + تحدي استماع + مراجعة 30 يوماً + أخطاء شائعة +
// مواقف طارئة + اختصارات شغل + جمل أفلام + نطق بالموجة +
// اختبار من كلماتي المحفوظة + تحدي بدون أخطاء + تصويت للدرس
// الجاي + سؤال اليوم الجماعي. محلي أولاً؛ كل المحتوى أصلي
// كُتب خصيصاً للتطبيق. لا يُعرض أي تقييم نطق رقمي أبداً.
// ============================================================
"use strict";
const R8_VERSION = "ea-v8";

/* ---------- أدوات مشتركة ---------- */
function r8Get(k, d) { try { if (typeof r4Get === "function") return r4Get(k, d); const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function r8Set(k, v) { try { if (typeof r4Set === "function") return r4Set(k, v); localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
function r8UserKey(base) { return base + "_" + (typeof me !== "undefined" && me ? me.id : "anon"); }
function r8DayOfYear(d) { const x = d || new Date(); const start = new Date(x.getFullYear(), 0, 0); return Math.floor((x - start) / 86400000); }
function r8Back() { return `<button class="btn ghost small" onclick="setNav('home')">← رجوع</button>`; }
function r8SpeakBtn(text) { return `<button class="speak-btn" onclick="speak('${esc(text).replace(/'/g, "\\'")}')">🔊</button>`; }
function r8TodaySentence() { return R8_SENTENCE_OF_DAY[r8DayOfYear() % R8_SENTENCE_OF_DAY.length]; }
function r8TodayListening() { return R8_LISTENING[r8DayOfYear() % R8_LISTENING.length]; }
function r8TodayDailyQ() { return R8_DAILY_Q[r8DayOfYear() % R8_DAILY_Q.length]; }

/* ---------- 68 — وسام «بدون أخطاء» ---------- */
function r8FlawlessLessons() { return r8Get(r8UserKey("ea_r8_flawless_lessons"), {}); }
function r8HasFlawless() { try { return Object.keys(r8FlawlessLessons()).length > 0 || (typeof me !== "undefined" && me && (me.badges || []).includes("flawless")); } catch (e) { return false; } }
try {
  if (typeof BADGES !== "undefined" && !BADGES.some((b) => b.id === "flawless")) {
    BADGES.push({ id: "flawless", name: "بدون أخطاء", icon: "💯", desc: "أكمل درساً كاملاً بدون أي خطأ", check: () => r8HasFlawless() });
  }
} catch (e) {}
async function r8AwardFlawless(lessonId, lessonTitle) {
  try {
    if (!lessonId) return false;
    const done = r8FlawlessLessons();
    if (done[lessonId]) return false;
    done[lessonId] = todayStr();
    r8Set(r8UserKey("ea_r8_flawless_lessons"), done);
    if (typeof me !== "undefined" && me) {
      me.badges = me.badges || [];
      if (!me.badges.includes("flawless")) me.badges.push("flawless");
      try { if (typeof persistMe === "function") await persistMe(); } catch (e) {}
    } else {
      const b = r8Get("ea_badges", []);
      if (!b.includes("flawless")) { b.push("flawless"); r8Set("ea_badges", b); }
    }
    try { if (typeof awardXp === "function") await awardXp(25, "flawless"); } catch (e) {}
    try { if (typeof logActivity === "function") await logActivity("badge", `أكمل درس «${lessonTitle || lessonId}» بدون أي خطأ! 💯 (+25 نقطة)`); } catch (e) {}
    toast("💯 بدون أخطاء! +25 نقطة ووسام «بدون أخطاء» 🏅");
    try { if (typeof playSound === "function") playSound("celebrate"); } catch (e) {}
    return true;
  } catch (e) { return false; }
}
/* خطاف إكمال الدرس: finishLesson دالة عامة عادية في app.js (أُعيد تعريفها
   مرتين هناك بنفس النمط) — نغلّفها هنا دون لمس app.js. نلتقط حالة الدرس
   قبل النداء الأصلي، ثم نمنح المكافأة إن كانت كل الإجابات صحيحة. */
if (typeof finishLesson === "function" && !window.__r8FinishWrapped) {
  window.__r8FinishWrapped = true;
  const _r8Finish = finishLesson;
  finishLesson = async function () {
    let snap = null;
    try {
      const s = (typeof lessonState !== "undefined") ? lessonState : null;
      if (s && s.questions && s.questions.length) {
        snap = { correct: s.correct || 0, total: s.questions.length, isDaily: !!s.isDaily, id: s.lesson && s.lesson.id, title: s.lesson && s.lesson.titleAr };
      }
    } catch (e) {}
    const r = await _r8Finish();
    try {
      if (snap && snap.total > 0 && snap.correct === snap.total && !snap.isDaily) await r8AwardFlawless(snap.id, snap.title);
    } catch (e) {}
    return r;
  };
}

/* ---------- 61 — مراجعة 30 يوماً: امتداد SRS دون كسر تدفق 1/3/7 ---------- */
/* سجل SRS في app.js: {en: {box: 1..3, due: ms}} — due بعد المراجعة = آخر
   مراجعة + يوم (box1) أو 3 أيام (box2) أو 7 أيام (box3). كلمة «30 يوماً»
   مستحقة إذا مرّ 30 يوماً أو أكثر على آخر مراجعة لها. نستنتج آخر مراجعة
   من due ناقص مدة الصندوق، ونخزّن حقل last صراحةً في المراجعات الجديدة
   عبر تغليف srsMark (الحقل الإضافي لا يؤثر على srsDueList إطلاقاً). */
function r8BoxInterval(box) { const d = 86400000; return box === 2 ? 3 * d : box === 3 ? 7 * d : d; }
if (typeof srsMark === "function" && !window.__r8SrsWrapped) {
  window.__r8SrsWrapped = true;
  const _r8SrsMark = srsMark;
  srsMark = function (en, ok) {
    const r = _r8SrsMark(en, ok);
    try { const s = getSrs(); if (s[en]) { s[en].last = Date.now(); saveSrs(s); } } catch (e) {}
    return r;
  };
}
function r8LongDueList() {
  try {
    const s = getSrs();
    const now = Date.now();
    return getHard().filter((w) => {
      const rec = s[w.en];
      if (!rec) return false;
      const last = rec.last || ((rec.due || 0) - r8BoxInterval(rec.box || 1));
      return (now - last) >= 30 * 86400000;
    });
  } catch (e) { return []; }
}
function r8RenderLongReview() {
  const list = r8LongDueList();
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🗓️ مراجعة 30 يوماً (${list.length})</h2>
  <p class="muted">هذه كلمات من «كلماتي الصعبة» مرّ على آخر مراجعة لها 30 يوماً أو أكثر. راجعها الآن لتثبيتها في الذاكرة طويلة المدى — نظام المراجعة العادي (بعد يوم، 3 أيام، أسبوع) يعمل كما هو ولم يتغير.</p>
  ${list.length ? `<button class="btn" onclick="r8LongQuizStart()">🔁 ابدأ مراجعة 30 يوماً (${Math.min(10, list.length)})</button>
  <div class="vocab">${list.slice(0, 20).map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron || "")}</small></div>${r8SpeakBtn(w.en)}</div>`).join("")}</div>`
  : `<div class="banner ok">✅ لا كلمات مستحقة لمراجعة 30 يوماً — كل كلماتك الصعبة راجعتها خلال آخر 30 يوماً!</div>
  <p class="muted">تلميح: عندما تخطئ في تمرين، تُضاف الكلمة إلى «كلماتي الصعبة» وتبدأ دورة المراجعة (يوم، 3 أيام، أسبوع)، ثم تعود هنا بعد 30 يوماً.</p>
  <button class="btn" onclick="setNav('hard')">📕 كلماتي الصعبة</button>`}</div>`;
}
let r8LongQuiz = null;
function r8LongQuizStart() {
  const list = r8LongDueList();
  if (!list.length) { toast("لا كلمات مستحقة لمراجعة 30 يوماً"); return; }
  r8LongQuiz = { words: shuffle(list.slice(), rng(Date.now() % 100000)).slice(0, 10), qi: 0, correct: 0 };
  r8LongQuizRender();
}
function r8LongQuizRender() {
  const q = r8LongQuiz.words[r8LongQuiz.qi];
  if (!q) {
    view.innerHTML = `<div class="card center"><div class="big">🗓️🎉</div><h2>انتهت مراجعة 30 يوماً!</h2>
    <p>أجبت صحيحاً على <b>${r8LongQuiz.correct}/${r8LongQuiz.words.length}</b></p>
    <p class="muted">الكلمات الصحيحة خرجت من قائمة الصعبة. متبقٍ في القائمة: <b>${getHard().length}</b> كلمة • مستحق 30 يوماً: <b>${r8LongDueList().length}</b></p>
    <button class="btn green" onclick="r8RenderLongReview()">رجوع لمراجعة 30 يوماً</button>
    <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    return;
  }
  const pool = getHard().length > 3 ? getHard() : poolVocab();
  const distract = shuffle(pool.filter((x) => x.en !== q.en), rng(Date.now() % 100000 + r8LongQuiz.qi)).slice(0, 3).map((x) => x.ar);
  const options = shuffle([q.ar, ...distract], rng(Date.now() % 100000 + r8LongQuiz.qi + 5));
  view.innerHTML = `<div class="card"><p class="muted">مراجعة 30 يوماً — سؤال ${r8LongQuiz.qi + 1} من ${r8LongQuiz.words.length} • صحيح: ${r8LongQuiz.correct}</p>
  <div class="progress"><i style="width:${Math.round((r8LongQuiz.qi / r8LongQuiz.words.length) * 100)}%"></i></div>
  <p class="quiz-q">ما معنى كلمة <b>${esc(q.en)}</b>؟</p>
  <div id="opts">${options.map((o) => `<button class="opt" onclick="r8LongQuizAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function r8LongQuizAnswer(btn, chosen) {
  const q = r8LongQuiz.words[r8LongQuiz.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.ar) b.classList.add("correct"); });
  if (chosen === q.ar) { r8LongQuiz.correct++; btn.classList.add("correct"); document.getElementById("quizFeed").textContent = "✅ صحيح! خرجت الكلمة من قائمة الصعبة"; srsMark(q.en, true); removeHard(q.en); }
  else { btn.classList.add("wrong"); document.getElementById("quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.ar} — ستبقى في القائمة للمراجعة`; srsMark(q.en, false); }
  setTimeout(() => { r8LongQuiz.qi++; r8LongQuizRender(); }, 1000);
}

/* ---------- 59 — جملة اليوم ---------- */
function r8RenderSentence() {
  const t = r8TodaySentence();
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>💬 جملة اليوم</h2>
  <p class="muted">جملة جديدة كل يوم — تتغير حسب التاريخ (${R8_SENTENCE_OF_DAY.length} جملة تدور طوال السنة).</p>
  <div class="word-card"><span class="en-sentence">${esc(t.en)}</span><br><span style="color:var(--accent);font-weight:700">${esc(t.ar)}</span>
  <div class="listen-controls"><button class="btn blue small" onclick="speak('${esc(t.en).replace(/'/g, "\\'")}')">🔊 اسمع الجملة</button>
  <button class="btn small" onclick="speakSlow('${esc(t.en).replace(/'/g, "\\'")}')">🐢 بطيء</button></div></div>
  <h3>كل الجمل (${R8_SENTENCE_OF_DAY.length})</h3>
  <div class="vocab">${R8_SENTENCE_OF_DAY.map((s, i) => `<div class="vocab-item"><div><b class="en-sentence" style="font-size:16px">${esc(s.en)}</b><span class="ar">${esc(s.ar)}</span><small>${i === (r8DayOfYear() % R8_SENTENCE_OF_DAY.length) ? "⭐ جملة اليوم" : ""}</small></div>${r8SpeakBtn(s.en)}</div>`).join("")}</div></div>`;
}

/* ---------- 60 — تحدي الاستماع اليومي ---------- */
let r8Listen = null;
function r8ListenResultKey() { return r8UserKey("ea_r8_listen_" + todayStr()); }
function r8RenderListen() {
  const day = r8TodayListening();
  const saved = r8Get(r8ListenResultKey(), null);
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🎧 تحدي الاستماع اليومي — اليوم ${day.day} من 10</h2>
  <p class="muted">استمع إلى الجمل الثلاث جيداً (بالسرعة العادية أو البطيئة)، ثم أجب عن 3 أسئلة فهم. كل إجابة صحيحة <b>+10 نقاط</b>. محتوى جديد كل يوم — يدور كل 10 أيام.</p>
  ${saved ? `<div class="banner ok">✅ أكملت تحدي اليوم: <b>${saved.correct}/${saved.total}</b> — تعال غداً لتحدٍّ جديد! (يمكنك إعادة الاستماع والأسئلة للتدريب بدون نقاط إضافية.)</div>` : ""}
  <h3>1️⃣ استمع أولاً</h3>
  ${day.sentences.map((s, i) => `<div class="task-row"><div><b class="en-sentence" style="font-size:16px">${esc(s)}</b></div><div style="display:flex;gap:6px"><button class="speak-btn" onclick="speak('${esc(s).replace(/'/g, "\\'")}')">🔊</button><button class="speak-btn" title="بطيء" onclick="speakSlow('${esc(s).replace(/'/g, "\\'")}')">🐢</button></div></div>`).join("")}
  <h3 style="margin-top:12px">2️⃣ ثم أجب عن الأسئلة</h3>
  <button class="btn" onclick="r8ListenStart()">${saved ? "إعادة الأسئلة للتدريب 🔁" : "ابدأ الأسئلة ✍️"}</button>
  <div id="r8ListenBox"></div></div>`;
}
function r8ListenStart() {
  const day = r8TodayListening();
  const saved = r8Get(r8ListenResultKey(), null);
  r8Listen = { qs: day.questions, qi: 0, correct: 0, awarded: !!saved };
  r8ListenShow();
}
function r8ListenShow() {
  const box = document.getElementById("r8ListenBox");
  if (!box || !r8Listen) return;
  const q = r8Listen.qs[r8Listen.qi];
  if (!q) {
    const total = r8Listen.qs.length;
    if (!r8Listen.awarded) {
      r8Set(r8ListenResultKey(), { correct: r8Listen.correct, total, date: todayStr() });
      if (r8Listen.correct > 0) { try { awardXp(r8Listen.correct * 10, "listening"); } catch (e) {} }
    }
    box.innerHTML = `<div class="center"><div class="big">🎧🎉</div><h3>انتهى تحدي الاستماع!</h3>
    <p>نتيجتك: <b>${r8Listen.correct}/${total}</b>${r8Listen.awarded ? " (تدريب — بلا نقاط إضافية)" : ` — +${r8Listen.correct * 10} نقطة`}</p>
    <button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    r8Listen = null;
    return;
  }
  box.innerHTML = `<p class="muted">سؤال ${r8Listen.qi + 1} من ${r8Listen.qs.length} • صحيح: ${r8Listen.correct}</p>
  <p class="quiz-q">${esc(q.q)}</p>
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="r8ListenAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p>`;
}
function r8ListenAnswer(btn, chosen) {
  const q = r8Listen.qs[r8Listen.qi];
  document.querySelectorAll("#r8ListenBox #opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { r8Listen.correct++; btn.classList.add("correct"); document.getElementById("quizFeed").textContent = "✅ صحيح! +10 نقاط"; try { playSound("correct"); } catch (e) {} }
  else { btn.classList.add("wrong"); document.getElementById("quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; try { playSound("wrong"); } catch (e) {} }
  setTimeout(() => { r8Listen.qi++; r8ListenShow(); }, 1100);
}

/* ---------- 62 — أخطاء شائعة ---------- */
let r8MisQuiz = null;
function r8RenderMistakes() {
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>⚠️ أخطاء شائعة (${R8_MISTAKES.length})</h2>
  <p class="muted">أخطاء حقيقية يقع فيها متعلمو الإنجليزية كثيراً — اختر الجملة الصحيحة، أو تصفّح القائمة كلها مع شرح القاعدة.</p>
  <button class="btn" onclick="r8MisQuizStart()">🎯 اختبر نفسك — 10 أسئلة</button>
  <button class="btn ghost" onclick="r8MisBrowse()">📖 تصفّح كل الأخطاء</button>
  <div id="r8MisBox"></div></div>`;
}
function r8MisBrowse() {
  const box = document.getElementById("r8MisBox");
  box.innerHTML = R8_MISTAKES.map((m, i) => `<div class="card" style="margin:8px 0"><b>${i + 1}. ❌ <span style="color:var(--bad)">${esc(m.wrong)}</span></b><br>✅ <b class="en-sentence" style="font-size:16px">${esc(m.right)}</b> ${r8SpeakBtn(m.right)}<br><small class="muted">💡 ${esc(m.rule)}</small></div>`).join("");
}
function r8MisQuizStart() {
  r8MisQuiz = { qs: shuffle(R8_MISTAKES.slice(), rng(Date.now() % 100000)).slice(0, 10), qi: 0, correct: 0 };
  r8MisShow();
}
function r8MisShow() {
  const box = document.getElementById("r8MisBox");
  const q = r8MisQuiz.qs[r8MisQuiz.qi];
  if (!q) {
    box.innerHTML = `<div class="center"><div class="big">⚠️🎉</div><h3>انتهى الاختبار!</h3><p>نتيجتك: <b>${r8MisQuiz.correct}/${r8MisQuiz.qs.length}</b></p><button class="btn" onclick="r8MisQuizStart()">العب مجدداً 🔁</button></div>`;
    r8MisQuiz = null;
    return;
  }
  const distract = shuffle(R8_MISTAKES.filter((x) => x.right !== q.right), rng(Date.now() % 100000 + r8MisQuiz.qi)).slice(0, 2).map((x) => x.right);
  const options = shuffle([q.right, ...distract], rng(Date.now() % 100000 + r8MisQuiz.qi + 7));
  box.innerHTML = `<p class="muted">سؤال ${r8MisQuiz.qi + 1} من ${r8MisQuiz.qs.length} • صحيح: ${r8MisQuiz.correct}</p>
  <p class="quiz-q">أي جملة صحيحة؟ الجملة الخاطئة هي:<br><b style="color:var(--bad)">❌ ${esc(q.wrong)}</b></p>
  <div id="opts">${options.map((o) => `<button class="opt" style="text-align:left" onclick="r8MisAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p>`;
}
function r8MisAnswer(btn, chosen) {
  const q = r8MisQuiz.qs[r8MisQuiz.qi];
  document.querySelectorAll("#r8MisBox #opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.right) b.classList.add("correct"); });
  if (chosen === q.right) { r8MisQuiz.correct++; btn.classList.add("correct"); document.getElementById("quizFeed").textContent = "✅ صحيح! " + q.rule; }
  else { btn.classList.add("wrong"); document.getElementById("quizFeed").textContent = `❌ الصحيح: ${q.right} — ${q.rule}`; }
  setTimeout(() => { r8MisQuiz.qi++; r8MisShow(); }, 1600);
}

/* ---------- 63 — مواقف طارئة ---------- */
function r8RenderEmergency() {
  const total = R8_EMERGENCY.reduce((a, s) => a + s.items.length, 0);
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🚨 مواقف طارئة بالإنجليزي (${total} عبارة)</h2>
  <p class="muted">عبارات جاهزة للحالات الحرجة — احفظها قبل أن تحتاجها. اضغط 🔊 لتسمع النطق.</p>
  ${R8_EMERGENCY.map((sec) => `<h3>${esc(sec.section)}</h3><div class="vocab">${sec.items.map((it) => `<div class="vocab-item"><div><b class="en-sentence" style="font-size:16px">${esc(it.en)}</b><span class="ar">${esc(it.ar)}</span></div>${r8SpeakBtn(it.en)}</div>`).join("")}</div>`).join("")}</div>`;
}

/* ---------- 64 — اختصارات الشغل ---------- */
function r8RenderAbbrev() {
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>💼 اختصارات الشغل (${R8_ABBREV.length})</h2>
  <p class="muted">اختصارات تراها في إيميلات العمل كل يوم — معناها الكامل، ومعناها بالعربية، وجملة عملية لكل واحد.</p>
  <div class="vocab">${R8_ABBREV.map((a) => `<div class="vocab-item"><div><b>${esc(a.ab)}</b> <span class="ar">${esc(a.ar)}</span><small>${esc(a.full)}<br>«${esc(a.ex)}»</small></div><div class="rec-btns">${r8SpeakBtn(a.ex)}</div></div>`).join("")}</div></div>`;
}

/* ---------- 65 — جمل من الأفلام ---------- */
function r8RenderMovies() {
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🎬 جمل من الأفلام (${R8_MOVIE_LINES.length})</h2>
  <p class="muted">جمل قصيرة مشهورة من أفلام معروفة — مع شرح معناها ومتى تستخدمها. اضغط 🔊 وتدرّب على نطقها.</p>
  ${R8_MOVIE_LINES.map((m) => `<div class="card" style="margin:8px 0"><b class="en-sentence">«${esc(m.line)}»</b> ${r8SpeakBtn(m.line)}<br><small class="muted">🎬 ${esc(m.film)}</small><p>${esc(m.ar)}</p><p class="muted">💬 متى تقولها؟ ${esc(m.use)}</p></div>`).join("")}</div>`;
}

/* ---------- 66 — النطق بالموجة (مقارنة بصرية فقط — بلا أي درجة) ---------- */
/* الموجة الأصلية: موجة توضيحية مُولَّدة حصراً من نص الجملة (شكل ثابت
   مشتق من حروفها) لأن نطق TTS في المتصفح لا يمر عبر AnalyserNode —
   والواجهة تقول ذلك صراحة. موجتك أنت: موجة حقيقية من تسجيلك عبر
   MediaRecorder ثم تحليل الصوت المسجَّل. لا تُحسب ولا تُعرض أي درجة
   نطق في أي مكان في هذا القسم. */
let r8WaveRec = null, r8WaveBlob = null, r8WaveSentence = "";
function r8WaveSentences() {
  const base = R8_SENTENCE_OF_DAY.slice(0, 8);
  return base;
}
function r8PseudoWave(canvas, text) {
  try {
    const ctx = canvas.getContext("2d");
    const W = canvas.width = canvas.offsetWidth || 320, H = canvas.height = 90;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, W, H);
    const seed = (() => { let h = 2166136261; const s = String(text || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; })();
    let a = seed;
    const rand = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    ctx.fillStyle = "#f59e0b";
    const bars = 48;
    for (let i = 0; i < bars; i++) {
      const hgt = 8 + rand() * (H - 20);
      ctx.fillRect((i * W) / bars + 1, (H - hgt) / 2, (W / bars) - 2, hgt);
    }
  } catch (e) {}
}
function r8DrawPeaks(canvas, buffer) {
  try {
    const ctx = canvas.getContext("2d");
    const W = canvas.width = canvas.offsetWidth || 320, H = canvas.height = 90;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, W, H);
    const data = buffer.getChannelData(0);
    const bars = 48, step = Math.floor(data.length / bars) || 1;
    ctx.fillStyle = "#22c55e";
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      for (let j = 0; j < step; j += 10) { const v = Math.abs(data[i * step + j] || 0); if (v > peak) peak = v; }
      const hgt = Math.max(4, peak * (H - 12));
      ctx.fillRect((i * W) / bars + 1, (H - hgt) / 2, (W / bars) - 2, hgt);
    }
  } catch (e) {}
}
function r8RenderWave() {
  const list = r8WaveSentences();
  r8WaveSentence = r8WaveSentence || list[0].en;
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🌊 النطق بالموجة</h2>
  <p class="muted">قارن شكل موجة صوتك بموجة النطق الأصلي <b>بصرياً فقط</b> — هذه مقارنة شكل لا أكثر، <b>ولا توجد درجة نطق هنا</b>، ولا يُقيَّم نطقك بأي رقم.</p>
  <label>اختر الجملة</label>
  <select id="r8WaveSel" onchange="r8WavePick(this.value)">${list.map((s) => `<option value="${esc(s.en)}" ${s.en === r8WaveSentence ? "selected" : ""}>${esc(s.en)}</option>`).join("")}</select>
  <p class="en-sentence" id="r8WaveText">${esc(r8WaveSentence)}</p>
  <button class="btn blue small" onclick="speak('${esc(r8WaveSentence).replace(/'/g, "\\'")}')">🔊 اسمع النطق الأصلي</button>
  <h3 style="margin-top:12px">موجة النطق الأصلي <small class="muted">(موجة توضيحية — شكل مُولَّد من نص الجملة، وليست تسجيلاً صوتياً حقيقياً)</small></h3>
  <canvas id="r8WaveOrig" class="r8-wave"></canvas>
  <h3 style="margin-top:12px">موجتك أنت <small class="muted">(من تسجيلك على هذا الهاتف فقط — لا يُرفع لأي مكان)</small></h3>
  <canvas id="r8WaveMine" class="r8-wave"></canvas>
  <div id="r8WaveAudio"></div>
  <div class="listen-controls">
    <button class="btn" id="r8WaveRecBtn" onclick="r8WaveRecord()">🎙️ سجّل صوتك (حتى 10 ثوانٍ)</button>
    <button class="btn ghost" id="r8WaveStopBtn" onclick="r8WaveStop()" disabled>⏹️ إيقاف</button>
  </div>
  <p class="muted">💡 كيف تقارن؟ انظر إلى ارتفاع الأعمدة وطولها: المقاطع الطويلة المرتفعة هي الأصوات القوية في الجملة. الهدف أن تدرّب أذنك وعينك معاً — لا أن تحصل على رقم.</p></div>`;
  setTimeout(() => { const c = document.getElementById("r8WaveOrig"); if (c) r8PseudoWave(c, r8WaveSentence); }, 50);
}
function r8WavePick(v) {
  r8WaveSentence = v;
  const t = document.getElementById("r8WaveText"); if (t) t.textContent = v;
  const c = document.getElementById("r8WaveOrig"); if (c) r8PseudoWave(c, v);
  const m = document.getElementById("r8WaveMine"); if (m) { try { const ctx = m.getContext("2d"); ctx.clearRect(0, 0, m.width, m.height); } catch (e) {} }
  const a = document.getElementById("r8WaveAudio"); if (a) a.innerHTML = "";
  r8WaveBlob = null;
}
async function r8WaveRecord() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast("🎙️ التسجيل غير مدعوم في هذا المتصفح"); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { toast("🎙️ لم يُسمح بالميكروفون — فعّله من إعدادات المتصفح"); return; }
  try {
    const chunks = [];
    const rec = new MediaRecorder(stream);
    r8WaveRec = rec;
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      r8WaveBlob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      const url = URL.createObjectURL(r8WaveBlob);
      const box = document.getElementById("r8WaveAudio");
      if (box) box.innerHTML = `<p class="muted">تسجيلك (على هاتفك فقط):</p><audio controls src="${url}" style="width:100%"></audio>`;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ac = new AC();
        const buf = await r8WaveBlob.arrayBuffer();
        const audioBuf = await ac.decodeAudioData(buf);
        const c = document.getElementById("r8WaveMine");
        if (c) r8DrawPeaks(c, audioBuf);
        try { ac.close(); } catch (e) {}
      } catch (e) {
        const c = document.getElementById("r8WaveMine");
        if (c) { try { const ctx = c.getContext("2d"); ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, c.width || 320, 90); ctx.fillStyle = "#fff"; ctx.font = "14px sans-serif"; ctx.fillText("تعذّر رسم الموجة من التسجيل — اسمعه بالمشغّل أعلاه", 8, 48); } catch (err) {} }
      }
      toast("✅ تم تسجيل صوتك — قارن الموجتين أعلاه");
      const rb = document.getElementById("r8WaveRecBtn"); if (rb) rb.disabled = false;
      const sb = document.getElementById("r8WaveStopBtn"); if (sb) sb.disabled = true;
    };
    rec.start();
    const rb = document.getElementById("r8WaveRecBtn"); if (rb) rb.disabled = true;
    const sb = document.getElementById("r8WaveStopBtn"); if (sb) sb.disabled = false;
    toast("🎙️ يُسجَّل الآن… قل الجملة بصوت واضح");
    setTimeout(() => { try { if (r8WaveRec && r8WaveRec.state !== "inactive") r8WaveRec.stop(); } catch (e) {} }, 10000);
  } catch (e) { try { stream.getTracks().forEach((t) => t.stop()); } catch (err) {} toast("🎙️ تعذّر التسجيل في هذا المتصفح"); }
}
function r8WaveStop() { try { if (r8WaveRec && r8WaveRec.state !== "inactive") r8WaveRec.stop(); } catch (e) {} }

/* ---------- 67 — اختبار من كلماتي المحفوظة ---------- */
let r8FavQuiz = null;
function r8RenderFavQuiz() {
  const favs = getFavs();
  if (favs.length < 4) {
    view.innerHTML = `<div class="card center">${r8Back()}
    <div class="big">⭐</div><h2>اختبار من كلماتي المحفوظة</h2>
    <p class="muted">تحتاج إلى <b>4 كلمات محفوظة على الأقل</b> ليبدأ الاختبار — لديك الآن <b>${favs.length}</b>.</p>
    <p class="muted">كيف تحفظ كلمة؟ افتح أي درس واضغط ⭐ بجانب أي كلمة تعجبك — ستظهر هنا وتدخل الاختبار.</p>
    <button class="btn" onclick="setNav('home')">📖 اذهب إلى الدروس</button></div>`;
    return;
  }
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>⭐ اختبار من كلماتي المحفوظة (${favs.length} كلمة)</h2>
  <p class="muted">10 أسئلة من كلماتك أنت — كل إجابة صحيحة +5 نقاط. إن كان لديك أقل من 10 كلمات، تتكرر الأسئلة من قائمتك.</p>
  <button class="btn" onclick="r8FavQuizStart()">ابدأ الاختبار ✍️</button>
  <div id="r8FavBox"></div></div>`;
}
function r8FavQuizStart() {
  const favs = getFavs();
  const rand = rng(Date.now() % 100000);
  const qs = [];
  for (let i = 0; i < 10; i++) qs.push(favs[Math.floor(rand() * favs.length)]);
  r8FavQuiz = { qs, qi: 0, correct: 0 };
  r8FavShow();
}
function r8FavShow() {
  const box = document.getElementById("r8FavBox");
  const q = r8FavQuiz.qs[r8FavQuiz.qi];
  if (!q) {
    if (r8FavQuiz.correct > 0) { try { awardXp(r8FavQuiz.correct * 5, "fav-quiz"); } catch (e) {} }
    box.innerHTML = `<div class="center"><div class="big">⭐🎉</div><h3>انتهى الاختبار!</h3><p>نتيجتك: <b>${r8FavQuiz.correct}/${r8FavQuiz.qs.length}</b> — +${r8FavQuiz.correct * 5} نقطة</p><button class="btn" onclick="r8FavQuizStart()">العب مجدداً 🔁</button></div>`;
    r8FavQuiz = null;
    return;
  }
  const pool = poolVocab();
  const distract = shuffle(pool.filter((x) => x.en !== q.en), rng(Date.now() % 100000 + r8FavQuiz.qi)).slice(0, 3).map((x) => x.ar);
  const options = shuffle([q.ar, ...distract], rng(Date.now() % 100000 + r8FavQuiz.qi + 3));
  box.innerHTML = `<p class="muted">سؤال ${r8FavQuiz.qi + 1} من ${r8FavQuiz.qs.length} • صحيح: ${r8FavQuiz.correct}</p>
  <p class="quiz-q">ما معنى كلمة <b>${esc(q.en)}</b>؟</p>
  <div id="opts">${options.map((o) => `<button class="opt" onclick="r8FavAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p>`;
}
function r8FavAnswer(btn, chosen) {
  const q = r8FavQuiz.qs[r8FavQuiz.qi];
  document.querySelectorAll("#r8FavBox #opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.ar) b.classList.add("correct"); });
  if (chosen === q.ar) { r8FavQuiz.correct++; btn.classList.add("correct"); document.getElementById("quizFeed").textContent = "✅ صحيح! +5 نقاط"; }
  else { btn.classList.add("wrong"); document.getElementById("quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.ar}`; }
  setTimeout(() => { r8FavQuiz.qi++; r8FavShow(); }, 1000);
}

/* ---------- 68 — تحدي بدون أخطاء (وضع مستقل + الخطاف التلقائي) ---------- */
let r8FlawlessQuiz = null;
function r8RenderFlawless() {
  const done = r8FlawlessLessons();
  const ids = Object.keys(done);
  const lessons = allLessons();
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>💯 تحدي بدون أخطاء</h2>
  <p class="muted">أكمل أي درس كامل <b>بدون أي خطأ</b> تحصل على <b>+25 نقطة</b> ووسام «بدون أخطاء» 🏅 — والمكافأة تُمنح <b>تلقائياً</b> عند إكمالك أي درس بدون أخطاء (مرة واحدة لكل درس).</p>
  ${ids.length ? `<div class="banner ok">🏅 دروس أكملتها بدون أخطاء (${ids.length}): ${ids.map((id) => { const l = lessonById(id); return esc(l ? l.titleAr : id); }).join("، ")}</div>` : `<p class="muted">لم تكمل أي درس بدون أخطاء بعد — جرّب التحدي أدناه!</p>`}
  <h3>🎯 جرّب التحدي الآن</h3>
  <label>اختر درساً</label>
  <select id="r8FlawlessLesson">${lessons.map((l) => `<option value="${esc(l.id)}">${esc(l.titleAr)} — ${esc(l.titleEn)}</option>`).join("")}</select>
  <button class="btn" onclick="r8FlawlessStart()">ابدأ التحدي 💯</button>
  <div id="r8FlawlessBox"></div></div>`;
}
function r8FlawlessStart() {
  const sel = document.getElementById("r8FlawlessLesson");
  const lesson = lessonById(sel.value);
  if (!lesson) { toast("اختر درساً أولاً."); return; }
  r8FlawlessQuiz = { lesson, qs: buildQuestions(lesson), qi: 0, correct: 0, mistakes: 0 };
  r8FlawlessShow();
}
function r8FlawlessShow() {
  const box = document.getElementById("r8FlawlessBox");
  const q = r8FlawlessQuiz.qs[r8FlawlessQuiz.qi];
  if (!q) {
    const flawless = r8FlawlessQuiz.mistakes === 0;
    if (flawless) r8AwardFlawless(r8FlawlessQuiz.lesson.id, r8FlawlessQuiz.lesson.titleAr);
    box.innerHTML = `<div class="center"><div class="big">${flawless ? "💯🎉" : "💪"}</div>
    <h3>${flawless ? "بدون أخطاء! مذهل!" : "انتهى التحدي"}</h3>
    <p>نتيجتك: <b>${r8FlawlessQuiz.correct}/${r8FlawlessQuiz.qs.length}</b> • أخطاء: <b>${r8FlawlessQuiz.mistakes}</b></p>
    ${flawless ? "<p class='muted'>+25 نقطة ووسام «بدون أخطاء» 🏅 (إن لم تكن حصلت عليهما لهذا الدرس من قبل)</p>" : "<p class='muted'>أخطأت " + r8FlawlessQuiz.mistakes + " مرة — أعد التحدي وحاول إكمال الدرس بدون أي خطأ!</p>"}
    <button class="btn" onclick="r8FlawlessStart()">إعادة التحدي 🔁</button></div>`;
    r8FlawlessQuiz = null;
    return;
  }
  box.innerHTML = `<p class="muted">سؤال ${r8FlawlessQuiz.qi + 1} من ${r8FlawlessQuiz.qs.length} • صحيح: ${r8FlawlessQuiz.correct} • أخطاء: ${r8FlawlessQuiz.mistakes} ${r8FlawlessQuiz.mistakes > 0 ? "(فاتتك المكافأة هذه المرة — أكمل للتدريب)" : ""}</p>
  <div class="progress"><i style="width:${Math.round((r8FlawlessQuiz.qi / r8FlawlessQuiz.qs.length) * 100)}%"></i></div>
  <p class="quiz-q">[${esc(q.type)}] ${q.prompt}</p>
  ${q.listen ? `<button class="btn blue small" onclick="speak('${esc(q.listen)}')">🔊 استمع مرة أخرى</button>` : ""}
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="r8FlawlessAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p>`;
}
function r8FlawlessAnswer(btn, chosen) {
  const q = r8FlawlessQuiz.qs[r8FlawlessQuiz.qi];
  document.querySelectorAll("#r8FlawlessBox #opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { r8FlawlessQuiz.correct++; btn.classList.add("correct"); document.getElementById("quizFeed").textContent = "✅ صحيح!"; }
  else { r8FlawlessQuiz.mistakes++; btn.classList.add("wrong"); document.getElementById("quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; }
  setTimeout(() => { r8FlawlessQuiz.qi++; r8FlawlessShow(); }, 1000);
}

/* ---------- 69 — صوّت للدرس الجاي ---------- */
function r8Votes() { return r8Get("ea_r8_votes", {}); }
function r8MyVote() { return r8Get(r8UserKey("ea_r8_my_vote"), ""); }
function r8RenderVote() {
  const votes = r8Votes();
  const mine = r8MyVote();
  const total = Object.values(votes).reduce((a, n) => a + (n || 0), 0);
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>🗳️ صوّت للدرس الجاي</h2>
  <p class="muted">أي درس تريد أن يضيفه الأدمن بعد ذلك؟ صوّت لموضوع واحد (يمكنك تغيير صوتك في أي وقت). الأصوات تُحفظ على جهازك الآن، وتُرسل للسيرفر عندما يكون جدول التصويت جاهزاً.</p>
  ${R8_VOTE_TOPICS.map((t) => {
    const n = votes[t.id] || 0;
    const pct = total ? Math.round((n / total) * 100) : 0;
    return `<div class="card" style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>${esc(t.title)}</b><small class="muted" style="display:block">${esc(t.desc)}</small></div>
    <button class="btn small ${mine === t.id ? "green" : ""}" onclick="r8VoteFor('${esc(t.id)}')">${mine === t.id ? "✅ صوتك" : "صوّت 🗳️"}</button></div>
    <div class="r8-bar"><i style="width:${pct}%"></i></div><small class="muted">${n} صوت (${pct}%)</small></div>`;
  }).join("")}
  <p class="muted">مجموع الأصوات على هذا الجهاز: ${total}${(typeof me !== "undefined" && me && me.is_admin) ? ` • <button class="btn small" onclick="setNav('r8-votes-admin')">👑 نتائج الأدمن</button>` : ""}</p></div>`;
}
async function r8VoteFor(topicId) {
  const votes = r8Votes();
  const mine = r8MyVote();
  if (mine === topicId) { toast("هذا هو صوتك الحالي بالفعل ✅"); return; }
  if (mine && votes[mine] > 0) votes[mine]--;
  votes[topicId] = (votes[topicId] || 0) + 1;
  r8Set("ea_r8_votes", votes);
  r8Set(r8UserKey("ea_r8_my_vote"), topicId);
  try {
    if (typeof sb !== "undefined" && sb && typeof me !== "undefined" && me && !me.guest) {
      await sb.from("lesson_votes").insert({ user_id: me.id, topic: topicId });
    }
  } catch (e) {}
  toast("🗳️ تم تسجيل صوتك! شكراً لمشاركتك");
  r8RenderVote();
}
function r8RenderVotesAdmin() {
  if (typeof me === "undefined" || !me || !me.is_admin) {
    view.innerHTML = `<div class="card center">${r8Back()}<div class="big">👑</div><h2>نتائج التصويت — الأدمن فقط</h2><p class="muted">هذا القسم للأدمن فقط.</p></div>`;
    return;
  }
  const votes = r8Votes();
  const total = Object.values(votes).reduce((a, n) => a + (n || 0), 0);
  const rows = R8_VOTE_TOPICS.map((t) => ({ t, n: votes[t.id] || 0 })).sort((a, b) => b.n - a.n);
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>👑 نتائج التصويت — الدرس الجاي (${total} صوتاً)</h2>
  <p class="muted">من بيانات هذا الجهاز (الأصوات المحلية). بعد تشغيل جدول lesson_votes على السيرفر ستظهر هنا أصوات كل الأعضاء.</p>
  ${rows.map((r, i) => `<div class="task-row"><div><b>${i + 1}. ${esc(r.t.title)}</b><small class="muted" style="display:block">${esc(r.t.desc)}</small></div><b>${r.n} صوت</b></div>`).join("")}
  ${total === 0 ? "<p class='muted'>لا أصوات بعد — شجّع الأعضاء على التصويت من قسم «صوّت للدرس الجاي».</p>" : ""}</div>`;
}

/* ---------- 70 — سؤال اليوم الجماعي ---------- */
function r8DailyQKey() { return r8UserKey("ea_r8_dailyq_" + todayStr()); }
function r8DailyQStats() { return r8Get("ea_r8_dailyq_stats", {}); }
function r8RenderDailyQ() {
  const q = r8TodayDailyQ();
  const mine = r8Get(r8DailyQKey(), null);
  const stats = r8DailyQStats()[todayStr()] || { correct: 0, total: 0 };
  const pct = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
  view.innerHTML = `<div class="card">${r8Back()}
  <h2>👥 سؤال اليوم الجماعي</h2>
  <p class="muted">سؤال واحد كل يوم لكل الأعضاء — أجب أولاً، ثم شاهد نتيجة المجموعة. النسبة أدناه محسوبة من إجابات هذا الجهاز فقط حتى يتوفر جدول السيرفر (daily_question_answers).</p>
  <p class="quiz-q">${esc(q.q)}</p>
  ${mine ? `<div class="banner ${mine.is_correct ? "ok" : "warn"}">${mine.is_correct ? "✅ إجابتك صحيحة!" : `❌ إجابتك كانت: ${esc(mine.answer)} — الصحيح: <b>${esc(q.answer)}</b>`}</div>
  <p>${esc(q.explain)}</p>
  <div class="card accent"><b>📊 نتيجة المجموعة (هذا الجهاز):</b> ${pct}% أجابوا صحيحاً (${stats.correct} من ${stats.total})</div>
  <p class="muted">تعال غداً لسؤال جديد!</p>`
  : `<div id="opts">${q.options.map((o) => `<button class="opt" onclick="r8DailyQAnswer('${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted">لم يجب أحد على هذا الجهاز بعد اليوم؟ النسبة تظهر بعد إجابتك.</p>`}</div>`;
}
function r8DailyQAnswer(chosen) {
  const q = r8TodayDailyQ();
  if (r8Get(r8DailyQKey(), null)) { toast("أجبت عن سؤال اليوم بالفعل ✅"); return; }
  const ok = chosen === q.answer;
  r8Set(r8DailyQKey(), { answer: chosen, is_correct: ok, date: todayStr() });
  const stats = r8DailyQStats();
  const s = stats[todayStr()] || { correct: 0, total: 0 };
  s.total++; if (ok) s.correct++;
  stats[todayStr()] = s;
  r8Set("ea_r8_dailyq_stats", stats);
  if (ok) { try { awardXp(10, "daily-question"); } catch (e) {} }
  try {
    if (typeof sb !== "undefined" && sb && typeof me !== "undefined" && me && !me.guest) {
      sb.from("daily_question_answers").insert({ user_id: me.id, day: todayStr(), answer: chosen, is_correct: ok }).then(() => {}).catch(() => {});
    }
  } catch (e) {}
  toast(ok ? "✅ إجابة صحيحة! +10 نقاط" : "❌ إجابة غير صحيحة — شاهد الصحيح");
  r8RenderDailyQ();
}

/* ---------- خطافات الرئيسية ---------- */
function r8HomeHTML() {
  try {
    const t = r8TodaySentence();
    const due = r8LongDueList().length;
    const q = r8TodayDailyQ();
    const mine = r8Get(r8DailyQKey(), null);
    let h = `<div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><b>💬 جملة اليوم</b><p class="en-sentence" style="font-size:16px;margin:4px 0">${esc(t.en)}</p><p class="muted">${esc(t.ar)}</p></div><button class="speak-btn" onclick="speak('${esc(t.en).replace(/'/g, "\\'")}')">🔊</button></div>
    <button class="btn small ghost" onclick="setNav('r8-sentence')">كل جمل اليوم 📖</button></div>`;
    if (due > 0) h += `<div class="card accent"><b>🗓️ مراجعة 30 يوماً: ${due} كلمة</b><p class="muted">كلمات مرّ على آخر مراجعة لها 30 يوماً أو أكثر — راجعها لتثبيتها.</p><button class="btn small" onclick="setNav('r8-long-review')">ابدأ المراجعة 🔁</button></div>`;
    h += `<div class="card"><b>👥 سؤال اليوم الجماعي</b><p class="muted">${mine ? "أجبت عن سؤال اليوم ✅ — شاهد نتيجة المجموعة." : esc(q.q)}</p><button class="btn small" onclick="setNav('r8-dailyq')">${mine ? "شاهد النتيجة 📊" : "أجب عن السؤال ✍️"}</button></div>`;
    return h;
  } catch (e) { return ""; }
}

/* ---------- التسجيل: الدرج + المسارات + خطافات الرئيسية ---------- */
window.EA_ROUTES = window.EA_ROUTES || {};
Object.assign(EA_ROUTES, {
  "r8-sentence": r8RenderSentence,
  "r8-listen": r8RenderListen,
  "r8-long-review": r8RenderLongReview,
  "r8-mistakes": r8RenderMistakes,
  "r8-emergency": r8RenderEmergency,
  "r8-abbrev": r8RenderAbbrev,
  "r8-movies": r8RenderMovies,
  "r8-wave": r8RenderWave,
  "r8-mywords-quiz": r8RenderFavQuiz,
  "r8-flawless": r8RenderFlawless,
  "r8-vote": r8RenderVote,
  "r8-votes-admin": r8RenderVotesAdmin,
  "r8-dailyq": r8RenderDailyQ
});
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
EA_DRAWER_FNS.push(function () {
  const secs = [
    { title: "تعلّم يومي جديد", items: [
      { ico: "💬", nav: "r8-sentence", name: "جملة اليوم", desc: "جملة جديدة كل يوم" },
      { ico: "🎧", nav: "r8-listen", name: "تحدي الاستماع اليومي", desc: "استمع وأجب — +10 لكل صح" },
      { ico: "🗓️", nav: "r8-long-review", name: "مراجعة 30 يوماً", desc: "كلمات مضى عليها شهر" },
      { ico: "⚠️", nav: "r8-mistakes", name: "أخطاء شائعة", desc: "اختر الجملة الصحيحة" },
      { ico: "🚨", nav: "r8-emergency", name: "مواقف طارئة بالإنجليزي", desc: "مستشفى وطوارئ وسفر" },
      { ico: "💼", nav: "r8-abbrev", name: "اختصارات الشغل", desc: "ASAP وFYI وغيرها" },
      { ico: "🎬", nav: "r8-movies", name: "جمل من الأفلام", desc: "جمل مشهورة ونطقها" },
      { ico: "🌊", nav: "r8-wave", name: "النطق بالموجة", desc: "قارن موجتك بصرياً" },
      { ico: "⭐", nav: "r8-mywords-quiz", name: "اختبار من كلماتي المحفوظة", desc: "10 أسئلة من كلماتك" },
      { ico: "💯", nav: "r8-flawless", name: "تحدي بدون أخطاء", desc: "+25 ووسام بلا خطأ" },
      { ico: "👥", nav: "r8-dailyq", name: "سؤال اليوم الجماعي", desc: "سؤال واحد لكل الأعضاء" }
    ] },
    { title: "المجتمع", items: [
      { ico: "🗳️", nav: "r8-vote", name: "صوّت للدرس الجاي", desc: "اختر الدرس القادم" }
    ] }
  ];
  try { if (typeof me !== "undefined" && me && me.is_admin) secs.push({ title: "الأدمن", items: [
    { ico: "👑", nav: "r8-votes-admin", name: "نتائج التصويت", desc: "أصوات الدرس الجاي" }
  ] }); } catch (e) {}
  return secs;
});
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
EA_HOME_HTML.push(function () { return r8HomeHTML(); });
