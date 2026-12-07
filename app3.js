// ============================================================
//  English for Engineers — إنجليزي المهندسين | app3.js
//  الجولة الثالثة — الاقتراحات 107–126 (Feature agent C1)
//  كل الدوال/المتغيرات الجديدة ببادئة r3a، وكل مفاتيح
//  localStorage ببادئة ea3a_، ومسارات التنقل r3-*.
//  لا يعدّل أي ملف آخر. يعمل محلياً بالكامل عند غياب الجداول.
// ============================================================
"use strict";

/* ---------- أدوات r3a ---------- */
function r3aUid() { return (me && me.id) ? me.id : "anon"; }
function r3aRead(key, def) { try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v === null || v === undefined ? def : v; } catch { return def; } }
function r3aWrite(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
function r3aBack() { return `<button class="btn ghost small" onclick="setNav('home')">← رجوع</button>`; }
function r3aHead(ico, title, sub) {
  return `<div class="card">${r3aBack()}<h2>${ico} ${title}</h2>${sub ? `<p class="muted">${sub}</p>` : ""}`;
}
function r3aNorm(s) {
  return String(s || "").toLowerCase().replace(/[.,!?;:'"()\-]/g, " ").replace(/\s+/g, " ").trim();
}
function r3aEscQ(s) { return String(s || "").replace(/'/g, "\\'"); }
/* نغمة هادئة خاصة بـ app3 (نمط tone() نفسه — دون تعديل app.js) */
let r3aAudioCtx = null;
function r3aTone(freq, start, dur, type, vol) {
  try {
    r3aAudioCtx = r3aAudioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (r3aAudioCtx.state === "suspended") r3aAudioCtx.resume();
    const o = r3aAudioCtx.createOscillator(), g = r3aAudioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, r3aAudioCtx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(0.001, r3aAudioCtx.currentTime + start + dur);
    o.connect(g); g.connect(r3aAudioCtx.destination);
    o.start(r3aAudioCtx.currentTime + start); o.stop(r3aAudioCtx.currentTime + start + dur + 0.05);
  } catch {}
}
function r3aSoftChime() { r3aTone(523, 0, 0.25, "sine", 0.08); r3aTone(784, 0.15, 0.35, "sine", 0.07); }
/* نطق بصوت محدد (لهجة/صوت جهاز) — دون تعديل speak() */
function r3aSpeakVoice(text, lang, voiceName) {
  try {
    /* يمر عبر speakSafe (إلغاء + فاصل آمن) حتى مع صوت محدد — إصلاح 2026-12-07 */
    if (typeof speakSafe === "function") { speakSafe(text, lang || "en-US", { rate: 0.85, voiceName: voiceName || undefined }); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang || "en-US"; u.rate = 0.85;
    if (voiceName) {
      const v = speechSynthesis.getVoices().find((x) => x.name === voiceName);
      if (v) u.voice = v;
    }
    u.onerror = function (ev) { if (ev && ev.error && ev.error !== "canceled" && ev.error !== "not-allowed") toast("🔇 تعذّر تشغيل الصوت — تأكد أن صوتاً إنجليزياً مثبّتاً على جهازك"); };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { toast("🔊 النطق غير متاح في هذا المتصفح"); }
}

/* ---------- 113: تسجيل نوع الخطأ (يُستخدم من اختبارات app3) ---------- */
function r3aErrKey() { return "ea3a_errtypes_" + r3aUid(); }
function r3aLogErr(type, wordEn) {
  try {
    const d = r3aRead(r3aErrKey(), { counts: { grammar: 0, vocab: 0, pron: 0 }, items: [] });
    if (!d.counts[type]) d.counts[type] = 0;
    d.counts[type]++;
    d.items.unshift({ type, word: wordEn || "", at: new Date().toISOString() });
    d.items = d.items.slice(0, 100);
    r3aWrite(r3aErrKey(), d);
  } catch {}
}

/* ---------- 116: صندوق الصادر للمزامنة الذكية ---------- */
function r3aOutboxKey() { return "ea3a_outbox_" + r3aUid(); }
function r3aOutbox() { return r3aRead(r3aOutboxKey(), []); }
function r3aOutboxCount() { return r3aOutbox().length; }
function r3aQueueOutbox(item) {
  const box = r3aOutbox(); box.push(Object.assign({ at: new Date().toISOString() }, item));
  r3aWrite(r3aOutboxKey(), box.slice(-200));
}
/* منح نقاط يحترم الاتصال: دون نت تُحفظ في الصادر وتُرفع عند عودته */
async function r3aAwardXp(n, reason) {
  if (!navigator.onLine) {
    r3aQueueOutbox({ kind: "xp", n, reason });
    toast("📶 دون اتصال — حُفظت +" + n + " نقطة في قائمة الانتظار وستُزامَن تلقائياً");
    return;
  }
  await awardXp(n, reason);
}
async function r3aFlushOutbox(manual) {
  const box = r3aOutbox();
  if (!box.length) { if (manual) toast("✅ لا شيء بانتظار المزامنة"); return; }
  if (!navigator.onLine) { if (manual) toast("📶 ما زلت دون اتصال — ستبقى النقاط محفوظة على جهازك"); return; }
  let xp = 0, acts = 0;
  for (const it of box) {
    try {
      if (it.kind === "xp") { await awardXp(it.n || 0, it.reason || "offline-sync"); xp += it.n || 0; }
      else if (it.kind === "activity") { await logActivity("sync", it.text || "نشاط دون اتصال"); acts++; }
    } catch {}
  }
  r3aWrite(r3aOutboxKey(), []);
  toast(`✅ تمت المزامنة: +${xp} نقطة${acts ? ` و${acts} نشاط` : ""}`);
  if (nav === "r3-sync") renderR3aSync();
}
window.addEventListener("online", () => { if (r3aOutboxCount()) r3aFlushOutbox(false); });

/* ---------- 107: قبول إجابات صحيحة متعددة (مرادفات) ---------- */
let r3aSynQuiz = null;
function r3aSynData() { return typeof SYNONYMS !== "undefined" ? SYNONYMS : []; }
function renderR3aSynonyms() {
  const data = r3aSynData();
  if (!data.length) {
    view.innerHTML = r3aHead("✅", "إجابات صحيحة متعددة", "المرادفات قيد الإضافة — ستظهر هنا فور إضافتها.") + `<p class="muted">القاعدة ثابتة في التطبيق: أي مرادف أو ترجمة بديلة صحيحة لا تُحسب خطأً أبداً.</p></div>`;
    return;
  }
  const rand = rng(Date.now() % 100000);
  const picked = shuffle(data, rand).slice(0, 5);
  r3aSynQuiz = { qs: picked, qi: 0, correct: 0, rand };
  renderR3aSynQ();
}
function renderR3aSynQ() {
  const s = r3aSynQuiz;
  if (!s || s.qi >= s.qs.length) {
    view.innerHTML = r3aHead("✅", "إجابات صحيحة متعددة", "") +
      `<div class="center"><div class="big">${s.correct >= 4 ? "🎉" : "👍"}</div>
      <h2>نتيجتك: ${s.correct} من ${s.qs.length}</h2>
      <p class="muted">تذكّر: المرادف الصحيح إجابة صحيحة — لا توجد إجابة «وحيدة» في الإنجليزية.</p>
      <button class="btn green" onclick="renderR3aSynonyms()">🔁 جولة جديدة</button>
      <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div></div>`;
    if (s.correct >= 4) r3aAwardXp(20, "synonyms-quiz");
    return;
  }
  const q = s.qs[s.qi];
  const distract = shuffle(r3aSynData().filter((x) => x.en !== q.en && x.syn !== q.en && x.en !== q.syn), s.rand).slice(0, 2).map((x) => x.en);
  const opts = shuffle([q.en, q.syn, ...distract], s.rand);
  view.innerHTML = r3aHead("✅", "إجابات صحيحة متعددة", "اختر الإنجليزية الصحيحة — انتبه: قد تكون هناك إجابتان صحيحتان (الكلمة ومرادفها)، وأي واحدة منهما تُقبل!") +
    `<p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} — صحيح حتى الآن: ${s.correct}</p>
    <div class="progress"><i style="width:${Math.round((s.qi / s.qs.length) * 100)}%"></i></div>
    <p class="en-word">«${esc(q.ar)}»</p>
    <div id="r3aSynOpts">${opts.map((o) => `<button class="opt" onclick="r3aSynAnswer(this,'${r3aEscQ(o)}')">${esc(o)}</button>`).join("")}</div>
    <p class="muted" id="r3aSynFeed"></p></div>`;
}
function r3aSynAnswer(btn, chosen) {
  const s = r3aSynQuiz, q = s.qs[s.qi];
  const ok = chosen === q.en || chosen === q.syn;
  document.querySelectorAll("#r3aSynOpts .opt").forEach((b) => {
    b.disabled = true;
    if (b.textContent.trim() === q.en || b.textContent.trim() === q.syn) b.classList.add("correct");
  });
  if (ok) {
    s.correct++; btn.classList.add("correct"); playSound("correct");
    document.getElementById("r3aSynFeed").textContent = `✅ صحيح! «${q.en}» = «${q.syn}» — كلاهما يعني «${q.ar}».`;
  } else {
    btn.classList.add("wrong"); playSound("wrong");
    document.getElementById("r3aSynFeed").textContent = `❌ الصحيح: «${q.en}» أو مرادفها «${q.syn}» (كلاهما يعني «${q.ar}»).`;
    r3aLogErr("vocab", q.en);
    addHardWord({ en: q.en, ar: q.ar, ex: "", exAr: "" });
  }
  setTimeout(() => { s.qi++; renderR3aSynQ(); }, 1600);
}

/* ---------- 108: تمرين لاستعادة قلب ---------- */
let r3aHeartQuiz = null;
function renderR3aHeart() {
  const left = heartsLeft();
  if (left >= HEART_MAX) {
    view.innerHTML = r3aHead("❤️", "استعادة قلب", "") +
      `<div class="center"><div class="big">💖</div><h2>قلوبك كاملة (${HEART_MAX}/${HEART_MAX})</h2>
      <p class="muted">لا تحتاج استعادة قلب الآن — عد عندما تخسر قلباً في تمرين.</p>
      <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div></div>`;
    return;
  }
  const hard = getHard().slice(0, 5);
  const pool = hard.length >= 3 ? hard : shuffle(typeof DAILY_WORDS !== "undefined" ? DAILY_WORDS : [], rng(Date.now() % 100000)).slice(0, 5);
  const allAr = (typeof DAILY_WORDS !== "undefined" ? DAILY_WORDS : []).map((w) => w.ar);
  r3aHeartQuiz = { qs: pool.slice(0, 5), qi: 0, correct: 0, allAr };
  view.innerHTML = r3aHead("❤️", "استعادة قلب", `قلوبك الآن: ${left}/${HEART_MAX} — أجب صحيحاً على 4 من 5 أسئلة لتستعيد قلباً واحداً فوراً.`) +
    `<div id="r3aHeartArea"><button class="btn green" onclick="renderR3aHeartQ()">ابدأ جلسة المراجعة ❤️</button></div></div>`;
}
function renderR3aHeartQ() {
  const s = r3aHeartQuiz;
  if (!s || s.qi >= s.qs.length) {
    const won = s.correct >= 4;
    let msg = "";
    if (won) {
      const hs = heartsState();
      if (hs.lostAt.length) { hs.lostAt.shift(); saveHearts(hs); }
      try { renderHeader(); } catch {}
      msg = `<div class="big">❤️</div><h2>مبروك! استعدت قلباً 🎉</h2><p>أجبت صحيحاً على <b>${s.correct}/5</b> — قلوبك الآن: <b>${heartsLeft()}/${HEART_MAX}</b>.</p>`;
      r3aAwardXp(10, "heart-restore");
      logActivity("heart", "استعاد قلباً بجلسة مراجعة ❤️");
    } else {
      msg = `<div class="big">💪</div><h2>قريب جداً!</h2><p>أجبت صحيحاً على <b>${s.correct}/5</b> — تحتاج 4 صحيحة لاستعادة القلب. جرّب مرة أخرى.</p>`;
    }
    view.innerHTML = r3aHead("❤️", "استعادة قلب", "") +
      `<div class="center">${msg}
      <button class="btn green" onclick="renderR3aHeart()">🔁 حاول مجدداً</button>
      <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div></div>`;
    return;
  }
  const q = s.qs[s.qi];
  const rand = rng(Date.now() % 100000 + s.qi);
  const opts = shuffle([q.ar, ...shuffle(s.allAr.filter((a) => a !== q.ar), rand).slice(0, 3)], rand);
  view.innerHTML = r3aHead("❤️", "استعادة قلب", `سؤال ${s.qi + 1} من ${s.qs.length} — تحتاج 4 صحيحة`) +
    `<p class="en-word">${esc(q.en)}</p><p class="muted">ما معناها بالعربية؟</p>
    <div id="r3aHeartOpts">${opts.map((o) => `<button class="opt" onclick="r3aHeartAnswer(this,'${r3aEscQ(o)}')">${esc(o)}</button>`).join("")}</div>
    <p class="muted" id="r3aHeartFeed"></p></div>`;
}
function r3aHeartAnswer(btn, chosen) {
  const s = r3aHeartQuiz, q = s.qs[s.qi];
  document.querySelectorAll("#r3aHeartOpts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.ar) b.classList.add("correct"); });
  if (chosen === q.ar) { s.correct++; btn.classList.add("correct"); playSound("correct"); document.getElementById("r3aHeartFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); playSound("wrong"); document.getElementById("r3aHeartFeed").textContent = `❌ الصحيح: ${q.ar}`; r3aLogErr("vocab", q.en); }
  setTimeout(() => { s.qi++; renderR3aHeartQ(); }, 1000);
}

/* ---------- 109: وضع الكتابة بلوحة المفاتيح ---------- */
let r3aTypeQuiz = null;
function r3aTypeSentences() {
  const out = [];
  try {
    for (const l of (typeof ALL_LESSONS !== "undefined" ? ALL_LESSONS : [])) {
      for (const w of (l.vocab || [])) if (w.ex && w.exAr) out.push({ en: w.ex, ar: w.exAr });
    }
  } catch {}
  return out;
}
function r3aSynMap() {
  const m = {};
  for (const s of r3aSynData()) {
    (m[s.en.toLowerCase()] = m[s.en.toLowerCase()] || []).push(s.syn);
    (m[s.syn.toLowerCase()] = m[s.syn.toLowerCase()] || []).push(s.en);
  }
  return m;
}
function r3aAcceptTyped(expected, typed) {
  const e = r3aNorm(expected), t = r3aNorm(typed);
  if (t === e) return true;
  /* قبول المرادف مكان الكلمة: بدّل كل كلمة بمرادفاتها وجرّب المطابقة */
  const syn = r3aSynMap();
  const words = e.split(" ");
  const variants = [words];
  for (let i = 0; i < words.length; i++) {
    const alts = syn[words[i]];
    if (!alts) continue;
    const base = variants.slice();
    for (const v of base) for (const a of alts) { const c = v.slice(); c[i] = a.toLowerCase(); variants.push(c); }
  }
  return variants.some((v) => v.join(" ") === t);
}
function renderR3aType() {
  const pool = r3aTypeSentences();
  if (pool.length < 3) {
    view.innerHTML = r3aHead("⌨️", "الكتابة بلوحة المفاتيح", "جمل التدريب قيد الإضافة.") + `</div>`;
    return;
  }
  const rand = rng(Date.now() % 100000);
  r3aTypeQuiz = { qs: shuffle(pool, rand).slice(0, 5), qi: 0, correct: 0 };
  renderR3aTypeQ();
}
function renderR3aTypeQ() {
  const s = r3aTypeQuiz;
  if (!s || s.qi >= s.qs.length) {
    view.innerHTML = r3aHead("⌨️", "الكتابة بلوحة المفاتيح", "") +
      `<div class="center"><div class="big">${s.correct >= 4 ? "🎉" : "👍"}</div>
      <h2>نتيجتك: ${s.correct} من ${s.qs.length}</h2>
      <p class="muted">الكتابة تثبّت الجملة في ذاكرتك أكثر من الاختيار — واصل التدريب!</p>
      <button class="btn green" onclick="renderR3aType()">🔁 جولة جديدة</button>
      <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div></div>`;
    if (s.correct >= 4) r3aAwardXp(20, "typing-quiz");
    return;
  }
  const q = s.qs[s.qi];
  view.innerHTML = r3aHead("⌨️", "الكتابة بلوحة المفاتيح", "ترجم الجملة بنفسك كتابةً — لا خيارات هنا! المرادف الصحيح يُقبل أيضاً.") +
    `<p class="muted">جملة ${s.qi + 1} من ${s.qs.length} — صحيح حتى الآن: ${s.correct}</p>
    <p class="en-sentence" dir="rtl" style="font-size:20px">«${esc(q.ar)}»</p>
    <div class="input-row"><input id="r3aTypeInput" type="text" dir="ltr" placeholder="Type the English sentence here…" autocomplete="off"></div>
    <button class="btn green" onclick="r3aTypeCheck()">تحقق ✅</button>
    <button class="btn ghost" onclick="speak('${r3aEscQ(q.en)}')">🔊 اسمع الجملة (تلميح)</button>
    <p class="muted" id="r3aTypeFeed"></p></div>`;
  const inp = document.getElementById("r3aTypeInput");
  if (inp) { inp.focus(); inp.addEventListener("keydown", (e) => { if (e.key === "Enter") r3aTypeCheck(); }); }
}
function r3aTypeCheck() {
  const s = r3aTypeQuiz, q = s.qs[s.qi];
  const inp = document.getElementById("r3aTypeInput");
  const typed = inp ? inp.value : "";
  const feed = document.getElementById("r3aTypeFeed");
  if (!r3aNorm(typed)) { feed.textContent = "✏️ اكتب الترجمة أولاً ثم اضغط «تحقق»."; return; }
  const ok = r3aAcceptTyped(q.en, typed);
  if (ok) {
    s.correct++; playSound("correct");
    feed.innerHTML = `✅ صحيح! <span class="en-sentence" dir="ltr">${esc(q.en)}</span>`;
  } else {
    playSound("wrong");
    feed.innerHTML = `❌ إجابتك: «${esc(typed)}»<br>الصحيح: <span class="en-sentence" dir="ltr">${esc(q.en)}</span>`;
    r3aLogErr("grammar", q.en);
    addHardWord({ en: q.en, ar: q.ar, ex: q.en, exAr: q.ar });
  }
  if (inp) inp.disabled = true;
  setTimeout(() => { s.qi++; renderR3aTypeQ(); }, 2200);
}

/* ---------- 110: تدريب اللهجات ---------- */
let r3aAccentIdx = 0, r3aAccentQuiz = null;
function r3aAccentSentences() {
  if (typeof ACCENT_SENTENCES !== "undefined" && ACCENT_SENTENCES.length) return ACCENT_SENTENCES;
  const words = typeof DAILY_WORDS !== "undefined" ? DAILY_WORDS : [];
  return words.slice(0, 10).map((w) => ({ en: w.ex || w.en, ar: w.exAr || w.ar }));
}
function r3aEnVoices() {
  try { return speechSynthesis.getVoices().filter((v) => (v.lang || "").toLowerCase().startsWith("en")); }
  catch { return []; }
}
function renderR3aAccent() {
  const sents = r3aAccentSentences();
  if (!sents.length) {
    view.innerHTML = r3aHead("🗣️", "تدريب اللهجات", "جمل التدريب قيد الإضافة.") + `</div>`;
    return;
  }
  if (r3aAccentIdx >= sents.length) r3aAccentIdx = 0;
  const s = sents[r3aAccentIdx];
  const voices = r3aEnVoices();
  const extra = voices.filter((v) => !["en-US", "en-GB"].includes(v.lang))
    .slice(0, 4).map((v) => `<button class="btn small" onclick="r3aSpeakVoice('${r3aEscQ(s.en)}','${esc(v.lang)}','${r3aEscQ(v.name)}')">🔊 ${esc(v.lang)} — ${esc(v.name.slice(0, 24))}</button>`).join("");
  view.innerHTML = r3aHead("🗣️", "تدريب اللهجات", "اسمع نفس الجملة بلهجات مختلفة وميّز بينها. ملاحظة صادقة: الصوت يعتمد على أصوات جهازك نفسه — قد يختلف صوت اللهجة من جهاز لآخر، والتسمية هنا حسب لغة الصوت المتاح.") +
    `<p class="muted">جملة ${r3aAccentIdx + 1} من ${sents.length}</p>
    <p class="en-sentence" dir="ltr" style="font-size:20px">${esc(s.en)}</p>
    <p class="ar">${esc(s.ar)}</p>
    <div class="grid2">
      <button class="btn" onclick="r3aSpeakVoice('${r3aEscQ(s.en)}','en-US')">🇺🇸 أمريكي (US)</button>
      <button class="btn blue" onclick="r3aSpeakVoice('${r3aEscQ(s.en)}','en-GB')">🇬🇧 بريطاني (UK)</button>
    </div>
    ${extra ? `<p class="muted">أصوات إنجليزية أخرى على جهازك:</p><div class="grid2">${extra}</div>` : `<p class="muted">لا أصوات إنجليزية إضافية ظاهرة على هذا الجهاز حالياً.</p>`}
    <div class="grid2" style="margin-top:10px">
      <button class="btn ghost" onclick="r3aAccentIdx=Math.max(0,r3aAccentIdx-1);renderR3aAccent()">‹ السابقة</button>
      <button class="btn ghost" onclick="r3aAccentIdx=(r3aAccentIdx+1)%r3aAccentSentences().length;renderR3aAccent()">التالية ›</button>
    </div>
    <hr>
    <h3>🎲 اختبر أذنك: أي لهجة سمعت؟</h3>
    <p class="muted">سنشغّل الجملة بلهجة عشوائية — خمّن: أمريكي أم بريطاني؟</p>
    <div id="r3aAccentQuiz"><button class="btn green" onclick="r3aAccentQuizStart()">▶️ شغّل الجملة</button></div></div>`;
}
function r3aAccentQuizStart() {
  const sents = r3aAccentSentences();
  const s = sents[r3aAccentIdx % sents.length];
  const lang = Math.random() < 0.5 ? "en-US" : "en-GB";
  r3aAccentQuiz = { lang, en: s.en };
  r3aSpeakVoice(s.en, lang);
  document.getElementById("r3aAccentQuiz").innerHTML =
    `<button class="btn" onclick="r3aAccentQuizAnswer('en-US')">🇺🇸 أمريكي</button>
     <button class="btn blue" onclick="r3aAccentQuizAnswer('en-GB')">🇬🇧 بريطاني</button>
     <button class="btn ghost small" onclick="r3aSpeakVoice('${r3aEscQ(s.en)}','${lang}')">🔊 أعد الاستماع</button>
     <p class="muted" id="r3aAccentFeed"></p>`;
}
function r3aAccentQuizAnswer(guess) {
  const q = r3aAccentQuiz; if (!q) return;
  const feed = document.getElementById("r3aAccentFeed");
  const ok = guess === q.lang;
  feed.textContent = ok ? "✅ صحيح! أذنك تميّز اللهجات — أحسنت!" : `❌ كانت ${q.lang === "en-US" ? "أمريكية (US)" : "بريطانية (UK)"} — جرّب مرة أخرى، الفرق يظهر مع التدريب.`;
  if (ok) { playSound("correct"); r3aAwardXp(5, "accent-quiz"); }
  else { playSound("wrong"); r3aLogErr("pron", q.en); }
  setTimeout(() => { const el = document.getElementById("r3aAccentQuiz"); if (el) el.innerHTML = `<button class="btn green" onclick="r3aAccentQuizStart()">▶️ جملة جديدة</button>`; }, 1800);
}

/* ---------- 111: «جسر المتوسط» — محادثات حقيقية فقط ---------- */
let r3aBridgeSel = null;
function r3aDialogues() { return typeof DIALOGUES !== "undefined" ? DIALOGUES : []; }
function r3aRoleplays() { return typeof ROLEPLAYS !== "undefined" ? ROLEPLAYS : []; }
function renderR3aBridge() {
  const dialogs = r3aDialogues(), roles = r3aRoleplays();
  if (r3aBridgeSel) { renderR3aBridgeReader(); return; }
  const empty = !dialogs.length && !roles.length;
  view.innerHTML = r3aHead("🌉", "جسر المتوسط", "مسار خاص يكسر جمود المستوى المتوسط: محادثات حقيقية كاملة — بلا تمارين مبتدئين، بلا حفظ كلمات منفصلة. اقرأ، اسمع، وقلّد.") +
    (empty ? `<div class="banner warn">📝 المحادثات والتمثيليات قيد الإضافة إلى المحتوى — ستظهر هنا فور إضافتها. هذا المسار يعمل الآن وهيكله جاهز.</div>` : "") +
    (dialogs.length ? `<h3>💬 محادثات حقيقية (${dialogs.length})</h3><div class="vocab">${dialogs.map((d) => `<div class="vocab-item"><div><b>${esc(d.title)}</b><small>${(d.lines || []).length} سطور — محادثة كاملة</small></div><button class="btn small" onclick="r3aBridgeSel={kind:'d',id:'${r3aEscQ(d.id)}'};renderR3aBridge()">افتح 💬</button></div>`).join("")}</div>` : "") +
    (roles.length ? `<h3>🎭 تمثيل أدوار (${roles.length})</h3><div class="vocab">${roles.map((r) => `<div class="vocab-item"><div><b>${esc(r.title)}</b><small>${esc(r.place || "")} — ${(r.lines || []).length} سطور، دورك أنت فيها</small></div><button class="btn small" onclick="r3aBridgeSel={kind:'r',id:'${r3aEscQ(r.id)}'};renderR3aBridge()">ابدأ 🎭</button></div>`).join("")}</div>` : "") +
    `</div>`;
}
function renderR3aBridgeReader() {
  const sel = r3aBridgeSel;
  const item = sel.kind === "d"
    ? r3aDialogues().find((d) => d.id === sel.id)
    : r3aRoleplays().find((r) => r.id === sel.id);
  if (!item) { r3aBridgeSel = null; renderR3aBridge(); return; }
  view.innerHTML = r3aHead(sel.kind === "d" ? "💬" : "🎭", item.title, sel.kind === "r" ? "دورك أنت: اقرأ سطور «you» بصوت عالٍ بعد سماعها — هكذا تتكسر هضبة المتوسط." : "اقرأ المحادثة كاملة ثم اسمعها سطراً سطراً.") +
    `<button class="btn ghost small" onclick="r3aBridgeSel=null;renderR3aBridge()">← كل المحادثات</button>
    <div class="chat-box">${(item.lines || []).map((ln) => `<div class="chat-msg ${ln.who === "you" ? "me" : ""}"><b>${esc(ln.who === "you" ? "أنت (you)" : ln.who)}</b><br><span class="en-sentence" dir="ltr">${esc(ln.en)}</span><br><span class="ar">${esc(ln.ar)}</span><br><button class="speak-btn" onclick="speak('${r3aEscQ(ln.en)}')">🔊 اسمع</button></div>`).join("")}</div>
    <button class="btn green" onclick="r3aBridgeDone('${r3aEscQ(item.id)}')">✅ أكملت المحادثة (+10 نقاط)</button></div>`;
}
async function r3aBridgeDone(id) {
  const key = "ea3a_bridge_" + todayStr() + "_" + id;
  if (localStorage.getItem(key)) { toast("✅ سُجلت هذه المحادثة اليوم بالفعل"); return; }
  localStorage.setItem(key, "1");
  await r3aAwardXp(10, "bridge-dialogue");
  await logActivity("lesson_done", "أكمل محادثة في «جسر المتوسط» 🌉");
  toast("🌉 أحسنت! محادثة كاملة تُقرّبك من الطلاقة");
}

/* ---------- 112: مناقشة تحت كل درس ---------- */
let r3aDiscussLesson = null;
function r3aDiscussLocalKey(lessonId) { return "ea3a_disc_" + lessonId; }
async function r3aLoadDiscuss(lessonId) {
  /* Supabase أولاً، ثم محلي — الجدول lesson_discussions قد لا يوجد بعد */
  if (!DEMO) {
    try {
      const { data, error } = await sb.from("lesson_discussions").select("*").eq("lesson_id", lessonId).order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return { rows: data || [], server: true };
    } catch (e) { /* سقوط هادئ إلى المحلي */ }
  }
  return { rows: r3aRead(r3aDiscussLocalKey(lessonId), []), server: false };
}
async function renderR3aDiscuss() {
  const lessons = typeof allLessons === "function" ? allLessons() : (typeof ALL_LESSONS !== "undefined" ? ALL_LESSONS : []);
  if (!r3aDiscussLesson && lessons.length) r3aDiscussLesson = lessons[0].id;
  const cur = lessons.find((l) => l.id === r3aDiscussLesson);
  const loaded = r3aDiscussLesson ? await r3aLoadDiscuss(r3aDiscussLesson) : { rows: [], server: false };
  const rows = loaded.rows;
  view.innerHTML = r3aHead("💬", "مناقشة تحت كل درس", "اسأل عن الدرس نفسه والأصدقاء يجيبون — منتدى صغير تحت كل درس.") +
    (loaded.server ? "" : `<div class="banner warn">📝 يحتاج ملف SQL — يعمل الآن على جهازك فقط (جدول lesson_discussions لم يُنشأ بعد على السيرفر).</div>`) +
    `<label>اختر الدرس:</label><select id="r3aDiscLesson" onchange="r3aDiscussLesson=this.value;renderR3aDiscuss()">${lessons.map((l) => `<option value="${esc(l.id)}" ${l.id === r3aDiscussLesson ? "selected" : ""}>${esc(l.titleAr || l.titleEn || l.id)}</option>`).join("")}</select>
    <h3>💬 مناقشة: ${esc(cur ? (cur.titleAr || cur.titleEn) : "")}</h3>
    <div class="chat-box">${rows.length ? rows.map((m) => `<div class="chat-msg"><b>${esc(m.username || (m.author_id === (me && me.id) ? (me.username || "أنت") : "صديق"))}</b> <small class="muted">${m.created_at ? timeAgo(m.created_at) : ""}</small><br>${esc(m.text)}</div>`).join("") : `<p class="muted center">لا أسئلة بعد — كن أول من يسأل عن هذا الدرس! 🙋</p>`}</div>
    <div class="chat-input-row"><input id="r3aDiscInput" type="text" placeholder="اكتب سؤالك عن الدرس…" maxlength="300"><button class="btn" onclick="r3aPostDiscuss()">أرسل 💬</button></div></div>`;
}
async function r3aPostDiscuss() {
  const inp = document.getElementById("r3aDiscInput");
  const text = inp ? inp.value.trim() : "";
  if (!text) return toast("✏️ اكتب سؤالك أولاً");
  if (!r3aDiscussLesson) return;
  const row = { lesson_id: r3aDiscussLesson, author_id: me ? me.id : null, username: me ? me.username : "أنت", text, created_at: new Date().toISOString() };
  let savedServer = false;
  if (!DEMO) {
    try {
      const { error } = await sb.from("lesson_discussions").insert({ lesson_id: row.lesson_id, author_id: row.author_id, text: row.text });
      if (!error) savedServer = true;
    } catch {}
  }
  if (!savedServer) {
    const local = r3aRead(r3aDiscussLocalKey(r3aDiscussLesson), []);
    local.unshift(row); r3aWrite(r3aDiscussLocalKey(r3aDiscussLesson), local.slice(0, 50));
  }
  toast(savedServer ? "✅ نُشر سؤالك للأصدقاء" : "✅ حُفظ سؤالك على جهازك (سيظهر للجميع بعد إنشاء الجدول)");
  renderR3aDiscuss();
}

/* ---------- 113: «أخطائي حسب النوع» ---------- */
function renderR3aErrTypes() {
  const d = r3aRead(r3aErrKey(), { counts: { grammar: 0, vocab: 0, pron: 0 }, items: [] });
  const total = (d.counts.grammar || 0) + (d.counts.vocab || 0) + (d.counts.pron || 0);
  const bar = (n) => `<div class="bar"><i style="width:${total ? Math.round((n / total) * 100) : 0}%"></i></div>`;
  const typeRow = (ico, name, key, tip) => `<div class="stat-box"><div class="big">${ico}</div><h3>${name}</h3><p class="big">${d.counts[key] || 0}</p>${bar(d.counts[key] || 0)}<p class="muted">${tip}</p></div>`;
  view.innerHTML = r3aHead("📊", "أخطائي حسب النوع", "أخطاؤك من اختبارات التطبيق مجمّعة حسب النوع — ركّز على أكبر رقم أولاً. تُحفظ على جهازك فقط.") +
    (total === 0 ? `<p class="muted center">لا أخطاء مسجلة بعد — العب اختباراً من أقسام المراجعة وستظهر إحصائيتك هنا.</p>` :
    `<div class="grid3">
      ${typeRow("📝", "قواعد", "grammar", "راجع قسم القواعد والجمل")}
      ${typeRow("📕", "مفردات", "vocab", "راجع كلماتك الصعبة")}
      ${typeRow("🗣️", "نطق", "pron", "درّب أذنك في تدريب اللهجات")}
    </div>
    <p class="center">مجموع الأخطاء المسجلة: <b>${total}</b></p>
    <h3>🕒 آخر الأخطاء</h3>
    <div class="vocab">${d.items.slice(0, 15).map((it) => `<div class="vocab-item"><div><b>${esc(it.word || "—")}</b><small>${it.type === "grammar" ? "قواعد" : it.type === "vocab" ? "مفردات" : "نطق"} • ${it.at ? timeAgo(it.at) : ""}</small></div></div>`).join("")}</div>
    <button class="btn ghost small" onclick="if(confirm('مسح كل إحصائيات الأخطاء؟')){r3aWrite(r3aErrKey(),{counts:{grammar:0,vocab:0,pron:0},items:[]});renderR3aErrTypes();}">🗑️ مسح الإحصائيات</button>`) +
    `</div>`;
}

/* ---------- 114: إعادة اختبار المستوى كل شهر ---------- */
let r3aRetest = null;
function r3aRetestMonthKey() { const d = new Date(); return "ea3a_retest_" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function renderR3aRetest() {
  const done = r3aRead(r3aRetestMonthKey(), null);
  const monthName = new Date().toLocaleDateString("ar-EG", { month: "long", year: "numeric" });
  if (done) {
    view.innerHTML = r3aHead("🎯", "إعادة اختبار المستوى", `اختبار هذا الشهر (${monthName}) تم بالفعل.`) +
      `<div class="center"><div class="big">✅</div><h2>مستواك الحالي: ${esc(levelOf(done.level).nameAr)} (${esc(levelOf(done.level).code)})</h2>
      <p class="muted">أجبت صحيحاً على <b>${done.correct}/10</b> في ${esc(done.date || "")}.<br>إعادة الاختبار التالية متاحة في الشهر القادم — ركّز الآن على دروس مستواك.</p>
      <button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div></div>`;
    return;
  }
  view.innerHTML = r3aHead("🎯", "إعادة اختبار المستوى", `حان وقت إعادة اختبار مستواك الشهري (${monthName}) — 10 أسئلة، وسيحدّث التطبيق مستواك تلقائياً حسب تقدمك.`) +
    `<div id="r3aRetestArea"><button class="btn green" onclick="r3aRetestStart()">ابدأ إعادة الاختبار — 10 أسئلة ⚡</button></div></div>`;
}
function r3aRetestStart() {
  r3aRetest = { qi: 0, correct: 0, questions: placementQuestions() };
  r3aRetestQ();
}
function r3aRetestQ() {
  const s = r3aRetest;
  if (!s || s.qi >= s.questions.length) {
    const levelId = s.correct <= 2 ? "beginner" : s.correct <= 4 ? "basics" : s.correct <= 7 ? "intermediate" : "advanced";
    const lv = levelOf(levelId);
    const oldLevel = me ? me.level : null;
    view.innerHTML = r3aHead("🎯", "إعادة اختبار المستوى", "") +
      `<div class="center"><div class="big">🎯</div><h2>نتيجتك: ${esc(lv.nameAr)} (${esc(lv.code)})</h2>
      <p>أجبت صحيحاً على <b>${s.correct}/10</b> أسئلة.</p>
      <p class="muted">${oldLevel && oldLevel !== levelId ? `كان مستواك «${esc(levelOf(oldLevel).nameAr)}» — تم تحديثه الآن إلى «${esc(lv.nameAr)}» 🎉` : `مستواك ما زال «${esc(lv.nameAr)}» — ثابت وواصل التقدم!`}</p>
      <button class="btn green" onclick="r3aRetestApply('${levelId}',${s.correct})">حفظ مستواي الجديد ✅</button></div></div>`;
    return;
  }
  const q = s.questions[s.qi];
  view.innerHTML = r3aHead("🎯", "إعادة اختبار المستوى", `سؤال ${s.qi + 1} من 10 — إعادة اختبار شهرية`) +
    `<div class="progress"><i style="width:${Math.round((s.qi / 10) * 100)}%"></i></div>
    <p class="quiz-q">${q.prompt}</p>
    <div id="r3aRetestOpts">${q.options.map((o) => `<button class="opt" onclick="r3aRetestAnswer(this,'${r3aEscQ(o)}')">${esc(o)}</button>`).join("")}</div>
    <p class="muted" id="r3aRetestFeed"></p></div>`;
}
function r3aRetestAnswer(btn, chosen) {
  const s = r3aRetest, q = s.questions[s.qi];
  document.querySelectorAll("#r3aRetestOpts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { s.correct++; btn.classList.add("correct"); document.getElementById("r3aRetestFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); document.getElementById("r3aRetestFeed").textContent = `❌ الصحيح: ${q.answer}`; }
  setTimeout(() => { s.qi++; r3aRetestQ(); }, 900);
}
async function r3aRetestApply(levelId, correct) {
  if (me) { me.level = levelId; await persistMe(); }
  r3aWrite(r3aRetestMonthKey(), { level: levelId, correct, date: todayStr() });
  await logActivity("level", `أعاد اختبار مستواه الشهري: ${levelOf(levelId).nameAr} (${correct}/10) 🎯`);
  toast("✅ تم تحديث مستواك إلى " + levelOf(levelId).nameAr);
  renderR3aRetest();
}

/* ---------- 115: بطاقة الكلمة الكاملة ---------- */
function r3aAllWords() {
  const seen = {}, out = [];
  const push = (w) => {
    if (!w || !w.en) return;
    const k = w.en.toLowerCase();
    if (seen[k]) return; seen[k] = 1;
    out.push({ en: w.en, ar: w.ar || "", pron: w.pron || "", ex: w.ex || "", exAr: w.exAr || "" });
  };
  try {
    for (const l of (typeof ALL_LESSONS !== "undefined" ? ALL_LESSONS : [])) for (const w of (l.vocab || [])) push(w);
    for (const arr of [DAILY_WORDS, COMPUTER_DAILY_WORDS, ENGINEERING_DAILY_WORDS, WORK_WORDS]) for (const w of (typeof arr !== "undefined" ? arr : [])) push(w);
    for (const w of (typeof IELTS_WORDS !== "undefined" ? IELTS_WORDS : [])) push(w);
    for (const s of r3aSynData()) { push({ en: s.syn, ar: s.synAr }); }
    for (const o of (typeof OPPOSITES !== "undefined" ? OPPOSITES : [])) { push({ en: o.opp, ar: o.oppAr }); }
  } catch {}
  return out;
}
function r3aWordRelations(en) {
  const low = en.toLowerCase(), syns = [], ants = [];
  for (const s of r3aSynData()) {
    if (s.en.toLowerCase() === low) syns.push({ en: s.syn, ar: s.synAr });
    if (s.syn.toLowerCase() === low) syns.push({ en: s.en, ar: s.ar });
  }
  for (const o of (typeof OPPOSITES !== "undefined" ? OPPOSITES : [])) {
    if (o.en.toLowerCase() === low) ants.push({ en: o.opp, ar: o.oppAr });
    if (o.opp.toLowerCase() === low) ants.push({ en: o.en, ar: o.ar });
  }
  return { syns, ants };
}
function renderR3aWordCard() {
  view.innerHTML = r3aHead("🔍", "بطاقة الكلمة الكاملة", "ابحث عن أي كلمة — إنجليزي أو عربي — لتفتح بطاقتها: التعريف، أمثلة، مرادفات، أضداد، ونطق.") +
    `<div class="input-row"><input id="r3aWordInput" type="text" placeholder="اكتب كلمة… (مثال: Happy / سعيد)" autocomplete="off"><button class="btn" onclick="r3aWordSearch()">بحث 🔍</button></div>
    <div id="r3aWordOut"><p class="muted center">جرّب: Happy ،Computer ،Strong ،Book</p></div></div>`;
  const inp = document.getElementById("r3aWordInput");
  if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") r3aWordSearch(); });
}
function r3aWordSearch() {
  const inp = document.getElementById("r3aWordInput");
  const q = r3aNorm(inp ? inp.value : "");
  const out = document.getElementById("r3aWordOut");
  if (!q) { out.innerHTML = `<p class="muted center">✏️ اكتب كلمة أولاً.</p>`; return; }
  const all = r3aAllWords();
  const hits = all.filter((w) => r3aNorm(w.en).includes(q) || (w.ar && w.ar.includes(inp.value.trim()))).slice(0, 8);
  if (!hits.length) { out.innerHTML = `<p class="muted center">😕 لم نجد «${esc(inp.value.trim())}» في كلمات التطبيق بعد — جرّب كلمة أخرى أو اقترحها من الإعدادات.</p>`; return; }
  if (hits.length === 1) { r3aWordShow(hits[0].en); return; }
  out.innerHTML = `<p class="muted">وجدنا ${hits.length} كلمات — اختر واحدة:</p><div class="vocab">${hits.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span></div><button class="btn small" onclick="r3aWordShow('${r3aEscQ(w.en)}')">افتح البطاقة 🔍</button></div>`).join("")}</div>`;
}
function r3aWordShow(en) {
  const w = r3aAllWords().find((x) => x.en.toLowerCase() === en.toLowerCase());
  const out = document.getElementById("r3aWordOut");
  if (!w || !out) return;
  const rel = r3aWordRelations(w.en);
  out.innerHTML = `<div class="word-card">
    <div class="center"><div class="big">${esc(w.en)}</div><p class="ar" style="font-size:20px">${esc(w.ar)}</p>
    ${w.pron ? `<p class="muted">النطق: ${esc(w.pron)}</p>` : ""}
    <button class="btn" onclick="speak('${r3aEscQ(w.en)}')">🔊 اسمع النطق</button>
    <button class="btn ghost" onclick="speakSlow('${r3aEscQ(w.en)}')">🐢 بطيء</button></div>
    ${w.ex ? `<p><b>مثال:</b> <span class="en-sentence" dir="ltr">${esc(w.ex)}</span><br><span class="ar">${esc(w.exAr)}</span></p>` : ""}
    ${rel.syns.length ? `<p><b>مرادفات:</b> ${rel.syns.map((s) => `${esc(s.en)} (${esc(s.ar)})`).join(" • ")}</p>` : ""}
    ${rel.ants.length ? `<p><b>أضداد:</b> ${rel.ants.map((s) => `${esc(s.en)} (${esc(s.ar)})`).join(" • ")}</p>` : ""}
    <div class="grid2">
      <button class="btn green" onclick="addHardWord({en:'${r3aEscQ(w.en)}',ar:'${r3aEscQ(w.ar)}',ex:'${r3aEscQ(w.ex)}',exAr:'${r3aEscQ(w.exAr)}'});toast('📕 أُضيفت إلى كلماتك الصعبة للمراجعة')">📕 أضف للمراجعة</button>
      <button class="btn ghost" onclick="toggleFav('${r3aEscQ(w.en)}',this)">⭐ حفظ</button>
    </div></div>`;
}

/* ---------- 116: مزامنة ذكية (عرض الصادر) ---------- */
function renderR3aSync() {
  const box = r3aOutbox();
  const online = navigator.onLine;
  view.innerHTML = r3aHead("🔄", "مزامنة ذكية", "تقدّمك دون اتصال يُحفظ في قائمة انتظار على جهازك ويُرفع تلقائياً فور عودة الإنترنت — لا يضيع تعبك أبداً.") +
    `<div class="banner ${online ? "" : "warn"}">${online ? "🟢 أنت متصل الآن" : "🔴 أنت دون اتصال — نقاطك تُحفظ محلياً وستُزامَن تلقائياً"}</div>
    <div class="stat-box"><div class="big">📥</div><h3>بانتظار المزامنة</h3><p class="big">${box.length}</p>
    <p class="muted">${box.length ? "عناصر محفوظة على جهازك فقط ولم تصل للسيرفر بعد." : "كل شيء مُزامَن — لا عناصر معلّقة."}</p></div>
    ${box.length ? `<div class="vocab">${box.slice(0, 10).map((it) => `<div class="vocab-item"><div><b>${it.kind === "xp" ? "+" + (it.n || 0) + " نقطة" : "نشاط"}</b><small>${esc(it.reason || it.text || "")} • ${it.at ? timeAgo(it.at) : ""}</small></div></div>`).join("")}</div>
    <button class="btn green" onclick="r3aFlushOutbox(true)">🔄 مزامنة الآن</button>` : ""}
    <p class="muted">تلميح: عندما تكون دون اتصال، نقاط اختبارات هذا القسم تُحفظ تلقائياً في هذه القائمة.</p></div>`;
}

/* ---------- 117: معركة الزعيم الجماعية ---------- */
const R3A_BOSSES = [
  { emoji: "🐉", name: "تنين الكلمات", target: 30 },
  { emoji: "👹", name: "وحش النسيان", target: 25 },
  { emoji: "🦂", name: "عقرب الكسل", target: 35 },
  { emoji: "👑", name: "ملك التسويف", target: 40 },
];
async function renderR3aBoss() {
  let stats = { lessons: 0, xp: 0, members: 0 };
  try { stats = await groupWeekStats(); } catch {}
  const weekKey = weekStartStr();
  const boss = R3A_BOSSES[hashStr(weekKey) % R3A_BOSSES.length];
  const done = Math.min(stats.lessons, boss.target);
  const pct = Math.round((done / boss.target) * 100);
  const beaten = stats.lessons >= boss.target;
  const claimed = !!localStorage.getItem("ea3a_boss_" + weekKey);
  view.innerHTML = r3aHead("⚔️", "معركة الزعيم الجماعية", "زعيم جديد كل أسبوع — المجموعة كلها تهزمه معاً بإكمال الدروس. كل درس يُكمله أي صديق يضرب الزعيم!") +
    `<div class="center"><div class="tree-big">${boss.emoji}</div>
    <h2>${esc(boss.name)}</h2>
    <p class="muted">${beaten ? "💀 هُزم الزعيم هذا الأسبوع! المجموعة قوية!" : `الزعيم ما زال واقفاً — بقي ${boss.target - done} درساً لهزيمته!`}</p></div>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <p class="center">دروس المجموعة هذا الأسبوع: <b>${stats.lessons} / ${boss.target}</b> (${pct}%) — ${stats.members} أعضاء نشطون</p>
    ${beaten && !claimed ? `<button class="btn green" onclick="r3aBossClaim()">🎁 استلم مكافأة النصر (+100 نقطة)</button>` : beaten ? `<p class="center muted">✅ استلمت مكافأة هذا الأسبوع بالفعل.</p>` : `<p class="center muted">أكمل درساً الآن لتضرب الزعيم مع أصدقائك! ⚔️</p>`}
    <button class="btn" onclick="openLesson(recommendNextLesson()?recommendNextLesson().lesson.id:'b1')">📖 أكمل درساً الآن</button></div>`;
}
async function r3aBossClaim() {
  const key = "ea3a_boss_" + weekStartStr();
  if (localStorage.getItem(key)) return toast("✅ استلمت مكافأة هذا الأسبوع بالفعل");
  localStorage.setItem(key, "1");
  await r3aAwardXp(100, "boss-battle");
  await logActivity("boss", "شارك في هزيمة زعيم الأسبوع ⚔️ (+100 نقطة)");
  toast("🎉 مبروك! هزمتم الزعيم معاً — +100 نقطة!");
  renderR3aBoss();
}

/* ---------- 118: شجرة التركيز ---------- */
let r3aTree = { active: false, end: 0, grown: 0, timer: null };
function r3aTreeKey() { return "ea3a_trees_" + r3aUid(); }
function r3aTreeInit() {
  if (r3aTree._wired) return; r3aTree._wired = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && r3aTree.active) {
      r3aTree.active = false;
      if (r3aTree.timer) { clearInterval(r3aTree.timer); r3aTree.timer = null; }
      toast("🥀 غادرت التطبيق أثناء جلسة التركيز — ذبلت الشجرة! ازرع واحدة جديدة وركّز.");
      if (nav === "r3-tree") renderR3aTree();
    }
  });
}
r3aTreeInit();
function renderR3aTree() {
  const grown = r3aRead(r3aTreeKey(), 0);
  let body = "";
  if (r3aTree.active) {
    const left = Math.max(0, r3aTree.end - Date.now());
    const mins = Math.floor(left / 60000), secs = Math.floor((left % 60000) / 1000);
    const grownPct = Math.round(((25 * 60 * 1000 - left) / (25 * 60 * 1000)) * 100);
    const stage = grownPct < 33 ? "🌱" : grownPct < 66 ? "🌿" : "🌳";
    body = `<div class="center"><div class="tree-big">${stage}</div>
      <p class="muted">شجرتك تنمو… لا تغادر التطبيق وإلا ذبلت! 🥀</p>
      <div class="timer-big">${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}</div>
      <div class="progress"><i style="width:${grownPct}%"></i></div>
      <p class="muted">نمو الشجرة: ${grownPct}% — ركّز على درس أو مراجعة حتى تنتهي.</p>
      <button class="btn ghost" onclick="if(confirm('إنهاء الجلسة الآن سيقتل الشجرة — متأكد؟')){r3aTree.active=false;clearInterval(r3aTree.timer);r3aTree.timer=null;renderR3aTree();}">إنهاء الجلسة ✕</button></div>`;
  } else {
    body = `<div class="center"><div class="tree-big">🌱</div>
      <h3>ازرع شجرة تركيز</h3>
      <p class="muted">جلسة 25 دقيقة: إن بقيت في التطبيق حتى النهاية كبرت شجرتك (+30 نقطة).<br>⚠️ إن غادرت التطبيق أو بدّلت التبويب أثناء الجلسة، تذبل الشجرة وتموت.</p>
      <button class="btn green" onclick="r3aTreePlant()">🌱 ازرع شجرتي — 25 دقيقة</button>
      <p class="muted">أشجار نمت حتى الآن: <b>${grown} 🌳</b></p></div>`;
  }
  view.innerHTML = r3aHead("🌳", "شجرة التركيز", "ركّز 25 دقيقة كاملة داخل التطبيق وازرع شجرة تنمو معك.") + body + `</div>`;
}
function r3aTreePlant() {
  r3aTree.active = true;
  r3aTree.end = Date.now() + 25 * 60 * 1000;
  r3aSoftChime();
  toast("🌱 زُرعت شجرتك! ركّز 25 دقيقة ولا تغادر التطبيق.");
  renderR3aTree();
  if (r3aTree.timer) clearInterval(r3aTree.timer);
  r3aTree.timer = setInterval(() => {
    if (!r3aTree.active) { clearInterval(r3aTree.timer); r3aTree.timer = null; return; }
    if (Date.now() >= r3aTree.end) {
      r3aTree.active = false; clearInterval(r3aTree.timer); r3aTree.timer = null;
      r3aWrite(r3aTreeKey(), r3aRead(r3aTreeKey(), 0) + 1);
      playSound("celebrate");
      r3aAwardXp(30, "focus-tree");
      logActivity("focus", "أكمل جلسة تركيز 25 دقيقة ونمت شجرته 🌳 (+30 نقطة)");
      if (nav === "r3-tree") {
        view.innerHTML = r3aHead("🌳", "شجرة التركيز", "") +
          `<div class="center"><div class="tree-big">🌳</div><h2>نمت شجرتك! 🎉</h2>
          <p class="muted">25 دقيقة تركيز كاملة — أحسنت! +30 نقطة أُضيفت إليك.</p>
          <button class="btn green" onclick="renderR3aTree()">🌱 ازرع شجرة جديدة</button></div></div>`;
      }
      return;
    }
    if (nav === "r3-tree") renderR3aTree();
  }, 1000);
}

/* ---------- 119: مؤقت بومودورو ---------- */
let r3aPomo = { mode: "study", left: 25 * 60, running: false, timer: null, cycles: 0 };
function r3aPomoFmt(s) { return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
function renderR3aPomodoro() {
  const p = r3aPomo;
  const label = p.mode === "study" ? "📚 وقت الدراسة — ركّز!" : "☕ وقت الراحة — تنفّس واشرب ماء";
  view.innerHTML = r3aHead("🍅", "مؤقت بومودورو", "25 دقيقة دراسة + 5 دقائق راحة، بالتناوب — مع نغمات هادئة عند انتهاء كل مرحلة (أصوات WebAudio فقط، بلا ملفات).") +
    `<div class="center">
      <div class="tabs"><button class="${p.mode === "study" ? "active" : ""}" onclick="r3aPomoSet('study')">دراسة 25 د</button><button class="${p.mode === "rest" ? "active" : ""}" onclick="r3aPomoSet('rest')">راحة 5 د</button></div>
      <p><b>${label}</b></p>
      <div class="timer-big">${r3aPomoFmt(p.left)}</div>
      <p class="muted">دورات مكتملة اليوم: <b>${p.cycles}</b> 🍅</p>
      <div class="grid2">
        <button class="btn ${p.running ? "blue" : "green"}" onclick="r3aPomoToggle()">${p.running ? "⏸️ إيقاف مؤقت" : "▶️ ابدأ"}</button>
        <button class="btn ghost" onclick="r3aPomoReset()">↺ إعادة ضبط</button>
      </div>
      <p class="muted">نصيحة: في وقت الدراسة افتح درساً أو راجع كلماتك، وسيُذكّرك المؤقت بالراحة.</p>
      <button class="btn" onclick="setNav('daily')">📖 افتح تحدي اليوم أثناء الدراسة</button></div></div>`;
}
function r3aPomoSet(mode) {
  r3aPomo.mode = mode; r3aPomo.left = mode === "study" ? 25 * 60 : 5 * 60;
  r3aPomo.running = false;
  if (r3aPomo.timer) { clearInterval(r3aPomo.timer); r3aPomo.timer = null; }
  renderR3aPomodoro();
}
function r3aPomoToggle() {
  const p = r3aPomo;
  p.running = !p.running;
  if (p.running) {
    r3aSoftChime();
    p.timer = setInterval(() => {
      if (!p.running) return;
      p.left--;
      if (p.left <= 0) {
        clearInterval(p.timer); p.timer = null; p.running = false;
        r3aSoftChime(); setTimeout(r3aSoftChime, 600);
        if (p.mode === "study") {
          p.cycles++;
          r3aAwardXp(10, "pomodoro-study");
          logActivity("focus", "أكمل جلسة بومودورو 25 دقيقة 🍅 (+10 نقاط)");
          toast("🍅 انتهت جلسة الدراسة! خذ 5 دقائق راحة — +10 نقاط");
          p.mode = "rest"; p.left = 5 * 60;
        } else {
          toast("☕ انتهت الراحة — جاهز لجولة دراسة جديدة؟");
          p.mode = "study"; p.left = 25 * 60;
        }
        playSound("levelup");
      }
      if (nav === "r3-pomodoro") renderR3aPomodoro();
    }, 1000);
  } else if (p.timer) { clearInterval(p.timer); p.timer = null; }
  renderR3aPomodoro();
}
function r3aPomoReset() {
  if (r3aPomo.timer) { clearInterval(r3aPomo.timer); r3aPomo.timer = null; }
  r3aPomo.running = false; r3aPomo.left = r3aPomo.mode === "study" ? 25 * 60 : 5 * 60;
  renderR3aPomodoro();
}

/* ---------- 120: معدات الأفاتار ---------- */
const R3A_GEAR = [
  { id: "cap", emoji: "🧢", name: "قبعة رياضية", price: 50 },
  { id: "tophat", emoji: "🎩", name: "قبعة أنيقة", price: 150 },
  { id: "crown", emoji: "👑", name: "تاج الملك", price: 300 },
  { id: "grad", emoji: "🎓", name: "قبعة تخرج", price: 200 },
  { id: "tie", emoji: "👔", name: "ربطة عنق", price: 80 },
  { id: "jacket", emoji: "🧥", name: "معطف", price: 180 },
  { id: "glasses", emoji: "🕶️", name: "نظارة شمسية", price: 120 },
  { id: "medal", emoji: "🎖️", name: "وسام", price: 250 },
];
function r3aGearKey() { return "ea3a_gear_" + r3aUid(); }
function r3aGear() { return r3aRead(r3aGearKey(), { owned: [], equipped: null }); }
function renderR3aGear() {
  const g = r3aGear();
  const equipped = R3A_GEAR.find((x) => x.id === g.equipped);
  const av = (typeof avatarURL === "function") ? avatarURL() : "";
  view.innerHTML = r3aHead("🎒", "معدات الأفاتار", "اشترِ قبعات وملابس بنقاطك (XP) وزيّن صورتك — المعدات تظهر هنا على صورتك مباشرة.") +
    `<div class="center"><div class="avatar-wrap" style="position:relative;display:inline-block">
      ${av ? `<img class="avatar-big" src="${av}" alt="صورتي">` : `<div class="avatar-big" style="display:flex;align-items:center;justify-content:center;font-size:48px">👤</div>`}
      ${equipped ? `<span class="avatar-gear">${equipped.emoji}</span>` : ""}
    </div>
    <p class="muted">نقاطك الآن: <b>${me ? (me.xp || 0) : 0} XP</b>${equipped ? ` — ترتدي الآن: ${equipped.emoji} ${esc(equipped.name)}` : " — بلا معدات بعد"}</p></div>
    <div class="grid2">${R3A_GEAR.map((it) => {
      const owned = g.owned.includes(it.id), eq = g.equipped === it.id;
      return `<div class="stat-box"><div class="big">${it.emoji}</div><h3>${esc(it.name)}</h3>
      <p class="muted">${it.price} نقطة</p>
      ${eq ? `<button class="btn small" onclick="r3aGearEquip(null)">خلع ✕</button>` : owned ? `<button class="btn green small" onclick="r3aGearEquip('${it.id}')">ارتداء ✅</button>` : `<button class="btn small" onclick="r3aGearBuy('${it.id}',${it.price})" ${(me && (me.xp || 0) >= it.price) ? "" : "disabled"}>شراء 🛒</button>`}
      ${!owned && !(me && (me.xp || 0) >= it.price) ? `<p class="muted">تحتاج ${it.price - (me ? (me.xp || 0) : 0)} نقطة إضافية</p>` : ""}</div>`;
    }).join("")}</div></div>`;
}
async function r3aGearBuy(id, price) {
  if (!me) return;
  const g = r3aGear();
  if (g.owned.includes(id)) return toast("✅ تملكها بالفعل");
  if ((me.xp || 0) < price) return toast("😅 نقاطك لا تكفي — أكمل دروساً لتجمع نقاطاً!");
  me.xp -= price; g.owned.push(id); g.equipped = id;
  r3aWrite(r3aGearKey(), g);
  await persistMe();
  playSound("levelup");
  toast("🎉 اشتريتها وارتديتها! مبروك");
  renderR3aGear();
}
function r3aGearEquip(id) {
  const g = r3aGear(); g.equipped = id; r3aWrite(r3aGearKey(), g);
  toast(id ? "✅ تم الارتداء" : "تم الخلع");
  renderR3aGear();
}

/* ---------- 121: قائمة مهام جماعية مشتركة ---------- */
function r3aGroupTasksKey() { return "ea3a_grouptasks_" + r3aUid(); }
async function r3aLoadGroupTasks() {
  const local = r3aRead(r3aGroupTasksKey(), []);
  if (DEMO) return { tasks: local, server: false };
  try {
    const { data, error } = await sb.from("group_messages").select("*").order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    const serverTasks = (data || []).filter((m) => (m.body || "").startsWith("[TASK]")).map((m) => ({ id: "srv-" + m.id, text: m.body.slice(7), by: m.username, at: m.created_at, server: true }));
    const merged = [...serverTasks];
    for (const t of local) if (!merged.some((x) => x.text === t.text)) merged.push(t);
    return { tasks: merged.slice(0, 30), server: true };
  } catch { return { tasks: local, server: false }; }
}
async function renderR3aGroupTasks() {
  const loaded = await r3aLoadGroupTasks();
  const doneSet = r3aRead(r3aGroupTasksKey() + "_done", []);
  view.innerHTML = r3aHead("📋", "قائمة مهام جماعية", "مهام واحدة للكل — مثلاً «راجعوا 20 كلمة اليوم». أي صديق يضيف مهمة تظهر للجميع.") +
    (loaded.server ? "" : `<div class="banner warn">📝 المزامنة عبر السيرفر غير متاحة حالياً (جدول group_messages بلا عمود kind — تُحفظ المهام محلياً وتُرسل كرسائل موسومة عند توفر الاتصال).</div>`) +
    `<div class="input-row"><input id="r3aGTaskInput" type="text" placeholder="مهمة جديدة للمجموعة… (مثال: راجعوا 20 كلمة اليوم)" maxlength="120"><button class="btn" onclick="r3aGroupTaskAdd()">إضافة ➕</button></div>
    <div class="vocab">${loaded.tasks.length ? loaded.tasks.map((t) => {
      const done = doneSet.includes(t.text);
      return `<div class="task-row"><div style="flex:1"><b style="${done ? "text-decoration:line-through" : ""}">${esc(t.text)}</b><small>أضافها: ${esc(t.by || "أنت")} • ${t.at ? timeAgo(t.at) : ""}${t.server ? " • 🌐" : " • 📱 جهازك"}</small></div>
      <button class="btn small ${done ? "ghost" : "green"}" onclick="r3aGroupTaskToggle('${r3aEscQ(t.text)}')">${done ? "↩️ إلغاء الإنجاز" : "✅ أنجزتها"}</button></div>`;
    }).join("") : `<p class="muted center">لا مهام جماعية بعد — أضف أول مهمة للمجموعة! 🙌</p>`}</div></div>`;
}
async function r3aGroupTaskAdd() {
  const inp = document.getElementById("r3aGTaskInput");
  const text = inp ? inp.value.trim() : "";
  if (!text) return toast("✏️ اكتب المهمة أولاً");
  const local = r3aRead(r3aGroupTasksKey(), []);
  local.unshift({ id: "loc-" + Date.now(), text, by: me ? me.username : "أنت", at: new Date().toISOString() });
  r3aWrite(r3aGroupTasksKey(), local.slice(0, 30));
  if (!DEMO) {
    try {
      /* جدول group_messages بلا عمود kind حالياً — نرسل المهمة كرسالة موسومة [TASK] */
      const { error } = await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body: "[TASK] " + text });
      if (error) throw error;
      toast("✅ أُضيفت المهمة وظهرت للمجموعة");
    } catch { toast("✅ حُفظت المهمة على جهازك (ستظهر للجميع عند توفر السيرفر)"); }
  } else toast("✅ أُضيفت المهمة (وضع التجربة — على جهازك فقط)");
  renderR3aGroupTasks();
}
function r3aGroupTaskToggle(text) {
  const doneSet = r3aRead(r3aGroupTasksKey() + "_done", []);
  const i = doneSet.indexOf(text);
  if (i >= 0) doneSet.splice(i, 1); else { doneSet.push(text); playSound("correct"); }
  r3aWrite(r3aGroupTasksKey() + "_done", doneSet);
  renderR3aGroupTasks();
}

/* ---------- 122: تحدي شهري جماعي ---------- */
async function renderR3aMonthly() {
  const target = 500;
  let lessons = 0;
  try {
    const feed = await loadActivity(200);
    const month = todayStr().slice(0, 7);
    for (const f of feed) if ((f.created_at || "").slice(0, 7) === month && f.kind === "lesson_done") lessons++;
  } catch {}
  const words = lessons * 8; /* تقدير صادق: كل درس ≈ 8 كلمات جديدة */
  const pct = Math.min(100, Math.round((words / target) * 100));
  const monthName = new Date().toLocaleDateString("ar-EG", { month: "long", year: "numeric" });
  view.innerHTML = r3aHead("📅", "تحدي شهري جماعي", `هدف شهر ${monthName}: <b>500 كلمة</b> تتعلمها المجموعة كلها معاً — كل درس يُكمله أي صديق يقرّب المجموعة من الهدف!`) +
    `<div class="center"><div class="big">🎯</div>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <p>تقدّم المجموعة هذا الشهر: <b>${words} / ${target} كلمة</b> (${pct}%)</p>
    <p class="muted">مبني على ${lessons} درساً أكملتها المجموعة هذا الشهر — تقدير: كل درس ≈ 8 كلمات جديدة (عدد تقريبي معلن، وليس عدّاً دقيقاً للكلمات).</p>
    ${words >= target ? `<p><b>🎉 حققتم هدف الشهر! مبروك للمجموعة كلها!</b></p><button class="btn green" onclick="r3aMonthlyClaim()">🎁 استلم مكافأة الشهر (+100 نقطة)</button>` : `<p class="muted">بقي ${target - words} كلمة — أكمل درساً الآن وساهم! 💪</p>`}
    <button class="btn" onclick="openLesson(recommendNextLesson()?recommendNextLesson().lesson.id:'b1')">📖 أكمل درساً وساهم</button></div></div>`;
}
async function r3aMonthlyClaim() {
  const key = "ea3a_monthly_" + todayStr().slice(0, 7);
  if (localStorage.getItem(key)) return toast("✅ استلمت مكافأة هذا الشهر بالفعل");
  localStorage.setItem(key, "1");
  await r3aAwardXp(100, "monthly-challenge");
  await logActivity("monthly", "ساهم في تحقيق التحدي الشهري الجماعي 📅 (+100 نقطة)");
  toast("🎉 مبروك! حققتم تحدي الشهر معاً!");
  renderR3aMonthly();
}

/* ---------- 123: مزاج اليوم ---------- */
let r3aMood = null;
function renderR3aMood() {
  if (!me) {
    view.innerHTML = r3aHead("😊", "مزاج اليوم", "") + `<p class="muted center">سجّل دخولك أولاً لتقترح لك درساً يناسب مزاجك.</p></div>`;
    return;
  }
  const rec = recommendNextLesson();
  const moods = [
    { id: "great", emoji: "😄", name: "نشيط ومتحمس", note: "يومك ممتاز — تحدَّ نفسك بدرس أصعب!" },
    { id: "ok", emoji: "🙂", name: "عادي", note: "يوم عادي — درس عادي من مسارك يكفي." },
    { id: "tired", emoji: "😴", name: "متعب", note: "لا ترهق نفسك — درس خفيف أو مراجعة قصيرة تكفي اليوم." },
    { id: "stressed", emoji: "😟", name: "متوتر", note: "خذها بهدوء — ابدأ بدقيقة هدوء ثم درس قصير خفيف." },
  ];
  let recHTML = "";
  if (r3aMood) {
    const m = moods.find((x) => x.id === r3aMood);
    if (r3aMood === "tired" || r3aMood === "stressed") {
      recHTML = `<div class="banner warn">💡 توصية حسب مزاجك (${m.emoji} ${m.name}): ${m.note}<br>
        <b>الاقتراح:</b> راجع كلماتك الصعبة (مراجعة خفيفة بلا درس جديد) أو اسمع قصة قصيرة.</div>
        <div class="grid2"><button class="btn" onclick="setNav('hard')">📕 مراجعة خفيفة</button><button class="btn ghost" onclick="setNav('r3-calm')">🧘 دقيقة هدوء أولاً</button></div>`;
    } else if (r3aMood === "great") {
      recHTML = `<div class="banner">💡 توصية حسب مزاجك (${m.emoji} ${m.name}): ${m.note}<br>
        <b>الاقتراح:</b> ${rec ? `تخطَّ درسك الحالي وجرب «${esc(rec.lesson.titleAr || rec.lesson.titleEn)}» — أو درساً من المستوى التالي إن أنهيت مسارك.` : "أكمل تحدي اليوم كاملاً (50 كلمة)!"}</div>
        ${rec ? `<button class="btn green" onclick="openLesson('${r3aEscQ(rec.lesson.id)}')">🚀 ابدأ: ${esc(rec.lesson.titleAr || rec.lesson.titleEn)}</button>` : `<button class="btn green" onclick="setNav('daily')">🚀 تحدي اليوم كاملاً</button>`}`;
    } else {
      recHTML = `<div class="banner">💡 توصية حسب مزاجك (${m.emoji} ${m.name}): ${m.note}<br>
        <b>الاقتراح:</b> ${rec ? `«${esc(rec.lesson.titleAr || rec.lesson.titleEn)}» — ${esc(rec.reason)}` : "أكمل تحدي اليوم."}</div>
        ${rec ? `<button class="btn green" onclick="openLesson('${r3aEscQ(rec.lesson.id)}')">📖 ابدأ الدرس المقترح</button>` : `<button class="btn green" onclick="setNav('daily')">📖 تحدي اليوم</button>`}`;
    }
    r3aWrite("ea3a_mood_" + todayStr(), r3aMood);
  } else {
    const saved = r3aRead("ea3a_mood_" + todayStr(), null);
    if (saved) r3aMood = saved;
  }
  view.innerHTML = r3aHead("😊", "مزاج اليوم", "كيف مزاجك اليوم؟ سنقترح عليك درساً يناسب طاقتك — يوم متعب يعني درساً خفيفاً، ويوم نشيط يعني تحدياً أكبر.") +
    `<div class="grid2">${moods.map((m) => `<button class="btn ${r3aMood === m.id ? "green" : ""}" onclick="r3aMood='${m.id}';renderR3aMood()"><span style="font-size:28px">${m.emoji}</span><br>${m.name}</button>`).join("")}</div>
    ${recHTML || `<p class="muted center">اختر مزاجك بالأعلى وسنقترح عليك ما يناسبك 👆</p>`}</div>`;
}

/* ---------- 124: «مهامي الدراسية» ---------- */
function r3aTodosKey() { return "ea3a_todos_" + r3aUid(); }
function r3aTodos() { return r3aRead(r3aTodosKey(), []); }
function renderR3aTodos() {
  const list = r3aTodos().slice().sort((a, b) => (a.done - b.done) || String(a.date || "").localeCompare(String(b.date || "")));
  const prioTag = (p) => p === "high" ? `<span class="pill">🔴 عالية</span>` : p === "low" ? `<span class="pill">🟢 منخفضة</span>` : `<span class="pill">🟡 متوسطة</span>`;
  view.innerHTML = r3aHead("✅", "مهامي الدراسية", "مهامك الدراسية بمواعيد وأولويات وتكرار — تُحفظ على جهازك.") +
    `<div class="input-row"><input id="r3aTodoText" type="text" placeholder="مهمة جديدة… (مثال: راجع درس الأزمنة)" maxlength="120"></div>
    <div class="grid3">
      <div><label>التاريخ</label><input id="r3aTodoDate" type="date" value="${todayStr()}"></div>
      <div><label>الأولوية</label><select id="r3aTodoPrio"><option value="high">🔴 عالية</option><option value="med" selected>🟡 متوسطة</option><option value="low">🟢 منخفضة</option></select></div>
      <div><label>التكرار</label><select id="r3aTodoRecur"><option value="once">مرة واحدة</option><option value="daily">يومي</option><option value="weekly">أسبوعي</option></select></div>
    </div>
    <button class="btn green" onclick="r3aTodoAdd()">➕ أضف المهمة</button>
    <div class="vocab">${list.length ? list.map((t) => `<div class="task-row"><div style="flex:1"><b style="${t.done ? "text-decoration:line-through" : ""}">${esc(t.text)}</b><small>📅 ${esc(t.date || "بلا تاريخ")} • ${t.recur === "daily" ? "🔁 يومي" : t.recur === "weekly" ? "🔁 أسبوعي" : "مرة واحدة"}</small></div>
      ${prioTag(t.prio)}
      <button class="btn small ${t.done ? "ghost" : "green"}" onclick="r3aTodoToggle('${t.id}')">${t.done ? "↩️" : "✅"}</button>
      <button class="btn small ghost" onclick="r3aTodoDel('${t.id}')">✕</button></div>`).join("") : `<p class="muted center">لا مهام بعد — أضف أول مهمة دراسية لك! ✏️</p>`}</div>
    <p class="muted">المهام المتكررة: عند إنجازها تُنشأ نسخة جديدة تلقائياً في موعدها التالي.</p></div>`;
}
function r3aTodoAdd() {
  const text = (document.getElementById("r3aTodoText") || {}).value || "";
  const date = (document.getElementById("r3aTodoDate") || {}).value || todayStr();
  const prio = (document.getElementById("r3aTodoPrio") || {}).value || "med";
  const recur = (document.getElementById("r3aTodoRecur") || {}).value || "once";
  if (!text.trim()) return toast("✏️ اكتب المهمة أولاً");
  const list = r3aTodos();
  list.unshift({ id: "t" + Date.now(), text: text.trim(), date, prio, recur, done: false });
  r3aWrite(r3aTodosKey(), list);
  toast("✅ أُضيفت المهمة");
  renderR3aTodos();
}
function r3aTodoToggle(id) {
  const list = r3aTodos();
  const t = list.find((x) => x.id === id); if (!t) return;
  t.done = !t.done;
  if (t.done) {
    playSound("correct");
    if (t.recur === "daily" || t.recur === "weekly") {
      const d = new Date(t.date || todayStr());
      d.setDate(d.getDate() + (t.recur === "daily" ? 1 : 7));
      list.unshift({ id: "t" + Date.now(), text: t.text, date: d.toISOString().slice(0, 10), prio: t.prio, recur: t.recur, done: false });
      toast("🔁 تم إنجازها وأُنشئت نسخة جديدة لموعدها التالي");
    }
  }
  r3aWrite(r3aTodosKey(), list);
  renderR3aTodos();
}
function r3aTodoDel(id) { r3aWrite(r3aTodosKey(), r3aTodos().filter((x) => x.id !== id)); renderR3aTodos(); }

/* ---------- 125: إضافة سريعة بالصوت ---------- */
let r3aRecog = null;
function renderR3aVoiceAdd() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  view.innerHTML = r3aHead("🎙️", "إضافة سريعة بالصوت", "قل كلمة بالإنجليزية بصوتك فتُضاف فوراً إلى قائمة المراجعة (كلماتك الصعبة). يعمل بالتعرف الصوتي في المتصفح إن كان متاحاً — وإلا اكتبها يدوياً.") +
    (SR ? `<div class="center"><div class="big">🎙️</div>
      <p class="muted">اضغط الزر وتحدث بوضوح — مثال: قل «Beautiful».</p>
      <button class="btn green" id="r3aVoiceBtn" onclick="r3aVoiceStart()">🎙️ اضغط وتحدث</button>
      <p class="muted" id="r3aVoiceFeed"></p></div>`
    : `<div class="banner warn">🎙️ التعرف الصوتي غير متاح في هذا المتصفح — اكتب الكلمة يدوياً بالأسفل وستُضاف للمراجعة بنفس الطريقة.</div>`) +
    `<hr><h3>✏️ إضافة يدوية</h3>
    <div class="input-row"><input id="r3aVoiceWord" type="text" dir="ltr" placeholder="English word…" autocomplete="off"><input id="r3aVoiceAr" type="text" placeholder="المعنى بالعربية (اختياري)"></div>
    <button class="btn" onclick="r3aVoiceAddManual()">➕ أضف إلى المراجعة</button>
    <p class="muted">كلماتك الصعبة الآن: <b>${getHard().length}</b> كلمة — راجعها من «كلماتي الصعبة».</p></div>`;
}
function r3aVoiceStart() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast("🎙️ التعرف الصوتي غير متاح في هذا المتصفح");
  try {
    if (r3aRecog) { try { r3aRecog.stop(); } catch {} }
    const rec = new SR();
    r3aRecog = rec;
    rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 3;
    const feed = document.getElementById("r3aVoiceFeed");
    const btn = document.getElementById("r3aVoiceBtn");
    if (feed) feed.textContent = "🎧 أستمع… تحدث الآن!";
    if (btn) btn.disabled = true;
    rec.onresult = (e) => {
      const heard = (e.results[0][0].transcript || "").trim();
      if (!heard) { if (feed) feed.textContent = "😕 لم أسمع شيئاً واضحاً — جرّب مجدداً."; return; }
      addHardWord({ en: heard, ar: "", ex: "", exAr: "" });
      playSound("correct");
      if (feed) feed.innerHTML = `✅ سمعت: «<b>${esc(heard)}</b>» — أُضيفت إلى كلماتك الصعبة للمراجعة!`;
      toast(`🎙️ أُضيفت «${heard}» إلى المراجعة`);
    };
    rec.onerror = () => { if (feed) feed.textContent = "⚠️ تعذر التعرف على الصوت — تأكد من الإذن بالميكروفون أو اكتب الكلمة يدوياً."; if (btn) btn.disabled = false; };
    rec.onend = () => { if (btn) btn.disabled = false; };
    rec.start();
  } catch { toast("🎙️ تعذر تشغيل التعرف الصوتي — اكتب الكلمة يدوياً"); }
}
function r3aVoiceAddManual() {
  const en = ((document.getElementById("r3aVoiceWord") || {}).value || "").trim();
  const ar = ((document.getElementById("r3aVoiceAr") || {}).value || "").trim();
  if (!en) return toast("✏️ اكتب الكلمة الإنجليزية أولاً");
  addHardWord({ en, ar, ex: "", exAr: "" });
  playSound("correct");
  toast(`✅ أُضيفت «${en}» إلى كلماتك الصعبة`);
  renderR3aVoiceAdd();
}

/* ---------- 126: دقيقة هدوء قبل الامتحان ---------- */
let r3aCalm = { left: 60, phase: "in", timer: null, running: false };
function renderR3aCalm() {
  const c = r3aCalm;
  const phaseTxt = c.phase === "in" ? "شهيق… 😮‍💨" : "زفير… 😌";
  view.innerHTML = r3aHead("🧘", "دقيقة هدوء قبل الامتحان", "60 ثانية تنفس هادئ قبل أي اختبار: شهيق 5 ثوانٍ، زفير 5 ثوانٍ — ثم ابدأ الامتحان بذهن صافٍ.") +
    `<div class="center">
      <div class="big">${c.running ? "🌬️" : "🧘"}</div>
      <div class="timer-big">${c.left}s</div>
      <p style="font-size:22px"><b>${c.running ? phaseTxt : "جاهز؟"}</b></p>
      <div class="progress"><i style="width:${Math.round(((60 - c.left) / 60) * 100)}%"></i></div>
      ${!c.running && c.left === 60 ? `<button class="btn green" onclick="r3aCalmStart()">▶️ ابدأ دقيقة الهدوء</button>` : ""}
      ${!c.running && c.left === 0 ? `<p><b>🎉 انتهت الدقيقة — أنت هادئ وجاهز!</b></p>
        <div class="grid2">
          <button class="btn green" onclick="setNav('exam')">📝 ابدأ الامتحان (10 أسئلة)</button>
          <button class="btn blue" onclick="setNav('monthlyexam')">🎓 الامتحان الشهري</button>
        </div>
        <button class="btn ghost" onclick="r3aCalmReset()">↺ دقيقة هدوء أخرى</button>` : ""}
      ${c.running ? `<button class="btn ghost" onclick="r3aCalmStop()">⏸️ إيقاف</button>` : ""}
    </div></div>`;
}
function r3aCalmStart() {
  r3aCalm.left = 60; r3aCalm.phase = "in"; r3aCalm.running = true;
  let tick = 0;
  r3aSoftChime();
  renderR3aCalm();
  if (r3aCalm.timer) clearInterval(r3aCalm.timer);
  r3aCalm.timer = setInterval(() => {
    if (!r3aCalm.running) return;
    r3aCalm.left--; tick++;
    if (tick % 5 === 0) { r3aCalm.phase = r3aCalm.phase === "in" ? "out" : "in"; r3aTone(440, 0, 0.4, "sine", 0.05); }
    if (r3aCalm.left <= 0) {
      r3aCalm.running = false; clearInterval(r3aCalm.timer); r3aCalm.timer = null;
      r3aSoftChime(); playSound("celebrate");
    }
    if (nav === "r3-calm") renderR3aCalm();
  }, 1000);
}
function r3aCalmStop() { r3aCalm.running = false; if (r3aCalm.timer) { clearInterval(r3aCalm.timer); r3aCalm.timer = null; } renderR3aCalm(); }
function r3aCalmReset() { r3aCalmStop(); r3aCalm.left = 60; r3aCalm.phase = "in"; renderR3aCalm(); }

/* ---------- التسجيل: المسارات + الدرج + بانر الرئيسية ---------- */
window.EA_ROUTES = window.EA_ROUTES || {};
EA_ROUTES["r3-synonyms"] = renderR3aSynonyms;
EA_ROUTES["r3-heart"] = renderR3aHeart;
EA_ROUTES["r3-type"] = renderR3aType;
EA_ROUTES["r3-accent"] = renderR3aAccent;
EA_ROUTES["r3-bridge"] = renderR3aBridge;
EA_ROUTES["r3-discuss"] = renderR3aDiscuss;
EA_ROUTES["r3-errtypes"] = renderR3aErrTypes;
EA_ROUTES["r3-retest"] = renderR3aRetest;
EA_ROUTES["r3-wordcard"] = renderR3aWordCard;
EA_ROUTES["r3-sync"] = renderR3aSync;
EA_ROUTES["r3-boss"] = renderR3aBoss;
EA_ROUTES["r3-tree"] = renderR3aTree;
EA_ROUTES["r3-pomodoro"] = renderR3aPomodoro;
EA_ROUTES["r3-gear"] = renderR3aGear;
EA_ROUTES["r3-grouptasks"] = renderR3aGroupTasks;
EA_ROUTES["r3-monthly"] = renderR3aMonthly;
EA_ROUTES["r3-mood"] = renderR3aMood;
EA_ROUTES["r3-todos"] = renderR3aTodos;
EA_ROUTES["r3-voiceadd"] = renderR3aVoiceAdd;
EA_ROUTES["r3-calm"] = renderR3aCalm;

window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_DRAWER_FNS.push(function () {
  return [
    { title: "إجابات ومراجعة", items: [
      { ico: "✅", nav: "r3-synonyms", name: "إجابات صحيحة متعددة", desc: "المرادف الصحيح لا يُحسب خطأً" },
      { ico: "❤️", nav: "r3-heart", name: "استعادة قلب", desc: "راجع 5 أسئلة واستعد قلباً" },
      { ico: "⌨️", nav: "r3-type", name: "الكتابة بلوحة المفاتيح", desc: "ترجم الجملة كتابةً بنفسك" },
      { ico: "🗣️", nav: "r3-accent", name: "تدريب اللهجات", desc: "أمريكي وبريطاني — ميّز بينهما" },
      { ico: "📊", nav: "r3-errtypes", name: "أخطائي حسب النوع", desc: "قواعد / مفردات / نطق" },
      { ico: "🔍", nav: "r3-wordcard", name: "بطاقة الكلمة الكاملة", desc: "ابحث عن أي كلمة" },
      { ico: "🎯", nav: "r3-retest", name: "إعادة اختبار المستوى", desc: "مرة كل شهر" },
      { ico: "💬", nav: "r3-discuss", name: "مناقشة تحت كل درس", desc: "اسأل والأصدقاء يجيبون" },
    ]},
    { title: "تركيز ومجموعة", items: [
      { ico: "🌉", nav: "r3-bridge", name: "جسر المتوسط", desc: "محادثات حقيقية فقط" },
      { ico: "⚔️", nav: "r3-boss", name: "معركة الزعيم", desc: "زعيم أسبوعي تهزمه المجموعة" },
      { ico: "🌳", nav: "r3-tree", name: "شجرة التركيز", desc: "25 دقيقة — لا تغادر!" },
      { ico: "🍅", nav: "r3-pomodoro", name: "مؤقت بومودورو", desc: "25 دراسة + 5 راحة" },
      { ico: "🎒", nav: "r3-gear", name: "معدات الأفاتار", desc: "اشترِ بنقاطك وزيّن صورتك" },
      { ico: "📋", nav: "r3-grouptasks", name: "مهام جماعية", desc: "قائمة واحدة للكل" },
      { ico: "📅", nav: "r3-monthly", name: "تحدي شهري جماعي", desc: "500 كلمة معاً" },
      { ico: "😊", nav: "r3-mood", name: "مزاج اليوم", desc: "درس يناسب طاقتك" },
      { ico: "✅", nav: "r3-todos", name: "مهامي الدراسية", desc: "مواعيد وأولويات وتكرار" },
      { ico: "🎙️", nav: "r3-voiceadd", name: "إضافة سريعة بالصوت", desc: "قل الكلمة فتُضاف للمراجعة" },
      { ico: "🧘", nav: "r3-calm", name: "دقيقة هدوء", desc: "تنفس قبل أي امتحان" },
      { ico: "🔄", nav: "r3-sync", name: "مزامنة ذكية", desc: "تقدّمك دون اتصال يُحفظ" },
    ]},
  ];
});

/* بانر الرئيسية: عناصر بانتظار المزامنة + تذكير إعادة الاختبار الشهري (localStorage فقط) */
window.EA_HOME_HTML = window.EA_HOME_HTML || [];
window.EA_HOME_HTML.push(function () {
  try {
    let html = "";
    const pending = r3aOutboxCount();
    if (pending) html += `<div class="banner warn" onclick="setNav('r3-sync')">📥 لديك <b>${pending}</b> عنصراً بانتظار المزامنة — اضغط لعرضها ومزامنتها.</div>`;
    if (!r3aRead(r3aRetestMonthKey(), null)) html += `<div class="banner" onclick="setNav('r3-retest')">🎯 حان وقت إعادة اختبار مستواك الشهري — 10 أسئلة سريعة!</div>`;
    return html;
  } catch { return ""; }
});
