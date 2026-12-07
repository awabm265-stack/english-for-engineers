"use strict";
/* ============================================================
   app2.js — Feature agent B1: suggestions 56–79 (round 2)
   «إنجليزي المهندسين» — views r2-* + drawer sections.
   Rules: honest self-assessment only (no fake AI score),
   two colours (navy + amber), guarded data arrays,
   all Supabase calls try/catch with localStorage fallback.
   ============================================================ */

/* ---------- guarded content arrays (content agent appends them) ---------- */
const R2A_MINIMAL_PAIRS = typeof MINIMAL_PAIRS !== "undefined" ? MINIMAL_PAIRS : [];
const R2A_TONGUE_TIPS = typeof TONGUE_TIPS !== "undefined" ? TONGUE_TIPS : [];
const R2A_STRESS_WORDS = typeof STRESS_WORDS !== "undefined" ? STRESS_WORDS : [];
const R2A_ROLEPLAYS = typeof ROLEPLAYS !== "undefined" ? ROLEPLAYS : [];
const R2A_AUDIO_LESSONS = typeof AUDIO_LESSONS !== "undefined" ? AUDIO_LESSONS : [];
const R2A_DIALOGUES = typeof DIALOGUES !== "undefined" ? DIALOGUES : [];
const R2A_PODCASTS = typeof PODCASTS !== "undefined" ? PODCASTS : [];
const R2A_NEWS_ITEMS = typeof NEWS_ITEMS !== "undefined" ? NEWS_ITEMS : [];
const R2A_IDIOMS = typeof IDIOMS !== "undefined" ? IDIOMS : [];

/* ---------- shared state ---------- */
let r2aTimerId = null;
let r2aSeqStop = false;

/* ---------- small helpers ---------- */
function r2aBack() { return '<button class="btn ghost small" onclick="setNav(\'home\')">← رجوع</button>'; }
function r2aEmpty(msg) { return '<div class="card center"><div class="big">📭</div><p class="muted">' + esc(msg) + '</p></div>'; }
function r2aStopTimers() {
  if (r2aTimerId) { clearInterval(r2aTimerId); r2aTimerId = null; }
  r2aSeqStop = true;
  try { speechSynthesis.cancel(); } catch (e) {}
}
function r2aShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function r2aPick(arr, n) { return r2aShuffle(arr).slice(0, n); }

