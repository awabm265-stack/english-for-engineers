"use strict";
/* ============================================================
   app10.js — «ENGLISH PRIME» | الاقتراحات 202–221
   (وافق أواب على بناء الكل 17 ديسمبر 2026؛ النشر مرة واحدة في النهاية)
   - طرق العرض: window.EA_ROUTES (معرّفات r10-*)، الدرج عبر r9Add
   - يعيد استخدام مساعدات app9.js (r9Get/r9Set/r9AllWords...) لأنه يُحمَّل بعده.
   - كل Supabase local-first مع بديل localStorage.
   - لا درجات نطق آلية مزيّفة، لا أرقام مختلقة، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];

function r10Uid() { return "loc-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 99999); }
function r10DayDiff(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }
function r10AddDays(dateStr, n) { const d = new Date(dateStr + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function r10SpeakRate(text, rate) { try { speakSafe(text, getAccent(), { rate: rate }); } catch (e) { speak(text); } }

/* ============================================================
   202 — تقرير «سنتك مع الإنجليزي»: حصاد السنة في بطاقة واحدة
   أرقام حقيقية من حسابك ونشاطك داخل التطبيق فقط.
   ============================================================ */
function r10YearData() {
  const u = me || {};
  const stats = {
    xp: u.xp || 0, streak: u.streak || 0,
    lessons: (typeof doneLessons === "function" ? doneLessons().length : (u.lessons_completed || []).length),
    words: u.words_learned || 0, badges: (u.badges || []).length,
    favs: (function () { try { return (getFavs() || []).length; } catch (e) { return 0; } })(),
    listen: (typeof r2bStatGet === "function" ? r2bStatGet("listen") : 0),
    rec: (typeof r2bStatGet === "function" ? r2bStatGet("rec") : 0),
    journal: r9Get("ea10_journal", []).length,
    score: (typeof r9ScoreCalc === "function" && me) ? r9ScoreCalc(me) : null
  };
  let type = "🌱 البادئ الواعد", why = "سنتك بدأت — والاستمرار هو السر كله.";
  if (stats.streak >= 30) { type = "🔥 صاحب الستريك الطويل"; why = "سلسلة " + stats.streak + " يوماً — الانضباط عندك عادة لا حماس مؤقت."; }
  else if (stats.favs >= 50 || stats.words >= 300) { type = "🎯 صائد الكلمات"; why = "تجمع الكلمات وتراجعها — مفرداتك تنمو كل أسبوع."; }
  else if (stats.rec >= 30) { type = "🎙️ المتحدث الجريء"; why = "تسجل صوتك وتتكلم — أشجع خطوة في تعلم لغة."; }
  else if (stats.lessons >= 15) { type = "📚 مكمل المراحل"; why = "تنهي الدروس مرحلة بعد مرحلة بلا توقف."; }
  else if (stats.listen >= 50) { type = "🎧 الأذن الذهبية"; why = "تستمع كثيراً — أذنك تلتقط الإنجليزي قبل لسانك."; }
  return { stats: stats, type: type, why: why };
}
function r10YearText() {
  const d = r10YearData(), s = d.stats;
  return "🏆 سنتي مع الإنجليزي — ENGLISH PRIME\n" +
    "نوعي كمتعلم: " + d.type + "\n" +
    "⭐ XP: " + s.xp + " | 🔥 أطول سلسلة حالية: " + s.streak + " يوم\n" +
    "📚 دروس مكتملة: " + s.lessons + " | 🏅 أوسمة: " + s.badges + "\n" +
    (s.score !== null ? "🎯 English Score: " + s.score + "/100\n" : "") +
    "أتعلم الإنجليزي كل يوم، خطوة خطوة 💪";
}
function renderR10Year() {
  const d = r10YearData(), s = d.stats;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🏆 سنتك مع الإنجليزي</h2>
  <p class="muted">حصاد رحلتك كلها في بطاقة واحدة — أرقام حقيقية من نشاطك داخل التطبيق، لا أرقام مختلقة.</p>
  <div class="accent-box" style="text-align:center">
    <div style="font-size:44px">🏆</div>
    <h3 style="margin:4px 0">${esc(d.type)}</h3>
    <p class="muted">${esc(d.why)}</p>
  </div>
  <div class="stats">
    <div class="stat"><b>${s.xp}</b><span>نقطة XP</span></div>
    <div class="stat"><b>${s.streak} 🔥</b><span>سلسلة أيام</span></div>
    <div class="stat"><b>${s.lessons}</b><span>دروس مكتملة</span></div>
    <div class="stat"><b>${s.badges} 🏅</b><span>أوسمة</span></div>
    <div class="stat"><b>${s.favs} ⭐</b><span>كلمات محفوظة</span></div>
    <div class="stat"><b>${s.journal} 📓</b><span>يوميات مكتوبة</span></div>
    ${s.score !== null ? `<div class="stat"><b>${s.score}/100</b><span>English Score</span></div>` : ""}
  </div>
  <canvas id="r10YearCanvas" width="720" height="720" style="width:100%;max-width:360px;display:block;margin:12px auto;border-radius:16px"></canvas>
  <button class="btn green" onclick="r10YearShare()">📲 شاركها على واتساب</button>
  <button class="btn ghost" onclick="r10YearDownload()">⬇️ نزّل البطاقة صورة</button>
  <p class="muted">شارك حصادك مع أصدقائك — لحظة فخر واحدة تجلب متعلمين جدداً أكثر من أي إعلان.</p></div>`;
  r10YearDraw();
}
function r10YearDraw() {
  const c = $("#r10YearCanvas"); if (!c || !c.getContext) return;
  const d = r10YearData(), s = d.stats, x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 720, 720);
  g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#14532d");
  x.fillStyle = g; x.fillRect(0, 0, 720, 720);
  x.strokeStyle = "#d4af37"; x.lineWidth = 6; x.strokeRect(24, 24, 672, 672);
  x.textAlign = "center"; x.fillStyle = "#d4af37";
  x.font = "bold 44px sans-serif"; x.fillText("ENGLISH PRIME", 360, 110);
  x.fillStyle = "#fff"; x.font = "bold 40px sans-serif";
  x.fillText("🏆 My Year in English", 360, 185);
  x.font = "bold 36px sans-serif"; x.fillText(d.type.replace(/^[^\s]+\s/, ""), 360, 265);
  x.font = "32px sans-serif"; x.fillStyle = "#e2e8f0";
  const lines = ["⭐ XP: " + s.xp, "🔥 Streak: " + s.streak + " days", "📚 Lessons: " + s.lessons, "🏅 Badges: " + s.badges];
  if (s.score !== null) lines.push("🎯 English Score: " + s.score + "/100");
  lines.forEach((l, i) => x.fillText(l, 360, 355 + i * 62));
  x.fillStyle = "#d4af37"; x.font = "bold 30px sans-serif";
  x.fillText("GLOBAL MASTERY", 360, 665);
}
function r10YearShare() {
  const t = encodeURIComponent(r10YearText());
  window.open("https://wa.me/?text=" + t, "_blank");
  r9XpOnce("ea10_year_xp", 10, "year-review-share");
}
function r10YearDownload() {
  const c = $("#r10YearCanvas"); if (!c) return;
  try {
    const a = document.createElement("a");
    a.download = "english-prime-year.png"; a.href = c.toDataURL("image/png"); a.click();
    toast("⬇️ نُزّلت بطاقة سنتك");
  } catch (e) { toast("⚠️ تعذّر تنزيل الصورة على هذا الجهاز"); }
}
r9Add(0, "🏆", "r10-year", "سنتك مع الإنجليزي", "حصاد السنة في بطاقة واحدة");
EA_ROUTES["r10-year"] = renderR10Year;

/* ============================================================
   203 — وحدات مصغّرة: درس دقيقتين يعلّم نقطة واحدة (3 أسئلة)
   ============================================================ */
const R10_MINI = [
  { t: "a / an قبل الكلمات", teach: "نقول a قبل صوت ساكن (a book) و an قبل صوت متحرك (an apple, an hour لأن h صامتة).", qs: [["___ apple a day keeps the doctor away.", ["a", "an", "the"], 1], ["She is ___ engineer.", ["a", "an", "—"], 1], ["I need ___ umbrella.", ["a", "an", "the"], 1]] },
  { t: "much / many", teach: "many مع المعدود (many people) و much مع غير المعدود (much time, much money).", qs: [["How ___ people came?", ["much", "many", "more"], 1], ["I don't have ___ time.", ["many", "much", "few"], 1], ["How ___ money do you need?", ["many", "much", "lot"], 1]] },
  { t: "since / for", teach: "since + نقطة بداية (since Monday) و for + مدة (for two years).", qs: [["I have lived here ___ 2020.", ["for", "since", "from"], 1], ["We waited ___ two hours.", ["since", "for", "at"], 1], ["She has worked here ___ March.", ["for", "since", "in"], 1]] },
  { t: "say / tell", teach: "say + الكلام (say hello) و tell + الشخص (tell me, tell a story).", qs: [["Please ___ me the truth.", ["say", "tell", "speak"], 1], ["He didn't ___ anything.", ["tell", "say", "talk"], 1], ["___ a story, grandma!", ["Say", "Tell", "Speak"], 1]] },
  { t: "borrow / lend", teach: "borrow = آخذ مؤقتاً، lend = أُعطي مؤقتاً. Can I borrow your pen? / Can you lend me your pen?", qs: [["Can I ___ your charger?", ["lend", "borrow", "take"], 1], ["I will ___ you my book.", ["borrow", "lend", "give back"], 1], ["He ___ money from the bank.", ["lent", "borrowed", "gave"], 1]] },
  { t: "fun / funny", teach: "fun = ممتع (a fun day) و funny = مضحك (a funny joke).", qs: [["The party was great ___!", ["funny", "fun", "funnier"], 1], ["That joke is very ___.", ["fun", "funny", "funs"], 1], ["Learning English is ___ with friends.", ["funny", "fun", "funniest"], 1]] },
  { t: "arrive in / arrive at", teach: "arrive in + مدينة/بلد، arrive at + مكان محدد (المطار، المحطة).", qs: [["We arrived ___ Khartoum at night.", ["at", "in", "on"], 1], ["The train arrives ___ the station.", ["in", "at", "to"], 1], ["She arrived ___ Cairo yesterday.", ["at", "in", "on"], 1]] },
  { t: "do / make", teach: "do للمهام والواجبات (do homework, do work) و make للصنع والإنتاج (make tea, make a decision).", qs: [["Please ___ your homework.", ["make", "do", "take"], 1], ["Let's ___ a decision today.", ["do", "make", "have"], 1], ["Who ___ the cooking at home?", ["makes", "does", "takes"], 1]] },
  { t: "very / too", teach: "very = جداً (إيجابي/محايد) و too = أكثر من اللازم (مشكلة): too hot = حار أكثر مما يُحتمل.", qs: [["This tea is ___ hot to drink.", ["very", "too", "much"], 1], ["She speaks English ___ well.", ["too", "very", "enough"], 1], ["The box is ___ heavy for me.", ["very", "too", "so much"], 1]] },
  { t: "will / going to", teach: "going to لخطة مقررة مسبقاً، و will لقرار لحظي أو وعد.", qs: [["Look at the clouds! It ___ rain.", ["will", "is going to", "would"], 1], ["— The phone is ringing. — I ___ answer it.", ["am going to", "will", "go to"], 1], ["We ___ travel next month. We booked the tickets.", ["will to", "are going to", "go"], 1]] },
  { t: "look at / look for / look after", teach: "look at = انظر إلى، look for = ابحث عن، look after = اعتنِ بـ.", qs: [["I am ___ my keys. I lost them!", ["looking at", "looking for", "looking after"], 1], ["Please ___ the baby while I cook.", ["look at", "look for", "look after"], 2], ["___ the board, please.", ["Look for", "Look at", "Look after"], 1]] },
  { t: "used to", teach: "used to + فعل = كنت أفعل في الماضي ولم أعد: I used to smoke. وللسؤال: Did you use to...?", qs: [["I ___ play football every day when I was young.", ["use to", "used to", "am used"], 1], ["She ___ live in a village.", ["used to", "uses to", "use"], 0], ["Did you ___ study at night?", ["used to", "use to", "using"], 1]] }
];
let r10Mini = null;
function r10MiniDone() { return r9Get("ea10_mini_done", []); }
function renderR10Mini() {
  const done = r10MiniDone();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 وحدات مصغّرة</h2>
  <p class="muted">درس دقيقتين يعلّم نقطة واحدة صغيرة: شرح قصير + 3 أسئلة. وحدة جديدة تنفتح كلما أكملت التي قبلها — إحساس تقدم كل يومين، لا كل مرحلة.</p>
  <p><span class="pill">أكملت ${done.length} من ${R10_MINI.length}</span></p>
  ${R10_MINI.map((m, i) => {
    const isDone = done.includes(i), open = i === 0 || done.includes(i - 1) || isDone;
    return `<div class="word-card"><p><b>${isDone ? "✅" : open ? "🧩" : "🔒"} ${esc(m.t)}</b></p>
    ${open ? `<button class="btn small ${isDone ? "ghost" : "green"}" onclick="r10MiniStart(${i})">${isDone ? "راجعها" : "ابدأ (دقيقتان)"}</button>` : `<p class="muted">أكمل الوحدة السابقة أولاً.</p>`}</div>`;
  }).join("")}</div>`;
}
function r10MiniStart(i) { r10Mini = { i: i, qi: 0, got: 0, answered: -1 }; r10MiniShow(); }
function r10MiniShow() {
  const m = R10_MINI[r10Mini.i], q = m.qs[r10Mini.qi];
  if (!q) {
    const done = r10MiniDone();
    if (!done.includes(r10Mini.i)) { done.push(r10Mini.i); r9Set("ea10_mini_done", done); }
    view.innerHTML = `<div class="card center"><div class="big">🧩🎉</div>
    <h2>أكملت «${esc(m.t)}»</h2><p>نتيجتك: <b>${r10Mini.got}/3</b></p>
    <p class="muted">${esc(m.teach)}</p>
    <button class="btn green" onclick="renderR10Mini()">الوحدة التالية ←</button></div>`;
    r9XpOnce("ea10_mini_xp_" + r10Mini.i, 10, "mini-unit");
    return;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 ${esc(m.t)}</h2>
  <div class="accent-box"><p>${esc(m.teach)}</p></div>
  <p class="muted">سؤال ${r10Mini.qi + 1} من 3</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q[0])}</p>
  <div>${q[1].map((o, j) => `<button class="opt" dir="ltr" ${r10Mini.answered >= 0 ? "disabled" : ""} style="${r10Mini.answered >= 0 && j === q[2] ? "border-color:#22c55e;background:#dcfce7" : r10Mini.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10MiniAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Mini.answered >= 0 ? `<p>${r10Mini.answered === q[2] ? "✅ صحيح!" : "❌ الصحيحة مظللة بالأخضر."}</p><button class="btn green" onclick="r10Mini.qi++;r10Mini.answered=-1;r10MiniShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10MiniAnswer(j) {
  const q = R10_MINI[r10Mini.i].qs[r10Mini.qi];
  r10Mini.answered = j;
  if (j === q[2]) { r10Mini.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r10MiniShow();
}
r9Add(3, "🧩", "r10-mini", "وحدات مصغّرة", "درس دقيقتين، نقطة واحدة");
EA_ROUTES["r10-mini"] = renderR10Mini;

/* ============================================================
   204 — «خريطة أصواتك»: مؤشر إتقان لكل صوت صعب على العربي
   المؤشر من تمارين التمييز السمعي + تقييمك الذاتي بعد التسجيل —
   لا درجة نطق آلية مختلقة.
   ============================================================ */
const R10_SOUNDS = [
  { id: "th", label: "th (think / this)", tip: "طرف اللسان بين الأسنان، هواء يخرج: think. وللصوت المجهور اهتزاز: this.", pairs: [["think", "sink"], ["three", "tree"], ["mouth", "mouse"], ["this", "dis"]] },
  { id: "pb", label: "p / b (park / bark)", tip: "p نفخة هواء قوية بلا اهتزاز حنجرة، b أخف مع اهتزاز. ضع يدك أمام فمك واشعر بالفرق.", pairs: [["park", "bark"], ["pig", "big"], ["cap", "cab"], ["pear", "bear"]] },
  { id: "vf", label: "v / f (very / ferry)", tip: "الأسنان العليا على الشفة السفلى: v مع اهتزاز، f هواء فقط.", pairs: [["very", "ferry"], ["van", "fan"], ["leave", "leaf"], ["vest", "fest"]] },
  { id: "r", label: "r (red / right)", tip: "الإنجليزية r لا تُقرع باللسان كالعربية: اللسان يتراجع ولا يلمس سقف الفم.", pairs: [["red", "led"], ["right", "light"], ["grass", "glass"], ["arrive", "alive"]] },
  { id: "l", label: "l (light / night)", tip: "طرف اللسان خلف الأسنان العليا: light. في آخر الكلمة أثقل: full.", pairs: [["light", "night"], ["low", "no"], ["collect", "correct"], ["full", "fool"]] },
  { id: "chsh", label: "ch / sh (chair / share)", tip: "ch تبدأ بانفجار قصير (chair) و sh هواء ممتد (share).", pairs: [["chair", "share"], ["cheap", "sheep"], ["watch", "wash"], ["chip", "ship"]] },
  { id: "i-ee", label: "i / ee (ship / sheep)", tip: "ship قصيرة مرتخية، sheep طويلة مشدودة مع ابتسامة.", pairs: [["ship", "sheep"], ["bin", "bean"], ["sit", "seat"], ["live", "leave"]] },
  { id: "ae", label: "a القصيرة (cat / cut)", tip: "cat فم مفتوح واسع، cut قصيرة من الحلق. لا تجعلهما صوتاً واحداً.", pairs: [["cat", "cut"], ["bad", "bud"], ["hat", "hut"], ["map", "mup"]] },
  { id: "ng", label: "ng (sing / sin)", tip: "آخر اللسان يرتفع وينتهي الصوت من الأنف بلا g مسموعة: sing.", pairs: [["sing", "sin"], ["king", "kin"], ["long", "lawn"], ["ring", "rin"]] },
  { id: "w", label: "w (west / vest)", tip: "الشفتان دائرتان كأنك تنفخ شمعة: west — لا أسنان على الشفة كما في v.", pairs: [["west", "vest"], ["wine", "vine"], ["wet", "vet"], ["worse", "verse"]] }
];
function r10SoundData() { return r9Get("ea10_sounds", {}); }
function r10SoundScore(id) {
  const d = r10SoundData()[id] || { quizOk: 0, quizAll: 0, self: 0, selfN: 0 };
  if (!d.quizAll && !d.selfN) return null;
  const quiz = d.quizAll ? d.quizOk / d.quizAll : null;
  const self = d.selfN ? d.self / (d.selfN * 2) : null; // self: 0/1/2 لكل تقييم
  const parts = [quiz, self].filter((x) => x !== null);
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
function renderR10Sounds() {
  const scored = R10_SOUNDS.map((s) => ({ s: s, v: r10SoundScore(s.id) }));
  const weakest = scored.filter((x) => x.v !== null).sort((a, b) => a.v - b.v)[0];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🗺️ خريطة أصواتك</h2>
  <p class="muted">مؤشر إتقان لكل صوت صعب على العربي — محسوب من تمارين التمييز السمعي وتقييمك الذاتي بعد التسجيل، لا من درجة نطق آلية مختلقة.</p>
  ${weakest ? `<div class="banner warn">🎯 صوتك الأضعف الآن: <b dir="ltr">${esc(weakest.s.label)}</b> (${weakest.v}٪) — ابدأ به اليوم.</div>` : `<p class="muted">لم تتدرب بعد — اختر صوتاً وابدأ بتمرين التمييز.</p>`}
  ${scored.map(({ s, v }) => `<div class="word-card">
    <p><b dir="ltr">${esc(s.label)}</b> ${v === null ? `<span class="pill">لم يُقاس بعد</span>` : `<span class="pill">${v}٪</span>`}</p>
    <div class="progress"><i style="width:${v || 0}%"></i></div>
    <p class="muted">${esc(s.tip)}</p>
    <button class="btn small green" onclick="r10SoundQuiz('${s.id}')">👂 تمرين تمييز</button>
    <button class="btn small ghost" onclick="r10SoundSelf('${s.id}')">🎙️ سجّل وقيّم نفسك</button>
  </div>`).join("")}</div>`;
}
let r10Sq = null;
function r10SoundQuiz(id) {
  const s = R10_SOUNDS.find((x) => x.id === id);
  const rounds = r9Shuffle(s.pairs).map((p) => { const target = Math.random() < 0.5 ? 0 : 1; return { opts: p, target: target }; });
  r10Sq = { id: id, rounds: rounds, i: 0, got: 0, answered: -1 };
  r10SqShow(true);
}
function r10SqShow(speakIt) {
  const s = R10_SOUNDS.find((x) => x.id === r10Sq.id), r = r10Sq.rounds[r10Sq.i];
  if (!r) {
    const d = r10SoundData(); const cur = d[r10Sq.id] || { quizOk: 0, quizAll: 0, self: 0, selfN: 0 };
    cur.quizOk += r10Sq.got; cur.quizAll += r10Sq.rounds.length; d[r10Sq.id] = cur; r9Set("ea10_sounds", d);
    view.innerHTML = `<div class="card center"><div class="big">👂🎉</div><h2>انتهى تمرين ${esc(s.label)}</h2>
    <p>ميّزت صحيحاً <b>${r10Sq.got}/${r10Sq.rounds.length}</b> — مؤشرك الآن <b>${r10SoundScore(r10Sq.id)}٪</b></p>
    <button class="btn green" onclick="renderR10Sounds()">رجوع لخريطة الأصوات</button></div>`;
    r9XpOnce("ea10_sound_xp", 10, "sound-map");
    return;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👂 ميّز الصوت: <span dir="ltr">${esc(s.label)}</span></h2>
  <p class="muted">اسمع الكلمة ثم اختر ما سمعته فعلاً (${r10Sq.i + 1}/${r10Sq.rounds.length})</p>
  <button class="btn" onclick="speak('${esc(r.opts[r.target])}')">🔊 اسمع الكلمة</button>
  <button class="btn ghost" onclick="speakSlow('${esc(r.opts[r.target])}')">🐢 ببطء</button>
  <div style="margin-top:10px">${r.opts.map((o, j) => `<button class="opt" dir="ltr" ${r10Sq.answered >= 0 ? "disabled" : ""} style="${r10Sq.answered >= 0 && j === r.target ? "border-color:#22c55e;background:#dcfce7" : r10Sq.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10SqAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Sq.answered >= 0 ? `<p>${r10Sq.answered === r.target ? "✅ أذنك التقطتها!" : "❌ سمعتَ الأخرى — أعد الاستماع وقارن."}</p><button class="btn green" onclick="r10Sq.i++;r10Sq.answered=-1;r10SqShow(true)">التالي ←</button>` : ""}
  </div>`;
  if (speakIt) setTimeout(() => speak(r.opts[r.target]), 350);
}
function r10SqAnswer(j) {
  const r = r10Sq.rounds[r10Sq.i];
  r10Sq.answered = j;
  if (j === r.target) { r10Sq.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r10SqShow(false);
}
function r10SoundSelf(id) {
  const s = R10_SOUNDS.find((x) => x.id === id);
  const word = s.pairs[0][0];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎙️ <span dir="ltr">${esc(s.label)}</span></h2>
  <p class="muted">${esc(s.tip)}</p>
  <p>اسمع النموذج ثم قلّده بصوت عالٍ:</p>
  <p class="quiz-q" dir="ltr">${s.pairs.map((p) => esc(p[0])).join(" • ")}</p>
  <button class="btn" onclick="speak('${esc(s.pairs.map((p) => p[0]).join(', '))}')">🔊 اسمع النموذج</button>
  <button class="btn ghost" onclick="speakSlow('${esc(word)}')">🐢 ${esc(word)} ببطء</button>
  <p style="margin-top:12px"><b>كيف كان نطقك بصدق؟</b> (تقييمك الذاتي يدخل مؤشر الخريطة)</p>
  <button class="btn ghost" onclick="r10SoundSelfRate('${id}',0)">😣 صعب عليّ</button>
  <button class="btn ghost" onclick="r10SoundSelfRate('${id}',1)">🙂 قريب</button>
  <button class="btn green" onclick="r10SoundSelfRate('${id}',2)">😎 واضح</button>
  </div>`;
}
function r10SoundSelfRate(id, v) {
  const d = r10SoundData(); const cur = d[id] || { quizOk: 0, quizAll: 0, self: 0, selfN: 0 };
  cur.self += v; cur.selfN += 1; d[id] = cur; r9Set("ea10_sounds", d);
  toast("🗺️ سُجّل تقييمك — مؤشر الصوت الآن " + r10SoundScore(id) + "٪");
  renderR10Sounds();
}
r9Add(1, "🗺️", "r10-sounds", "خريطة أصواتك", "مؤشر إتقان لكل صوت صعب");
EA_ROUTES["r10-sounds"] = renderR10Sounds;

/* ============================================================
   205 — فحص تلقائي قبل إرسال جملتك للأصدقاء
   قواعد «صحّح جملتي» المحلية (#28) + أوليات — بلا ذكاء اصطناعي.
   ============================================================ */
function r10PreCheck(raw) {
  const text0 = String(raw || "").trim();
  let text = text0;
  const warns = [];
  try {
    (typeof R6_FIX_RULES !== "undefined" ? R6_FIX_RULES : []).forEach((rule) => {
      const m = text.match(rule.re);
      if (m) {
        const rep = typeof rule.fix === "function" ? rule.fix(m) : rule.fix;
        text = text.replace(rule.re, rep);
        warns.push(rule.tip);
      }
    });
  } catch (e) {}
  if (/\bi\b/.test(text)) { text = text.replace(/\bi\b/g, "I"); warns.push("الضمير I يُكتب دائماً بحرف كبير."); }
  if (/\ba (apple|orange|egg|hour|engineer|umbrella|idea|office|email)\b/i.test(text)) {
    text = text.replace(/\ba (apple|orange|egg|hour|engineer|umbrella|idea|office|email)\b/gi, "an $1");
    warns.push("قبل صوت متحرك نستخدم an لا a.");
  }
  if (/ {2,}/.test(text)) { text = text.replace(/ {2,}/g, " "); warns.push("مسافات زائدة بين الكلمات."); }
  if (text && /[a-z]/.test(text[0])) { text = text.charAt(0).toUpperCase() + text.slice(1); warns.push("الجملة تبدأ بحرف كبير."); }
  if (text && !/[.?!]$/.test(text)) { text = text + "."; warns.push("علامة ترقيم في نهاية الجملة."); }
  return { original: text0, fixed: text, warns: warns };
}
function renderR10PreCheck() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔎 فحص قبل الإرسال</h2>
  <p class="muted">قبل أن تصل جملتك للأصدقاء للتصحيح، افحصها هنا بقواعد محلية صادقة — فيصحح أصدقاؤك الأخطاء الحقيقية بدل أوليات الإملاء.</p>
  <label>جملتك بالإنجليزية</label>
  <textarea id="r10PreInput" rows="3" dir="ltr" placeholder="i am agree with you yesterday i go to work"></textarea>
  <button class="btn" onclick="r10PreRun()">افحص جملتي 🔎</button>
  <div id="r10PreOut"></div></div>`;
}
function r10PreRun() {
  const raw = ($("#r10PreInput")?.value || "").trim();
  const out = $("#r10PreOut"); if (!out) return;
  if (raw.length < 3) { out.innerHTML = `<p class="muted">اكتب جملة أولاً.</p>`; return; }
  const r = r10PreCheck(raw);
  window.__r10PreFixed = r.fixed;
  out.innerHTML = r.warns.length
    ? `<div class="accent-box"><b>⚠️ ${r.warns.length} تنبيه قبل الإرسال:</b>
       ${r.warns.map((w) => `<p class="muted">• ${esc(w)}</p>`).join("")}
       <p><b>بعد الإصلاح:</b></p><p dir="ltr" style="text-align:left">${esc(r.fixed)}</p>
       <button class="btn small green" onclick="r10PreSend(true)">أرسل النسخة المصلحة للأصدقاء 📸</button>
       <button class="btn small ghost" onclick="r10PreSend(false)">أرسل كما هي</button></div>`
    : `<div class="accent-box"><b>✅ لا تنبيهات — جملتك نظيفة من الأخطاء الشائعة المعروفة.</b>
       <p dir="ltr" style="text-align:left">${esc(r.fixed)}</p>
       <button class="btn small green" onclick="r10PreSend(true)">أرسلها للأصدقاء 📸</button></div>`;
}
async function r10PreSend(useFixed) {
  const raw = ($("#r10PreInput")?.value || "").trim();
  const text = useFixed ? (window.__r10PreFixed || raw) : raw;
  if (!text) return;
  await r2bInsert("moments", "ea2b_moments", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", text_en: text });
  toast("📸 أُرسلت جملتك للأصدقاء للتصحيح");
  r9XpOnce("ea10_precheck_xp", 5, "precheck-send");
  setNav("r2-moments");
}
r9Add(2, "🔎", "r10-precheck", "فحص قبل الإرسال", "راجع جملتك قبل الأصدقاء");
EA_ROUTES["r10-precheck"] = renderR10PreCheck;

/* ============================================================
   206 — «يومية بالإنجليزي»: سطران عن يومك كل مساء
   ============================================================ */
const R10_JOURNAL_QS = [
  "What did you do today?", "What was the best moment of your day?", "What did you learn today?",
  "Who did you talk to today?", "What was difficult today? How did you solve it?",
  "What are you thankful for today?", "What will you do tomorrow?", "Describe your day in three sentences."
];
function r10JournalStreak(entries) {
  const days = new Set(entries.map((e) => e.date));
  let streak = 0, d = r9Today();
  if (!days.has(d)) d = r10AddDays(d, -1);
  while (days.has(d)) { streak++; d = r10AddDays(d, -1); }
  return streak;
}
async function renderR10Journal() {
  const entries = r9Get("ea10_journal", []);
  const today = r9Today();
  const todayEntry = entries.find((e) => e.date === today);
  const q = R10_JOURNAL_QS[parseInt(today.replace(/-/g, ""), 10) % R10_JOURNAL_QS.length];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📓 يومية بالإنجليزي</h2>
  <p class="muted">سطران أو ثلاثة عن يومك كل مساء — أصدق تدريب كتابة يومي، وصفحة يوميتك بعد شهر دليل ملموس على تقدمك.</p>
  <p><span class="pill">🔥 سلسلة اليومية: ${r10JournalStreak(entries)} يوم</span> <span class="pill">${entries.length} يومية مكتوبة</span></p>
  <div class="accent-box"><p><b>سؤال الليلة:</b></p><p dir="ltr" style="text-align:left">${esc(q)}</p>
  <button class="btn small ghost" onclick="speak('${esc(q)}')">🔊 اسمع السؤال</button></div>
  <textarea id="r10JournalInput" rows="4" dir="ltr" placeholder="Today I...">${todayEntry ? esc(todayEntry.text) : ""}</textarea>
  <button class="btn green" onclick="r10JournalSave()">${todayEntry ? "حدّث يومية اليوم" : "احفظ يومية الليلة 📓"}</button>
  <button class="btn ghost" onclick="r10JournalCheck()">🔎 افحصها قبل الحفظ</button>
  <div id="r10JournalOut"></div>
  <h3 style="margin-top:14px">📚 يومياتك السابقة</h3>
  ${entries.length ? entries.slice(0, 14).map((e) => `<div class="word-card"><p><b>${esc(e.date)}</b></p><p dir="ltr" style="text-align:left">${esc(e.text)}</p>
    <button class="btn small ghost" onclick="speak(this.dataset.t)" data-t="${esc(e.text)}">🔊 اسمعها</button>
    <button class="btn small ghost" onclick="r10JournalShare('${esc(e.date)}')">📸 أرسلها لتصحيح الأصدقاء</button></div>`).join("")
    : `<p class="muted">لا يوميات بعد — ابدأ الليلة بسطرين فقط.</p>`}
  </div>`;
}
function r10JournalCheck() {
  const raw = ($("#r10JournalInput")?.value || "").trim();
  const out = $("#r10JournalOut"); if (!out) return;
  if (raw.length < 3) { out.innerHTML = `<p class="muted">اكتب سطرين أولاً.</p>`; return; }
  const r = r10PreCheck(raw);
  out.innerHTML = r.warns.length
    ? `<div class="accent-box"><b>⚠️ تنبيهات:</b>${r.warns.map((w) => `<p class="muted">• ${esc(w)}</p>`).join("")}<p dir="ltr" style="text-align:left">${esc(r.fixed)}</p></div>`
    : `<div class="accent-box"><b>✅ نظيفة من الأخطاء الشائعة المعروفة.</b></div>`;
}
async function r10JournalSave() {
  const text = ($("#r10JournalInput")?.value || "").trim();
  if (text.split(/\s+/).length < 5) return toast("✏️ اكتب سطرين على الأقل (5 كلمات فأكثر)");
  const entries = r9Get("ea10_journal", []);
  const today = r9Today();
  const i = entries.findIndex((e) => e.date === today);
  if (i >= 0) entries[i].text = text; else entries.unshift({ date: today, text: text });
  r9Set("ea10_journal", entries.slice(0, 365));
  await r2bInsert("journal_entries", "ea10_journal_server", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", entry_date: today, text_en: text });
  toast("📓 حُفظت يومية الليلة — سلسلتك " + r10JournalStreak(entries) + " يوم 🔥");
  r9XpOnce("ea10_journal_xp", 10, "journal");
  renderR10Journal();
}
async function r10JournalShare(date) {
  const e = r9Get("ea10_journal", []).find((x) => x.date === date);
  if (!e) return;
  await r2bInsert("moments", "ea2b_moments", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", text_en: e.text });
  toast("📸 أُرسلت يوميتك لتصحيح الأصدقاء");
}
r9Add(2, "📓", "r10-journal", "يومية بالإنجليزي", "سطران عن يومك كل مساء");
EA_ROUTES["r10-journal"] = renderR10Journal;

/* ============================================================
   207 — رهان XP «ضاعف أو اخسر»: 7 أيام متتالية أو تخسر الرهان
   ============================================================ */
function r10Wager() { return r9Get("ea10_wager", null); }
function r10WagerStatus(w, today) {
  if (!w) return { state: "none" };
  const checkins = w.checkins || [];
  const days = [];
  for (let i = 0; i < 7; i++) days.push(r10AddDays(w.start, i));
  const missed = days.filter((d) => d < today && !checkins.includes(d));
  if (missed.length) return { state: "lost", missed: missed[0], days: days };
  if (days.every((d) => checkins.includes(d))) return { state: "won", days: days };
  return { state: "active", days: days, doneCount: days.filter((d) => checkins.includes(d)).length, checkedToday: checkins.includes(today) };
}
async function r10WagerResolve() {
  const w = r10Wager(); if (!w || w.resolved) return;
  const st = r10WagerStatus(w, r9Today());
  if (st.state === "won") {
    w.resolved = "won"; r9Set("ea10_wager", w);
    await awardXp(w.stake * 2, "wager-win");
    toast("🎉 ربحت الرهان! +" + (w.stake * 2) + " XP");
  } else if (st.state === "lost") {
    w.resolved = "lost"; r9Set("ea10_wager", w);
    toast("💔 خسرت الرهان — فاتك يوم " + st.missed + ". الرهان الجاي فرصتك.");
  }
}
function renderR10Wager() {
  r10WagerResolve();
  const w = r10Wager();
  const st = r10WagerStatus(w, r9Today());
  let body = "";
  if (!w || w.resolved) {
    body = `${w && w.resolved ? `<div class="accent-box"><b>${w.resolved === "won" ? "🎉 رهانك الأخير: ربحت " + (w.stake * 2) + " XP!" : "💔 رهانك الأخير: خسرت " + w.stake + " XP."}</b></div>` : ""}
    <p>ضع رهاناً من نقاطك: أكمل <b>7 أيام متتالية</b> (سجّل حضورك هنا كل يوم بعد تعلمك) فتسترده <b>مضاعفاً</b> — وإن فاتك يوم واحد خسرته كله.</p>
    <p class="muted">نقاطك الآن: <b>${me ? (me.xp || 0) : 0} XP</b></p>
    <button class="btn green" onclick="r10WagerStart(50)">🎲 راهن بـ 50 XP ← اربح 100</button>
    <button class="btn" onclick="r10WagerStart(100)">🎲 راهن بـ 100 XP ← اربح 200</button>`;
  } else {
    body = `<p>رهانك: <b>${w.stake} XP</b> على 7 أيام من ${esc(w.start)} — الجائزة <b>${w.stake * 2} XP</b>.</p>
    <p>${st.days.map((d) => {
      const done = (w.checkins || []).includes(d);
      const isToday = d === r9Today();
      return `<span class="pill" style="${done ? "background:#dcfce7" : isToday ? "background:#fef9c3" : ""}">${done ? "✅" : isToday ? "⏳" : "⬜"} ${esc(d.slice(5))}</span>`;
    }).join(" ")}</p>
    ${st.checkedToday
      ? `<div class="accent-box"><b>✅ سجلت حضور اليوم.</b><p class="muted">ارجع غداً وسجّل من جديد — يوم واحد منسي يخسرك الرهان كله.</p></div>`
      : `<button class="btn green" onclick="r10WagerCheckin()">✅ تعلمت اليوم — سجّل حضوري</button>
         <p class="muted">سجّل فقط بعد أن تتعلم فعلاً اليوم (درس أو تحدي أو مراجعة).</p>`}`;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎲 ضاعف أو اخسر</h2>
  <p class="muted">الخوف من خسارة الرهان أقوى من مجرد فقدان الستريك — اجعل سلسلتك لعبة مخاطرة يومية.</p>
  ${body}</div>`;
}
async function r10WagerStart(stake) {
  if (!me) return toast("⚠️ سجّل دخولك أولاً");
  if ((me.xp || 0) < stake) return toast("⚠️ نقاطك لا تكفي للرهان بـ " + stake + " XP");
  const ok = await r2bSpendXp(stake);
  if (!ok) return;
  r9Set("ea10_wager", { stake: stake, start: r9Today(), checkins: [], resolved: null });
  toast("🎲 بدأ الرهان! سجّل حضورك كل يوم لمدة 7 أيام");
  renderR10Wager();
}
function r10WagerCheckin() {
  const w = r10Wager(); if (!w) return;
  const today = r9Today();
  w.checkins = w.checkins || [];
  if (!w.checkins.includes(today)) w.checkins.push(today);
  r9Set("ea10_wager", w);
  r10WagerResolve().then(renderR10Wager);
}
r9Add(4, "🎲", "r10-wager", "ضاعف أو اخسر", "راهن XP على 7 أيام متتالية");
EA_ROUTES["r10-wager"] = renderR10Wager;

/* ============================================================
   208 — «حديقة كلماتك»: كل كلمة وردة تذبل إن لم تراجعها
   الحالة من موعد SRS الحقيقي لكل كلمة.
   ============================================================ */
function r10GardenWords() {
  let words = [];
  try { words = words.concat(getFavs() || []); } catch (e) {}
  try { words = words.concat(getHard() || []); } catch (e) {}
  const seen = new Set();
  words = words.filter((w) => w && w.en && !seen.has(w.en.toLowerCase()) && seen.add(w.en.toLowerCase()));
  let srs = {};
  try { srs = getSrs() || {}; } catch (e) {}
  const now = Date.now(), day = 86400000;
  return words.map((w) => {
    const r = srs[w.en];
    let state = "fresh", label = "🌸 مزهرة";
    if (r && r.due) {
      if (r.due <= now - day) { state = "wilted"; label = "🍂 ذابلة — اسقها الآن!"; }
      else if (r.due <= now) { state = "thirsty"; label = "🥀 عطشانة — حان وقتها"; }
      else if (r.due <= now + day) { state = "soon"; label = "🌱 تقترب من العطش"; }
    }
    return { w: w, state: state, label: label, due: r ? r.due : 0 };
  }).sort((a, b) => (a.due || Infinity) - (b.due || Infinity));
}
function renderR10Garden() {
  const garden = r10GardenWords();
  const thirsty = garden.filter((g) => g.state === "thirsty" || g.state === "wilted");
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌷 حديقة كلماتك</h2>
  <p class="muted">كل كلمة محفوظة أو صعبة وردة في حديقتك: تزهر حين تراجعها في موعدها، وتذبل كلما تأخرت عنها. اسقِ العطشانة بالمراجعة قبل أن تذبل.</p>
  ${garden.length ? `<p><span class="pill">🌷 ${garden.length} وردة</span> <span class="pill">🥀 ${thirsty.length} تحتاج سقياً اليوم</span></p>
  ${thirsty.length ? `<button class="btn green" onclick="r10GardenWater()">💧 اسقِ العطشانة (${thirsty.length})</button>` : `<div class="accent-box"><b>✅ حديقتك مزهرة كلها اليوم!</b></div>`}
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
  ${garden.slice(0, 60).map((g) => `<button type="button" onclick="speak('${esc(g.w.en.replace(/'/g, ""))}')" title="${esc(g.label)}" style="background:${g.state === "fresh" ? "#dcfce7" : g.state === "soon" ? "#fef9c3" : g.state === "thirsty" ? "#ffedd5" : "#fee2e2"};border:1px solid #cbd5e1;border-radius:14px;padding:8px 10px;cursor:pointer;font:inherit">
    <span style="font-size:22px">${g.state === "fresh" ? "🌸" : g.state === "soon" ? "🌱" : g.state === "thirsty" ? "🥀" : "🍂"}</span><br><b dir="ltr">${esc(g.w.en)}</b></button>`).join("")}
  </div>
  <p class="muted">اضغط أي وردة لتسمع نطق كلمتها. 🌸 مزهرة • 🌱 تقترب • 🥀 عطشانة • 🍂 ذابلة</p>`
  : `<div class="accent-box"><b>حديقتك فارغة بعد 🌱</b><p class="muted">احفظ كلمات بعلامة ⭐ من الدروس، وستظهر هنا كأزهار ترعاها بالمراجعة.</p></div>`}
  </div>`;
}
let r10Gw = null;
function r10GardenWater() {
  const thirsty = r10GardenWords().filter((g) => g.state === "thirsty" || g.state === "wilted");
  if (!thirsty.length) return renderR10Garden();
  r10Gw = { list: thirsty.slice(0, 10).map((g) => g.w), i: 0, got: 0, answered: "" };
  r10GwShow();
}
function r10GwShow() {
  const w = r10Gw.list[r10Gw.i];
  if (!w) {
    view.innerHTML = `<div class="card center"><div class="big">🌷💧</div><h2>سقيت حديقتك!</h2>
    <p>أجبت صحيحاً على <b>${r10Gw.got}/${r10Gw.list.length}</b> — الوردات الصحيحة عادت مزهرة 🌸</p>
    <button class="btn green" onclick="renderR10Garden()">رجوع للحديقة</button></div>`;
    r9XpOnce("ea10_garden_xp", 10, "word-garden");
    return;
  }
  const pool = r9AllWords().filter((x) => x.en.toLowerCase() !== w.en.toLowerCase());
  const opts = r9Shuffle([w.ar].concat(r9Shuffle(pool).slice(0, 3).map((x) => x.ar)));
  r10Gw.opts = opts;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>💧 اسقِ الوردة (${r10Gw.i + 1}/${r10Gw.list.length})</h2>
  <p class="quiz-q"><span style="font-size:34px">🥀</span> ما معنى <b dir="ltr">${esc(w.en)}</b>؟</p>
  <button class="btn ghost" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
  <div style="margin-top:10px">${opts.map((o) => `<button class="opt" ${r10Gw.answered ? "disabled" : ""} style="${r10Gw.answered && o === w.ar ? "border-color:#22c55e;background:#dcfce7" : r10Gw.answered === o ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10GwAnswer(this.dataset.o)" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div>
  ${r10Gw.answered ? `<p>${r10Gw.answered === w.ar ? "🌸 عادت مزهرة!" : "🍂 ما زالت عطشانة — معناها: " + esc(w.ar)}</p><button class="btn green" onclick="r10Gw.i++;r10Gw.answered='';r10GwShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10GwAnswer(o) {
  const w = r10Gw.list[r10Gw.i];
  r10Gw.answered = o;
  const ok = o === w.ar;
  if (ok) r10Gw.got++;
  try { srsMark(w.en, ok); } catch (e) {}
  if (typeof playSound === "function") playSound(ok ? "correct" : "wrong");
  r10GwShow();
}
r9Add(3, "🌷", "r10-garden", "حديقة كلماتك", "وردة تذبل إن لم تراجعها");
EA_ROUTES["r10-garden"] = renderR10Garden;

/* ============================================================
   209 — «مدرّب الأرقام»: اسمع الرقم واكتب أرقامه
   ============================================================ */
function r10NumGen(mode) {
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  if (mode === "phone") {
    const digits = "01" + Array.from({ length: 9 }, () => r(0, 9)).join("");
    return { speak: digits.split("").join(" "), answer: digits, hint: "رقم هاتف — اكتب الأرقام متصلة بلا مسافات" };
  }
  if (mode === "price") {
    const v = r(3, 950);
    return { speak: v + " dollars", answer: String(v), hint: "سعر بالدولار — اكتب الرقم فقط" };
  }
  if (mode === "year") {
    const v = r(1950, 2030);
    return { speak: String(v), answer: String(v), hint: "سنة — اكتبها أرقاماً" };
  }
  if (mode === "percent") {
    const v = r(2, 99);
    return { speak: v + " percent", answer: String(v), hint: "نسبة مئوية — اكتب الرقم فقط" };
  }
  // trap: thirteen/thirty style
  const teen = Math.random() < 0.5;
  const base = r(3, 9);
  const v = teen ? base + 10 : base * 10;
  return { speak: String(v), answer: String(v), hint: "الفخ الأشهر: thirteen (13) مقابل thirty (30) — ركّز على النهاية" };
}
let r10Num = null;
function renderR10Numbers() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔢 مدرّب الأرقام</h2>
  <p class="muted">في الحياة الحقيقية الرقم يُسمع مرة واحدة سريعاً: سعر، موعد، كود تحقق. اسمع واكتب الأرقام — خطأ في رقم واحد يغيّر كل شيء.</p>
  <button class="btn green" onclick="r10NumStart('mix')">▶️ جلسة مختلطة (10 أرقام)</button>
  <button class="btn ghost" onclick="r10NumStart('trap')">🪤 فخ thirteen / thirty فقط</button>
  <button class="btn ghost" onclick="r10NumStart('phone')">📱 أرقام هواتف فقط</button>
  <div id="r10NumBox"></div></div>`;
}
function r10NumStart(mode) {
  const modes = mode === "mix" ? ["phone", "price", "year", "percent", "trap"] : [mode];
  r10Num = { list: Array.from({ length: 10 }, (_, i) => r10NumGen(modes[i % modes.length])), i: 0, got: 0, answered: null };
  r10NumShow(true);
}
function r10NumShow(speakIt) {
  const box = $("#r10NumBox"); if (!box) return;
  const q = r10Num.list[r10Num.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🔢🎉</div>
    <p>التقطت <b>${r10Num.got}/10</b> أرقام صحيحة من أول سماع.</p>
    <button class="btn green" onclick="renderR10Numbers()">جلسة أخرى</button></div>`;
    r9XpOnce("ea10_numbers_xp", 10, "numbers-trainer");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">رقم ${r10Num.i + 1} من 10 • صحيح: ${r10Num.got}</p>
  <p>${esc(q.hint)}</p>
  <button class="btn" onclick="r10NumSpeak()">🔊 اسمع الرقم</button>
  <button class="btn ghost" onclick="r10NumSpeakSlow()">🐢 ببطء</button>
  <div class="input-row" style="margin-top:10px"><input id="r10NumInput" dir="ltr" inputmode="numeric" placeholder="اكتب الأرقام…" style="text-align:left">
  <button class="btn green" onclick="r10NumCheck()">تحقق ✓</button></div>
  <div id="r10NumFeed">${r10Num.answered === null ? "" : r10Num.answered
    ? `<p>✅ صحيح! الرقم هو <b dir="ltr">${esc(q.answer)}</b></p><button class="btn green" onclick="r10Num.i++;r10Num.answered=null;r10NumShow(true)">التالي ←</button>`
    : `<p>❌ الرقم الصحيح: <b dir="ltr">${esc(q.answer)}</b> — اسمعه مرة أخرى وقارن.</p><button class="btn green" onclick="r10Num.i++;r10Num.answered=null;r10NumShow(true)">التالي ←</button>`}</div>
  </div>`;
  if (speakIt) setTimeout(r10NumSpeak, 350);
}
function r10NumSpeak() { const q = r10Num.list[r10Num.i]; if (q) speak(q.speak); }
function r10NumSpeakSlow() { const q = r10Num.list[r10Num.i]; if (q) speakSlow(q.speak); }
function r10NumCheck() {
  const q = r10Num.list[r10Num.i];
  const v = (($("#r10NumInput")?.value || "").replace(/[^0-9]/g, ""));
  if (!v) return toast("✏️ اكتب الأرقام التي سمعتها أولاً");
  r10Num.answered = v === q.answer;
  if (r10Num.answered) r10Num.got++;
  if (typeof playSound === "function") playSound(r10Num.answered ? "correct" : "wrong");
  r10NumShow(false);
  const inp = $("#r10NumInput"); if (inp) inp.value = v;
}
r9Add(1, "🔢", "r10-numbers", "مدرّب الأرقام", "اسمع الرقم واكتب أرقامه");
EA_ROUTES["r10-numbers"] = renderR10Numbers;

/* ============================================================
   210 — رسائل صوتية في دردشة الأصدقاء (غير متزامنة، أي وقت)
   الصوت يُحفظ على الجهاز (IndexedDB) والبيانات الوصفية تُزامَن
   عبر part21 عند تشغيله — بصدق، لا ادعاء مزامنة صوت غير موجودة.
   ============================================================ */
let r10VcRec = null;
async function renderR10VoiceChat() {
  const res = await r2bLoadList("voice_messages", "ea10_voicechat", "created_at");
  const rows = (res.rows || []).slice(0, 30);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎙️💬 رسائل صوتية للأصدقاء</h2>
  <p class="muted">تحدث بالإنجليزي في أي وقت — بلا موعد حي. سجّل رسالة قصيرة، واسمع رسائل أصدقائك وردّ عليها صوتاً أو تصحيحاً مكتوباً.</p>
  ${res.server ? "" : r9SqlNote("part21")}
  <p class="muted">⚠️ التسجيل الصوتي نفسه يُحفظ على جهازك حالياً؛ تصل أصدقاءك بيانات الرسالة، ويُسمع الصوت بعد تشغيل ملف SQL وتفعيل التخزين.</p>
  <button class="btn green" id="r10VcBtn" onclick="r10VcToggle()">🎙️ سجّل رسالة صوتية (حتى 60 ثانية)</button>
  <div id="r10VcList" style="margin-top:12px">
  ${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> <span class="muted">${esc(timeAgo(m.created_at))} • ${m.seconds || "?"} ثانية</span></p>
    ${m.transcript ? `<p dir="ltr" style="text-align:left">${esc(m.transcript)}</p>` : ""}
    <button class="btn small" onclick="r10VcPlay(${i})">▶️ اسمع</button>
    <button class="btn small ghost" onclick="r10VcCorrect(${i})">✏️ صحّح له</button>
    <div id="r10VcCorr-${i}"></div>
  </div>`).join("") : `<p class="muted">لا رسائل صوتية بعد — كن أول من يتحدث! 🇬🇧</p>`}
  </div></div>`;
  window.__r10VcRows = rows;
}
async function r10VcToggle() {
  const btn = $("#r10VcBtn");
  if (r10VcRec) { try { r10VcRec.recorder.stop(); } catch (e) {} return; }
  if (!navigator.mediaDevices?.getUserMedia) return toast("🎙️ المتصفح لا يدعم التسجيل — جرّب كروم على أندرويد");
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { return toast("🎙️ لم يُسمح بالميكروفون — فعّله من إعدادات المتصفح"); }
  try {
    const chunks = [];
    const rec = new MediaRecorder(stream);
    const started = Date.now();
    r10VcRec = { recorder: rec, stream: stream };
    if (btn) btn.textContent = "⏹️ إيقاف وإرسال";
    toast("🎙️ يُسجَّل الآن… تحدث بالإنجليزية");
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : r10Uid();
      try { await idbPut("r10-vc::" + id, blob); } catch (e) {}
      await r2bInsert("voice_messages", "ea10_voicechat", {
        id: id, author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
        seconds: Math.max(1, Math.round((Date.now() - started) / 1000)), transcript: ""
      });
      r10VcRec = null;
      r2bStatInc("rec", 1);
      toast("✅ أُرسلت رسالتك الصوتية");
      r9XpOnce("ea10_voicechat_xp", 10, "voice-chat");
      renderR10VoiceChat();
    };
    rec.start();
    setTimeout(() => { if (r10VcRec && r10VcRec.recorder === rec) { try { rec.stop(); } catch (e) {} } }, 60000);
  } catch (e) { stream.getTracks().forEach((x) => x.stop()); r10VcRec = null; toast("🎙️ تعذّر التسجيل في هذا المتصفح"); }
}
async function r10VcPlay(i) {
  const m = (window.__r10VcRows || [])[i]; if (!m) return;
  let blob = null;
  try { blob = await idbGet("r10-vc::" + m.id); } catch (e) {}
  if (!blob) return toast("⚠️ التسجيل غير موجود على هذا الجهاز بعد");
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  a.onended = () => URL.revokeObjectURL(url);
  a.play().catch(() => toast("تعذّر تشغيل التسجيل"));
  r2bStatInc("listen", 1);
}
function r10VcCorrect(i) {
  const box = $("#r10VcCorr-" + i); if (!box) return;
  box.innerHTML = `<div class="input-row" style="margin-top:6px"><input id="r10VcCorrInput-${i}" dir="ltr" placeholder="Correction / reply in English…" style="text-align:left">
  <button class="btn small green" onclick="r10VcSendCorr(${i})">أرسل ✏️</button></div>`;
}
async function r10VcSendCorr(i) {
  const m = (window.__r10VcRows || [])[i]; if (!m) return;
  const text = ($("#r10VcCorrInput-" + i)?.value || "").trim();
  if (!text) return toast("✏️ اكتب التصحيح أولاً");
  await r2bInsert("chat_corrections", "ea2b_chatcorr", { message_id: "voice:" + m.id, author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", correction: text });
  toast("✅ أُرسل تصحيحك");
  r9XpOnce("ea10_vc_corr_xp", 5, "voice-chat-correct");
  renderR10VoiceChat();
}
r9Add(4, "🎙️", "r10-voicechat", "رسائل صوتية للأصدقاء", "تحدث في أي وقت، بلا موعد");
EA_ROUTES["r10-voicechat"] = renderR10VoiceChat;

/* ============================================================
   211 — «بطاقات من محادثاتك»: كلماتك الحقيقية تصبح بطاقات SRS
   ============================================================ */
function r10ExtractCards(texts, known) {
  const stop = new Set("the a an and or but if then so to of in on at for with is are was were be been i you he she it we they my your his her our their me him them us this that these those have has had do does did will would can could should not no yes very just".split(" "));
  const found = {};
  texts.forEach((t) => {
    const sentences = String(t || "").split(/(?<=[.?!])\s+/);
    sentences.forEach((sent) => {
      (sent.match(/[A-Za-z][a-z'-]{2,}/g) || []).forEach((raw) => {
        const w = raw.toLowerCase().replace(/'s$/, "");
        if (stop.has(w) || known.has(w) || w.length < 4) return;
        if (!found[w]) found[w] = { en: w, context: sent.trim().slice(0, 160), count: 0 };
        found[w].count++;
      });
    });
  });
  return Object.values(found).sort((a, b) => b.count - a.count);
}
async function r10MyTexts() {
  const texts = [];
  try { r9Get("ea10_journal", []).forEach((e) => texts.push(e.text)); } catch (e) {}
  try {
    const chat = JSON.parse(localStorage.getItem("ea_chat") || "[]");
    chat.filter((m) => me && m.user_id === me.id).forEach((m) => texts.push(m.body));
  } catch (e) {}
  try {
    const res = await r2bLoadList("moments", "ea2b_moments", "created_at");
    (res.rows || []).filter((m) => me && m.author_id === me.id).forEach((m) => texts.push(m.text_en));
  } catch (e) {}
  return texts.filter(Boolean);
}
async function renderR10ChatCards() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🃏 بطاقات من محادثاتك</h2>
  <p class="muted">كلماتك أنت من كلامك الحقيقي — يوميتك، دردشتك، جملك للأصدقاء — تتحول إلى بطاقات مراجعة بجملة السياق الأصلية التي قلتها فيها.</p>
  <div id="r10CcBox"><p class="muted">جارٍ جمع كلماتك من محادثاتك…</p></div></div>`;
  const texts = await r10MyTexts();
  const known = new Set();
  try { (getFavs() || []).forEach((w) => known.add(w.en.toLowerCase())); } catch (e) {}
  try { (getHard() || []).forEach((w) => known.add(w.en.toLowerCase())); } catch (e) {}
  const dict = r9Dict();
  const cards = r10ExtractCards(texts, known).slice(0, 30);
  window.__r10Cards = cards;
  const box = $("#r10CcBox"); if (!box) return;
  box.innerHTML = cards.length
    ? `<p><span class="pill">${cards.length} كلمة من كلامك تنتظر أن تصبح بطاقات</span></p>` +
      cards.map((c, i) => {
        const hit = dict[c.en];
        return `<div class="word-card"><p><b dir="ltr">${esc(c.en)}</b> ${hit ? `<span class="muted">= ${esc(hit.ar)}</span>` : `<span class="muted">(اكتب معناها بنفسك)</span>`} <span class="pill">استعملتها ${c.count} مرة</span></p>
        <p dir="ltr" style="text-align:left" class="muted">“${esc(c.context)}”</p>
        ${hit ? "" : `<div class="input-row"><input id="r10CcAr-${i}" placeholder="معناها بالعربي…"></div>`}
        <button class="btn small ghost" onclick="speak('${esc(c.en)}')">🔊 اسمعها</button>
        <button class="btn small green" onclick="r10CcSave(${i})">🃏 حوّلها لبطاقة مراجعة</button></div>`;
      }).join("")
    : `<div class="accent-box"><b>لا كلمات جديدة بعد 🌱</b><p class="muted">اكتب يوميتك، تحدث في الدردشة، أو أرسل جملة للأصدقاء — وستظهر كلماتك هنا تلقائياً.</p></div>`;
}
function r10CcSave(i) {
  const c = (window.__r10Cards || [])[i]; if (!c) return;
  const hit = r9Dict()[c.en];
  const ar = hit ? hit.ar : (($("#r10CcAr-" + i)?.value || "").trim());
  if (!ar) return toast("✏️ اكتب معناها بالعربي أولاً");
  r9SaveWord({ en: c.en, ar: ar, pron: hit ? (hit.pron || "") : "", ex: c.context, exAr: "" });
  try {
    const s = getSrs();
    if (!s[c.en]) { s[c.en] = { box: 1, due: Date.now() + 86400000 }; saveSrs(s); }
  } catch (e) {}
  toast("🃏 أصبحت «" + c.en + "» بطاقة مراجعة بجملتك أنت");
  r9XpOnce("ea10_chatcards_xp", 5, "chat-cards");
  renderR10ChatCards();
}
r9Add(3, "🃏", "r10-chatcards", "بطاقات من محادثاتك", "كلماتك الحقيقية كبطاقات SRS");
EA_ROUTES["r10-chatcards"] = renderR10ChatCards;

/* ============================================================
   212 — «اقرأ ثم ناقش»: نص قصير ثم رأيك بصوتك أو كتابة
   ============================================================ */
const R10_ARTICLES = [
  { t: "Working From Home", body: "More engineers now work from home. They save time because they do not travel to the office. But some people feel lonely, and meetings on video are not always easy. Companies must decide: is remote work better for everyone, or only for some jobs?", qs: ["Summarize the article in one sentence.", "Do you agree that remote work is better? Why?", "What is one problem of working from home, and how can we solve it?"] },
  { t: "Learning With a Phone", body: "A phone can be a teacher in your pocket. You can listen to English on the bus, read stories at night, and talk to friends in other countries. The secret is not the phone — it is using it every day for a few minutes.", qs: ["What is the main idea of the article?", "How do you use your phone to learn English?", "Is five minutes every day enough? Why or why not?"] },
  { t: "AI Writes Code", body: "Today, AI tools can write simple code in seconds. This helps engineers finish boring tasks faster. But AI also makes mistakes, and it does not understand the real problem. A good engineer uses AI as a helper, not as a replacement.", qs: ["What can AI do well, according to the article?", "What is your opinion about AI in programming?", "What skill will engineers need more in the future?"] },
  { t: "The Power of Sleep", body: "When you sleep, your brain saves what you learned during the day. Students who sleep well remember new words better than students who study all night. Sleep is not a waste of time — it is part of learning.", qs: ["Why is sleep important for learning?", "How many hours do you sleep every night?", "Do you agree that sleep is part of studying? Explain."] },
  { t: "Small Teams, Big Results", body: "A small team can move faster than a big one. Everyone knows the goal, and decisions are quick. But small teams get tired when there is too much work. The best team is not the biggest — it is the clearest.", qs: ["Why can small teams be faster?", "Do you prefer working alone or in a team? Why?", "What makes a team successful, in your opinion?"] },
  { t: "English Opens Doors", body: "English is the language of science, technology, and international business. An engineer who speaks English can read new research, join global teams, and explain ideas to clients everywhere. It is not about being perfect — it is about being understood.", qs: ["Why is English important for engineers?", "What door do you want English to open for you?", "Is being understood more important than being perfect? Why?"] }
];
let r10Rd = null;
function renderR10ReadDiscuss() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📰 اقرأ ثم ناقش</h2>
  <p class="muted">اقرأ نصاً قصيراً، ثم لا اختبار فهم — أسئلة نقاش مفتوحة تجيب عنها برأيك أنت، بصوتك أو كتابة. هذه مهارة الاجتماعات الحقيقية.</p>
  ${R10_ARTICLES.map((a, i) => `<div class="word-card"><p><b dir="ltr">${esc(a.t)}</b></p>
  <button class="btn small green" onclick="r10RdStart(${i})">اقرأ وناقش 📰</button></div>`).join("")}</div>`;
}
function r10RdStart(i) { r10Rd = { i: i, qi: 0, answers: [] }; r10RdShow(); }
function r10RdShow() {
  const a = R10_ARTICLES[r10Rd.i], q = a.qs[r10Rd.qi];
  if (!q) {
    view.innerHTML = `<div class="card">${r2bBack()}
    <h2>📰 ناقشت «${esc(a.t)}»</h2>
    ${r10Rd.answers.map((ans, j) => `<div class="word-card"><p dir="ltr" style="text-align:left"><b>Q:</b> ${esc(a.qs[j])}</p><p dir="ltr" style="text-align:left">${esc(ans)}</p></div>`).join("")}
    <button class="btn green" onclick="r10RdShare()">📸 أرسل إجاباتك لتصحيح الأصدقاء</button>
    <button class="btn ghost" onclick="renderR10ReadDiscuss()">نص آخر</button></div>`;
    r9XpOnce("ea10_readdiscuss_xp", 15, "read-discuss");
    return;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2 dir="ltr" style="text-align:left">${esc(a.t)}</h2>
  <div class="accent-box"><p dir="ltr" style="text-align:left">${esc(a.body)}</p>
  <button class="btn small ghost" onclick="r10RdSpeak()">🔊 اسمع النص</button></div>
  <p class="muted">سؤال نقاش ${r10Rd.qi + 1} من ${a.qs.length}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q)}</p>
  <button class="btn small ghost" onclick="speak(this.dataset.q)" data-q="${esc(q)}">🔊 اسمع السؤال</button>
  <textarea id="r10RdInput" rows="3" dir="ltr" placeholder="In my opinion..."></textarea>
  <button class="btn ghost" onclick="r10RdVoice()">🎤 أجب بصوتك</button>
  <button class="btn green" onclick="r10RdNext()">التالي ←</button>
  </div>`;
}
function r10RdSpeak() { speak(R10_ARTICLES[r10Rd.i].body); r2bStatInc("listen", 1); }
function r10RdVoice() {
  r9Listen((t) => { const inp = $("#r10RdInput"); if (inp) inp.value = (inp.value ? inp.value + " " : "") + t; },
    () => toast("🎤 التعرّف على الصوت غير متاح هنا — اكتب إجابتك"));
}
function r10RdNext() {
  const v = ($("#r10RdInput")?.value || "").trim();
  if (v.split(/\s+/).length < 4) return toast("✏️ اكتب جملة كاملة برأيك (4 كلمات فأكثر)");
  r10Rd.answers.push(v); r10Rd.qi++; r10RdShow();
}
async function r10RdShare() {
  const a = R10_ARTICLES[r10Rd.i];
  const text = a.qs.map((q, j) => q + " " + (r10Rd.answers[j] || "")).join(" ");
  await r2bInsert("moments", "ea2b_moments", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", text_en: text.slice(0, 900) });
  toast("📸 أُرسلت إجاباتك لتصحيح الأصدقاء");
}
r9Add(2, "📰", "r10-readdiscuss", "اقرأ ثم ناقش", "نص قصير ثم رأيك بصوتك");
EA_ROUTES["r10-readdiscuss"] = renderR10ReadDiscuss;

/* ============================================================
   213 — إملاء تدريجي بالمقاطع + الأصوات المختصرة
   ============================================================ */
const R10_CHUNK_SENTS = [
  "I am going to call you tomorrow morning.",
  "We need to finish the report before Friday.",
  "She has been working here for three years.",
  "Could you send me the file when you are ready?",
  "The meeting starts at nine in the main office.",
  "I did not understand the question, please repeat it.",
  "They are building a new bridge over the river.",
  "My brother studies engineering at the university."
];
const R10_CONTRACTIONS = [
  ["gonna", "going to", "I am gonna call you."], ["wanna", "want to", "Do you wanna learn English?"],
  ["didja", "did you", "Didja finish the work?"], ["gotta", "have got to", "I gotta go now."],
  ["kinda", "kind of", "It is kinda difficult."], ["dunno", "do not know", "I dunno the answer."],
  ["lemme", "let me", "Lemme help you with that."], ["gimme", "give me", "Gimme a minute, please."]
];
function r10Chunks(sentence) {
  const words = sentence.replace(/[.?!]$/, "").split(/\s+/);
  const chunks = [];
  let size = 2;
  while (size < words.length) { chunks.push(words.slice(0, size).join(" ")); size += 2; }
  chunks.push(words.join(" "));
  return chunks;
}
let r10Chunk = null;
function renderR10ChunkDict() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 إملاء تدريجي بالمقاطع</h2>
  <p class="muted">الجملة تُبنى مقطعاً مقطعاً: تسمع جزءاً قصيراً وتكتبه، ثم يتوسع حتى الجملة كاملة. الناطق يبتلع نصف الكلمات — هنا تتعلم أذنك فكّ الابتلاع.</p>
  <button class="btn green" onclick="r10ChunkStart()">▶️ ابدأ إملاءً تدريجياً</button>
  <button class="btn ghost" onclick="r10ContrStart()">🗣️ تدريب الأصوات المختصرة (gonna / wanna)</button>
  <div id="r10ChunkBox"></div></div>`;
}
function r10ChunkStart() {
  const s = R10_CHUNK_SENTS[Math.floor(Math.random() * R10_CHUNK_SENTS.length)];
  r10Chunk = { chunks: r10Chunks(s), i: 0, got: 0, answered: null };
  r10ChunkShow(true);
}
function r10ChunkShow(speakIt) {
  const box = $("#r10ChunkBox"); if (!box) return;
  const c = r10Chunk.chunks[r10Chunk.i];
  if (!c) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🧩🎉</div>
    <p>بنيت الجملة كاملة مقطعاً مقطعاً — أصبت <b>${r10Chunk.got}/${r10Chunk.chunks.length}</b> مقاطع من أول مرة.</p>
    <button class="btn green" onclick="r10ChunkStart()">جملة أخرى</button></div>`;
    r9XpOnce("ea10_chunk_xp", 10, "chunk-dictation");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">المقطع ${r10Chunk.i + 1} من ${r10Chunk.chunks.length} — الجملة تكبر كل مرة</p>
  <button class="btn" onclick="speak('${esc(c)}')">🔊 اسمع المقطع</button>
  <button class="btn ghost" onclick="speakSlow('${esc(c)}')">🐢 ببطء</button>
  <div class="input-row" style="margin-top:10px"><input id="r10ChunkInput" dir="ltr" placeholder="اكتب ما سمعته…" style="text-align:left">
  <button class="btn green" onclick="r10ChunkCheck()">تحقق ✓</button></div>
  <div>${r10Chunk.answered === null ? "" : r10Chunk.answered
    ? `<p>✅ صحيح: <b dir="ltr">${esc(c)}</b></p><button class="btn green" onclick="r10Chunk.i++;r10Chunk.answered=null;r10ChunkShow(true)">المقطع الأكبر ←</button>`
    : `<p>❌ المقطع الصحيح: <b dir="ltr">${esc(c)}</b></p><button class="btn green" onclick="r10Chunk.i++;r10Chunk.answered=null;r10ChunkShow(true)">المقطع الأكبر ←</button>`}</div>
  </div>`;
  if (speakIt) setTimeout(() => speak(c), 350);
}
function r10ChunkCheck() {
  const c = r10Chunk.chunks[r10Chunk.i];
  const v = r9Norm($("#r10ChunkInput")?.value || "");
  if (!v) return toast("✏️ اكتب ما سمعته أولاً");
  r10Chunk.answered = v === r9Norm(c);
  if (r10Chunk.answered) r10Chunk.got++;
  if (typeof playSound === "function") playSound(r10Chunk.answered ? "correct" : "wrong");
  r10ChunkShow(false);
}
let r10Contr = null;
function r10ContrStart() {
  r10Contr = { list: r9Shuffle(R10_CONTRACTIONS).slice(0, 6), i: 0, got: 0, answered: -1, opts: [] };
  r10ContrShow();
}
function r10ContrShow() {
  const box = $("#r10ChunkBox"); if (!box) return;
  const item = r10Contr.list[r10Contr.i];
  if (!item) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🗣️🎉</div>
    <p>فككت <b>${r10Contr.got}/${r10Contr.list.length}</b> اختصارات صوتية.</p>
    <button class="btn green" onclick="r10ContrStart()">جولة أخرى</button></div>`;
    r9XpOnce("ea10_contr_xp", 10, "contractions");
    return;
  }
  if (r10Contr.answered === -1 && !r10Contr.opts.length) {
    const others = r9Shuffle(R10_CONTRACTIONS.filter((x) => x[0] !== item[0])).slice(0, 3).map((x) => x[1]);
    r10Contr.opts = r9Shuffle([item[1]].concat(others));
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">اختصار ${r10Contr.i + 1} من ${r10Contr.list.length}</p>
  <p>اسمع الجملة: ماذا تعني الكلمة المختصرة فيها؟</p>
  <button class="btn" onclick="speak('${esc(item[2])}')">🔊 اسمع الجملة</button>
  <p class="quiz-q" dir="ltr">${esc(item[0])} = ؟</p>
  <div>${r10Contr.opts.map((o, j) => `<button class="opt" dir="ltr" ${r10Contr.answered >= 0 ? "disabled" : ""} style="${r10Contr.answered >= 0 && o === item[1] ? "border-color:#22c55e;background:#dcfce7" : r10Contr.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10ContrAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Contr.answered >= 0 ? `<p dir="ltr" style="text-align:left">${esc(item[2])}</p><button class="btn green" onclick="r10Contr.i++;r10Contr.answered=-1;r10Contr.opts=[];r10ContrShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10ContrAnswer(j) {
  const item = r10Contr.list[r10Contr.i];
  r10Contr.answered = j;
  if (r10Contr.opts[j] === item[1]) { r10Contr.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r10ContrShow();
}
r9Add(1, "🧩", "r10-chunkdict", "إملاء تدريجي بالمقاطع", "الجملة تكبر مقطعاً مقطعاً");
EA_ROUTES["r10-chunkdict"] = renderR10ChunkDict;

/* ============================================================
   214 — قصص متقدمة بلا ترجمة: وضع الانغماس
   ============================================================ */
const R10_IMMERSION = [
  { t: "The Night Shift", lines: [
    "When the factory closed at midnight, Omar stayed behind to check the machines.",
    "A strange noise came from the oldest engine, like a tired animal breathing.",
    "He opened the cover and found a loose belt, almost broken.",
    "Instead of waiting for the morning team, he fixed it himself with spare parts.",
    "At dawn, the manager found the factory running perfectly — and Omar asleep on a chair, smiling."],
    qs: [["Why did Omar stay after midnight?", ["To check the machines", "To sleep", "To meet the manager"], 0],
         ["What was wrong with the engine?", ["No fuel", "A loose belt", "A broken window"], 1],
         ["How did the story end?", ["The factory stopped", "Omar was punished", "The factory ran perfectly"], 2]] },
  { t: "A Letter From Abroad", lines: [
    "Sara received a letter from her brother, who had moved abroad three years earlier.",
    "He wrote about cold winters, strange food, and a job that finally used his degree.",
    "At the end, he added one line: 'Your English lessons pushed me to apply. Thank you.'",
    "Sara read the letter twice, then opened her notebook and studied for an hour.",
    "Some letters are not just paper — they are fuel."],
    qs: [["Where was Sara's brother?", ["At home", "Abroad", "At university"], 1],
         ["Why did he thank Sara?", ["For money", "For food", "For English lessons"], 2],
         ["What did Sara do after reading?", ["She slept", "She studied", "She travelled"], 1]] },
  { t: "The Bridge Builder", lines: [
    "The village had waited twenty years for a bridge across the river.",
    "Every rainy season, children missed school because the water was too high.",
    "A young engineer named Khalid promised to build it with local workers and simple tools.",
    "People laughed at first, but month by month the pillars rose from the water.",
    "On the first morning of the new school year, the children crossed dry and laughing."],
    qs: [["Why did children miss school?", ["No teachers", "High water", "Long holidays"], 1],
         ["Who built the bridge?", ["A foreign company", "Khalid and local workers", "The children"], 1],
         ["How did people react at first?", ["They helped", "They laughed", "They paid"], 1]] }
];
let r10Imm = null;
function renderR10Immersion() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌊 وضع الانغماس — قصص بلا ترجمة</h2>
  <p class="muted">قصص متقدمة بالإنجليزي فقط، بلا أي عربي. خمّن المعنى من السياق، واضغط أي كلمة إن احتجت مساعدة — كل ضغطة تُحسب «مساعدة» وتظهر في نتيجتك.</p>
  ${R10_IMMERSION.map((s, i) => `<div class="word-card"><p><b dir="ltr">${esc(s.t)}</b></p>
  <button class="btn small green" onclick="r10ImmStart(${i})">ادخل الانغماس 🌊</button></div>`).join("")}</div>`;
}
function r10ImmStart(i) { r10Imm = { i: i, help: 0, qi: 0, got: 0, answered: -1, phase: "read" }; r10ImmShow(); }
function r10ImmShow() {
  const s = R10_IMMERSION[r10Imm.i];
  if (r10Imm.phase === "read") {
    const dict = r9Dict();
    view.innerHTML = `<div class="card">${r2bBack()}
    <h2 dir="ltr" style="text-align:left">🌊 ${esc(s.t)}</h2>
    <p class="muted">مساعدات مستخدمة: <b id="r10ImmHelp">${r10Imm.help}</b> — كلما قلّت، كان انغماسك أعمق.</p>
    ${s.lines.map((l) => `<p dir="ltr" style="text-align:left;font-size:17px;line-height:1.7">${r9WordHTML(l, dict)}</p>`).join("")}
    <div id="r9WordBox"></div>
    <button class="btn ghost" onclick="r10ImmSpeak()">🔊 اسمع القصة كاملة</button>
    <button class="btn green" onclick="r10Imm.phase='quiz';r10ImmShow()">فهمت — إلى الأسئلة ←</button></div>`;
    r10Imm.countHelp = true;
    return;
  }
  const q = s.qs[r10Imm.qi];
  if (!q) {
    view.innerHTML = `<div class="card center"><div class="big">🌊🎉</div>
    <h2>أنهيت «${esc(s.t)}» بلا ترجمة!</h2>
    <p>الأسئلة: <b>${r10Imm.got}/${s.qs.length}</b> • مساعدات كلمات: <b>${r10Imm.help}</b></p>
    <p class="muted">${r10Imm.help === 0 ? "انغماس كامل — لم تحتج أي مساعدة! 🏆" : r10Imm.help <= 3 ? "انغماس قوي — مساعدات قليلة." : "بداية جيدة — المرة القادمة خمّن من السياق قبل الضغط."}</p>
    <button class="btn green" onclick="renderR10Immersion()">قصة أخرى</button></div>`;
    r9XpOnce("ea10_immersion_xp", 15, "immersion");
    return;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2 dir="ltr" style="text-align:left">🌊 ${esc(s.t)}</h2>
  <p class="muted">سؤال ${r10Imm.qi + 1} من ${s.qs.length} (بالإنجليزي فقط!)</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q[0])}</p>
  <div>${q[1].map((o, j) => `<button class="opt" dir="ltr" style="text-align:left;${r10Imm.answered >= 0 && j === q[2] ? "border-color:#22c55e;background:#dcfce7" : r10Imm.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" ${r10Imm.answered >= 0 ? "disabled" : ""} onclick="r10ImmAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Imm.answered >= 0 ? `<button class="btn green" onclick="r10Imm.qi++;r10Imm.answered=-1;r10ImmShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10ImmSpeak() { speak(R10_IMMERSION[r10Imm.i].lines.join(" ")); r2bStatInc("listen", 1); }
function r10ImmAnswer(j) {
  const q = R10_IMMERSION[r10Imm.i].qs[r10Imm.qi];
  r10Imm.answered = j;
  if (j === q[2]) { r10Imm.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r10ImmShow();
}
/* عدّ مساعدات الكلمات في وضع الانغماس: نلفّ r9TapWord دون كسرها */
(function () {
  const orig = window.r9TapWord;
  if (typeof orig === "function" && !orig.__r10Wrapped) {
    window.r9TapWord = function (w) {
      if (r10Imm && r10Imm.phase === "read") {
        r10Imm.help++;
        const el = document.getElementById("r10ImmHelp");
        if (el) el.textContent = r10Imm.help;
      }
      return orig(w);
    };
    window.r9TapWord.__r10Wrapped = true;
  }
})();
r9Add(2, "🌊", "r10-immersion", "وضع الانغماس", "قصص متقدمة بلا ترجمة");
EA_ROUTES["r10-immersion"] = renderR10Immersion;

/* ============================================================
   215 — شخصية شريك المحادثة: ودود بطيء أو مقابِل صارم
   ============================================================ */
const R10_PERSONAS = {
  friendly: { name: "😊 صديق ودود", rate: 0.62, hints: true, tries: 3, open: "Hi! I am so happy to talk with you. Take your time, there is no hurry at all.",
    qs: [["How was your day today?", ["day", "good", "fine", "work", "home", "busy", "nice"]],
         ["What do you like to do in your free time?", ["like", "love", "play", "read", "watch", "music", "football"]],
         ["Tell me about your family.", ["family", "mother", "father", "brother", "sister", "live"]],
         ["What is your dream job?", ["want", "dream", "engineer", "teacher", "doctor", "work"]]] },
  strict: { name: "🧑‍💼 مقابِل صارم", rate: 1.0, hints: false, tries: 1, open: "Good morning. We have ten minutes. Let us begin immediately.",
    qs: [["Tell me about yourself in thirty seconds.", ["engineer", "student", "work", "experience", "study", "years"]],
         ["Why should we hire you and not another candidate?", ["because", "skills", "hard", "learn", "team", "fast"]],
         ["Describe a difficult problem you solved.", ["problem", "solved", "fixed", "because", "then", "result"]],
         ["Where do you see yourself in five years?", ["years", "senior", "lead", "grow", "company", "learn"]]] },
  playful: { name: "😄 زميل مرح", rate: 0.85, hints: true, tries: 2, open: "Hey hey! Coffee first, English second — no wait, English first today!",
    qs: [["What is the funniest thing that happened to you this week?", ["funny", "laugh", "friend", "happened", "week"]],
         ["If you could travel anywhere tomorrow, where would you go?", ["go", "travel", "visit", "want", "country", "city"]],
         ["What food could you eat every single day?", ["eat", "food", "like", "love", "rice", "chicken"]],
         ["Teach me one word from your language!", ["word", "means", "say", "call", "arabic"]]] }
};
let r10Persona = null;
function renderR10Persona() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎭 شخصية شريك المحادثة</h2>
  <p class="muted">الخوف من الكلام ليس واحداً: المبتدئ يحتاج أماناً، والمتقدم يحتاج ضغطاً حقيقياً. اختر شخصية الطرف الآخر — تتغير سرعة الصوت والتلميحات وعدد المحاولات.</p>
  ${Object.keys(R10_PERSONAS).map((k) => { const p = R10_PERSONAS[k]; return `<div class="word-card">
    <p><b>${esc(p.name)}</b></p>
    <p class="muted">سرعة الصوت: ${p.rate < 0.7 ? "بطيئة ومريحة" : p.rate < 0.95 ? "طبيعية" : "سريعة كالمقابلات الحقيقية"} • تلميحات: ${p.hints ? "متاحة" : "غير متاحة"} • محاولات لكل سؤال: ${p.tries}</p>
    <button class="btn small green" onclick="r10PersonaStart('${k}')">تحدث معه 🎭</button></div>`; }).join("")}
  </div>`;
}
function r10PersonaStart(k) {
  r10Persona = { k: k, qi: 0, triesLeft: R10_PERSONAS[k].tries, log: [], answered: false };
  r10PersonaShow(true);
}
function r10PersonaShow(speakIt) {
  const p = R10_PERSONAS[r10Persona.k], q = p.qs[r10Persona.qi];
  if (!q) {
    view.innerHTML = `<div class="card">${r2bBack()}
    <h2>🎭 انتهت محادثتك مع ${esc(p.name)}</h2>
    ${r10Persona.log.map((l) => `<div class="word-card"><p dir="ltr" style="text-align:left"><b>🎭</b> ${esc(l.q)}</p><p dir="ltr" style="text-align:left"><b>أنت:</b> ${esc(l.a)}</p></div>`).join("")}
    <button class="btn green" onclick="renderR10Persona()">شخصية أخرى</button></div>`;
    r9XpOnce("ea10_persona_xp", 15, "persona-chat");
    return;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>${esc(p.name)}</h2>
  ${r10Persona.qi === 0 ? `<div class="accent-box"><p dir="ltr" style="text-align:left">${esc(p.open)}</p></div>` : ""}
  <p class="muted">سؤال ${r10Persona.qi + 1} من ${p.qs.length} • محاولات متبقية: ${r10Persona.triesLeft}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q[0])}</p>
  <button class="btn ghost" onclick="r10PersonaSpeak()">🔊 اسمعه بسرعة الشخصية</button>
  ${p.hints ? `<button class="btn ghost" onclick="r10PersonaHint()">💡 تلميح: كلمات تساعدك</button><div id="r10PersonaHintBox"></div>` : `<p class="muted">🚫 لا تلميحات مع المقابِل الصارم — كما في المقابلة الحقيقية.</p>`}
  <textarea id="r10PersonaInput" rows="3" dir="ltr" placeholder="Answer in English..."></textarea>
  <button class="btn ghost" onclick="r10PersonaVoice()">🎤 أجب بصوتك</button>
  <button class="btn green" onclick="r10PersonaNext()">أرسل إجابتي ←</button>
  <div id="r10PersonaFeed"></div></div>`;
  if (speakIt) setTimeout(() => r10SpeakRate(r10Persona.qi === 0 ? p.open + " " + q[0] : q[0], p.rate), 350);
}
function r10PersonaSpeak() { const p = R10_PERSONAS[r10Persona.k]; r10SpeakRate(p.qs[r10Persona.qi][0], p.rate); }
function r10PersonaHint() {
  const box = $("#r10PersonaHintBox"); if (!box) return;
  const q = R10_PERSONAS[r10Persona.k].qs[r10Persona.qi];
  box.innerHTML = `<div class="accent-box"><p dir="ltr" style="text-align:left">Try using: <b>${esc(q[1].slice(0, 4).join(" • "))}</b></p></div>`;
}
function r10PersonaVoice() {
  r9Listen((t) => { const inp = $("#r10PersonaInput"); if (inp) inp.value = (inp.value ? inp.value + " " : "") + t; },
    () => toast("🎤 التعرّف على الصوت غير متاح هنا — اكتب إجابتك"));
}
function r10PersonaNext() {
  const p = R10_PERSONAS[r10Persona.k], q = p.qs[r10Persona.qi];
  const v = ($("#r10PersonaInput")?.value || "").trim();
  if (v.split(/\s+/).length < 3) return toast("✏️ أجب بجملة كاملة (3 كلمات فأكثر)");
  const hit = q[1].some((k) => v.toLowerCase().includes(k));
  if (!hit && r10Persona.triesLeft > 1) {
    r10Persona.triesLeft--;
    const feed = $("#r10PersonaFeed");
    if (feed) feed.innerHTML = `<div class="accent-box"><b>${r10Persona.k === "strict" ? "🧑‍💼 هذا لا يجيب عن سؤالي. حاول مرة أخيرة." : "😊 قريب! حاول تضيف تفاصيل أكثر عن السؤال نفسه."}</b><p class="muted">محاولات متبقية: ${r10Persona.triesLeft}</p></div>`;
    return;
  }
  r10Persona.log.push({ q: q[0], a: v });
  r10Persona.qi++;
  r10Persona.triesLeft = p.tries;
  r10PersonaShow(true);
}
r9Add(1, "🎭", "r10-persona", "شخصية شريك المحادثة", "ودود بطيء أو مقابِل صارم");
EA_ROUTES["r10-persona"] = renderR10Persona;

/* ============================================================
   216 — «صحّح لتُصحَّح»: عقد التصحيح المتبادل بين الأصدقاء
   ============================================================ */
async function r10ContractData() {
  const momentsRes = await r2bLoadList("moments", "ea2b_moments", "created_at");
  const corrRes = await r2bLoadList("moment_corrections", "ea2b_moment_corrections", "created_at");
  const moments = momentsRes.rows || [], corrs = corrRes.rows || [];
  const corrByMoment = {};
  corrs.forEach((c) => { (corrByMoment[c.moment_id] = corrByMoment[c.moment_id] || []).push(c); });
  const myId = me ? me.id : "anon";
  const queue = moments.filter((m) => m.author_id !== myId && (corrByMoment[m.id] || []).length < 2);
  const myCorrections = corrs.filter((c) => c.author_id === myId).length;
  const board = {};
  corrs.forEach((c) => { const n = c.author_name || "صديق"; board[n] = (board[n] || 0) + 1; });
  const leaders = Object.entries(board).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return { moments: moments, corrs: corrs, corrByMoment: corrByMoment, queue: queue, myCorrections: myCorrections, leaders: leaders, server: momentsRes.server };
}
async function renderR10Contract() {
  view.innerHTML = `<div class="card">${r2bBack()}<h2>🤝 صحّح لتُصحَّح</h2><p class="muted">جارٍ تحميل قائمة الانتظار…</p></div>`;
  const d = await r10ContractData();
  const correctedToday = r9Get("ea10_contract_today", "") === r9Today();
  window.__r10Queue = d.queue;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤝 صحّح لتُصحَّح</h2>
  <p class="muted">العقد العادل: لتنشر جملتك لتصحيح الأصدقاء، صحّح أولاً عمل صديق واحد في قائمة الانتظار. كل عمل يبقى مفتوحاً حتى يحصل على تصحيحين على الأقل — وتصحيحك لغيرك يعلّمك بقدر تصحيحه لك.</p>
  <p><span class="pill">✏️ تصحيحاتك حتى الآن: ${d.myCorrections}</span>
  <span class="pill">${correctedToday ? "✅ صحّحت اليوم — يمكنك النشر" : "🔒 صحّح عملاً واحداً لتفتح النشر اليوم"}</span></p>
  ${d.leaders.length ? `<div class="accent-box"><b>🏆 أكثر المصححين:</b>${d.leaders.map((l, i) => `<p>${i + 1}. ${esc(l[0])} — ${l[1]} تصحيح</p>`).join("")}</div>` : ""}
  <h3 style="margin-top:12px">⏳ قائمة الانتظار (${d.queue.length})</h3>
  ${d.queue.length ? d.queue.slice(0, 10).map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> <span class="muted">${esc(timeAgo(m.created_at))} • ${(d.corrByMoment[m.id] || []).length}/2 تصحيح</span></p>
    <p dir="ltr" style="text-align:left">${esc(m.text_en)}</p>
    <button class="btn small ghost" onclick="speak(this.dataset.t)" data-t="${esc(m.text_en)}">🔊 اسمعها</button>
    <div class="input-row" style="margin-top:6px"><input id="r10ContractInput-${i}" dir="ltr" placeholder="Your correction in English…" style="text-align:left">
    <button class="btn small green" onclick="r10ContractCorrect(${i})">صحّح ✏️</button></div></div>`).join("")
    : `<p class="muted">✅ لا أعمال تنتظر التصحيح — كل الأصدقاء حصلوا على تصحيحين!</p>`}
  <h3 style="margin-top:14px">📸 انشر جملتك</h3>
  ${correctedToday || !d.queue.length
    ? `<textarea id="r10ContractPost" rows="3" dir="ltr" placeholder="Write your sentence in English..."></textarea>
       <button class="btn green" onclick="r10ContractPublish()">انشرها لتصحيح الأصدقاء 📸</button>`
    : `<div class="banner warn">🔒 النشر مقفل حتى تصحح عمل صديق واحد من القائمة أعلاه — هذا هو العقد 🤝</div>`}
  </div>`;
}
async function r10ContractCorrect(i) {
  const m = (window.__r10Queue || [])[i]; if (!m) return;
  const text = ($("#r10ContractInput-" + i)?.value || "").trim();
  if (!text) return toast("✏️ اكتب تصحيحك أولاً");
  await r2bInsert("moment_corrections", "ea2b_moment_corrections", { moment_id: m.id, author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", correction: text });
  r9Set("ea10_contract_today", r9Today());
  toast("🤝 شكراً! صحّحت لصديقك — النشر مفتوح لك اليوم");
  r9XpOnce("ea10_contract_xp", 10, "correction-contract");
  renderR10Contract();
}
async function r10ContractPublish() {
  const text = ($("#r10ContractPost")?.value || "").trim();
  if (text.split(/\s+/).length < 3) return toast("✏️ اكتب جملة إنجليزية كاملة");
  const check = r10PreCheck(text);
  if (check.warns.length && !window.__r10ContractWarned) {
    window.__r10ContractWarned = true;
    return toast("🔎 تنبيه فحص: " + check.warns[0] + " — اضغط النشر مرة أخرى للإرسال كما هي");
  }
  window.__r10ContractWarned = false;
  await r2bInsert("moments", "ea2b_moments", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", text_en: text });
  toast("📸 نُشرت جملتك — ستبقى مفتوحة حتى تحصل على تصحيحين");
  renderR10Contract();
}
r9Add(4, "🤝", "r10-contract", "صحّح لتُصحَّح", "عقد التصحيح المتبادل");
EA_ROUTES["r10-contract"] = renderR10Contract;

/* ============================================================
   217 — «رابطك الذهني» لكل كلمة صعبة: صورة وقصة من عندك
   ============================================================ */
const R10_MEM_EXAMPLES = [
  ["awkward", "محرج", "«أو-كوورد» — تخيّل بطة تمشي بحذاء كبير وتتعثر: موقف محرج!"],
  ["queue", "طابور", "حروفها q-u-e-u-e: كل الحروف واقفة في طابور خلف Q تنتظر دورها."],
  ["necessary", "ضروري", "قميص واحد (c) وجوربان (ss): One Collar, two Sleeves — هكذا تُكتب."],
  ["Wednesday", "الأربعاء", "Wed-nes-day: تزوّجت (wed) يوم الأربعاء فلا تنساه."],
  ["island", "جزيرة", "حرف s صامت: الجزيرة وحدها في البحر، حتى حرفها صامت."],
  ["receipt", "إيصال", "حرف p صامت مختبئ في الإيصال الذي في جيبك."]
];
async function renderR10Mems() {
  let hard = [];
  try { hard = getHard() || []; } catch (e) {}
  const pool = hard.length ? hard : r9AllWords().slice(0, 40);
  const w = pool[Math.floor(Math.random() * pool.length)] || { en: "awkward", ar: "محرج" };
  window.__r10MemWord = w;
  const res = await r2bLoadList("word_mems", "ea10_mems", "created_at");
  const rows = (res.rows || []).slice(0, 20);
  const votes = r9Get("ea10_mem_votes", {});
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧠 رابطك الذهني</h2>
  <p class="muted">الرابط الذي تصنعه بنفسك — صوت عربي قريب وصورة مضحكة — يثبّت الكلمة الصعبة بترميز عميق، فتقل مراجعاتها.</p>
  ${res.server ? "" : r9SqlNote("part21")}
  <div class="accent-box"><b>أمثلة جاهزة:</b>
  ${R10_MEM_EXAMPLES.slice(0, 3).map((e) => `<p><b dir="ltr">${esc(e[0])}</b> (${esc(e[1])}): ${esc(e[2])}</p>`).join("")}</div>
  <h3 style="margin-top:12px">اصنع رابطك لكلمة: <b dir="ltr">${esc(w.en)}</b> <span class="muted">= ${esc(w.ar)}</span>
  <button class="btn small ghost" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊</button>
  <button class="btn small ghost" onclick="renderR10Mems()">🔀 كلمة أخرى</button></h3>
  <label>رابطك الصوتي/الصوري (بالعربي، كلما كان مضحكاً ثبت أكثر)</label>
  <textarea id="r10MemInput" rows="3" placeholder="مثال: صوتها يشبه… وتخيّلت…"></textarea>
  <label>غرفة الذاكرة</label>
  <div>
    <label><input type="radio" name="r10MemRoom" value="مكتب" checked> 🏢 مكتب</label>
    <label><input type="radio" name="r10MemRoom" value="ورشة"> 🔧 ورشة</label>
    <label><input type="radio" name="r10MemRoom" value="شارع"> 🚶 شارع</label>
    <label><input type="radio" name="r10MemRoom" value="بيت"> 🏠 بيت</label>
  </div>
  <button class="btn green" onclick="r10MemSave()">🧠 احفظ رابطي وانشره</button>
  <h3 style="margin-top:14px">⭐ روابط الأصدقاء — صوّت للأفضل</h3>
  ${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b dir="ltr">${esc(m.word_en)}</b> <span class="muted">(${esc(m.word_ar || "")}) • ${esc(m.room || "")} • ${esc(m.author_name || "صديق")}</span></p>
    <p>${esc(m.mem_text)}</p>
    <button class="btn small ${votes[m.id] ? "green" : "ghost"}" onclick="r10MemVote('${esc(String(m.id))}')" ${votes[m.id] ? "disabled" : ""}>⭐ ${votes[m.id] ? "صوّتت له" : "أفضل رابط"}</button>
  </div>`).join("") : `<p class="muted">لا روابط منشورة بعد — كن أول من يصنع رابطاً يضحك الجميع ويثبّت الكلمة.</p>`}
  </div>`;
}
async function r10MemSave() {
  const w = window.__r10MemWord; if (!w) return;
  const text = ($("#r10MemInput")?.value || "").trim();
  if (text.length < 8) return toast("✏️ اكتب رابطاً أوضح (8 حروف فأكثر)");
  const room = document.querySelector("input[name=r10MemRoom]:checked")?.value || "مكتب";
  await r2bInsert("word_mems", "ea10_mems", { author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر", word_en: w.en, word_ar: w.ar, mem_text: text, room: room });
  toast("🧠 حُفظ رابطك الذهني لـ «" + w.en + "»");
  r9XpOnce("ea10_mems_xp", 10, "word-mems");
  renderR10Mems();
}
async function r10MemVote(id) {
  const votes = r9Get("ea10_mem_votes", {});
  if (votes[id]) return;
  votes[id] = true; r9Set("ea10_mem_votes", votes);
  await r2bInsert("mem_votes", "ea10_mem_votes_server", { mem_id: id, voter_id: me ? me.id : "anon" });
  toast("⭐ صوّتت لأفضل رابط");
  renderR10Mems();
}
r9Add(3, "🧠", "r10-mems", "رابطك الذهني", "صورة وقصة تثبّت الكلمة الصعبة");
EA_ROUTES["r10-mems"] = renderR10Mems;

/* ============================================================
   218 — «خمّن قبل ما تتعلم»: تخمين بلا عقاب قبل الدرس
   ============================================================ */
let r10Pre = null;
function r10NextLesson() {
  try {
    const done = new Set(doneLessons());
    return (ALL_LESSONS || []).find((l) => !done.has(l.id) && (l.vocab || []).length >= 4) || (ALL_LESSONS || [])[0];
  } catch (e) { return null; }
}
function renderR10Pretest() {
  const lesson = r10NextLesson();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤔 خمّن قبل ما تتعلم</h2>
  <p class="muted">قبل شرح كلمات درسك الجديد، خمّن معناها — بلا خسارة قلب وبلا احتساب خطأ. محاولة التخمين أولاً تجعل دماغك ينتبه للجواب الصحيح حين يظهر، فيثبت أكثر حتى لو كان تخمينك خاطئاً.</p>
  ${lesson ? `<div class="accent-box"><p>درسك القادم: <b>${esc(lesson.titleAr || lesson.title || lesson.id)}</b></p>
  <button class="btn green" onclick="r10PreStart()">🤔 خمّن كلماته أولاً</button></div>`
  : `<p class="muted">لا درس قادم متاح الآن.</p>`}
  <div id="r10PreBox"></div></div>`;
}
function r10PreStart() {
  const lesson = r10NextLesson(); if (!lesson) return;
  const words = r9Shuffle(lesson.vocab || []).slice(0, 8);
  const pool = r9AllWords();
  r10Pre = {
    lesson: lesson, i: 0, got: 0, answered: -1,
    qs: words.map((w) => ({ w: w, opts: r9Shuffle([w.ar].concat(r9Shuffle(pool.filter((x) => x.ar !== w.ar)).slice(0, 3).map((x) => x.ar))) }))
  };
  r10PreShow();
}
function r10PreShow() {
  const box = $("#r10PreBox"); if (!box) return;
  const q = r10Pre.qs[r10Pre.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🤔🎉</div>
    <p>خمّنت صحيحاً <b>${r10Pre.got}/${r10Pre.qs.length}</b> قبل أن تتعلم — والآن دماغك جاهز للشرح.</p>
    <button class="btn green" onclick="openLesson('${esc(r10Pre.lesson.id)}')">📖 ابدأ الدرس الآن</button></div>`;
    r9XpOnce("ea10_pretest_xp", 10, "pretest");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">تخمين ${r10Pre.i + 1} من ${r10Pre.qs.length} — لا عقاب على الخطأ 🤝</p>
  <p class="quiz-q">ما معنى <b dir="ltr">${esc(q.w.en)}</b>؟</p>
  <button class="btn ghost" onclick="speak('${esc(q.w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
  <div style="margin-top:10px">${q.opts.map((o, j) => `<button class="opt" ${r10Pre.answered >= 0 ? "disabled" : ""} style="${r10Pre.answered >= 0 && o === q.w.ar ? "border-color:#22c55e;background:#dcfce7" : r10Pre.answered === j ? "border-color:#f59e0b;background:#fef3c7" : ""}" onclick="r10PreAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Pre.answered >= 0 ? `<p>${q.opts[r10Pre.answered] === q.w.ar ? "🎯 تخمين صائب!" : "🤔 تخمين خاطئ — وهذا مفيد أيضاً: الآن سينتبه دماغك للمعنى الصحيح."} <b dir="ltr">${esc(q.w.en)}</b> = <b>${esc(q.w.ar)}</b>${q.w.ex ? `<br><span dir="ltr" class="muted">${esc(q.w.ex)}</span>` : ""}</p>
  <button class="btn green" onclick="r10Pre.i++;r10Pre.answered=-1;r10PreShow()">الكلمة التالية ←</button>` : ""}
  </div>`;
}
function r10PreAnswer(j) {
  const q = r10Pre.qs[r10Pre.i];
  r10Pre.answered = j;
  if (q.opts[j] === q.w.ar) r10Pre.got++;
  r10PreShow();
}
r9Add(3, "🤔", "r10-pretest", "خمّن قبل ما تتعلم", "تخمين بلا عقاب قبل الدرس");
EA_ROUTES["r10-pretest"] = renderR10Pretest;

/* ============================================================
   219 — «متأكد ولا بتخمّن؟»: معايرة الثقة قبل رؤية النتيجة
   ============================================================ */
function r10CalibData() { return r9Get("ea10_calib", { sureOk: 0, sureAll: 0, halfOk: 0, halfAll: 0, guessOk: 0, guessAll: 0, confidentWrong: [] }); }
let r10Cal = null;
function renderR10Calib() {
  const d = r10CalibData();
  const pct = (ok, all) => all ? Math.round(ok / all * 100) + "٪ (" + ok + "/" + all + ")" : "—";
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎯 متأكد ولا بتخمّن؟</h2>
  <p class="muted">أخطر كلمة هي التي تظن أنك تعرفها وأنت لا تعرفها — لأنها لا تدخل مراجعتك أبداً. هنا تعلن ثقتك قبل رؤية النتيجة، والأخطاء الواثقة تذهب لأول قائمة المراجعة.</p>
  <div class="accent-box"><b>📊 تقرير معايرتك:</b>
  <p>😎 متأكد: دقتك ${pct(d.sureOk, d.sureAll)}</p>
  <p>😐 نص نص: دقتك ${pct(d.halfOk, d.halfAll)}</p>
  <p>🤷 بخمّن: دقتك ${pct(d.guessOk, d.guessAll)}</p>
  ${d.confidentWrong.length ? `<p>⚠️ أخطاء واثقة تحتاج مراجعة: <b dir="ltr">${esc(d.confidentWrong.slice(0, 8).join(", "))}</b></p>` : ""}
  </div>
  <button class="btn green" onclick="r10CalStart()">▶️ جلسة معايرة (10 كلمات)</button>
  <div id="r10CalBox"></div></div>`;
}
function r10CalStart() {
  const pool = r9Shuffle(r9AllWords()).slice(0, 10);
  const all = r9AllWords();
  r10Cal = { i: 0, conf: null, answered: -1, qs: pool.map((w) => ({ w: w, opts: r9Shuffle([w.ar].concat(r9Shuffle(all.filter((x) => x.ar !== w.ar)).slice(0, 3).map((x) => x.ar))) })) };
  r10CalShow();
}
function r10CalShow() {
  const box = $("#r10CalBox"); if (!box) return;
  const q = r10Cal.qs[r10Cal.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🎯🎉</div>
    <p>انتهت الجلسة — راجع تقرير معايرتك أعلاه. الأخطاء الواثقة دخلت كلماتك الصعبة تلقائياً.</p>
    <button class="btn green" onclick="renderR10Calib()">تقرير المعايرة</button></div>`;
    r9XpOnce("ea10_calib_xp", 10, "confidence-calibration");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمة ${r10Cal.i + 1} من ${r10Cal.qs.length}</p>
  <p class="quiz-q">ما معنى <b dir="ltr">${esc(q.w.en)}</b>؟</p>
  <p><b>أولاً: كم أنت متأكد؟</b></p>
  <button class="btn small ${r10Cal.conf === "sure" ? "green" : "ghost"}" onclick="r10CalConf('sure')">😎 متأكد</button>
  <button class="btn small ${r10Cal.conf === "half" ? "green" : "ghost"}" onclick="r10CalConf('half')">😐 نص نص</button>
  <button class="btn small ${r10Cal.conf === "guess" ? "green" : "ghost"}" onclick="r10CalConf('guess')">🤷 بخمّن</button>
  <div style="margin-top:10px">${q.opts.map((o, j) => `<button class="opt" ${r10Cal.answered >= 0 || !r10Cal.conf ? "disabled" : ""} style="${r10Cal.answered >= 0 && o === q.w.ar ? "border-color:#22c55e;background:#dcfce7" : r10Cal.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10CalAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${!r10Cal.conf ? `<p class="muted">اختر ثقتك أولاً لتفتح الإجابات.</p>` : ""}
  ${r10Cal.answered >= 0 ? `<p>${q.opts[r10Cal.answered] === q.w.ar ? "✅ صحيح" : "❌ الصحيحة: " + esc(q.w.ar)}${r10Cal.conf === "sure" && q.opts[r10Cal.answered] !== q.w.ar ? " — ⚠️ خطأ واثق! دخلت كلماتك الصعبة." : ""}</p>
  <button class="btn green" onclick="r10Cal.i++;r10Cal.conf=null;r10Cal.answered=-1;r10CalShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10CalConf(c) { r10Cal.conf = c; r10CalShow(); }
function r10CalAnswer(j) {
  const q = r10Cal.qs[r10Cal.i];
  r10Cal.answered = j;
  const ok = q.opts[j] === q.w.ar;
  const d = r10CalibData();
  d[r10Cal.conf + "All"]++; if (ok) d[r10Cal.conf + "Ok"]++;
  if (!ok && r10Cal.conf === "sure") {
    if (!d.confidentWrong.includes(q.w.en)) d.confidentWrong.unshift(q.w.en);
    d.confidentWrong = d.confidentWrong.slice(0, 30);
    try { addHardWord(q.w); } catch (e) {}
  }
  if (ok) d.confidentWrong = d.confidentWrong.filter((x) => x !== q.w.en);
  r9Set("ea10_calib", d);
  if (typeof playSound === "function") playSound(ok ? "correct" : "wrong");
  r10CalShow();
}
r9Add(3, "🎯", "r10-calib", "متأكد ولا بتخمّن؟", "معايرة الثقة تكشف أخطاءك الواثقة");
EA_ROUTES["r10-calib"] = renderR10Calib;

/* ============================================================
   220 — «اسمع في الزحمة»: تدريب أذن بصوت مشوّش عمداً (WebAudio)
   ============================================================ */
const R10_NOISE_SENTS = [
  { s: "The train leaves at seven in the morning.", q: "When does the train leave?", opts: ["At seven", "At nine", "At noon"], a: 0 },
  { s: "Please send the report to the manager today.", q: "Who should receive the report?", opts: ["The teacher", "The manager", "The client"], a: 1 },
  { s: "My office is on the third floor of the building.", q: "Where is the office?", opts: ["First floor", "Third floor", "Ground floor"], a: 1 },
  { s: "We bought twenty computers for the new lab.", q: "How many computers?", opts: ["Twelve", "Twenty", "Two"], a: 1 },
  { s: "The meeting was moved to Thursday afternoon.", q: "When is the meeting now?", opts: ["Tuesday morning", "Thursday afternoon", "Friday night"], a: 1 },
  { s: "She speaks three languages: Arabic, English, and French.", q: "How many languages does she speak?", opts: ["Two", "Three", "Four"], a: 1 },
  { s: "The price of the course is fifty dollars.", q: "How much is the course?", opts: ["Fifteen dollars", "Fifty dollars", "Five dollars"], a: 1 },
  { s: "Turn left at the bank, then go straight.", q: "Where do you turn left?", opts: ["At the bank", "At the school", "At the park"], a: 0 }
];
let r10Noise = null, r10NoiseCtx = null, r10NoiseNode = null;
function r10NoiseStart(level) {
  r10NoiseStop();
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    r10NoiseCtx = r10NoiseCtx || new AC();
    const ctx = r10NoiseCtx;
    if (ctx.state === "suspended") ctx.resume();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3.2; } // brown-ish crowd rumble
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const gain = ctx.createGain(); gain.gain.value = [0, 0.04, 0.09, 0.16, 0.26][level] || 0.09;
    src.connect(gain); gain.connect(ctx.destination); src.start();
    r10NoiseNode = { src: src, gain: gain };
    return true;
  } catch (e) { return false; }
}
function r10NoiseStop() {
  try { if (r10NoiseNode) { r10NoiseNode.src.stop(); r10NoiseNode = null; } } catch (e) {}
}
function renderR10Noise() {
  const saved = r9Get("ea10_noise_level", 2);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔊 اسمع في الزحمة</h2>
  <p class="muted">في الشغل الحقيقي الصوت لا يأتي نظيفاً أبداً: مقهى، شارع، مكالمة رديئة. هنا ضوضاء مولّدة محلياً على جهازك، وعليك التقاط المعنى من السياق. المستوى يتكيف ليبقيك حول 70٪ نجاحاً.</p>
  <p><span class="pill">مستوى الضوضاء الحالي: ${saved} من 4</span></p>
  <button class="btn green" onclick="r10NoiseSession()">▶️ ابدأ جلسة زحمة (6 جمل)</button>
  <div id="r10NoiseBox"></div></div>`;
}
function r10NoiseSession() {
  r10Noise = { list: r9Shuffle(R10_NOISE_SENTS).slice(0, 6), i: 0, got: 0, answered: -1, level: r9Get("ea10_noise_level", 2) };
  r10NoiseShow();
}
function r10NoiseShow() {
  const box = $("#r10NoiseBox"); if (!box) { r10NoiseStop(); return; }
  const item = r10Noise.list[r10Noise.i];
  if (!item) {
    r10NoiseStop();
    const rate = r10Noise.got / r10Noise.list.length;
    let level = r10Noise.level;
    if (rate >= 0.85 && level < 4) level++;
    else if (rate < 0.5 && level > 1) level--;
    r9Set("ea10_noise_level", level);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🔊🎉</div>
    <p>التقطت <b>${r10Noise.got}/${r10Noise.list.length}</b> في مستوى ضوضاء ${r10Noise.level}.</p>
    <p class="muted">${level > r10Noise.level ? "أذنك قوية — رفعنا الضوضاء للمستوى " + level + " في الجلسة القادمة." : level < r10Noise.level ? "خففنا الضوضاء للمستوى " + level + " — نبني من منطقة 70٪." : "نفس المستوى مرة أخرى حتى تثبت أذنك."}</p>
    <button class="btn green" onclick="renderR10Noise()">جلسة أخرى</button></div>`;
    r9XpOnce("ea10_noise_xp", 10, "noisy-listening");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">جملة ${r10Noise.i + 1} من ${r10Noise.list.length} • ضوضاء مستوى ${r10Noise.level}</p>
  <button class="btn" onclick="r10NoisePlay()">🔊 اسمع في الزحمة</button>
  <button class="btn ghost" onclick="r10NoiseStop()">🔇 أوقف الضوضاء</button>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(item.q)}</p>
  <div>${item.opts.map((o, j) => `<button class="opt" dir="ltr" style="text-align:left;${r10Noise.answered >= 0 && j === item.a ? "border-color:#22c55e;background:#dcfce7" : r10Noise.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" ${r10Noise.answered >= 0 ? "disabled" : ""} onclick="r10NoiseAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Noise.answered >= 0 ? `<p dir="ltr" style="text-align:left" class="muted">“${esc(item.s)}”</p>
  <button class="btn green" onclick="r10Noise.i++;r10Noise.answered=-1;r10NoiseShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10NoisePlay() {
  const item = r10Noise.list[r10Noise.i]; if (!item) return;
  const ok = r10NoiseStart(r10Noise.level);
  if (!ok) toast("🔇 الضوضاء غير متاحة على هذا الجهاز — ستسمع الجملة نظيفة");
  setTimeout(() => speak(item.s), 400);
  setTimeout(r10NoiseStop, 7000);
  r2bStatInc("listen", 1);
}
function r10NoiseAnswer(j) {
  const item = r10Noise.list[r10Noise.i];
  r10Noise.answered = j;
  r10NoiseStop();
  if (j === item.a) { r10Noise.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r10NoiseShow();
}
r9Add(1, "🔊", "r10-noise", "اسمع في الزحمة", "تدريب أذن بصوت مشوّش عمداً");
EA_ROUTES["r10-noise"] = renderR10Noise;

/* ============================================================
   221 — «العربي يختفي بالتدريج»: دعم يتلاشى مع إتقانك
   مستوى الدعم لكل كلمة من صندوق SRS + دقة إجاباتك عليها هنا.
   ============================================================ */
function r10FadeData() { return r9Get("ea10_fade", {}); }
function r10FadeLevel(en) {
  const d = r10FadeData()[en.toLowerCase()];
  let box = 1;
  try { const s = getSrs() || {}; if (s[en]) box = s[en].box || 1; } catch (e) {}
  let level = box >= 3 ? 0 : box === 2 ? 1 : 2; // 2=عربي كامل، 1=تلميح قصير، 0=بلا عربي
  if (d && d.all >= 2) {
    const acc = d.ok / d.all;
    if (acc >= 0.8 && level > 0) level--;
    if (acc < 0.5 && level < 2) level++; // يرجع الدعم إن تراجعت الدقة
  }
  return level;
}
function r10FadeHint(w, level) {
  if (level === 2) return "المعنى: " + w.ar;
  if (level === 1) return "تلميح: يبدأ بـ «" + String(w.ar || "").slice(0, 2) + "…»";
  return "بلا عربي — ثق بإنجليزيتك 🌊";
}
let r10Fade = null;
function renderR10Fade() {
  const data = r10FadeData();
  const tracked = Object.keys(data).length;
  const noArabic = Object.keys(data).filter((k) => r10FadeLevel(k) === 0).length;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌅 العربي يختفي بالتدريج</h2>
  <p class="muted">الترجمة العربية كاملة للمبتدئ، ثم تقل تلقائياً كلما أتقنت الكلمة: تلميح قصير، ثم بلا عربي إلا بضغطة «مساعدة» تُسجَّل. وإن تراجعت دقتك يرجع الدعم — بلا صدمة.</p>
  <p><span class="pill">كلمات متتبعة: ${tracked}</span> <span class="pill">🌊 بلا عربي الآن: ${noArabic}</span></p>
  <button class="btn green" onclick="r10FadeStart()">▶️ جلسة تلاشي (10 كلمات)</button>
  <div id="r10FadeBox"></div></div>`;
}
function r10FadeStart() {
  let pool = [];
  try { pool = pool.concat(getFavs() || [], getHard() || []); } catch (e) {}
  pool = pool.concat(r9AllWords());
  const seen = new Set();
  pool = pool.filter((w) => w && w.en && w.ar && !seen.has(w.en.toLowerCase()) && seen.add(w.en.toLowerCase()));
  const list = r9Shuffle(pool).slice(0, 10);
  const all = r9AllWords();
  r10Fade = { i: 0, got: 0, answered: -1, helped: false, qs: list.map((w) => ({ w: w, level: r10FadeLevel(w.en), opts: r9Shuffle([w.ar].concat(r9Shuffle(all.filter((x) => x.ar !== w.ar)).slice(0, 3).map((x) => x.ar))) })) };
  r10FadeShow();
}
function r10FadeShow() {
  const box = $("#r10FadeBox"); if (!box) return;
  const q = r10Fade.qs[r10Fade.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🌅🎉</div>
    <p>أصبت <b>${r10Fade.got}/${r10Fade.qs.length}</b> — ودعمك العربي يتكيف مع كل كلمة على حدة.</p>
    <button class="btn green" onclick="renderR10Fade()">تقرير التلاشي</button></div>`;
    r9XpOnce("ea10_fade_xp", 10, "fading-arabic");
    return;
  }
  const levelNames = ["🌊 بلا عربي", "🌤️ تلميح قصير", "☀️ عربي كامل"];
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمة ${r10Fade.i + 1} من ${r10Fade.qs.length} • دعمها الآن: <b>${levelNames[q.level]}</b></p>
  <p class="quiz-q">ما معنى <b dir="ltr">${esc(q.w.en)}</b>؟</p>
  <button class="btn ghost" onclick="speak('${esc(q.w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
  <div class="accent-box"><p id="r10FadeHint">${esc(r10FadeHint(q.w, q.level))}</p>
  ${q.level < 2 && r10Fade.answered < 0 ? `<button class="btn small ghost" onclick="r10FadeHelp()">🆘 مساعدة (تُسجَّل)</button>` : ""}</div>
  <div>${q.opts.map((o, j) => `<button class="opt" ${r10Fade.answered >= 0 ? "disabled" : ""} style="${r10Fade.answered >= 0 && o === q.w.ar ? "border-color:#22c55e;background:#dcfce7" : r10Fade.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r10FadeAnswer(${j})">${esc(o)}</button>`).join("")}</div>
  ${r10Fade.answered >= 0 ? `<p>${q.opts[r10Fade.answered] === q.w.ar ? "✅ صحيح" : "❌ الصحيحة: " + esc(q.w.ar)} — دعم «${esc(q.w.en)}» في المرة القادمة: <b>${levelNames[r10FadeLevel(q.w.en)]}</b></p>
  <button class="btn green" onclick="r10Fade.i++;r10Fade.answered=-1;r10Fade.helped=false;r10FadeShow()">التالي ←</button>` : ""}
  </div>`;
}
function r10FadeHelp() {
  const q = r10Fade.qs[r10Fade.i];
  r10Fade.helped = true;
  const el = $("#r10FadeHint");
  if (el) el.textContent = "المعنى: " + q.w.ar + " (مساعدة مسجلة 🆘)";
}
function r10FadeAnswer(j) {
  const q = r10Fade.qs[r10Fade.i];
  r10Fade.answered = j;
  const ok = q.opts[j] === q.w.ar && !r10Fade.helped;
  if (q.opts[j] === q.w.ar) r10Fade.got++;
  const data = r10FadeData();
  const key = q.w.en.toLowerCase();
  const cur = data[key] || { ok: 0, all: 0, helps: 0 };
  cur.all++; if (ok) cur.ok++; if (r10Fade.helped) cur.helps++;
  data[key] = cur; r9Set("ea10_fade", data);
  if (typeof playSound === "function") playSound(q.opts[j] === q.w.ar ? "correct" : "wrong");
  r10FadeShow();
}
r9Add(2, "🌅", "r10-fade", "العربي يختفي بالتدريج", "دعم يتلاشى مع إتقانك");
EA_ROUTES["r10-fade"] = renderR10Fade;