/* ---------- 78: speech rate (stored ea2a_rate) ---------- */
function r2aGetRate() {
  try {
    const r = parseFloat(localStorage.getItem("ea2a_rate") || "1");
    return [0.75, 1, 1.25].indexOf(r) >= 0 ? r : 1;
  } catch (e) { return 1; }
}
function r2aSetRate(r) {
  try { localStorage.setItem("ea2a_rate", String(r)); } catch (e) {}
  toast("🔊 سرعة النطق الآن: " + r + "x — تُستخدم في كل أقسام الجولة الثانية");
  renderR2aRate();
}
/* Own TTS with variable rate — does NOT touch app.js speak() */
function r2aSpeak(text, rate, onend) {
  try {
    if (typeof speakSafe === "function") { speakSafe(text, getAccent(), { rate: rate || r2aGetRate(), onend: onend || undefined }); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getAccent();
    u.rate = rate || r2aGetRate();
    if (onend) u.onend = onend;
    u.onerror = function () {};
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { toast("🔊 النطق غير متاح في هذا المتصفح"); }
}
/* Play lines one by one; onLine(i) highlights the current line */
function r2aPlayLines(lines, onLine, onDone) {
  r2aSeqStop = false;
  let i = 0;
  function next() {
    if (r2aSeqStop || i >= lines.length) { if (onDone && !r2aSeqStop) onDone(); return; }
    if (onLine) onLine(i);
    r2aSpeak(lines[i], undefined, function () { i++; next(); });
  }
  next();
}

/* ---------- emoji pictograms (no external images) ---------- */
const R2A_EMOJI = {
  morning: "🌅", beautiful: "🌸", learn: "📖", fast: "⚡", happy: "😊", book: "📖",
  water: "💧", friend: "👫", school: "🏫", home: "🏠", big: "🐘", small: "🐜",
  cat: "🐱", dog: "🐶", sun: "☀️", moon: "🌙", computer: "💻", keyboard: "⌨️",
  mouse: "🖱️", screen: "🖥️", code: "💻", program: "📟", internet: "🌐",
  email: "📧", phone: "📱", car: "🚗", tree: "🌳", food: "🍔", tea: "🍵",
  coffee: "☕", run: "🏃", eat: "🍽️", sleep: "😴", work: "💼", teacher: "👩‍🏫",
  student: "🎓", family: "👨‍👩‍👧", time: "⏰", day: "📅", night: "🌃",
  rain: "🌧️", love: "❤️", music: "🎵", hello: "👋", thank: "🙏", please: "🙏",
  good: "👍", new: "✨", old: "👴", hot: "🔥", cold: "❄️", happy2: "😄",
  door: "🚪", window: "🪟", table: "🪑", chair: "🪑", pen: "🖊️", pencil: "✏️",
  paper: "📄", bag: "🎒", key: "🔑", light: "💡", star: "⭐", money: "💰",
  shop: "🛒", market: "🏪", bus: "🚌", train: "🚆", plane: "✈️", hospital: "🏥",
  doctor: "👨‍⚕️", happy3: "😃", sad: "😢", tired: "😫", hungry: "😋",
  read: "📚", write: "✍️", speak: "🗣️", listen: "👂", watch: "👀",
  play: "⚽", ball: "⚽", game: "🎮", song: "🎵", film: "🎬",
  city: "🏙️", country: "🌍", world: "🌍", sea: "🌊", river: "🏞️",
  mountain: "⛰️", flower: "🌷", bird: "🐦", fish: "🐟", apple: "🍎",
  bread: "🍞", milk: "🥛", rice: "🍚", meat: "🍖", fruit: "🍇",
  red: "🔴", blue: "🔵", green: "🟢", yellow: "🟡", black: "⚫", white: "⚪",
  one: "1️⃣", two: "2️⃣", three: "3️⃣", four: "4️⃣", five: "5️⃣",
  morning2: "🌞", evening: "🌆", week: "🗓️", year: "🎉", today: "📅",
  tomorrow: "🌄", yesterday: "🕰️", now: "⏱️", later: "⏳",
  easy: "😌", difficult: "😤", hard: "💪", important: "⭐",
  question: "❓", answer: "💬", language: "🗣️", english: "🇬🇧",
  arabic: "🇸🇦", software: "💻", developer: "👨‍💻", app: "📱",
  website: "🌐", password: "🔒", file: "📁", folder: "📂",
  download: "⬇️", upload: "⬆️", search: "🔍", help: "🆘",
  error: "⚠️", success: "✅", warning: "⚠️", idea: "💡"
};
function r2aEmojiFor(en) {
  if (!en) return "🔤";
  const k = String(en).trim().toLowerCase().split(" ")[0];
  return R2A_EMOJI[k] || "🔤";
}
/* Naive syllable split (vowel-group heuristic) — display only */
function r2aSyllables(word) {
  const w = String(word || "").trim();
  if (!w) return [];
  const parts = w.split(" ");
  const out = [];
  parts.forEach(function (p) {
    const m = p.toLowerCase().match(/[^aeiouy]*[aeiouy]+[^aeiouy]*/g);
    if (m && m.length > 1) m.forEach(function (s) { out.push(s); });
    else out.push(p);
  });
  return out.length ? out : [w];
}

/* ============================================================
   56 + 57 — تلوين النطق + «تقدم النطق»
   HONEST: user rates each syllable themselves («قيّم نفسك»).
   Progress = recordings done / words practised (counts only).
   NEVER a fake AI percentage.
   ============================================================ */
let r2aPronWords = [];
let r2aPronRatings = {};
function r2aPronKey() { return "ea2a_pron_" + (me ? me.id : "anon"); }
function r2aPronLoad() {
  try { r2aPronRatings = JSON.parse(localStorage.getItem(r2aPronKey()) || "{}"); } catch (e) { r2aPronRatings = {}; }
}
function r2aPronSave() {
  try { localStorage.setItem(r2aPronKey(), JSON.stringify(r2aPronRatings)); } catch (e) {}
}
function renderR2aPronColor() {
  r2aStopTimers();
  r2aPronLoad();
  r2aPronWords = dailyWords(todayStr()).slice(0, 8);
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎨 تلوين النطق — قيّم نفسك</h2>' +
    '<p class="muted">اسمع الكلمة، سجّل صوتك، ثم لوّن كل مقطع بنفسك: <b class="green">🟢 صحيح</b> / <b>🟡 قريب</b> / <b>🔴 يحتاج تدريب</b>. هذا تقييمك أنت لنفسك — <b>لا توجد درجة آلية</b> ولا نسبة ذكاء اصطناعي.</p>' +
    '<div id="r2aPronProg"><p class="muted">⏳ جارٍ حساب تقدمك…</p></div>' +
    '<div class="vocab">' + r2aPronWords.map(function (w, i) {
      const syl = r2aSyllables(w.en);
      const rated = r2aPronRatings[w.en] || {};
      return '<div class="vocab-item"><div><b>' + esc(w.en) + '</b> <span class="ar">' + esc(w.ar) + '</span><small>' + esc(w.pron || "") + ' • ' + esc(w.ex || "") + '</small>' +
        '<div class="input-row" style="margin-top:6px">' + syl.map(function (s, si) {
          const c = rated[si] || "";
          return '<button class="pill" id="r2aSyl-' + i + '-' + si + '" style="' + (c === "g" ? "background:#16a34a;color:#fff" : c === "y" ? "background:#f59e0b;color:#fff" : c === "r" ? "background:#dc2626;color:#fff" : "") + '" onclick="r2aPronCycle(' + i + ',' + si + ')">' + esc(s) + ' ' + (c === "g" ? "🟢" : c === "y" ? "🟡" : c === "r" ? "🔴" : "⚪") + '</button>';
        }).join("") + '</div>' +
        '<small class="muted">اضغط المقطع لتغيير لونه — قيّم نفسك بصدق</small></div>' +
        '<div class="rec-btns"><button class="speak-btn" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊</button>' +
        '<button class="rec-btn" onclick="r2aPronRecord(' + i + ',this)">🎙️</button>' +
        '<button class="rec-btn" onclick="playMyRecording(\'' + esc(w.en).replace(/'/g, "") + '\')">▶️</button></div></div>';
    }).join("") + '</div></div>';
  r2aPronRefreshProgress();
}
async function r2aPronRefreshProgress() {
  let rec = 0;
  for (const w of r2aPronWords) {
    try { if (await idbGet(recKey(w.en))) rec++; } catch (e) {}
  }
  const rated = r2aPronWords.filter(function (w) { return r2aPronRatings[w.en] && Object.keys(r2aPronRatings[w.en]).length; }).length;
  const el = document.getElementById("r2aPronProg");
  if (!el) return;
  const total = r2aPronWords.length || 1;
  el.innerHTML = '<h3>📈 تقدم النطق (عدد فقط — لا درجات)</h3>' +
    '<div class="grid2"><div class="stat-box"><b>🎙️ ' + rec + ' / ' + total + '</b><span>كلمات سجّلتها بصوتك</span></div>' +
    '<div class="stat-box"><b>🎨 ' + rated + ' / ' + total + '</b><span>كلمات قيّمت نطقها بنفسك</span></div></div>' +
    '<div class="progress"><i style="width:' + Math.round(((rec + rated) / (total * 2)) * 100) + '%"></i></div>' +
    '<p class="muted">التقدم هنا = عدد الكلمات التي تدربت عليها، وليس درجة صحة. قارن تسجيلك بالنطق الصحيح بأذنك أنت.</p>';
}
function r2aPronCycle(i, si) {
  const w = r2aPronWords[i]; if (!w) return;
  const order = ["", "g", "y", "r"];
  const cur = (r2aPronRatings[w.en] || {})[si] || "";
  const next = order[(order.indexOf(cur) + 1) % order.length];
  if (!r2aPronRatings[w.en]) r2aPronRatings[w.en] = {};
  if (next) r2aPronRatings[w.en][si] = next; else delete r2aPronRatings[w.en][si];
  r2aPronSave();
  const btn = document.getElementById("r2aSyl-" + i + "-" + si);
  if (btn) {
    btn.style.background = next === "g" ? "#16a34a" : next === "y" ? "#f59e0b" : next === "r" ? "#dc2626" : "";
    btn.style.color = next ? "#fff" : "";
    btn.textContent = r2aSyllables(w.en)[si] + " " + (next === "g" ? "🟢" : next === "y" ? "🟡" : next === "r" ? "🔴" : "⚪");
  }
  r2aPronRefreshProgress();
}
function r2aPronRecord(i, btn) {
  const w = r2aPronWords[i]; if (!w) return;
  toggleRecord(w.en, btn);
  setTimeout(r2aPronRefreshProgress, 12000);
}

/* ============================================================
   58 — رسم توضيحي لموضع اللسان والشفاه (th, r, l)
   ============================================================ */
function r2aTongueArt(sound) {
  const s = String(sound || "").toLowerCase();
  if (s.indexOf("th") >= 0) return "🦷👅🦷<br>طرف اللسان بين الأسنان العلوية والسفلية";
  if (s === "r") return "👅⬆️<br>اللسان مرفوع للخلف ولا يلمس سقف الفم";
  if (s === "l") return "👅⬆️🦷<br>طرف اللسان يلمس خلف الأسنان العلوية";
  if (s.indexOf("sh") >= 0 || s.indexOf("ʃ") >= 0) return "👄⭕<br>الشفاه مدوّرة واللسان مرفوع";
  if (s === "w") return "👄⭕<br>الشفاه مدوّرة مثل النفخ";
  if (s === "v" || s === "f") return "🦷👄<br>الأسنان العلوية تلمس الشفة السفلية";
  return "👅👄<br>لاحظ موضع اللسان والشفاه أثناء النطق";
}
function renderR2aTongue() {
  r2aStopTimers();
  const tips = R2A_TONGUE_TIPS;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>👅 موضع اللسان والشفاه</h2>' +
    '<p class="muted">رسم توضيحي (نص + رموز) للأصوات الصعبة — جرّب أمام المرآة ثم اسمع المثال وردّد بعده.</p>' +
    (tips.length ? '<div class="grid2">' + tips.map(function (t) {
      return '<div class="word-card"><div class="big">' + esc(t.sound || "") + '</div>' +
        '<div class="accent-box center" style="font-size:28px;line-height:1.5">' + r2aTongueArt(t.sound) + '</div>' +
        '<p><b>' + esc(t.ar || "") + '</b></p><p class="muted">' + esc(t.tip || "") + '</p>' +
        '<p>مثال: <b>' + esc(t.ex || "") + '</b> — ' + esc(t.exAr || "") + ' ' +
        '<button class="speak-btn" onclick="speak(\'' + esc(t.ex || "").replace(/'/g, "") + '\')">🔊</button></p></div>';
    }).join("") + '</div>' : r2aEmpty("بطاقات مواضع اللسان ستُضاف قريباً — تابع التحديثات القادمة.")) + '</div>';
}

/* ============================================================
   59 — تحليل النبرة والتشديد
   ============================================================ */
let r2aStressIdx = 0;
function renderR2aStress() {
  r2aStopTimers();
  const words = R2A_STRESS_WORDS;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🔊 تحليل النبرة والتشديد</h2>' +
    '<p class="muted">المقطع المشدَّد ملوّن بالكهرماني وبحروف أكبر — اضغط أي مقطع لتسمعه وحده، أو اسمع الكلمة كاملة.</p>' +
    (words.length ? '<div class="vocab">' + words.map(function (w, i) {
      const syl = w.syll || r2aSyllables(w.en);
      return '<div class="vocab-item"><div><b>' + esc(w.en) + '</b> <span class="ar">' + esc(w.ar || "") + '</span><div class="input-row" style="margin-top:6px">' +
        syl.map(function (s, si) {
          return '<button class="pill" style="' + (si === w.stress ? "background:#f59e0b;color:#fff;font-weight:900" : "") + '" onclick="r2aSpeak(\'' + esc(s).replace(/'/g, "") + '\')">' + esc(s) + (si === w.stress ? " ˈ" : "") + '</button>';
        }).join("") + '</div><small class="muted">التشديد على المقطع: <b>' + esc(syl[w.stress] || "") + '</b></small></div>' +
        '<button class="speak-btn" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊</button></div>';
    }).join("") + '</div>' : r2aEmpty("كلمات التشديد ستُضاف قريباً — تابع التحديثات القادمة.")) + '</div>';
}

/* ============================================================
   60 — درس الأصوات المتشابهة (minimal pairs)
   ============================================================ */
let r2aMp = { pair: null, target: "", score: 0, round: 0, answered: false };
function renderR2aMinpairs() {
  r2aStopTimers();
  if (!R2A_MINIMAL_PAIRS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🗣️ الأصوات المتشابهة</h2>' + r2aEmpty("أزواج الأصوات المتشابهة (ship/sheep…) ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  r2aMp.score = 0; r2aMp.round = 0;
  r2aMpNext();
}
function r2aMpNext() {
  r2aMp.pair = r2aPick(R2A_MINIMAL_PAIRS, 1)[0];
  r2aMp.target = Math.random() < 0.5 ? r2aMp.pair.a : r2aMp.pair.b;
  r2aMp.answered = false;
  r2aMp.round++;
  const p = r2aMp.pair;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🗣️ الأصوات المتشابهة</h2>' +
    '<p class="muted">اسمع الكلمة واختر التي سمعتها. نقاطك: <b>' + r2aMp.score + '</b> • الجولة: <b>' + r2aMp.round + '</b></p>' +
    '<div class="center"><button class="btn navy big" onclick="r2aSpeak(\'' + esc(r2aMp.target).replace(/'/g, "") + '\')">🔊 اسمع الكلمة</button> ' +
    '<button class="btn ghost" onclick="r2aSpeak(\'' + esc(r2aMp.target).replace(/'/g, "") + '\',0.75)">🐢 ببطء</button></div>' +
    '<div class="grid2" style="margin-top:12px">' +
    '<button class="opt" id="r2aMpA" onclick="r2aMpPick(\'a\')"><b class="big">' + esc(p.a) + '</b><br><span class="ar">' + esc(p.arA || "") + '</span></button>' +
    '<button class="opt" id="r2aMpB" onclick="r2aMpPick(\'b\')"><b class="big">' + esc(p.b) + '</b><br><span class="ar">' + esc(p.arB || "") + '</span></button></div>' +
    '<div id="r2aMpFb"></div></div>';
}
function r2aMpPick(which) {
  if (r2aMp.answered) return;
  r2aMp.answered = true;
  const p = r2aMp.pair;
  const correct = (which === "a" ? p.a : p.b) === r2aMp.target;
  const btnA = document.getElementById("r2aMpA"), btnB = document.getElementById("r2aMpB");
  if (btnA) btnA.disabled = true; if (btnB) btnB.disabled = true;
  const rightBtn = r2aMp.target === p.a ? btnA : btnB;
  if (rightBtn) rightBtn.classList.add("correct");
  if (!correct) { const wrongBtn = which === "a" ? btnA : btnB; if (wrongBtn) wrongBtn.classList.add("wrong"); playSound("wrong"); }
  else { playSound("correct"); r2aMp.score++; awardXp(2, "minimal pairs"); }
  document.getElementById("r2aMpFb").innerHTML =
    '<div class="accent-box" style="margin-top:12px"><b>' + (correct ? "✅ صحيح!" : "❌ ليست هذه — الصحيحة: " + esc(r2aMp.target)) + '</b><br>' +
    '<span class="muted">' + esc(p.tip || "") + '</span><br>' +
    '<button class="btn green" style="margin-top:8px" onclick="r2aMpNext()">الكلمة التالية ⏭️</button></div>';
}

/* ============================================================
   61 — سيناريوهات تمثيلية مكتوبة (roleplay نصي)
   ============================================================ */
let r2aRp = { sc: null, li: 0, score: 0 };
function renderR2aRoleplay() {
  r2aStopTimers();
  if (!R2A_ROLEPLAYS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🎭 سيناريوهات تمثيلية</h2>' + r2aEmpty("السيناريوهات المكتوبة (مقابلة عمل، طلب قهوة…) ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎭 سيناريوهات تمثيلية</h2>' +
    '<p class="muted">اختر سيناريو وتدرّب على الحوار — عندما يأتي دورك اختر الرد المناسب وستحصل على ملاحظة مكتوبة (بدون ذكاء اصطناعي).</p>' +
    '<div class="grid2">' + R2A_ROLEPLAYS.map(function (r, i) {
      return '<button class="opt" onclick="r2aRpStart(' + i + ')"><b>' + esc(r.title || "") + '</b><br><span class="muted">' + esc(r.place || "") + ' • ' + (r.lines || []).length + ' أسطر</span></button>';
    }).join("") + '</div></div>';
}
function r2aRpStart(i) {
  r2aRp.sc = R2A_ROLEPLAYS[i]; r2aRp.li = 0; r2aRp.score = 0;
  r2aRpShow();
}
function r2aRpShow() {
  const sc = r2aRp.sc;
  const doneLines = (sc.lines || []).slice(0, r2aRp.li);
  const cur = (sc.lines || [])[r2aRp.li];
  if (!cur) {
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">🎉</div><h2>انتهى السيناريو: ' + esc(sc.title || "") + '</h2>' +
      '<p>ردودك المناسبة: <b>' + r2aRp.score + '</b> من ' + (sc.lines || []).filter(function (l) { return l.who === "you"; }).length + '</p>' +
      '<button class="btn navy" onclick="renderR2aRoleplay()">سيناريو آخر</button></div>';
    awardXp(10, "roleplay " + (sc.id || ""));
    logActivity("roleplay", "أكمل سيناريو: " + (sc.title || ""));
    return;
  }
  let html = '<div class="card">' + r2aBack() + '<h2>🎭 ' + esc(sc.title || "") + '</h2>' +
    '<p class="muted">📍 ' + esc(sc.place || "") + ' • نقاطك: <b>' + r2aRp.score + '</b></p><div class="chat-box">';
  doneLines.forEach(function (l) {
    html += '<div class="chat-msg ' + (l.who === "you" ? "me" : "") + '"><b>' + (l.who === "you" ? "أنت" : l.who) + ':</b> ' + esc(l.en) + '<br><span class="ar">' + esc(l.ar || "") + '</span></div>';
  });
  html += '</div>';
  if (cur.who === "you") {
    const others = [];
    R2A_ROLEPLAYS.forEach(function (r) {
      (r.lines || []).forEach(function (l) { if (l.who === "you" && l.en !== cur.en) others.push(l.en); });
    });
    const distract = r2aPick(others.length ? others : ["Yes, I can.", "No, thank you.", "I don't know."], 2);
    const opts = r2aShuffle([cur.en].concat(distract));
    html += '<p><b>🎤 دورك — اختر الرد المناسب:</b></p><div class="grid2">' +
      opts.map(function (o, i) {
        return '<button class="opt" id="r2aRpOpt' + i + '" onclick="r2aRpPick(' + i + ')">' + esc(o) + '</button>';
      }).join("") + '</div><div id="r2aRpFb"></div>';
    r2aRp._opts = opts; r2aRp._cur = cur;
  } else {
    html += '<div class="chat-msg"><b>' + esc(cur.who) + ':</b> ' + esc(cur.en) + '<br><span class="ar">' + esc(cur.ar || "") + '</span> ' +
      '<button class="speak-btn" onclick="r2aSpeak(\'' + esc(cur.en).replace(/'/g, "") + '\')">🔊</button></div>' +
      '<button class="btn navy" onclick="r2aRpNext()">التالي ⏭️</button>';
  }
  html += '</div>';
  view.innerHTML = html;
}
function r2aRpPick(i) {
  const chosen = r2aRp._opts[i];
  const expected = r2aRp._cur.en;
  const ok = chosen === expected;
  const kw = r2aKeywordOverlap(chosen, expected);
  document.querySelectorAll("[id^=r2aRpOpt]").forEach(function (b) { b.disabled = true; });
  const btn = document.getElementById("r2aRpOpt" + i);
  if (btn) btn.classList.add(ok ? "correct" : "wrong");
  if (ok) { r2aRp.score++; playSound("correct"); awardXp(2, "roleplay reply"); }
  else playSound("wrong");
  document.getElementById("r2aRpFb").innerHTML =
    '<div class="accent-box" style="margin-top:12px"><b>' + (ok ? "✅ ممتاز — هذه هي الجملة المناسبة!" : (kw ? "💡 قريب! لكن الجملة الأنسب في هذا الموقف:" : "💡 الجملة الأنسب في هذا الموقف:")) + '</b><br>' +
    esc(expected) + ' <span class="ar">— ' + esc(r2aRp._cur.ar || "") + '</span><br>' +
    '<button class="btn green" style="margin-top:8px" onclick="r2aRpNext()">متابعة ⏭️</button></div>';
}
function r2aKeywordOverlap(a, b) {
  const wa = String(a).toLowerCase().replace(/[^a-z ]/g, "").split(" ").filter(function (w) { return w.length > 3; });
  const wb = new Set(String(b).toLowerCase().replace(/[^a-z ]/g, "").split(" "));
  return wa.some(function (w) { return wb.has(w); });
}
function r2aRpNext() { r2aRp.li++; r2aRpShow(); }

/* ============================================================
   62 — «تحدث من أول درس»: قل الجملة قبل أن تقرأها
   ============================================================ */
let r2aSf = { sentence: "", lessonTitle: "", revealed: false };
function renderR2aSpeakFirst() {
  r2aStopTimers();
  let rec = null;
  try { rec = (typeof recommendNextLesson === "function") ? recommendNextLesson() : null; } catch (e) { rec = null; }
  let lesson = rec ? rec.lesson : null;
  if (!lesson) lesson = (typeof LESSONS !== "undefined" && LESSONS.length) ? LESSONS[0] : null;
  let sentence = "";
  if (lesson && lesson.vocab && lesson.vocab[0] && lesson.vocab[0].ex) sentence = lesson.vocab[0].ex;
  else if (typeof DAILY_WORDS !== "undefined" && DAILY_WORDS[0]) sentence = DAILY_WORDS[0].ex;
  r2aSf.sentence = sentence;
  r2aSf.lessonTitle = lesson ? (lesson.titleAr || lesson.titleEn || "") : "";
  r2aSf.revealed = false;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🗣️ تحدث من أول درس</h2>' +
    '<p class="muted">الدرس: <b>' + esc(r2aSf.lessonTitle) + '</b></p>' +
    '<p>قبل أن تقرأ أي شيء: الجملة الأولى من الدرس مخفية. <b>قُلها بصوتك أولاً</b> من فهمك للدرس، ثم أظهرها وقارن.</p>' +
    '<div class="accent-box center" id="r2aSfBox"><div class="big">🙈</div><p class="muted">الجملة مخفية — تحدث أولاً!</p></div>' +
    '<div class="center" style="margin-top:12px">' +
    '<button class="btn navy" id="r2aSfRecBtn" onclick="toggleRecord(\'r2a-speak-first\',this)">🎙️ سجّل جملتك</button> ' +
    '<button class="btn ghost" onclick="r2aSfReveal()">👀 أظهر الجملة</button></div>' +
    '<div id="r2aSfAfter"></div></div>';
}
function r2aSfReveal() {
  r2aSf.revealed = true;
  const box = document.getElementById("r2aSfBox");
  if (box) box.innerHTML = '<p class="big" style="font-size:22px">' + esc(r2aSf.sentence) + '</p>';
  const after = document.getElementById("r2aSfAfter");
  if (after) after.innerHTML = '<div class="center" style="margin-top:12px">' +
    '<button class="btn green" onclick="r2aSpeak(\'' + esc(r2aSf.sentence).replace(/'/g, "") + '\')">🔊 اسمع الجملة الصحيحة</button> ' +
    '<button class="btn ghost" onclick="playMyRecording(\'r2a-speak-first\')">▶️ اسمع تسجيلي</button></div>' +
    '<p class="muted center">قارن تسجيلك بالنطق الصحيح — هل قلت الكلمات نفسها؟ اضغط «تحدث من أول درس» من جديد لجملة أخرى.</p>';
  awardXp(3, "speak first");
}

/* ============================================================
   63 — درس صوتي بدون شاشة (10 دقائق)
   ============================================================ */
let r2aAu = { lesson: null, idx: 0 };
function renderR2aAudioLessons() {
  r2aStopTimers();
  if (!R2A_AUDIO_LESSONS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🎧 درس صوتي بدون شاشة</h2>' + r2aEmpty("الدروس الصوتية (10 دقائق) ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎧 درس صوتي بدون شاشة</h2>' +
    '<p class="muted">10 دقائق تسمع وتردّد وأنت ماشي — لا حاجة للنظر إلى الشاشة. اضغط «تعتيم الشاشة» لتوفير البطارية أثناء الاستماع.</p>' +
    '<div class="grid2">' + R2A_AUDIO_LESSONS.map(function (a, i) {
      return '<button class="opt" onclick="r2aAuStart(' + i + ')"><b>' + esc(a.title || "") + '</b><br><span class="muted">⏱️ ' + (a.mins || 10) + ' دقائق • ' + (a.lines || []).length + ' أسطر</span></button>';
    }).join("") + '</div></div>';
}
function r2aAuStart(i) {
  r2aAu.lesson = R2A_AUDIO_LESSONS[i]; r2aAu.idx = 0;
  r2aAuShow();
}
function r2aAuShow() {
  const a = r2aAu.lesson;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎧 ' + esc(a.title || "") + '</h2>' +
    '<p class="muted">⏱️ ' + (a.mins || 10) + ' دقائق • اسمع كل سطر وردّد بعده بصوت عالٍ.</p>' +
    '<div class="center"><button class="btn navy big" onclick="r2aAuPlayAll()">▶️ تشغيل الدرس كاملاً</button> ' +
    '<button class="btn ghost" onclick="r2aAuDim(true)">🌙 تعتيم الشاشة</button></div>' +
    '<div class="vocab" style="margin-top:12px">' + (a.lines || []).map(function (l, i) {
      return '<div class="vocab-item" id="r2aAuLine' + i + '"><div><b>' + esc(l.en || "") + '</b><br><span class="ar">' + esc(l.ar || "") + '</span></div>' +
        '<button class="speak-btn" onclick="r2aAuPlayLine(' + i + ')">🔊</button></div>';
    }).join("") + '</div>' +
    '<div id="r2aAuDim" class="modal-back hidden" style="position:fixed;inset:0;background:#000;z-index:99;display:flex;align-items:center;justify-content:center" onclick="r2aAuDim(false)"><div class="modal-card center"><div class="big">🎧</div><p>جارٍ تشغيل الدرس الصوتي…</p><p class="muted">اضغط في أي مكان لإنهاء التعتيم</p></div></div></div>';
}
function r2aAuDim(on) {
  const el = document.getElementById("r2aAuDim");
  if (el) el.classList.toggle("hidden", !on);
}
function r2aAuPlayLine(i) {
  r2aSeqStop = true; /* أوقف «تشغيل الكل» إن كان يعمل — نقرة السطر تتولى */
  const l = (r2aAu.lesson.lines || [])[i]; if (!l) return;
  document.querySelectorAll("[id^=r2aAuLine]").forEach(function (e) { e.classList.remove("focus-line"); });
  const el = document.getElementById("r2aAuLine" + i);
  if (el) el.classList.add("focus-line");
  r2aSpeak(l.en);
}
function r2aAuPlayAll() {
  const lines = (r2aAu.lesson.lines || []).map(function (l) { return l.en; });
  r2aPlayLines(lines, function (i) {
    document.querySelectorAll("[id^=r2aAuLine]").forEach(function (e) { e.classList.remove("focus-line"); });
    const el = document.getElementById("r2aAuLine" + i);
    if (el) { el.classList.add("focus-line"); el.scrollIntoView({ block: "center" }); }
  }, function () {
    toast("✅ انتهى الدرس الصوتي — أحسنت!");
    awardXp(10, "audio lesson " + (r2aAu.lesson.id || ""));
    logWeek("listen", 10, 0);
  });
}

/* ============================================================
   64 — «كرر بعد السطر» (من الحوارات)
   ============================================================ */
let r2aRep = { dlg: null, li: 0 };
function renderR2aRepeatLine() {
  r2aStopTimers();
  if (!R2A_DIALOGUES.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🔁 كرر بعد السطر</h2>' + r2aEmpty("الحوارات ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🔁 كرر بعد السطر</h2>' +
    '<p class="muted">اسمع السطر، ثم كرره بصوتك فوراً — سطراً سطراً حتى نهاية الحوار.</p>' +
    '<div class="grid2">' + R2A_DIALOGUES.map(function (d, i) {
      return '<button class="opt" onclick="r2aRepStart(' + i + ')"><b>' + esc(d.title || "") + '</b><br><span class="muted">' + (d.lines || []).length + ' أسطر</span></button>';
    }).join("") + '</div></div>';
}
function r2aRepStart(i) { r2aRep.dlg = R2A_DIALOGUES[i]; r2aRep.li = 0; r2aRepShow(); }
function r2aRepShow() {
  const d = r2aRep.dlg;
  const lines = d.lines || [];
  if (r2aRep.li >= lines.length) {
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">🎉</div><h2>أكملت الحوار كله!</h2><p class="muted">كررت ' + lines.length + ' أسطر بصوتك — ممتاز.</p>' +
      '<button class="btn navy" onclick="renderR2aRepeatLine()">حوار آخر</button></div>';
    awardXp(10, "repeat lines " + (d.id || ""));
    logWeek("speak", 10, 0);
    return;
  }
  const l = lines[r2aRep.li];
  const key = "r2a-repeat-" + d.id + "-" + r2aRep.li;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🔁 ' + esc(d.title || "") + '</h2>' +
    '<p class="muted">السطر ' + (r2aRep.li + 1) + ' من ' + lines.length + '</p>' +
    '<div class="progress"><i style="width:' + Math.round((r2aRep.li / lines.length) * 100) + '%"></i></div>' +
    '<div class="chat-bubble"><b>' + esc(l.who || "") + ':</b> ' + esc(l.en) + '<br><span class="ar">' + esc(l.ar || "") + '</span></div>' +
    '<div class="center" style="margin-top:12px">' +
    '<button class="btn navy" onclick="r2aSpeak(\'' + esc(l.en).replace(/'/g, "") + '\')">🔊 اسمع السطر</button> ' +
    '<button class="btn green" onclick="toggleRecord(\'' + key + '\',this)">🎙️ كرره بصوتك</button> ' +
    '<button class="btn ghost" onclick="playMyRecording(\'' + key + '\')">▶️ اسمع تكراري</button></div>' +
    '<div class="center" style="margin-top:12px"><button class="btn" onclick="r2aRepNext()">السطر التالي ⏭️</button></div></div>';
}
function r2aRepNext() { r2aRep.li++; r2aRepShow(); }

/* ============================================================
   65 — تقييم التذكر بأربع درجات (SRS)
   أعد = اليوم • صعب = بعد يوم • تمام = بعد 3 أيام • سهل = بعد 7 أيام
   ============================================================ */
let r2aSrs = { words: [], i: 0, done: 0 };
function renderR2aSrsGrade() {
  r2aStopTimers();
  r2aSrs.words = getHard();
  r2aSrs.i = 0; r2aSrs.done = 0;
  if (!r2aSrs.words.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🧠 مراجعة بأربع درجات</h2>' +
      '<p class="muted">لا توجد كلمات صعبة بعد — الكلمات الصعبة تُجمع تلقائياً من أخطائك في الدروس والألعاب، أو احفظ أي كلمة من «الصق أي نص».</p>' +
      '<button class="btn navy" onclick="setNav(\'r2-paste-text\')">الصق نصاً واحفظ كلماته</button></div>';
    return;
  }
  r2aSrsShow();
}
function r2aSrsShow() {
  if (r2aSrs.i >= r2aSrs.words.length) {
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">🎉</div><h2>انتهت المراجعة!</h2><p class="muted">قيّمت <b>' + r2aSrs.done + '</b> كلمة — كل واحدة لها موعد مراجعة جديد حسب درجتك.</p>' +
      '<button class="btn navy" onclick="setNav(\'r2-due-today\')">كلمات مستحقة اليوم</button></div>';
    awardXp(5, "srs 4-grade review");
    return;
  }
  const w = r2aSrs.words[r2aSrs.i];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🧠 مراجعة بأربع درجات</h2>' +
    '<p class="muted">بطاقة ' + (r2aSrs.i + 1) + ' من ' + r2aSrs.words.length + ' — تذكّر الكلمة أولاً، ثم قيّم نفسك بصدق:</p>' +
    '<div class="word-card center"><div class="big">' + esc(w.en) + '</div>' +
    '<p class="ar">' + esc(w.ar || "") + '</p>' +
    '<p class="muted">' + esc(w.ex || "") + (w.exAr ? ' — ' + esc(w.exAr) : "") + '</p>' +
    '<button class="speak-btn" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊</button></div>' +
    '<div class="grid2" style="margin-top:12px">' +
    '<button class="opt" onclick="r2aSrsGrade(0)">🔁 أعد<br><span class="muted">نسيتها — أراجعها اليوم</span></button>' +
    '<button class="opt" onclick="r2aSrsGrade(1)">😤 صعب<br><span class="muted">بعد يوم واحد</span></button>' +
    '<button class="opt" onclick="r2aSrsGrade(3)">🙂 تمام<br><span class="muted">بعد 3 أيام</span></button>' +
    '<button class="opt" onclick="r2aSrsGrade(7)">😎 سهل<br><span class="muted">بعد 7 أيام</span></button></div></div>';
}
function r2aSrsGrade(days) {
  const w = r2aSrs.words[r2aSrs.i];
  if (!w) return;
  try {
    const s = getSrs();
    s[w.en] = { box: days === 0 ? 1 : days === 1 ? 1 : days === 3 ? 2 : 3, due: Date.now() + days * 24 * 60 * 60 * 1000 };
    saveSrs(s);
  } catch (e) {}
  r2aSrs.i++; r2aSrs.done++;
  playSound("click");
  r2aSrsShow();
}

/* ============================================================
   66 — «مستحقة اليوم» (من srsDueList)
   ============================================================ */
function renderR2aDueToday() {
  r2aStopTimers();
  const due = srsDueList();
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📅 مستحقة اليوم (' + due.length + ')</h2>' +
    '<p class="muted">فقط الكلمات التي حان وقت مراجعتها اليوم — راجعها وستختفي من هنا حتى موعدها التالي.</p>' +
    (due.length ? '<div class="vocab">' + due.map(function (w, i) {
      return '<div class="vocab-item"><div><b>' + esc(w.en) + '</b> <span class="ar">' + esc(w.ar || "") + '</span><small>' + esc(w.ex || "") + '</small></div>' +
        '<div class="rec-btns"><button class="speak-btn" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊</button>' +
        '<button class="btn green small" onclick="r2aDueOk(' + i + ')">✓ راجعتها</button>' +
        '<button class="btn ghost small" onclick="r2aDueAgain(' + i + ')">🔁 أعد</button></div></div>';
    }).join("") + '</div>' +
    '<div class="center" style="margin-top:12px"><button class="btn navy" onclick="setNav(\'r2-srs-grade\')">راجع بأربع درجات 🧠</button></div>'
    : '<p class="muted center">🎉 لا كلمات مستحقة اليوم — أنت متقدم على جدولك!</p>') + '</div>';
}
function r2aDueOk(i) { const w = srsDueList()[i]; if (w) { srsMark(w.en, true); toast("✅ أحسنت — موعدها التالي بعد أيام"); } renderR2aDueToday(); }
function r2aDueAgain(i) { const w = srsDueList()[i]; if (w) { srsMark(w.en, false); toast("🔁 ستعود غداً — لا بأس، التكرار يعلّم"); } renderR2aDueToday(); }

/* ============================================================
   67 — «أكمل الفراغ» من جمل حقيقية (قصص + أمثلة الدروس)
   ============================================================ */
let r2aFb = { qs: [], i: 0, score: 0 };
function r2aFbSentences() {
  const out = [];
  (typeof STORIES !== "undefined" ? STORIES : []).forEach(function (st) {
    (st.lines || []).forEach(function (l) { out.push({ en: l.en, ar: l.ar }); });
  });
  (typeof LESSONS !== "undefined" ? LESSONS : []).forEach(function (ls) {
    (ls.vocab || []).forEach(function (w) { if (w.ex) out.push({ en: w.ex, ar: w.exAr || "" }); });
  });
  return out;
}
function renderR2aFillBlank() {
  r2aStopTimers();
  const sents = r2aFbSentences();
  if (sents.length < 4) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>✏️ أكمل الفراغ</h2>' + r2aEmpty("لا توجد جمل كافية بعد لإنشاء التمرين.") + '</div>';
    return;
  }
  r2aFb.qs = r2aPick(sents, 5).map(function (s) {
    const words = s.en.split(" ").filter(function (w) { return w.replace(/[^A-Za-z]/g, "").length >= 4; });
    if (!words.length) return null;
    const target = r2aPick(words, 1)[0];
    const clean = target.replace(/[^A-Za-z]/g, "");
    const blanked = s.en.replace(target, "_____");
    const distract = r2aPick(sents, 12).map(function (x) {
      return (x.en.split(" ").filter(function (w) { return w.replace(/[^A-Za-z]/g, "").length >= 4; })[0] || "").replace(/[^A-Za-z]/g, "");
    }).filter(function (w) { return w && w.toLowerCase() !== clean.toLowerCase(); }).slice(0, 3);
    while (distract.length < 3) distract.push(["happy", "water", "computer", "morning"][distract.length]);
    return { en: s.en, ar: s.ar, blanked: blanked, answer: clean, opts: r2aShuffle([clean].concat(distract.slice(0, 3))) };
  }).filter(Boolean);
  r2aFb.i = 0; r2aFb.score = 0;
  r2aFbShow();
}
function r2aFbShow() {
  if (r2aFb.i >= r2aFb.qs.length) {
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">🎉</div><h2>انتهى التمرين!</h2><p>نتيجتك: <b>' + r2aFb.score + ' / ' + r2aFb.qs.length + '</b></p>' +
      '<button class="btn navy" onclick="renderR2aFillBlank()">جولة جديدة</button></div>';
    awardXp(r2aFb.score * 2, "fill blank");
    logWeek("game", r2aFb.score * 2, 0);
    return;
  }
  const q = r2aFb.qs[r2aFb.i];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>✏️ أكمل الفراغ</h2>' +
    '<p class="muted">سؤال ' + (r2aFb.i + 1) + ' من ' + r2aFb.qs.length + ' • نقاطك: <b>' + r2aFb.score + '</b></p>' +
    '<div class="accent-box center"><p class="big" style="font-size:20px">' + esc(q.blanked) + '</p><p class="ar">' + esc(q.ar || "") + '</p></div>' +
    '<div class="grid2" style="margin-top:12px">' + q.opts.map(function (o, i) {
      return '<button class="opt" id="r2aFbOpt' + i + '" onclick="r2aFbPick(' + i + ')"><b>' + esc(o) + '</b></button>';
    }).join("") + '</div><div id="r2aFbFb"></div></div>';
}
function r2aFbPick(i) {
  const q = r2aFb.qs[r2aFb.i];
  const chosen = q.opts[i];
  const ok = chosen.toLowerCase() === q.answer.toLowerCase();
  document.querySelectorAll("[id^=r2aFbOpt]").forEach(function (b) { b.disabled = true; });
  const btn = document.getElementById("r2aFbOpt" + i);
  if (btn) btn.classList.add(ok ? "correct" : "wrong");
  if (ok) { r2aFb.score++; playSound("correct"); awardXp(2, "fill blank"); }
  else playSound("wrong");
  document.getElementById("r2aFbFb").innerHTML =
    '<div class="accent-box" style="margin-top:12px"><b>' + (ok ? "✅ صحيح!" : "❌ الإجابة: " + esc(q.answer)) + '</b><br>' +
    '<span class="muted">الجملة كاملة: ' + esc(q.en) + '</span><br>' +
    '<button class="btn green" style="margin-top:8px" onclick="r2aFbNext()">التالي ⏭️</button></div>';
}
function r2aFbNext() { r2aFb.i++; r2aFbShow(); }

/* ============================================================
   68 — لعبة «طابق» ضد الوقت (60 ثانية)
   مختلفة عن لعبة المطابقة العادية: مؤقت + كلمة↔معنى
   ============================================================ */
let r2aM68 = { words: [], selEn: -1, matched: [], timeLeft: 60, score: 0, over: false };
function renderR2aMatchTimed() {
  r2aStopTimers();
  const pool = dailyWords(todayStr()).slice(0, 8);
  if (pool.length < 4) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>⏱️ طابق ضد الوقت</h2>' + r2aEmpty("لا توجد كلمات كافية اليوم.") + '</div>';
    return;
  }
  r2aM68.words = pool;
  r2aM68.selEn = -1; r2aM68.matched = []; r2aM68.timeLeft = 60; r2aM68.score = 0; r2aM68.over = false;
  r2aM68.arOrder = r2aShuffle(pool.map(function (w, i) { return i; }));
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>⏱️ طابق ضد الوقت</h2>' +
    '<p class="muted">طابق كل كلمة بمعناها قبل انتهاء الوقت — اضغط كلمة إنجليزية ثم معناها العربي.</p>' +
    '<div class="center"><div class="timer-big" id="r2aM68Timer">⏱️ 60</div>' +
    '<p>المطابقات الصحيحة: <b id="r2aM68Score">0 / ' + pool.length + '</b></p></div>' +
    '<div class="grid2"><div>' + pool.map(function (w, i) {
      return '<button class="match-btn" id="r2aM68En' + i + '" onclick="r2aM68PickEn(' + i + ')">' + esc(w.en) + '</button>';
    }).join("") + '</div><div>' + r2aM68.arOrder.map(function (wi) {
      return '<button class="match-btn" id="r2aM68Ar' + wi + '" onclick="r2aM68PickAr(' + wi + ')">' + esc(pool[wi].ar) + '</button>';
    }).join("") + '</div></div><div id="r2aM68End"></div></div>';
  r2aTimerId = setInterval(function () {
    r2aM68.timeLeft--;
    const t = document.getElementById("r2aM68Timer");
    if (t) t.textContent = "⏱️ " + Math.max(0, r2aM68.timeLeft);
    if (r2aM68.timeLeft <= 0) r2aM68Finish(false);
  }, 1000);
}
function r2aM68PickEn(i) {
  if (r2aM68.over || r2aM68.matched.indexOf(i) >= 0) return;
  r2aM68.selEn = i;
  document.querySelectorAll("[id^=r2aM68En]").forEach(function (b) { b.classList.remove("correct"); });
  const b = document.getElementById("r2aM68En" + i);
  if (b) b.classList.add("correct");
}
function r2aM68PickAr(wi) {
  if (r2aM68.over || r2aM68.selEn < 0 || r2aM68.matched.indexOf(wi) >= 0) return;
  const enBtn = document.getElementById("r2aM68En" + r2aM68.selEn);
  const arBtn = document.getElementById("r2aM68Ar" + wi);
  if (wi === r2aM68.selEn) {
    r2aM68.matched.push(wi);
    r2aM68.score++;
    playSound("correct");
    if (enBtn) { enBtn.disabled = true; enBtn.classList.add("correct"); }
    if (arBtn) { arBtn.disabled = true; arBtn.classList.add("correct"); }
    const s = document.getElementById("r2aM68Score");
    if (s) s.textContent = r2aM68.score + " / " + r2aM68.words.length;
    r2aM68.selEn = -1;
    if (r2aM68.score >= r2aM68.words.length) r2aM68Finish(true);
  } else {
    playSound("wrong");
    if (arBtn) { arBtn.classList.add("wrong"); setTimeout(function () { arBtn.classList.remove("wrong"); }, 600); }
    toast("❌ ليست مطابقة — جرّب مرة أخرى");
  }
}
function r2aM68Finish(won) {
  if (r2aM68.over) return;
  r2aM68.over = true;
  r2aStopTimers();
  const xp = r2aM68.score * 2 + (won ? 5 : 0);
  awardXp(xp, "timed match");
  logWeek("game", xp, 0);
  const end = document.getElementById("r2aM68End");
  if (end) end.innerHTML = '<div class="accent-box center" style="margin-top:12px"><div class="big">' + (won ? "🎉" : "⏱️") + '</div>' +
    '<b>' + (won ? "مذهل! طابقتها كلها قبل الوقت!" : "انتهى الوقت!") + '</b><br>نتيجتك: <b>' + r2aM68.score + ' / ' + r2aM68.words.length + '</b> • +' + xp + ' XP<br>' +
    '<button class="btn navy" style="margin-top:8px" onclick="renderR2aMatchTimed()">العب مرة أخرى 🔁</button></div>';
}

/* ============================================================
   69 — اختبار تلقائي من كلماتك المحفوظة (أنواع مختلطة)
   ============================================================ */
let r2aT69 = { qs: [], i: 0, score: 0 };
function renderR2aAutoTest() {
  r2aStopTimers();
  let pool = getFavs();
  if (pool.length < 4) pool = dailyWords(todayStr());
  if (pool.length < 4) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>📝 اختبار من كلماتك</h2>' + r2aEmpty("احفظ 4 كلمات على الأقل بالنجمة ⭐ أولاً ليُبنى لك اختبار منها.") + '</div>';
    return;
  }
  const base = r2aPick(pool, Math.min(10, pool.length));
  r2aT69.qs = base.map(function (w, qi) {
    const type = qi % 3;
    const others = r2aPick(pool.filter(function (x) { return x.en !== w.en; }), 3);
    if (type === 0) return { type: 0, q: "ما معنى «" + w.en + "»؟", answer: w.ar, opts: r2aShuffle([w.ar].concat(others.map(function (x) { return x.ar; }))) };
    if (type === 1) return { type: 1, q: "ما الكلمة الإنجليزية لـ «" + w.ar + "»؟", answer: w.en, opts: r2aShuffle([w.en].concat(others.map(function (x) { return x.en; }))) };
    const sent = (w.ex || "I use " + w.en + " every day.");
    return { type: 2, q: "أكمل الجملة: " + sent.replace(new RegExp(w.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "_____"), answer: w.en, opts: r2aShuffle([w.en].concat(others.map(function (x) { return x.en; }))) };
  });
  r2aT69.i = 0; r2aT69.score = 0;
  r2aT69Show();
}
function r2aT69Show() {
  if (r2aT69.i >= r2aT69.qs.length) {
    const pct = Math.round((r2aT69.score / r2aT69.qs.length) * 100);
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">' + (pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "💪") + '</div><h2>نتيجة اختبارك: ' + r2aT69.score + ' / ' + r2aT69.qs.length + ' (' + pct + '%)</h2>' +
      '<p class="muted">' + (pct >= 80 ? "ممتاز! كلماتك المحفوظة ثابتة في ذاكرتك." : pct >= 50 ? "جيد — راجع الكلمات التي أخطأت فيها." : "لا بأس — راجع كلماتك المحفوظة ثم أعد الاختبار.") + '</p>' +
      '<button class="btn navy" onclick="renderR2aAutoTest()">اختبار جديد</button></div>';
    awardXp(r2aT69.score * 2, "auto test");
    logWeek("exam", r2aT69.score * 2, 0);
    return;
  }
  const q = r2aT69.qs[r2aT69.i];
  const typeName = q.type === 0 ? "معنى الكلمة" : q.type === 1 ? "الكلمة الإنجليزية" : "أكمل الجملة";
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📝 اختبار من كلماتك</h2>' +
    '<p class="muted">سؤال ' + (r2aT69.i + 1) + ' من ' + r2aT69.qs.length + ' • النوع: ' + typeName + ' • نقاطك: <b>' + r2aT69.score + '</b></p>' +
    '<div class="accent-box center"><p class="big" style="font-size:19px">' + esc(q.q) + '</p></div>' +
    '<div class="grid2" style="margin-top:12px">' + q.opts.map(function (o, i) {
      return '<button class="opt" id="r2aT69Opt' + i + '" onclick="r2aT69Pick(' + i + ')">' + esc(o) + '</button>';
    }).join("") + '</div><div id="r2aT69Fb"></div></div>';
}
function r2aT69Pick(i) {
  const q = r2aT69.qs[r2aT69.i];
  const ok = q.opts[i] === q.answer;
  document.querySelectorAll("[id^=r2aT69Opt]").forEach(function (b) { b.disabled = true; });
  const btn = document.getElementById("r2aT69Opt" + i);
  if (btn) btn.classList.add(ok ? "correct" : "wrong");
  if (ok) { r2aT69.score++; playSound("correct"); } else playSound("wrong");
  document.getElementById("r2aT69Fb").innerHTML =
    '<div class="accent-box" style="margin-top:12px"><b>' + (ok ? "✅ صحيح!" : "❌ الصحيحة: " + esc(q.answer)) + '</b><br>' +
    '<button class="btn green" style="margin-top:8px" onclick="r2aT69Next()">التالي ⏭️</button></div>';
}
function r2aT69Next() { r2aT69.i++; r2aT69Show(); }

/* ============================================================
   70 — بطاقات بلا ترجمة (صورة + صوت فقط، بدون عربي)
   ============================================================ */
let r2aNt = { words: [], i: 0, show: false };
function renderR2aNoTranslate() {
  r2aStopTimers();
  r2aNt.words = r2aShuffle(dailyWords(todayStr())).slice(0, 12);
  r2aNt.i = 0; r2aNt.show = false;
  if (!r2aNt.words.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🖼️ بطاقات بلا ترجمة</h2>' + r2aEmpty("لا توجد كلمات اليوم.") + '</div>';
    return;
  }
  r2aNtShow();
}
function r2aNtShow() {
  const w = r2aNt.words[r2aNt.i];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🖼️ بطاقات بلا ترجمة</h2>' +
    '<p class="muted">صورة + صوت فقط — افهم المعنى بدون أي كلمة عربية. بطاقة ' + (r2aNt.i + 1) + ' من ' + r2aNt.words.length + '</p>' +
    '<div class="word-card center"><div style="font-size:72px;line-height:1.2">' + r2aEmojiFor(w.en) + '</div>' +
    '<button class="btn navy" onclick="r2aSpeak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊 اسمع الكلمة</button>' +
    '<div id="r2aNtWord" style="margin-top:10px">' + (r2aNt.show ? '<p class="big" style="font-size:26px">' + esc(w.en) + '</p>' : '<button class="btn ghost" onclick="r2aNtReveal()">👀 أظهر الكلمة الإنجليزية</button>') + '</div></div>' +
    '<div class="center" style="margin-top:12px">' +
    '<button class="btn ghost" onclick="r2aNtMove(-1)">◀️ السابقة</button> ' +
    '<button class="btn navy" onclick="r2aNtMove(1)">التالية ▶️</button> ' +
    '<button class="btn ghost" onclick="renderR2aNoTranslate()">🔀 خلط جديد</button></div></div>';
}
function r2aNtReveal() {
  r2aNt.show = true;
  const el = document.getElementById("r2aNtWord");
  if (el) el.innerHTML = '<p class="big" style="font-size:26px">' + esc(r2aNt.words[r2aNt.i].en) + '</p>';
}
function r2aNtMove(d) {
  r2aNt.i = (r2aNt.i + d + r2aNt.words.length) % r2aNt.words.length;
  r2aNt.show = false;
  r2aNtShow();
}

/* ============================================================
   71 — كلمة بصورة (رسوم إيموجي كصور — بلا صور خارجية)
   ============================================================ */
function renderR2aWordPic() {
  r2aStopTimers();
  const words = dailyWords(todayStr()).slice(0, 12);
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🖼️ كلمة بصورة</h2>' +
    '<p class="muted">كل كلمة مع رسمة توضيحية — اضغط أي بطاقة لتسمعها. كلمات اليوم.</p>' +
    (words.length ? '<div class="grid3">' + words.map(function (w) {
      return '<div class="word-card center" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')"><div style="font-size:48px">' + r2aEmojiFor(w.en) + '</div>' +
        '<b>' + esc(w.en) + '</b><br><span class="ar">' + esc(w.ar) + '</span><br><small class="muted">' + esc(w.ex || "") + '</small></div>';
    }).join("") + '</div>' : r2aEmpty("لا توجد كلمات اليوم.")) + '</div>';
}

/* ============================================================
   72 — «محادثة اليوم» (حوار جديد كل يوم، نص متزامن + نطق)
   ============================================================ */
let r2aDlg = { dlg: null };
function renderR2aDialogueDay() {
  r2aStopTimers();
  let dlg = null;
  if (R2A_DIALOGUES.length) dlg = R2A_DIALOGUES[hashStr("dlg-" + todayStr()) % R2A_DIALOGUES.length];
  else if (typeof STORIES !== "undefined" && STORIES.length) {
    const st = STORIES[hashStr("dlg-" + todayStr()) % STORIES.length];
    dlg = { id: "story-" + st.id, title: st.titleAr + " — " + st.titleEn, lines: (st.lines || []).map(function (l, i) { return { who: i % 2 === 0 ? "A" : "B", en: l.en, ar: l.ar }; }) };
  }
  if (!dlg) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>💬 محادثة اليوم</h2>' + r2aEmpty("الحوارات ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  r2aDlg.dlg = dlg;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>💬 محادثة اليوم</h2>' +
    '<p class="muted">' + esc(dlg.title || "") + ' • ' + esc(todayStr()) + ' — حوار جديد كل يوم.</p>' +
    '<div class="center"><button class="btn navy" onclick="r2aDlgPlayAll()">▶️ اسمع الحوار كاملاً</button></div>' +
    '<div style="margin-top:12px">' + (dlg.lines || []).map(function (l, i) {
      return '<div class="chat-msg ' + (l.who === "B" ? "me" : "") + '" id="r2aDlgLine' + i + '"><b>' + esc(l.who) + ':</b> ' + esc(l.en) + '<br><span class="ar">' + esc(l.ar || "") + '</span> ' +
        '<button class="speak-btn" onclick="r2aDlgPlayLine(' + i + ')">🔊</button></div>';
    }).join("") + '</div></div>';
}
function r2aDlgPlayLine(i) {
  r2aSeqStop = true; /* أوقف «تشغيل الكل» إن كان يعمل — نقرة السطر تتولى */
  const l = (r2aDlg.dlg.lines || [])[i]; if (!l) return;
  document.querySelectorAll("[id^=r2aDlgLine]").forEach(function (e) { e.classList.remove("focus-line"); });
  const el = document.getElementById("r2aDlgLine" + i);
  if (el) el.classList.add("focus-line");
  r2aSpeak(l.en);
}
function r2aDlgPlayAll() {
  const lines = (r2aDlg.dlg.lines || []).map(function (l) { return l.en; });
  r2aPlayLines(lines, function (i) {
    document.querySelectorAll("[id^=r2aDlgLine]").forEach(function (e) { e.classList.remove("focus-line"); });
    const el = document.getElementById("r2aDlgLine" + i);
    if (el) { el.classList.add("focus-line"); el.scrollIntoView({ block: "center" }); }
  }, function () { toast("✅ انتهت محادثة اليوم"); awardXp(5, "dialogue of the day"); });
}

/* ============================================================
   73 + 79 — «إنجليزي في 6 دقائق»: حلقات صوتية + أسئلة فهم
   ============================================================ */
let r2aPod = { pod: null, qi: 0, score: 0, showQ: false };
function renderR2aPodcast() {
  r2aStopTimers();
  if (!R2A_PODCASTS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>🎙️ إنجليزي في 6 دقائق</h2>' + r2aEmpty("حلقات البودكاست القصيرة ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎙️ إنجليزي في 6 دقائق</h2>' +
    '<p class="muted">حلقة صوتية قصيرة بموضوع و6 كلمات مفتاحية + نص كامل + أسئلة فهم بعدها.</p>' +
    '<div class="grid2">' + R2A_PODCASTS.map(function (p, i) {
      return '<button class="opt" onclick="r2aPodStart(' + i + ')"><b>' + esc(p.title || "") + '</b><br><span class="muted">' + esc(p.topic || "") + ' • ⏱️ ' + (p.mins || 6) + ' دقائق</span></button>';
    }).join("") + '</div></div>';
}
function r2aPodStart(i) {
  r2aPod.pod = R2A_PODCASTS[i]; r2aPod.qi = 0; r2aPod.score = 0; r2aPod.showQ = false;
  r2aPodShow();
}
function r2aPodShow() {
  const p = r2aPod.pod;
  if (r2aPod.showQ) { r2aPodShowQ(); return; }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>🎙️ ' + esc(p.title || "") + '</h2>' +
    '<p class="muted">' + esc(p.topic || "") + ' • ⏱️ ' + (p.mins || 6) + ' دقائق</p>' +
    '<h3>🔑 الكلمات المفتاحية</h3><div class="input-row">' + (p.keywords || []).map(function (k) {
      return '<span class="pill">' + esc(k.en) + ' — ' + esc(k.ar || "") + ' <button class="speak-btn" onclick="speak(\'' + esc(k.en).replace(/'/g, "") + '\')">🔊</button></span>';
    }).join("") + '</div>' +
    '<h3>📜 النص الكامل</h3><div class="center"><button class="btn navy" onclick="r2aPodPlayAll()">▶️ اسمع الحلقة كاملة</button></div>' +
    '<div style="margin-top:12px">' + (p.script || []).map(function (line, i) {
      return '<p id="r2aPodLine' + i + '" class="chat-msg">' + esc(line) + ' <button class="speak-btn" onclick="r2aPodPlayLine(' + i + ')">🔊</button></p>';
    }).join("") + '</div>' +
    '<div class="center" style="margin-top:12px"><button class="btn green big" onclick="r2aPodToQuestions()">📝 أسئلة الفهم بعد الحلقة</button></div></div>';
}
function r2aPodPlayLine(i) {
  r2aSeqStop = true; /* أوقف «تشغيل الكل» إن كان يعمل — نقرة السطر تتولى */
  const line = (r2aPod.pod.script || [])[i]; if (!line) return;
  document.querySelectorAll("[id^=r2aPodLine]").forEach(function (e) { e.classList.remove("focus-line"); });
  const el = document.getElementById("r2aPodLine" + i);
  if (el) el.classList.add("focus-line");
  r2aSpeak(line);
}
function r2aPodPlayAll() {
  r2aPlayLines(r2aPod.pod.script || [], function (i) {
    document.querySelectorAll("[id^=r2aPodLine]").forEach(function (e) { e.classList.remove("focus-line"); });
    const el = document.getElementById("r2aPodLine" + i);
    if (el) { el.classList.add("focus-line"); el.scrollIntoView({ block: "center" }); }
  }, function () { toast("✅ انتهت الحلقة — جرّب أسئلة الفهم!"); });
}
function r2aPodToQuestions() {
  if (!(r2aPod.pod.questions || []).length) { toast("لا توجد أسئلة فهم لهذه الحلقة بعد"); return; }
  r2aPod.showQ = true; r2aPod.qi = 0; r2aPod.score = 0;
  r2aPodShowQ();
}
function r2aPodShowQ() {
  const qs = r2aPod.pod.questions || [];
  if (r2aPod.qi >= qs.length) {
    view.innerHTML = '<div class="card center">' + r2aBack() +
      '<div class="big">' + (r2aPod.score === qs.length ? "🏆" : "👍") + '</div><h2>نتيجة الفهم: ' + r2aPod.score + ' / ' + qs.length + '</h2>' +
      '<p class="muted">أعد سماع الحلقة إن أردت تحسين نتيجتك.</p>' +
      '<button class="btn navy" onclick="r2aPodStart(' + R2A_PODCASTS.indexOf(r2aPod.pod) + ')">أعد الحلقة 🔁</button> ' +
      '<button class="btn ghost" onclick="renderR2aPodcast()">حلقات أخرى</button></div>';
    awardXp(r2aPod.score * 3, "podcast comprehension");
    logWeek("listen", r2aPod.score * 3, 0);
    return;
  }
  const q = qs[r2aPod.qi];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📝 أسئلة الفهم — ' + esc(r2aPod.pod.title || "") + '</h2>' +
    '<p class="muted">سؤال ' + (r2aPod.qi + 1) + ' من ' + qs.length + ' • نقاطك: <b>' + r2aPod.score + '</b></p>' +
    '<div class="accent-box"><p class="big" style="font-size:19px">' + esc(q.q) + '</p></div>' +
    '<div class="grid2" style="margin-top:12px">' + (q.opts || []).map(function (o, i) {
      return '<button class="opt" id="r2aPodOpt' + i + '" onclick="r2aPodPick(' + i + ')">' + esc(o) + '</button>';
    }).join("") + '</div><div id="r2aPodFb"></div></div>';
}
function r2aPodPick(i) {
  const q = (r2aPod.pod.questions || [])[r2aPod.qi];
  const ok = i === q.a;
  document.querySelectorAll("[id^=r2aPodOpt]").forEach(function (b) { b.disabled = true; });
  const btn = document.getElementById("r2aPodOpt" + i);
  if (btn) btn.classList.add(ok ? "correct" : "wrong");
  if (ok) { r2aPod.score++; playSound("correct"); } else playSound("wrong");
  document.getElementById("r2aPodFb").innerHTML =
    '<div class="accent-box" style="margin-top:12px"><b>' + (ok ? "✅ صحيح!" : "❌ الصحيحة: " + esc((q.opts || [])[q.a] || "")) + '</b><br>' +
    '<button class="btn green" style="margin-top:8px" onclick="r2aPodNextQ()">التالي ⏭️</button></div>';
}
function r2aPodNextQ() { r2aPod.qi++; r2aPodShowQ(); }

/* ============================================================
   74 — خبر مبسط كل يوم مع كلماته الصعبة مشروحة
   ============================================================ */
let r2aNewsIdx = 0;
function renderR2aNews() {
  r2aStopTimers();
  if (!R2A_NEWS_ITEMS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>📰 خبر مبسط</h2>' + r2aEmpty("الأخبار المبسطة ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  const n = R2A_NEWS_ITEMS[r2aNewsIdx % R2A_NEWS_ITEMS.length];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📰 خبر مبسط</h2>' +
    '<h3>' + esc(n.title || "") + '</h3>' +
    '<p style="font-size:18px;line-height:1.8">' + esc(n.body || "") + '</p>' +
    '<button class="btn navy" onclick="r2aSpeak(\'' + esc(n.body || "").replace(/'/g, "") + '\')">🔊 اسمع الخبر</button>' +
    '<h3>📖 الكلمات الصعبة مشروحة</h3><div class="vocab">' + (n.words || []).map(function (w) {
      return '<div class="vocab-item"><div><b>' + esc(w.en) + '</b> <span class="ar">' + esc(w.ar || "") + '</span></div>' +
        '<button class="speak-btn" onclick="speak(\'' + esc(w.en).replace(/'/g, "") + '\')">🔊</button></div>';
    }).join("") + '</div>' +
    '<div class="center" style="margin-top:12px"><button class="btn ghost" onclick="r2aNewsNext()">📰 خبر آخر</button></div></div>';
}
function r2aNewsNext() { r2aNewsIdx++; renderR2aNews(); }

/* ============================================================
   75 — تعبير يومي جديد (idiom of the day)
   ============================================================ */
let r2aIdiomOff = 0;
let r2aIdiomCur = null;
function renderR2aIdiom() {
  r2aStopTimers();
  if (!R2A_IDIOMS.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>💬 تعبير اليوم</h2>' + r2aEmpty("التعبيرات اليومية ستُضاف قريباً — تابع التحديثات القادمة.") + '</div>';
    return;
  }
  const idx = (hashStr("idiom-" + todayStr()) + r2aIdiomOff) % R2A_IDIOMS.length;
  const id = R2A_IDIOMS[idx];
  r2aIdiomCur = id;
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>💬 تعبير اليوم</h2><p class="muted">' + esc(todayStr()) + '</p>' +
    '<div class="word-card center"><div class="big" style="font-size:28px">“' + esc(id.en) + '”</div>' +
    '<p class="ar" style="font-size:18px">' + esc(id.ar || "") + '</p>' +
    '<button class="speak-btn" onclick="speak(\'' + esc(id.en).replace(/'/g, "") + '\')">🔊 اسمع التعبير</button></div>' +
    '<h3>📌 مثال حي</h3><div class="accent-box"><p style="font-size:18px">' + esc(id.ex || "") + '</p>' +
    '<p class="ar">' + esc(id.exAr || "") + '</p>' +
    '<button class="btn ghost small" onclick="r2aSpeak(\'' + esc(id.ex || "").replace(/'/g, "") + '\')">🔊 اسمع المثال</button></div>' +
    '<div class="center" style="margin-top:12px"><button class="btn navy" onclick="r2aIdiomNext()">💬 تعبير آخر</button> ' +
    '<button class="btn ghost" onclick="r2aIdiomSave()">⭐ احفظ التعبير</button></div></div>';
}
function r2aIdiomSave() {
  if (!r2aIdiomCur) return;
  try { addHardWord({ en: r2aIdiomCur.en, ar: r2aIdiomCur.ar || "", ex: r2aIdiomCur.ex || "", exAr: r2aIdiomCur.exAr || "" }); } catch (e) {}
  toast("✅ حُفظ التعبير في الكلمات الصعبة");
}
function r2aIdiomNext() { r2aIdiomOff++; renderR2aIdiom(); }

/* ============================================================
   76 — «الصق أي نص»: اضغط أي كلمة لحفظها ومراجعتها
   ============================================================ */
let r2aPasteSaved = {};
function renderR2aPasteText() {
  r2aStopTimers();
  r2aPasteSaved = {};
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📋 الصق أي نص</h2>' +
    '<p class="muted">الصق مقالاً أو كلمات أغنية أو أي نص إنجليزي، ثم اضغط أي كلمة لحفظها في «الكلمات الصعبة» ومراجعتها لاحقاً.</p>' +
    '<textarea id="r2aPasteBox" class="input-row" rows="6" style="width:100%;box-sizing:border-box" placeholder="Paste any English text here…"></textarea>' +
    '<div class="center" style="margin-top:8px"><button class="btn navy" onclick="r2aPasteAnalyze()">🔍 حلّل النص</button></div>' +
    '<div id="r2aPasteInfo" class="muted" style="margin-top:8px"></div>' +
    '<div id="r2aPasteWords" class="input-row" style="margin-top:8px"></div></div>';
}
function r2aPasteAnalyze() {
  const box = document.getElementById("r2aPasteBox");
  const text = box ? box.value : "";
  const found = (text.match(/[A-Za-z]+(?:'[a-z]+)?/g) || []).map(function (w) { return w.toLowerCase(); });
  const uniq = [];
  found.forEach(function (w) { if (uniq.indexOf(w) < 0) uniq.push(w); });
  const info = document.getElementById("r2aPasteInfo");
  const wrap = document.getElementById("r2aPasteWords");
  if (!uniq.length) { if (info) info.textContent = "الصق نصاً إنجليزياً أولاً."; return; }
  if (info) info.innerHTML = "وجدت <b>" + found.length + "</b> كلمة (" + uniq.length + " مختلفة) — اضغط أي كلمة لحفظها في المراجعة:";
  if (wrap) wrap.innerHTML = uniq.map(function (w) {
    const known = findWord(w);
    return '<button class="pill" id="r2aPasteW-' + w.replace(/[^a-z]/g, "") + '" onclick="r2aPasteSave(\'' + w.replace(/'/g, "") + '\',this)">' + esc(w) + (known ? " • " + esc(known.ar) : "") + '</button>';
  }).join("");
}
function r2aPasteSave(word, btn) {
  if (r2aPasteSaved[word]) { toast("محفوظة بالفعل في المراجعة"); return; }
  const known = findWord(word);
  try { addHardWord({ en: word, ar: known ? known.ar : "", ex: known ? known.ex : "", exAr: known ? known.exAr : "" }); } catch (e) {}
  r2aPasteSaved[word] = true;
  if (btn) { btn.classList.add("correct"); btn.disabled = true; }
  toast("✅ حُفظت «" + word + "» في الكلمات الصعبة — راجعها من «مستحقة اليوم»");
}

/* ============================================================
   77 — قراءة مع الصوت: سطراً بسطر مع التمييز
   ============================================================ */
let r2aRa = { story: null };
function renderR2aReadAlong() {
  r2aStopTimers();
  const stories = typeof STORIES !== "undefined" ? STORIES : [];
  if (!stories.length) {
    view.innerHTML = '<div class="card">' + r2aBack() + '<h2>📖 قراءة مع الصوت</h2>' + r2aEmpty("القصص ستُضاف قريباً.") + '</div>';
    return;
  }
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📖 قراءة مع الصوت</h2>' +
    '<p class="muted">اختر قصة — تُقرأ سطراً سطراً وأنت تقرأ معها، والسطر الحالي مميّز.</p>' +
    '<div class="grid2">' + stories.map(function (s, i) {
      return '<button class="opt" onclick="r2aRaStart(' + i + ')"><b>' + esc(s.titleAr || "") + '</b><br><span class="muted">' + esc(s.titleEn || "") + ' • ' + (s.lines || []).length + ' أسطر</span></button>';
    }).join("") + '</div></div>';
}
function r2aRaStart(i) {
  r2aRa.story = STORIES[i];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>📖 ' + esc(r2aRa.story.titleAr || "") + ' — ' + esc(r2aRa.story.titleEn || "") + '</h2>' +
    '<div class="center"><button class="btn navy big" onclick="r2aRaPlayAll()">▶️ اقرأ معي من البداية</button> ' +
    '<button class="btn ghost" onclick="r2aStopTimers();toast(\'⏹️ توقف القراءة\')">⏹️ إيقاف</button></div>' +
    '<div style="margin-top:12px">' + (r2aRa.story.lines || []).map(function (l, li) {
      return '<p id="r2aRaLine' + li + '" class="chat-msg" onclick="r2aRaPlayLine(' + li + ')">' + esc(l.en) + '<br><span class="ar">' + esc(l.ar || "") + '</span> 🔊</p>';
    }).join("") + '</div></div>';
}
function r2aRaPlayLine(i) {
  r2aSeqStop = true; /* أوقف «تشغيل الكل» إن كان يعمل — نقرة السطر تتولى */
  const l = (r2aRa.story.lines || [])[i]; if (!l) return;
  document.querySelectorAll("[id^=r2aRaLine]").forEach(function (e) { e.classList.remove("focus-line"); });
  const el = document.getElementById("r2aRaLine" + i);
  if (el) el.classList.add("focus-line");
  r2aSpeak(l.en);
}
function r2aRaPlayAll() {
  const lines = (r2aRa.story.lines || []).map(function (l) { return l.en; });
  r2aPlayLines(lines, function (i) {
    document.querySelectorAll("[id^=r2aRaLine]").forEach(function (e) { e.classList.remove("focus-line"); });
    const el = document.getElementById("r2aRaLine" + i);
    if (el) { el.classList.add("focus-line"); el.scrollIntoView({ block: "center" }); }
  }, function () {
    toast("✅ انتهت القصة — أحسنت القراءة مع الصوت!");
    awardXp(8, "read along " + (r2aRa.story.id || ""));
    logWeek("listen", 8, 0);
  });
}

/* ============================================================
   78 — سرعة تشغيل متغيرة للصوت (0.75x / 1x / 1.25x)
   ============================================================ */
function renderR2aRate() {
  r2aStopTimers();
  const cur = r2aGetRate();
  const opts = [
    { r: 0.75, label: "🐢 0.75x — بطيء", desc: "للكلمات الصعبة والاستماع الدقيق" },
    { r: 1, label: "▶️ 1x — عادي", desc: "السرعة الطبيعية" },
    { r: 1.25, label: "⚡ 1.25x — سريع", desc: "لتحدي نفسك في الاستماع" }
  ];
  view.innerHTML = '<div class="card">' + r2aBack() +
    '<h2>⚡ سرعة النطق</h2>' +
    '<p class="muted">اختر سرعة تشغيل الصوت — تُستخدم هذه السرعة في كل أقسام الجولة الثانية (النطق، الحوارات، البودكاست، القراءة مع الصوت…). السرعة الحالية: <b>' + cur + 'x</b></p>' +
    '<div class="grid3">' + opts.map(function (o) {
      return '<button class="opt' + (o.r === cur ? " correct" : "") + '" onclick="r2aSetRate(' + o.r + ')"><b>' + o.label + '</b><br><span class="muted">' + o.desc + '</span></button>';
    }).join("") + '</div>' +
    '<div class="accent-box center" style="margin-top:12px"><p>جرّب السرعة الآن:</p>' +
    '<p class="big" style="font-size:19px">Hello! This is English for Engineers. Listen and repeat.</p>' +
    '<button class="btn navy" onclick="r2aSpeak(\'Hello! This is English for Engineers. Listen and repeat.\')">🔊 اسمع بالسرعة المختارة</button></div>' +
    '<p class="muted">ملاحظة: الصوت من جهازك نفسه وقد يختلف قليلاً بين الهواتف — هذه سرعة التشغيل فقط، وليست درجة نطق.</p></div>';
}

/* ============================================================
   Routes + drawer + home banner
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
EA_ROUTES["r2-pron-color"] = renderR2aPronColor;
EA_ROUTES["r2-tongue"] = renderR2aTongue;
EA_ROUTES["r2-stress"] = renderR2aStress;
EA_ROUTES["r2-minpairs"] = renderR2aMinpairs;
EA_ROUTES["r2-roleplay"] = renderR2aRoleplay;
EA_ROUTES["r2-speak-first"] = renderR2aSpeakFirst;
EA_ROUTES["r2-audio-lessons"] = renderR2aAudioLessons;
EA_ROUTES["r2-repeat-line"] = renderR2aRepeatLine;
EA_ROUTES["r2-srs-grade"] = renderR2aSrsGrade;
EA_ROUTES["r2-due-today"] = renderR2aDueToday;
EA_ROUTES["r2-fill-blank"] = renderR2aFillBlank;
EA_ROUTES["r2-match-timed"] = renderR2aMatchTimed;
EA_ROUTES["r2-auto-test"] = renderR2aAutoTest;
EA_ROUTES["r2-no-translate"] = renderR2aNoTranslate;
EA_ROUTES["r2-word-pic"] = renderR2aWordPic;
EA_ROUTES["r2-dialogue-day"] = renderR2aDialogueDay;
EA_ROUTES["r2-podcast"] = renderR2aPodcast;
EA_ROUTES["r2-news"] = renderR2aNews;
EA_ROUTES["r2-idiom"] = renderR2aIdiom;
EA_ROUTES["r2-paste-text"] = renderR2aPasteText;
EA_ROUTES["r2-read-along"] = renderR2aReadAlong;
EA_ROUTES["r2-rate"] = renderR2aRate;

window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_DRAWER_FNS.push(function () {
  return [
    { title: "🗣️ النطق والتحدث", items: [
      { ico: "🎨", nav: "r2-pron-color", name: "تلوين النطق", desc: "قيّم نطقك بنفسك — بلا درجات وهمية" },
      { ico: "👅", nav: "r2-tongue", name: "موضع اللسان والشفاه", desc: "رسم توضيحي للأصوات الصعبة" },
      { ico: "🔊", nav: "r2-stress", name: "النبرة والتشديد", desc: "أين التشديد في الكلمة؟" },
      { ico: "🗣️", nav: "r2-minpairs", name: "الأصوات المتشابهة", desc: "ship / sheep وأخواتها" },
      { ico: "🎭", nav: "r2-roleplay", name: "سيناريوهات تمثيلية", desc: "مقابلة عمل، طلب قهوة…" },
      { ico: "🎤", nav: "r2-speak-first", name: "تحدث من أول درس", desc: "قُل الجملة قبل أن تقرأها" },
      { ico: "🎧", nav: "r2-audio-lessons", name: "درس صوتي بدون شاشة", desc: "10 دقائق تسمع وتردّد" },
      { ico: "🔁", nav: "r2-repeat-line", name: "كرر بعد السطر", desc: "اسمع السطر وكرره فوراً" }
    ]},
    { title: "🧠 المراجعة والذاكرة", items: [
      { ico: "🧠", nav: "r2-srs-grade", name: "مراجعة بأربع درجات", desc: "أعد / صعب / تمام / سهل" },
      { ico: "📅", nav: "r2-due-today", name: "مستحقة اليوم", desc: "فقط ما حان وقت مراجعته" },
      { ico: "✏️", nav: "r2-fill-blank", name: "أكمل الفراغ", desc: "كلمة ناقصة في جملة حقيقية" },
      { ico: "⏱️", nav: "r2-match-timed", name: "طابق ضد الوقت", desc: "كلمة ↔ معنى في 60 ثانية" },
      { ico: "📝", nav: "r2-auto-test", name: "اختبار من كلماتك", desc: "يُبنى تلقائياً من محفوظاتك" },
      { ico: "🖼️", nav: "r2-no-translate", name: "بطاقات بلا ترجمة", desc: "صورة + صوت فقط" },
      { ico: "🖼️", nav: "r2-word-pic", name: "كلمة بصورة", desc: "رسمة توضيحية لكل كلمة" }
    ]},
    { title: "📖 القراءة والاستماع", items: [
      { ico: "💬", nav: "r2-dialogue-day", name: "محادثة اليوم", desc: "حوار جديد كل يوم مع النطق" },
      { ico: "🎙️", nav: "r2-podcast", name: "إنجليزي في 6 دقائق", desc: "حلقة + كلمات + أسئلة فهم" },
      { ico: "📰", nav: "r2-news", name: "خبر مبسط", desc: "خبر كل يوم وكلماته مشروحة" },
      { ico: "💬", nav: "r2-idiom", name: "تعبير اليوم", desc: "تعبير جديد مع مثال حي" },
      { ico: "📋", nav: "r2-paste-text", name: "الصق أي نص", desc: "اضغط أي كلمة لحفظها" },
      { ico: "📖", nav: "r2-read-along", name: "قراءة مع الصوت", desc: "سطراً سطراً مع التمييز" },
      { ico: "⚡", nav: "r2-rate", name: "سرعة النطق", desc: "0.75x / 1x / 1.25x" }
    ]}
  ];
});

/* Home banner (localStorage only, sync HTML): due-today reminder */
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
window.EA_HOME_HTML.push(function () {
  try {
    const due = srsDueList().length;
    if (!due) return "";
    return '<div class="banner" onclick="setNav(\'r2-due-today\')" style="cursor:pointer">📅 لديك <b>' + due + '</b> كلمة مستحقة للمراجعة اليوم — اضغط للمراجعة الآن</div>';
  } catch (e) { return ""; }
});
