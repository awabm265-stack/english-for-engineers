// ============================================================
// English for Engineers — app6.js | الاقتراحات 21–48
// تعلّم + منافسة واجتماعي + أدمن واحترافية. محلي أولاً،
// يتدهور بسلاسة بدون سيرفر.
// ============================================================
"use strict";
const R6_VERSION = "ea-v5";

/* ---------- أدوات مشتركة ---------- */
function r6Norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim(); }
function r6CtxFrames(en) {
  return [
    { tag: "💼 شغل", en: "At work, people often use the word “" + en + "” in emails and meetings.", ar: "في الشغل: تُستخدم كلمة «" + en + "» كثيراً في الإيميلات والاجتماعات." },
    { tag: "🏠 حياة يومية", en: "In everyday life, you can hear “" + en + "” in shops, at home, and with friends.", ar: "في الحياة اليومية: تسمع «" + en + "» في المحلات والبيت ومع الأصدقاء." },
    { tag: "🎩 رسمي", en: "In a formal letter or presentation, “" + en + "” sounds clear and polite.", ar: "في سياق رسمي: تبدو كلمة «" + en + "» واضحة ومهذبة في الخطابات والعروض." }
  ];
}

/* ---------- 21 — اضغط على أي كلمة إنجليزية لترى معناها ونطقها ---------- */
function r6ShowWordModal(text, w) {
  try {
    let old = document.getElementById("r6WordModal"); if (old) old.remove();
    const d = document.createElement("div");
    d.className = "modal-back"; d.id = "r6WordModal";
    d.onclick = (e) => { if (e.target === d) d.remove(); };
    const body = w
      ? `<h2>${esc(w.en)}</h2><p style="font-size:22px;color:var(--accent);font-weight:800">${esc(w.ar)}</p><p class="muted">${esc(w.pron || "")}</p><p>${esc(w.ex || "")}<br><small class="muted">${esc(w.exAr || "")}</small></p><div class="listen-controls"><button class="btn" onclick="speak('${esc(w.en).replace(/'/g, "\\'")}')">🔊 نطق</button><button class="btn ghost" onclick="toggleFav('${esc(w.en)}',this)">⭐ حفظ</button></div>`
      : `<h2>${esc(text)}</h2><p class="muted">هذه الكلمة غير موجودة في دروسك بعد — جرّبها في «قاموسي الناطق».</p><button class="btn" onclick="speak('${esc(text).replace(/'/g, "\\'")}')">🔊 نطق</button>`;
    d.innerHTML = `<div class="modal-card">${body}<button class="btn ghost" onclick="document.getElementById('r6WordModal').remove()">إغلاق ✕</button></div>`;
    document.body.appendChild(d);
  } catch (e) { /* تجاهل */ }
}
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    try {
      if (e.target.closest("button, a, input, textarea, select")) return;
      const el = e.target.closest(".en-word, .vocab-item b, .word-card .en-word");
      if (!el) return;
      const text = (el.textContent || "").trim();
      if (!text || /\s/.test(text)) return;
      let w = null;
      try { w = (typeof findWord === "function" ? findWord(text) : null); } catch (err) {}
      if (!w) {
        try {
          const all = allLessons().flatMap((l) => l.vocab);
          w = all.find((x) => (x.en || "").toLowerCase() === text.toLowerCase()) || null;
        } catch (err) {}
      }
      r6ShowWordModal(text, w);
    } catch (err) { /* تجاهل */ }
  });
}

/* ---------- 22 — ترجم الجملة ---------- */
let r6TransState = null;
function r6RenderTranslate() {
  try {
    const pairs = [];
    allLessons().forEach((l) => l.vocab.forEach((w) => { if (w.ex && w.exAr) pairs.push({ en: w.ex, ar: w.exAr }); }));
    const rand = rng(Date.now() % 100000);
    r6TransState = { qs: shuffle(pairs, rand).slice(0, 10), qi: 0, correct: 0 };
  } catch (e) { r6TransState = { qs: [], qi: 0, correct: 0 }; }
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🔄 ترجم الجملة</h2><p class="muted">اسمع الجملة العربية (أو اقرأها) واكتب ترجمتها بالإنجليزية — نصحح لك الكلمات الناقصة والزائدة.</p>
  <div id="r6TransBox"></div></div>`;
  r6TransNext();
}
function r6TransNext() {
  const s = r6TransState;
  const box = document.getElementById("r6TransBox");
  if (!box) return;
  if (!s.qs.length) { box.innerHTML = r4Empty("📭", "لا جمل متاحة", "أكمل درساً أولاً لتظهر جمله هنا."); return; }
  if (s.qi >= s.qs.length) {
    box.innerHTML = `<div class="center"><div class="big">${s.correct >= 7 ? "🎉" : "💪"}</div><h2>انتهت الترجمة: ${s.correct}/${s.qs.length}</h2><p class="muted">${s.correct >= 7 ? "ممتاز! ترجمتك تتحسن فعلاً." : "لا بأس — راجع الجمل وحاول مرة أخرى."}</p><button class="btn" onclick="r6RenderTranslate()">ترجمة جديدة 🔄</button><button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    return;
  }
  const q = s.qs[s.qi];
  box.innerHTML = `<p class="muted">جملة ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <div class="word-card"><span style="font-size:20px;font-weight:800">${esc(q.ar)}</span></div>
  <button class="btn blue small" onclick="speak('${esc(q.ar).replace(/'/g, "\\'")}', 'ar-SA')">🔊 اسمعها بالعربي</button>
  <label>ترجمتك بالإنجليزية</label><input id="r6TransInput" placeholder="Type the English translation..." dir="ltr">
  <button class="btn" onclick="r6TransCheck()">صحّح ترجمتي ✓</button>
  <div id="r6TransFeed"></div>`;
  const inp = document.getElementById("r6TransInput");
  if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") r6TransCheck(); });
}
function r6TransCheck() {
  const s = r6TransState;
  const q = s.qs[s.qi];
  const user = r6Norm((document.getElementById("r6TransInput") || {}).value || "");
  const expected = r6Norm(q.en);
  const feed = document.getElementById("r6TransFeed");
  if (!user) { if (feed) feed.innerHTML = `<p class="muted">اكتب ترجمتك أولاً.</p>`; return; }
  const uWords = user.split(" ").filter(Boolean);
  const eWords = expected.split(" ").filter(Boolean);
  const overlap = uWords.filter((w) => eWords.includes(w)).length;
  const ratio = eWords.length ? overlap / eWords.length : 0;
  const missing = eWords.filter((w) => !uWords.includes(w));
  const extra = uWords.filter((w) => !eWords.includes(w));
  let verdict = "";
  if (user === expected) { s.correct++; verdict = "✅ ممتاز — ترجمة صحيحة تماماً!"; }
  else if (ratio >= 0.8) { s.correct++; verdict = "✅ قريب جداً — ترجمتك صحيحة تقريباً!"; }
  else if (ratio >= 0.5) verdict = "⚠️ نصف صحيح — راجع الكلمات الناقصة أدناه.";
  else verdict = "❌ بعيدة عن الترجمة الصحيحة — قارن أدناه.";
  if (feed) feed.innerHTML = `<div class="accent-box"><b>${verdict}</b><p>الترجمة الصحيحة: <b class="en-sentence">${esc(q.en)}</b></p>${missing.length ? `<p class="muted">كلمات ناقصة: <b>${esc(missing.join(", "))}</b></p>` : ""}${extra.length ? `<p class="muted">كلمات زائدة/مختلفة: <b>${esc(extra.join(", "))}</b></p>` : ""}<button class="btn small" onclick="r6TransNextBtn()">الجملة التالية ←</button></div>`;
  if (ratio < 0.8) { try { r4RecordMistake({ type: "quiz", q: "ترجم: " + q.ar, correct: q.en, chosen: (document.getElementById("r6TransInput") || {}).value || "", where: "ترجم الجملة" }); } catch (e) {} }
}
function r6TransNextBtn() { r6TransState.qi++; r6TransNext(); }

/* ---------- 23 — بطاقات سريعة ---------- */
let r6Flash = null;
function r6RenderFlash() {
  let deck = [];
  try {
    const favs = getFavs().map((w) => ({ en: w.en, ar: w.ar, ex: w.ex || "" }));
    const hard = getHard().map((w) => ({ en: w.en, ar: w.ar, ex: w.ex || "" }));
    const seen = {};
    deck = favs.concat(hard).filter((w) => { if (seen[w.en]) return false; seen[w.en] = 1; return true; });
  } catch (e) {}
  r6Flash = { deck: shuffle(deck, rng(Date.now() % 100000)), i: 0, flipped: false, known: 0 };
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🃏 بطاقات سريعة</h2><p class="muted">من كلماتك المحفوظة والصعبة — اضغط البطاقة لقلبها (إنجليزي ← عربي).</p>
  <div id="r6FlashBox"></div></div>`;
  r6FlashShow();
}
function r6FlashShow() {
  const box = document.getElementById("r6FlashBox");
  if (!box) return;
  const f = r6Flash;
  if (!f.deck.length) { box.innerHTML = r4Empty("🃏", "لا كلمات بعد", "احفظ كلمات ⭐ من الدروس أو أخطئ في تمرين لتظهر هنا بطاقاتك.", "ابدأ درساً", "home"); return; }
  if (f.i >= f.deck.length) {
    box.innerHTML = `<div class="center"><div class="big">🎉</div><h2>انتهت البطاقات!</h2><p class="muted">عرفت <b>${f.known}</b> من <b>${f.deck.length}</b> كلمة.</p><button class="btn" onclick="r6RenderFlash()">خلط وإعادة 🔀</button></div>`;
    return;
  }
  const w = f.deck[f.i];
  box.innerHTML = `<p class="muted">بطاقة ${f.i + 1} من ${f.deck.length} • عرفت: ${f.known}</p>
  <div class="flash-card" onclick="r6FlashFlip()">${f.flipped ? `<span style="font-size:26px;color:var(--accent);font-weight:800">${esc(w.ar)}</span><small class="muted">${esc(w.ex || "")}</small>` : `<span class="en-word">${esc(w.en)}</span><small class="muted">اضغط لقلب البطاقة</small>`}</div>
  <div class="listen-controls"><button class="btn" onclick="speak('${esc(w.en).replace(/'/g, "\\'")}')">🔊 نطق</button><button class="btn green" onclick="r6FlashMark(true)">أعرفها ✓</button><button class="btn ghost" onclick="r6FlashMark(false)">لا أعرفها ✗</button></div>`;
}
function r6FlashFlip() { r6Flash.flipped = !r6Flash.flipped; r6FlashShow(); }
function r6FlashMark(known) {
  const f = r6Flash;
  const w = f.deck[f.i];
  if (known) {
    f.known++;
    try { srsMark(w.en, true); removeHard(w.en); } catch (e) {}
  } else {
    try { srsMark(w.en, false); } catch (e) {}
  }
  f.i++; f.flipped = false;
  r6FlashShow();
}

/* ---------- 25 — كلمة في 3 سياقات | 28 — كلماتي في جمل ---------- */
function r6RenderContexts() {
  const favs = (() => { try { return getFavs(); } catch (e) { return []; } })();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🎭 كلمة في 3 سياقات</h2><p class="muted">كل كلمة تظهر في جملة شغل + جملة حياة يومية + جملة رسمية.</p>
  <label>الكلمة</label><div class="input-row"><input id="r6CtxInput" placeholder="اكتب كلمة إنجليزية" dir="ltr" list="r6CtxList"><button class="btn" onclick="r6CtxShow()">عرض السياقات</button></div>
  <datalist id="r6CtxList">${favs.map((w) => `<option value="${esc(w.en)}">`).join("")}</datalist>
  <div id="r6CtxOut">${favs.length ? `<p class="muted">أو اختر من محفوظاتك: ${favs.slice(0, 8).map((w) => `<button class="btn small ghost" onclick="document.getElementById('r6CtxInput').value='${esc(w.en)}';r6CtxShow()">${esc(w.en)}</button>`).join(" ")}</p>` : ""}</div></div>`;
}
function r6CtxShow() {
  const en = ((document.getElementById("r6CtxInput") || {}).value || "").trim();
  const out = document.getElementById("r6CtxOut");
  if (!out) return;
  if (en.length < 2) { out.innerHTML = `<p class="muted">اكتب كلمة أولاً.</p>`; return; }
  let w = null;
  try { w = (typeof findWord === "function" ? findWord(en) : null); } catch (e) {}
  const frames = r6CtxFrames(en);
  out.innerHTML = `<div class="word-card"><span class="en-word">${esc(en)}</span>${w ? `<span class="ar">${esc(w.ar)}</span><small class="muted">${esc(w.ex || "")} — ${esc(w.exAr || "")}</small>` : `<span class="ar">كلمة من اختيارك</span>`}</div>` +
    frames.map((f) => `<div class="card"><h3>${f.tag}</h3><p class="en-sentence">${esc(f.en)}</p><p class="muted">${esc(f.ar)}</p><button class="btn small blue" onclick="speak('${esc(f.en).replace(/'/g, "\\'")}')">🔊 اسمع الجملة</button></div>`).join("");
}
function r6RenderMySentences() {
  const favs = (() => { try { return getFavs(); } catch (e) { return []; } })();
  const today = todayStr();
  const frames = ["real", "work", "daily", "formal", "question"];
  const html = favs.length ? favs.map((w) => {
    const pick = frames[(hashStr(w.en + today)) % frames.length];
    let sent = "", ar = "";
    if (pick === "real" && w.ex) { sent = w.ex; ar = w.exAr || ""; }
    else if (pick === "work") { const f = r6CtxFrames(w.en)[0]; sent = f.en; ar = f.ar; }
    else if (pick === "daily") { const f = r6CtxFrames(w.en)[1]; sent = f.en; ar = f.ar; }
    else if (pick === "formal") { const f = r6CtxFrames(w.en)[2]; sent = f.en; ar = f.ar; }
    else { sent = "Can you use the word “" + w.en + "” in a sentence of your own?"; ar = "هل تستطيع استخدام كلمة «" + w.en + "» في جملة من عندك؟"; }
    return `<div class="task-row"><div><b>${esc(w.en)}</b> — <span class="ar">${esc(w.ar)}</span><span class="muted" style="display:block">${esc(sent)}<br><small>${esc(ar)}</small></span></div><button class="btn small blue" onclick="speak('${esc(sent).replace(/'/g, "\\'")}')">🔊</button></div>`;
  }).join("") : r4Empty("💬", "لا كلمات محفوظة بعد", "احفظ كلمات ⭐ من الدروس لتظهر كل كلمة في جملة جديدة كل يوم.", "ابدأ درساً", "home");
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>💬 كلماتي في جمل — جملة اليوم</h2><p class="muted">كل كلمة محفوظة تظهر في جملة جديدة مختلفة كل يوم (${esc(today)}).</p>${html}</div>`;
}

/* ---------- 27 — صحّح جملتي (قواعد محلية فقط، بدون اختراع) ---------- */
const R6_FIX_RULES = [
  { re: /\bi am agree\b/i, fix: "I agree", tip: "agree فعل لا يحتاج am قبله." },
  { re: /\bmore better\b/i, fix: "better", tip: "better هي صيغة المقارنة من good — لا تحتاج more." },
  { re: /\bmore bigger\b/i, fix: "bigger", tip: "bigger هي صيغة المقارنة — لا تحتاج more." },
  { re: /\bmore easy\b/i, fix: "easier", tip: "easy ← easier في المقارنة." },
  { re: /\bI have (\d+) years\b/i, fix: (m) => "I am " + m[1] + " years old", tip: "العمر في الإنجليزية: I am ... years old." },
  { re: /\bdiscuss about\b/i, fix: "discuss", tip: "discuss لا تأخذ about بعدها." },
  { re: /\baccording to me\b/i, fix: "in my opinion", tip: "الصيغة الصحيحة: in my opinion." },
  { re: /\bI am boring\b/i, fix: "I am bored", tip: "boring = ممل (للشيء)، bored = أشعر بالملل (للشخص)." },
  { re: /\bhe don't\b/i, fix: "he doesn't", tip: "مع he/she/it نستخدم doesn't." },
  { re: /\bshe don't\b/i, fix: "she doesn't", tip: "مع he/she/it نستخدم doesn't." },
  { re: /\bit don't\b/i, fix: "it doesn't", tip: "مع he/she/it نستخدم doesn't." },
  { re: /\bhe go\b/i, fix: "he goes", tip: "مع he/she/it نضيف s للفعل: goes." },
  { re: /\bshe go\b/i, fix: "she goes", tip: "مع he/she/it نضيف s للفعل: goes." },
  { re: /\bI am (student|teacher|doctor|engineer)\b/i, fix: (m) => "I am a " + m[1], tip: "قبل المهنة المفردة نضع a." },
  { re: /\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, fix: (m) => "on " + m[1], tip: "مع أيام الأسبوع نستخدم on وليس in." },
  { re: /\badvices\b/i, fix: "advice", tip: "advice لا تُجمع — الكلمة نفسها مفرد وجمع." },
  { re: /\binformations\b/i, fix: "information", tip: "information لا تُجمع." },
  { re: /\bmuch people\b/i, fix: "many people", tip: "مع المعدود (people) نستخدم many وليس much." },
  { re: /\bless people\b/i, fix: "fewer people", tip: "مع المعدود نستخدم fewer وليس less." },
  { re: /\bI didn't went\b/i, fix: "I didn't go", tip: "بعد didn't يأتي الفعل في المصدر: go." },
  { re: /\byesterday I go\b/i, fix: "yesterday I went", tip: "مع yesterday نستخدم الماضي: went." },
  { re: /\bcan you to\b/i, fix: "can you", tip: "بعد can يأتي الفعل مباشرة بدون to." },
  { re: /\blet's to\b/i, fix: "let's", tip: "بعد let's يأتي الفعل مباشرة بدون to." },
  { re: /\bI have seen yesterday\b/i, fix: "I saw yesterday", tip: "مع yesterday نستخدم الماضي البسيط: saw." },
  { re: /\bsince (\d+) years\b/i, fix: (m) => "for " + m[1] + " years", tip: "للمدة نستخدم for، ولنقطة البداية since." },
  { re: /\bdo you know what is this\b/i, fix: "do you know what this is", tip: "في السؤال غير المباشر يعود ترتيب الجملة: what this is." },
  { re: /\bI am living here since\b/i, fix: "I have been living here since", tip: "مع since نستخدم المضارع التام المستمر: have been living." }
];
function r6RenderFix() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>✍️ صحّح جملتي</h2>
  <p class="muted">اكتب جملة إنجليزية — نصحح الأخطاء الشائعة المعروفة بقواعد جاهزة. وإن لم نعرف خطأً في جملتك سنقول لك ذلك بصراحة، ولن نخترع تصحيحاً.</p>
  <label>جملتك بالإنجليزية</label><textarea id="r6FixInput" rows="3" placeholder="I am agree with you..." dir="ltr"></textarea>
  <button class="btn" onclick="r6FixCheck()">صحّح جملتي ✓</button>
  <div id="r6FixOut"></div></div>`;
}
function r6FixCheck() {
  const raw = ((document.getElementById("r6FixInput") || {}).value || "").trim();
  const out = document.getElementById("r6FixOut");
  if (!out) return;
  if (raw.length < 3) { out.innerHTML = `<p class="muted">اكتب جملة أولاً.</p>`; return; }
  let text = raw;
  const found = [];
  R6_FIX_RULES.forEach((rule) => {
    const m = text.match(rule.re);
    if (m) {
      const rep = typeof rule.fix === "function" ? rule.fix(m) : rule.fix;
      text = text.replace(rule.re, rep);
      found.push(rule.tip);
    }
  });
  let notes = [];
  if (raw[0] && raw[0] === raw[0].toLowerCase() && /[a-z]/.test(raw[0])) {
    text = text.charAt(0).toUpperCase() + text.slice(1);
    notes.push("الجملة الإنجليزية تبدأ بحرف كبير.");
  }
  if (!/[.?!]$/.test(raw.trim())) { text = text + "."; notes.push("أضفنا نقطة في نهاية الجملة."); }
  if (!found.length && !notes.length) {
    out.innerHTML = `<div class="accent-box"><b>✅ لم أجد خطأً شائعاً معروفاً في جملتك.</b><p class="muted">جملتك تبدو سليمة من القواعد الشائعة التي أعرفها (${R6_FIX_RULES.length} قاعدة). إن كنت تشك في كلمة معينة، اسأل الأدمن من «اسأل الأدمن».</p></div>`;
    return;
  }
  out.innerHTML = `<div class="accent-box"><b>الجملة المصححة:</b><p class="en-sentence">${esc(text)}</p>
  ${found.map((t) => `<p class="muted">• ${esc(t)}</p>`).join("")}
  ${notes.map((t) => `<p class="muted">• ${esc(t)}</p>`).join("")}
  <button class="btn small blue" onclick="speak('${esc(text).replace(/'/g, "\\'")}')">🔊 اسمع الجملة المصححة</button></div>`;
}

/* ---------- 24 — أكمل القصة (جماعية) ---------- */
const R6_STORY_SEED = "Once upon a time, there was a young engineer named Adam.";
function r6GetStoryLocal() { try { return r4Get("ea_story_local", []); } catch (e) { return []; } }
function r6RenderStory() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📖 أكمل القصة</h2><p class="muted">قصة جماعية: كل عضو يضيف جملة واحدة بالإنجليزية ويكمل القصة. الجمل تُحفظ محلياً وتُزامن مع المجموعة عند توفر السيرفر.</p>
  <div id="r6StoryBox"><p class="muted">جارٍ تحميل القصة…</p></div>
  <label>جملتك التالية (بالإنجليزية فقط)</label><textarea id="r6StoryInput" rows="2" placeholder="Then Adam opened the old door and..." dir="ltr"></textarea>
  <button class="btn" onclick="r6StoryAdd()">أضف جملتي ➕</button></div>`;
  r6StoryLoad();
}
async function r6StoryLoad() {
  const box = document.getElementById("r6StoryBox");
  if (!box) return;
  let lines = [{ text: R6_STORY_SEED, author: "البداية" }];
  try {
    if (sb && me && !me.guest) {
      const res = await sb.from("group_messages").select("*").ilike("body", "[STORY]%").order("created_at", { ascending: true }).limit(60);
      if (res && !res.error && res.data) {
        lines = lines.concat(res.data.map((m) => ({ text: (m.body || "").replace(/^\[STORY\]\s*/, ""), author: m.username || "عضو" })));
      }
    }
  } catch (e) {}
  const local = r6GetStoryLocal();
  const have = new Set(lines.map((l) => l.text));
  local.forEach((l) => { if (!have.has(l.text)) lines.push(l); });
  box.innerHTML = lines.map((l, i) => `<p><b>${i + 1}.</b> <span class="en-sentence">${esc(l.text)}</span> <small class="muted">— ${esc(l.author)}</small></p>`).join("");
}
async function r6StoryAdd() {
  const inp = document.getElementById("r6StoryInput");
  const text = (inp.value || "").trim();
  if (text.length < 3) { toast("اكتب جملة أولاً."); return; }
  if (/[\u0600-\u06FF]/.test(text)) { toast("القصة بالإنجليزية فقط — اكتب جملتك بالإنجليزية 🇬🇧"); return; }
  const line = { text, author: (me && me.username) || "أنا", date: todayStr() };
  const local = r6GetStoryLocal(); local.push(line); r4Set("ea_story_local", local);
  try {
    if (sb && me && !me.guest) await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body: "[STORY] " + text });
  } catch (e) {}
  inp.value = "";
  toast("أضفت جملتك للقصة ✅");
  r6StoryLoad();
}

/* ---------- 26 — امتحان قصير بعد كل 4 دروس ---------- */
function r6GeneralLessons() { try { return allLessons().filter((l) => ["beginner", "basics", "intermediate", "advanced"].includes(l.level)); } catch (e) { return []; } }
function r6CheckpointDue() {
  try {
    const done = doneLessons().filter((id) => r6GeneralLessons().some((l) => l.id === id)).length;
    const blocks = Math.floor(done / 4);
    for (let n = 1; n <= blocks; n++) {
      if (!r4Get("ea_checkpoint_done_" + n, false)) return n;
    }
  } catch (e) {}
  return 0;
}
function r6CheckpointHTML() {
  const due = r6CheckpointDue();
  if (!due) return "";
  return `<div class="card accent"><b>📝 اختبار قصير جاهز!</b><p class="muted">أكملت ${due * 4} دروس — اختبر نفسك في آخر 4 دروس (10 أسئلة).</p><button class="btn" onclick="setNav('r6-checkpoint')">ابدأ الاختبار 📝</button></div>`;
}
let r6CheckState = null;
function r6RenderCheckpoint() {
  const due = r6CheckpointDue();
  const gen = r6GeneralLessons();
  if (!due) {
    const blocks = Math.floor(doneLessons().filter((id) => gen.some((l) => l.id === id)).length / 4);
    view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
    <h2>📝 الاختبارات القصيرة</h2>${blocks ? `<p class="muted">أكملت كل الاختبارات المتاحة حتى الآن (${blocks} اختبار). أكمل 4 دروس جديدة ليظهر اختبار جديد.</p>` : r4Empty("📝", "لا اختبار بعد", "أكمل 4 دروس ليظهر أول اختبار قصير من 10 أسئلة.")}</div>`;
    return;
  }
  const lessons = gen.slice((due - 1) * 4, due * 4);
  let qs = [];
  lessons.forEach((l) => { try { qs = qs.concat(buildQuestions(l)); } catch (e) {} });
  r6CheckState = { n: due, qs: shuffle(qs, rng(Date.now() % 100000)).slice(0, 10), qi: 0, correct: 0 };
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📝 اختبار قصير ${due} — الدروس ${lessons.map((l) => l.titleAr).join("، ")}</h2>
  <p class="muted">10 أسئلة من آخر 4 دروس. النجاح 60% = +30 نقطة.</p>
  <div id="r6CheckBox"></div></div>`;
  r6CheckNext();
}
function r6CheckNext() {
  const s = r6CheckState;
  const box = document.getElementById("r6CheckBox");
  if (!box || !s) return;
  if (s.qi >= s.qs.length) {
    const passed = s.correct >= 6;
    if (passed) {
      r4Set("ea_checkpoint_done_" + s.n, true);
      try { awardXp(30, "checkpoint"); } catch (e) {}
      try { logActivity("checkpoint", "أكمل الاختبار القصير " + s.n + " ✅ (" + s.correct + "/10) (+30 نقطة)"); } catch (e) {}
    }
    box.innerHTML = `<div class="center"><div class="big">${passed ? "🎉" : "💪"}</div><h2>النتيجة: ${s.correct}/${s.qs.length}</h2><p class="muted">${passed ? "نجحت! +30 نقطة — الاختبار القادم بعد 4 دروس جديدة." : "لم تنجح هذه المرة (تحتاج 6/10) — راجع الدروس وحاول مجدداً."}</p><button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    return;
  }
  const q = s.qs[s.qi];
  box.innerHTML = `<p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <h3>${esc(q.prompt)}</h3>
  ${q.options.map((o) => `<button class="btn block" style="text-align:right" onclick="r6CheckAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}
  <div id="r6CheckFeed"></div>`;
}
function r6CheckAnswer(btn, chosen) {
  const s = r6CheckState;
  const q = s.qs[s.qi];
  const feed = document.getElementById("r6CheckFeed");
  const allBtns = btn.parentElement.querySelectorAll("button");
  allBtns.forEach((b) => { b.disabled = true; });
  if (chosen === q.answer) {
    s.correct++;
    btn.style.background = "var(--good)";
    if (feed) feed.innerHTML = `<p style="color:var(--good);font-weight:800">✅ صحيح!</p>`;
  } else {
    btn.style.background = "var(--bad)";
    if (feed) feed.innerHTML = `<p style="color:var(--bad);font-weight:800">❌ خطأ — الصحيح: <b>${esc(q.answer)}</b></p>`;
    try { r4RecordMistake({ type: "quiz", q: q.prompt, correct: q.answer, chosen: chosen, where: "اختبار قصير" }); } catch (e) {}
  }
  setTimeout(() => { s.qi++; r6CheckNext(); }, 1200);
}

/* ---------- 29 — مكتبة قصص متدرجة ---------- */
const R6_STORIES = [
  { id: "r6s1", level: "beginner", titleEn: "The Lost Key", titleAr: "المفتاح الضائع",
    lines: ["Sara is a student. She lives in a small house with her family.", "One morning, Sara cannot find her key. She looks in her bag. No key!", "She looks under the bed. She looks in the kitchen. No key!", "Her mother smiles. 'Look in your jacket,' she says.", "Sara looks in her jacket. There it is! The key is in her pocket.", "Sara laughs. 'Thank you, Mum!' She is happy again.", "Now Sara always puts her key in the same place."],
    linesAr: ["سارة طالبة تعيش في بيت صغير مع عائلتها.", "ذات صباح لم تجد مفتاحها. بحثت في حقيبتها — لا مفتاح!", "بحثت تحت السرير وفي المطبخ — لا مفتاح!", "ابتسمت أمها: 'ابحثي في جاكيتك'.", "وجدته في جيب الجاكيت!", "ضحكت سارة وشكرت أمها.", "الآن تضع مفتاحها دائماً في نفس المكان."],
    qs: [{ q: "Where does Sara live?", options: ["In a small house with her family", "In a big hotel", "In a school"], answer: "In a small house with her family" }, { q: "Where is the key?", options: ["Under the bed", "In her jacket pocket", "In the kitchen"], answer: "In her jacket pocket" }, { q: "What does Sara learn?", options: ["To put her key in the same place", "To buy a new bag", "To change her house"], answer: "To put her key in the same place" }] },
  { id: "r6s2", level: "beginner", titleEn: "A Rainy Day", titleAr: "يوم ممطر",
    lines: ["Omar wakes up early. It is raining outside.", "He wants to go to school, but he has no umbrella.", "His father gives him a big red umbrella. 'Take this,' he says.", "Omar walks to school. The rain is strong, but he is dry.", "At school, his friend Ali is wet. Ali has no umbrella.", "Omar shares his umbrella with Ali. They walk home together.", "Ali says, 'Thank you, Omar. You are a good friend.'"],
    linesAr: ["استيقظ عمر مبكراً. إنها تمطر في الخارج.", "يريد الذهاب للمدرسة لكن ليس لديه مظلة.", "أعطاه والده مظلة حمراء كبيرة.", "مشى عمر للمدرسة. المطر قوي لكنه جاف.", "صديقه علي مبلل — ليس لديه مظلة.", "شارك عمر مظلته مع علي ومشيا للبيت معاً.", "شكره علي: 'أنت صديق جيد'."],
    qs: [{ q: "What does Omar's father give him?", options: ["A big red umbrella", "A new bag", "A bicycle"], answer: "A big red umbrella" }, { q: "Why is Ali wet?", options: ["He has no umbrella", "He likes the rain", "He swims every day"], answer: "He has no umbrella" }, { q: "What does Omar do?", options: ["He shares his umbrella", "He runs away", "He buys a car"], answer: "He shares his umbrella" }] },
  { id: "r6s3", level: "intermediate", titleEn: "The New Job", titleAr: "الوظيفة الجديدة",
    lines: ["Layla is a software engineer. Today is her first day at a new company.", "She arrives early. The office is big and quiet.", "Her manager, Mr. Hassan, shows her the team. 'Welcome, Layla,' he says.", "Layla's first task is to fix a small bug in the app. She reads the code carefully.", "After one hour, she finds the problem. It is a missing comma!", "She fixes it and tests the app. It works perfectly now.", "At the end of the day, Mr. Hassan says, 'Great work, Layla. We are happy to have you.'", "Layla smiles. She knows this is the right place for her."],
    linesAr: ["ليلى مهندسة برمجيات. اليوم أول يوم لها في شركة جديدة.", "وصلت مبكراً. المكتب كبير وهادئ.", "مديرها السيد حسن عرّفها بالفريق ورحّب بها.", "أول مهمة لها إصلاح خطأ صغير في التطبيق. قرأت الكود بعناية.", "بعد ساعة وجدت المشكلة: فاصلة ناقصة!", "أصلحتها واختبرت التطبيق — يعمل بشكل مثالي.", "في نهاية اليوم أثنى عليها المدير.", "ابتسمت ليلى — عرفت أن هذا هو المكان الصحيح لها."],
    qs: [{ q: "What is Layla's job?", options: ["Software engineer", "Teacher", "Doctor"], answer: "Software engineer" }, { q: "What was the bug?", options: ["A missing comma", "A broken screen", "A wrong password"], answer: "A missing comma" }, { q: "How does her first day end?", options: ["Her manager praises her work", "She quits the job", "She loses her bag"], answer: "Her manager praises her work" }] },
  { id: "r6s4", level: "intermediate", titleEn: "The Old Map", titleAr: "الخريطة القديمة",
    lines: ["Adam finds an old map in his grandfather's house. The map shows a small island.", "'There is a treasure on this island,' his grandfather says. 'I never found it.'", "Adam and his friend Sara take a boat to the island the next morning.", "They walk through the forest and climb a small hill.", "Under a big tree, they find a wooden box. Inside the box, there are old letters.", "The letters tell the story of Adam's grandfather when he was young.", "'This is the real treasure,' Adam says. 'My grandfather's story.'", "They take the letters home. His grandfather reads them and smiles."],
    linesAr: ["وجد آدم خريطة قديمة في بيت جده — تُظهر جزيرة صغيرة.", "قال جده: 'هناك كنز في هذه الجزيرة، لم أجده أبداً'.", "أخذ آدم وصديقته سارة قارباً للجزيرة في الصباح التالي.", "مشيا في الغابة وتسلقا تلة صغيرة.", "تحت شجرة كبيرة وجدا صندوقاً خشبياً فيه رسائل قديمة.", "الرسائل تحكي قصة جده عندما كان شاباً.", "قال آدم: 'هذا هو الكنز الحقيقي — قصة جدي'.", "أخذا الرسائل للبيت وقرأها الجد مبتسماً."],
    qs: [{ q: "What does Adam find?", options: ["An old map", "A new phone", "A golden ring"], answer: "An old map" }, { q: "What is inside the box?", options: ["Old letters", "Gold coins", "A photo camera"], answer: "Old letters" }, { q: "What is the real treasure?", options: ["His grandfather's story", "A diamond", "A new house"], answer: "His grandfather's story" }] },
  { id: "r6s5", level: "advanced", titleEn: "The Last Train", titleAr: "القطار الأخير",
    lines: ["Karim runs through the station. His train leaves in two minutes.", "He reaches the platform just as the doors close. The train moves away without him.", "Karim sits on a bench. He has an important meeting in the morning, and now he is stuck.", "An old man sits next to him. 'Missed your train?' he asks with a smile.", "Karim nods. The old man tells him about the time he missed a flight — and met his wife at the airport.", "'Sometimes,' the old man says, 'a missed train is the beginning of a better story.'", "Karim laughs for the first time that evening. He calls his manager and explains everything.", "The next morning, his manager says, 'No problem. These things happen.'", "Karim never forgets the old man's words — and he always arrives early now."],
    linesAr: ["ركض كريم في المحطة — قطاره يغادر بعد دقيقتين.", "وصل للرصيف لحظة إغلاق الأبواب. غادر القطار بدونه.", "جلس على مقعد — لديه اجتماع مهم صباحاً وهو الآن عالق.", "جلس بجانبه رجل عجوز: 'فاتك القطار؟' سأل مبتسماً.", "أومأ كريم. حكى العجوز عن مرة فاتته طائرة — وقابل زوجته في المطار.", "قال العجوز: 'أحياناً يكون القطار الفائت بداية قصة أجمل'.", "ضحك كريم لأول مرة ذلك المساء واتصل بمديره وشرح كل شيء.", "في الصباح قال مديره: 'لا مشكلة، هذه الأشياء تحدث'.", "لم ينسَ كريم كلمات العجوز — وأصبح يصل مبكراً دائماً."],
    qs: [{ q: "Why is Karim upset?", options: ["He missed his train and has an important meeting", "He lost his wallet", "He forgot his phone"], answer: "He missed his train and has an important meeting" }, { q: "What does the old man tell him?", options: ["About missing a flight and meeting his wife", "About a new job", "About a good restaurant"], answer: "About missing a flight and meeting his wife" }, { q: "What does Karim learn?", options: ["To arrive early", "To stop travelling", "To buy a car"], answer: "To arrive early" }] },
  { id: "r6s6", level: "advanced", titleEn: "The Silent Library", titleAr: "المكتبة الصامتة",
    lines: ["Noura loves the old library in her city. She goes there every Friday.", "One day, she notices a small door behind the history shelf. She has never seen it before.", "The door is not locked. Behind it, there is a tiny room full of dusty books.", "On the table, there is a notebook. It belongs to a student from fifty years ago.", "The notebook is full of English words, translations, and dreams. 'One day, I will speak English fluently,' the student wrote.", "Noura feels a strange connection. She decides to finish what the student started.", "She writes her own first page in the notebook: 'My name is Noura. I am learning English, one word at a time.'", "Every Friday, she adds a new page. The silent library is no longer silent — it is full of her voice."],
    linesAr: ["تحب نورا المكتبة القديمة في مدينتها وتذهب إليها كل جمعة.", "ذات يوم لاحظت باباً صغيراً خلف رف التاريخ — لم تره من قبل.", "الباب غير مقفل. خلفه غرفة صغيرة مليئة بالكتب المغبرة.", "على الطاولة دفتر ينتمي لطالب من خمسين عاماً مضت.", "الدفتر مليء بكلمات إنجليزية وترجمات وأحلام: 'ذات يوم سأتحدث الإنجليزية بطلاقة'.", "شعرت نورا بارتباط غريب وقررت إكمال ما بدأه الطالب.", "كتبت صفحتها الأولى: 'اسمي نورا. أتعلم الإنجليزية كلمة كلمة'.", "كل جمعة تضيف صفحة جديدة — لم تعد المكتبة صامتة، بل مليئة بصوتها."],
    qs: [{ q: "What does Noura find?", options: ["A tiny room with old books and a notebook", "A new computer", "A secret tunnel to school"], answer: "A tiny room with old books and a notebook" }, { q: "What did the student dream?", options: ["To speak English fluently", "To become a doctor", "To travel to the moon"], answer: "To speak English fluently" }, { q: "What does Noura decide?", options: ["To continue learning and add her own pages", "To sell the notebook", "To close the library"], answer: "To continue learning and add her own pages" }] }
];
let r6StoryState = null;
function r6RenderStories() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📚 مكتبة القصص المتدرجة</h2><p class="muted">قصص أطول مرتبة بالمستوى، مع أسئلة فهم بعد كل قصة.</p>
  ${["beginner", "intermediate", "advanced"].map((lv) => {
    const lvName = { beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم" }[lv];
    const list = R6_STORIES.filter((s) => s.level === lv);
    return `<h3>${lvName}</h3>` + list.map((s) => `<div class="task-row"><div><b>${esc(s.titleEn)}</b> — <span class="ar">${esc(s.titleAr)}</span><small class="muted" style="display:block">${s.lines.length} جمل • 3 أسئلة فهم</small></div><button class="btn small" onclick="r6RenderStoryOne('${s.id}')">اقرأ 📖</button></div>`).join("");
  }).join("")}</div>`;
}
function r6RenderStoryOne(id) {
  const s = R6_STORIES.find((x) => x.id === id);
  if (!s) return;
  r6StoryState = { s, qi: 0, correct: 0, phase: "read" };
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('r6-stories')">← كل القصص</button>
  <h2>${esc(s.titleEn)}</h2><p class="ar">${esc(s.titleAr)}</p>
  ${s.lines.map((l, i) => `<p><span class="en-sentence">${esc(l)}</span><br><small class="muted">${esc(s.linesAr[i] || "")}</small></p>`).join("")}
  <button class="btn blue small" onclick="speak('${esc(s.lines.join(" ")).replace(/'/g, "\\'")}')">🔊 اسمع القصة كاملة</button>
  <div id="r6StoryQuiz"><button class="btn" onclick="r6StoryQuizNext()">أسئلة الفهم ❓</button></div></div>`;
}
function r6StoryQuizNext() {
  const st = r6StoryState;
  const box = document.getElementById("r6StoryQuiz");
  if (!box || !st) return;
  if (st.qi >= st.s.qs.length) {
    box.innerHTML = `<div class="center"><div class="big">${st.correct >= 2 ? "🎉" : "💪"}</div><h2>فهم القصة: ${st.correct}/${st.s.qs.length}</h2><p class="muted">${st.correct >= 2 ? "فهمت القصة جيداً!" : "أعد قراءة القصة وحاول مجدداً."}</p><button class="btn" onclick="setNav('r6-stories')">قصص أخرى 📚</button></div>`;
    return;
  }
  const q = st.s.qs[st.qi];
  box.innerHTML = `<h3>${esc(q.q)}</h3>` + q.options.map((o) => `<button class="btn block" style="text-align:left" onclick="r6StoryQuizAnswer(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("") + `<div id="r6StoryFeed"></div>`;
}
function r6StoryQuizAnswer(btn, chosen) {
  const st = r6StoryState;
  const q = st.s.qs[st.qi];
  const feed = document.getElementById("r6StoryFeed");
  btn.parentElement.querySelectorAll("button").forEach((b) => { b.disabled = true; });
  if (chosen === q.answer) { st.correct++; btn.style.background = "var(--good)"; if (feed) feed.innerHTML = `<p style="color:var(--good);font-weight:800">✅ صحيح!</p>`; }
  else { btn.style.background = "var(--bad)"; if (feed) feed.innerHTML = `<p style="color:var(--bad);font-weight:800">❌ خطأ — الصحيح: <b>${esc(q.answer)}</b></p>`; }
  setTimeout(() => { st.qi++; r6StoryQuizNext(); }, 1200);
}

/* ---------- 31 — تقويم التعلم (خريطة حرارية شهرية) ---------- */
let r6CalOffset = 0;
function r6RenderCalendar() {
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth() + r6CalOffset, 1);
  const y = base.getFullYear(), m = base.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const firstDow = new Date(y, m, 1).getDay();
  const monthName = base.toLocaleDateString("ar-EG", { month: "long", year: "numeric" });
  let cells = "";
  for (let i = 0; i < firstDow; i++) cells += `<div class="cal-cell empty"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const xp = r4Get("ea_xp_today_" + key, 0) || 0;
    const lv = xp <= 0 ? 0 : xp < 50 ? 1 : xp < 100 ? 2 : xp < 200 ? 3 : 4;
    cells += `<div class="cal-cell l${lv}" title="${key}: ${xp} نقطة">${d}</div>`;
  }
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📅 تقويم التعلم</h2><p class="muted">أيام التعلم هذا الشهر — كلما كان اللون أغمق، كانت النقاط أكثر.</p>
  <div class="cal-head"><button class="btn small ghost" onclick="r6CalOffset--;r6RenderCalendar()">‹ الشهر السابق</button><b>${esc(monthName)}</b><button class="btn small ghost" onclick="r6CalOffset++;r6RenderCalendar()">الشهر التالي ›</button></div>
  ${r6CalOffset !== 0 ? `<button class="btn small ghost" onclick="r6CalOffset=0;r6RenderCalendar()">رجوع للشهر الحالي</button>` : ""}
  <div class="cal-grid"><div class="cal-dow">أحد</div><div class="cal-dow">اثنين</div><div class="cal-dow">ثلاثاء</div><div class="cal-dow">أربعاء</div><div class="cal-dow">خميس</div><div class="cal-dow">جمعة</div><div class="cal-dow">سبت</div>${cells}</div>
  <p class="muted"><span class="cal-cell l1"> </span> أقل من 50 نقطة • <span class="cal-cell l2"> </span> 50–99 • <span class="cal-cell l3"> </span> 100–199 • <span class="cal-cell l4"> </span> 200+</p></div>`;
}

/* ---------- 32 — لوحة «الأكثر تحسناً» (زيادة هذا الأسبوع) ---------- */
function r6ParseXpGain(text) {
  const m = String(text || "").match(/\+(\d+)\s*نقطة/);
  return m ? parseInt(m[1], 10) : 0;
}
async function r6RenderImproved() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📈 الأكثر تحسناً هذا الأسبوع</h2><p class="muted">الترتيب حسب الزيادة في النقاط هذا الأسبوع — وليس المجموع الكلي.</p>
  <div id="r6ImpBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  const box = document.getElementById("r6ImpBox");
  try {
    const board = await loadBoard();
    const feed = await loadActivity(80);
    const ws = weekStartStr();
    const stats = {};
    board.forEach((p) => { stats[p.id] = { name: p.username || "عضو", xp: p.xp || 0, gain: 0, lessons: 0 }; });
    (feed || []).forEach((a) => {
      if (!a || !stats[a.user_id]) return;
      if ((a.created_at || "") < ws) return;
      stats[a.user_id].gain += r6ParseXpGain(a.text);
      if (a.kind === "lesson_done") stats[a.user_id].lessons++;
    });
    const rows = Object.values(stats).sort((a, b) => (b.gain - a.gain) || (b.lessons - a.lessons));
    if (!rows.length) { box.innerHTML = r4Empty("📈", "لا بيانات بعد", "اللوحة تظهر عندما يتعلم الأعضاء هذا الأسبوع."); return; }
    const myName = (me && me.username) || "";
    box.innerHTML = `<table class="report-table"><tr><th>#</th><th>العضو</th><th>زيادة هذا الأسبوع</th><th>دروس هذا الأسبوع</th></tr>` +
      rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)}${r.name === myName ? " (أنت)" : ""}</td><td><b>+${r.gain}</b></td><td>${r.lessons}</td></tr>`).join("") + `</table>
    <p class="muted">الزيادة تُحسب من سجل النشاط هذا الأسبوع. إن ظهرت الأرقام صفراً فالسيرفر لم يسجل نشاطاً بعد هذا الأسبوع.</p>`;
  } catch (e) {
    box.innerHTML = r4Empty("📈", "تعذر تحميل اللوحة", "تحقق من النت وحاول مجدداً.");
  }
}

/* ---------- 33 — مجموعات دراسة صغيرة | 34 — فرق ---------- */
function r6GetGroups() { try { return r4Get("ea_groups", []); } catch (e) { return []; } }
function r6SaveGroups(g) { r4Set("ea_groups", g); }
async function r6RenderGroups() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>👥 مجموعات دراسة</h2><p class="muted">مجموعات صغيرة (3–4 أعضاء) بهدف مشترك وتقدم جماعي. تُحفظ على هذا الهاتف وتُزامن مع السيرفر إن توفر.</p>
  <div id="r6GroupsBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  const box = document.getElementById("r6GroupsBox");
  let friends = [];
  try { const fr = await loadFriends(); friends = (fr && fr.accepted) || []; } catch (e) {}
  const groups = r6GetGroups();
  box.innerHTML = (groups.length ? groups.map((g, gi) => `<div class="card"><h3>${esc(g.name)}</h3><p class="muted">الهدف: ${g.goal} دروس هذا الأسبوع • الأعضاء: ${esc(g.members.join("، "))}</p><button class="btn small ghost" onclick="r6DeleteGroup(${gi})">حذف المجموعة 🗑️</button></div>`).join("") : r4Empty("👥", "لا مجموعات بعد", "أنشئ مجموعة مع 2–3 أصدقاء بهدف مشترك.")) +
    `<div class="card"><h3>➕ مجموعة جديدة</h3><label>اسم المجموعة</label><input id="r6GroupName" placeholder="مثال: فريق الفجر"><label>هدف الأسبوع (عدد الدروس)</label><input id="r6GroupGoal" type="number" min="1" max="14" value="3"><label>الأعضاء (من أصدقائك)</label>${friends.length ? friends.map((f) => `<label class="check-row"><input type="checkbox" class="r6GroupMember" value="${esc(f.username || f.id)}"> ${esc(f.username || f.id)}</label>`).join("") : `<p class="muted">لا أصدقاء مقبولين بعد — أضف أصدقاء أولاً من صفحة الأصدقاء.</p>`}<button class="btn" onclick="r6CreateGroup()">إنشاء المجموعة 👥</button></div>`;
}
function r6CreateGroup() {
  const name = ((document.getElementById("r6GroupName") || {}).value || "").trim();
  const goal = parseInt(((document.getElementById("r6GroupGoal") || {}).value || "3"), 10) || 3;
  const members = Array.from(document.querySelectorAll(".r6GroupMember:checked")).map((c) => c.value);
  members.unshift((me && me.username) || "أنا");
  if (!name) { toast("اكتب اسم المجموعة."); return; }
  if (members.length > 4) { toast("المجموعة 4 أعضاء كحد أقصى."); return; }
  const groups = r6GetGroups();
  groups.push({ id: "g" + Date.now(), name, goal, members, created: todayStr() });
  r6SaveGroups(groups);
  (async () => { try { if (sb && me && !me.guest) await sb.from("study_groups").insert({ name, goal, owner_id: me.id }); } catch (e) {} })();
  toast("أُنشئت المجموعة ✅");
  r6RenderGroups();
}
function r6DeleteGroup(i) {
  if (!confirm("حذف هذه المجموعة؟")) return;
  const groups = r6GetGroups();
  groups.splice(i, 1);
  r6SaveGroups(groups);
  r6RenderGroups();
}
function r6GetTeams() { try { return r4Get("ea_teams", []); } catch (e) { return []; } }
function r6SaveTeams(t) { r4Set("ea_teams", t); }
async function r6RenderTeams() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🏆 الفرق</h2><p class="muted">فرق تتنافس بالنقاط الجماعية (مجموع نقاط الأعضاء). تُحفظ على هذا الهاتف.</p>
  <div id="r6TeamsBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  const box = document.getElementById("r6TeamsBox");
  let board = [];
  try { board = await loadBoard(); } catch (e) {}
  const xpByName = {};
  board.forEach((p) => { xpByName[p.username] = p.xp || 0; });
  const teams = r6GetTeams().map((t) => ({ ...t, total: t.members.reduce((s, m) => s + (xpByName[m] || 0), 0) })).sort((a, b) => b.total - a.total);
  let friends = [];
  try { const fr = await loadFriends(); friends = (fr && fr.accepted) || []; } catch (e) {}
  box.innerHTML = (teams.length ? `<table class="report-table"><tr><th>#</th><th>الفريق</th><th>الأعضاء</th><th>النقاط الجماعية</th></tr>` + teams.map((t, i) => `<tr><td>${i + 1}</td><td><b>${esc(t.name)}</b></td><td>${esc(t.members.join("، "))}</td><td><b>${t.total}</b></td></tr>`).join("") + `</table>` : r4Empty("🏆", "لا فرق بعد", "أنشئ فريقاً مع أصدقائك وتنافسوا بالنقاط الجماعية.")) +
    `<div class="card"><h3>➕ فريق جديد</h3><label>اسم الفريق</label><input id="r6TeamName" placeholder="مثال: الصقور"><label>الأعضاء (من أصدقائك)</label>${friends.length ? friends.map((f) => `<label class="check-row"><input type="checkbox" class="r6TeamMember" value="${esc(f.username || f.id)}"> ${esc(f.username || f.id)}</label>`).join("") : `<p class="muted">لا أصدقاء مقبولين بعد.</p>`}<button class="btn" onclick="r6CreateTeam()">إنشاء الفريق 🏆</button></div>`;
}
function r6CreateTeam() {
  const name = ((document.getElementById("r6TeamName") || {}).value || "").trim();
  const members = Array.from(document.querySelectorAll(".r6TeamMember:checked")).map((c) => c.value);
  members.unshift((me && me.username) || "أنا");
  if (!name) { toast("اكتب اسم الفريق."); return; }
  const teams = r6GetTeams();
  teams.push({ id: "t" + Date.now(), name, members, created: todayStr() });
  r6SaveTeams(teams);
  (async () => { try { if (sb && me && !me.guest) await sb.from("teams").insert({ name, owner_id: me.id }); } catch (e) {} })();
  toast("أُنشئ الفريق ✅");
  r6RenderTeams();
}

/* ---------- 35 — شريك تدريب ---------- */
async function r6RenderPartner() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🤝 شريك تدريب</h2><p class="muted">نقترح عليك صديقاً بنفس مستواك لتتدربا معاً.</p>
  <div id="r6PartnerBox"><p class="muted">جارٍ البحث…</p></div></div>`;
  const box = document.getElementById("r6PartnerBox");
  try {
    const board = await loadBoard();
    const myLevel = me && me.level;
    const others = board.filter((p) => p.id !== (me && me.id));
    const same = others.filter((p) => p.level === myLevel);
    const pick = same.length ? same : others;
    if (!pick.length) { box.innerHTML = r4Empty("🤝", "لا أصدقاء بعد", "أضف أصدقاء أولاً — سيقترح التطبيق شريك تدريب بنفس مستواك."); return; }
    box.innerHTML = pick.slice(0, 3).map((p) => `<div class="task-row"><div><b>${esc(p.username || "عضو")}</b><small class="muted" style="display:block">المستوى: ${esc(p.level || "—")} • النقاط: ${p.xp || 0} • الدروس: ${p.lessons_completed || 0}</small></div><button class="btn small" onclick="r7StartJoint('${esc(p.id)}')">درس مشترك 🤝</button></div>`).join("") +
      `<p class="muted">${same.length ? "هؤلاء بنفس مستواك تماماً." : "لا يوجد صديق بنفس مستواك حالياً — هؤلاء الأقرب إليك."}</p>`;
  } catch (e) {
    box.innerHTML = r4Empty("🤝", "تعذر التحميل", "تحقق من النت وحاول مجدداً.");
  }
}

/* ---------- 36 + 37 — عضو الأسبوع + إشعارات داخلية (أماكن في الرئيسية) ---------- */
function r6HomeHooksHTML() {
  return `<div id="r6MotwBox"></div><div id="r6NotifBox"></div><div id="r6WeekPlanBox"></div>${r6CheckpointHTML()}`;
}
async function r6FillHomeHooks() {
  const motw = document.getElementById("r6MotwBox");
  const notif = document.getElementById("r6NotifBox");
  const plan = document.getElementById("r6WeekPlanBox");
  if (motw) {
    try {
      const board = await loadBoard();
      const feed = await loadActivity(80);
      const ws = weekStartStr();
      const stats = {};
      board.forEach((p) => { stats[p.id] = { name: p.username || "عضو", lessons: 0 }; });
      (feed || []).forEach((a) => { if (a && stats[a.user_id] && (a.created_at || "") >= ws && a.kind === "lesson_done") stats[a.user_id].lessons++; });
      const top = Object.values(stats).sort((a, b) => b.lessons - a.lessons)[0];
      if (top && top.lessons > 0) motw.innerHTML = `<div class="card accent">🌟 <b>عضو الأسبوع:</b> ${esc(top.name)} — أكمل ${top.lessons} دروس هذا الأسبوع! 👏</div>`;
    } catch (e) {}
  }
  if (notif) {
    try {
      const board = await loadBoard();
      const seen = r4Get("ea_board_seen", {});
      const msgs = [];
      board.forEach((p) => {
        if (!me || p.id === me.id) return;
        const prev = seen[p.id];
        if (prev) {
          if ((me.xp || 0) > 0 && (p.xp || 0) > (me.xp || 0) && (prev.xp || 0) <= (me.xp || 0)) msgs.push(`🏃 صديقك ${esc(p.username || "عضو")} تخطاك في النقاط!`);
          if (prev.level && p.level && prev.level !== p.level) msgs.push(`🎉 صديقك ${esc(p.username || "عضو")} أكمل مستوى ${esc(p.level)}!`);
        }
      });
      const snap = {};
      board.forEach((p) => { snap[p.id] = { xp: p.xp || 0, level: p.level || "" }; });
      r4Set("ea_board_seen", snap);
      if (msgs.length) notif.innerHTML = `<div class="card">${msgs.slice(0, 3).map((m) => `<p>${m}</p>`).join("")}<button class="btn small ghost" onclick="document.getElementById('r6NotifBox').innerHTML=''">إخفاء ✕</button></div>`;
    } catch (e) {}
  }
  if (plan) {
    try {
      let wp = r4Get("ea_week_plan", null);
      if (!wp && sb && me && !me.guest) {
        const res = await sb.from("week_plans").select("*").order("created_at", { ascending: false }).limit(1);
        if (res && !res.error && res.data && res.data.length) wp = { label: res.data[0].label, lessonIds: res.data[0].lesson_ids || [] };
      }
      if (wp && wp.lessonIds && wp.lessonIds.length) {
        const titles = wp.lessonIds.map((id) => { try { const l = lessonById(id); return l ? l.titleAr : id; } catch (e) { return id; } });
        plan.innerHTML = `<div class="card"><b>📅 خطة الأسبوع: ${esc(wp.label || "")}</b><p class="muted">${esc(titles.join(" • "))}</p><div class="listen-controls">${wp.lessonIds.map((id) => `<button class="btn small ghost" onclick="openLesson('${esc(id)}')">${esc((() => { try { const l = lessonById(id); return l ? l.titleAr : id; } catch (e) { return id; } })())}</button>`).join("")}</div></div>`;
      }
    } catch (e) {}
  }
}

/* ---------- 38 — خطة الأسبوع (أدمن) ---------- */
function r6RenderWeekPlan() {
  if (!(me && me.is_admin)) { view.innerHTML = r4Empty("🔒", "للأدمن فقط", "خطة الأسبوع يضعها الأدمن."); return; }
  const lessons = allLessons();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('admin')">← لوحة الأدمن</button>
  <h2>📅 خطة الأسبوع</h2><p class="muted">حدد دروس هذا الأسبوع لكل الأعضاء — تظهر في الرئيسية.</p>
  <label>عنوان الأسبوع</label><input id="r6PlanLabel" value="أسبوع ${new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long" })}">
  ${["beginner", "basics", "intermediate", "advanced"].map((lv) => {
    const lvName = { beginner: "مبتدئ", basics: "أساسيات", intermediate: "متوسط", advanced: "متقدم" }[lv];
    return `<h3>${lvName}</h3>` + lessons.filter((l) => l.level === lv).map((l) => `<label class="check-row"><input type="checkbox" class="r6PlanLesson" value="${esc(l.id)}"> ${esc(l.titleAr)}</label>`).join("");
  }).join("")}
  <h3>مسارات الحاسوب والهندسة</h3>${lessons.filter((l) => !["beginner", "basics", "intermediate", "advanced"].includes(l.level)).map((l) => `<label class="check-row"><input type="checkbox" class="r6PlanLesson" value="${esc(l.id)}"> ${esc(l.titleAr)}</label>`).join("")}
  <button class="btn" onclick="r6SaveWeekPlan()">حفظ خطة الأسبوع 📅</button></div>`;
}
async function r6SaveWeekPlan() {
  const label = ((document.getElementById("r6PlanLabel") || {}).value || "").trim();
  const ids = Array.from(document.querySelectorAll(".r6PlanLesson:checked")).map((c) => c.value);
  if (!ids.length) { toast("اختر درساً واحداً على الأقل."); return; }
  r4Set("ea_week_plan", { label, lessonIds: ids, date: todayStr() });
  try { if (sb && me && !me.guest) await sb.from("week_plans").insert({ label, lesson_ids: ids, created_by: me.id }); } catch (e) {}
  toast("حُفظت خطة الأسبوع ✅ — ستظهر في الرئيسية");
  setNav("home");
}

/* ---------- 39 — تحدي النطق الجماعي ---------- */
let r6PronRec = null;
function r6RenderPron() {
  const isAdmin = !!(me && me.is_admin);
  const sent = r4Get("ea_pron_sentence", null);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🎙️ تحدي النطق الجماعي</h2><p class="muted">الأدمن يختار جملة، والكل يسجل نطقها. التسجيلات تبقى على هاتف كل عضو — لا درجة آلية، والأدمن يختار الأفضل بنفسه.</p>
  ${isAdmin ? `<div class="card"><h3>⚙️ ضبط التحدي (أدمن)</h3><label>الجملة المطلوب نطقها</label><input id="r6PronInput" placeholder="مثال: Practice makes perfect." dir="ltr" value="${sent ? esc(sent.text) : ""}"><button class="btn" onclick="r6PronSet()">تعيين الجملة 🎙️</button></div>` : ""}
  <div id="r6PronBox"><p class="muted">جارٍ التحميل…</p></div></div>`;
  r6PronLoad();
}
async function r6PronLoad() {
  const box = document.getElementById("r6PronBox");
  if (!box) return;
  let sent = r4Get("ea_pron_sentence", null);
  let doneList = r4Get("ea_pron_done_local", []);
  try {
    if (sb && me && !me.guest) {
      const res = await sb.from("group_messages").select("*").ilike("body", "[PRON]%").order("created_at", { ascending: false }).limit(20);
      if (res && !res.error && res.data) {
        const sRow = res.data.find((m) => (m.body || "").startsWith("[PRON] ") && !(m.body || "").startsWith("[PRON-DONE]"));
        if (sRow && !sent) sent = { text: sRow.body.replace(/^\[PRON\]\s*/, ""), date: (sRow.created_at || "").slice(0, 10) };
        const done = res.data.filter((m) => (m.body || "").startsWith("[PRON-DONE]")).map((m) => m.username);
        done.forEach((n) => { if (!doneList.includes(n)) doneList.push(n); });
      }
    }
  } catch (e) {}
  const best = r4Get("ea_pron_best", null);
  if (!sent) { box.innerHTML = r4Empty("🎙️", "لا تحدي نطق حالياً", "الأدمن لم يحدد جملة بعد — تابع لاحقاً."); return; }
  const canRecord = !!(navigator.mediaDevices && window.MediaRecorder);
  box.innerHTML = `<div class="word-card"><span class="en-sentence" style="font-size:20px">${esc(sent.text)}</span><small class="muted">تحدي ${esc(sent.date || "")}</small></div>
  <button class="btn blue small" onclick="speak('${esc(sent.text).replace(/'/g, "\\'")}')">🔊 اسمع الجملة</button>
  ${canRecord ? `<div class="listen-controls"><button class="btn" id="r6PronRecBtn" onclick="r6PronRecord()">🎙️ ابدأ التسجيل</button><button class="btn ghost" id="r6PronStopBtn" onclick="r6PronStop()" disabled>⏹️ إيقاف</button></div><div id="r6PronAudio"></div>` : `<p class="muted">التسجيل الصوتي غير مدعوم في هذا المتصفح.</p>`}
  <button class="btn green" onclick="r6PronCheckin()">✅ أرسلت تسجيلي</button>
  ${doneList.length ? `<h3>شاركوا حتى الآن (${doneList.length})</h3>${doneList.map((n) => `<div class="task-row"><div>🎙️ ${esc(n)}</div>${me && me.is_admin ? `<button class="btn small" onclick="r6PronPickBest('${esc(n)}')">اختيار الأفضل 🏆</button>` : ""}</div>`).join("")}` : `<p class="muted">لم يشارك أحد بعد — كن أول من يسجل!</p>`}
  ${best ? `<div class="card accent">🏆 <b>أفضل نطق:</b> ${esc(best.name)} — ${esc(best.date || "")}</div>` : ""}`;
}
async function r6PronSet() {
  const text = ((document.getElementById("r6PronInput") || {}).value || "").trim();
  if (text.length < 3) { toast("اكتب الجملة أولاً."); return; }
  r4Set("ea_pron_sentence", { text, date: todayStr() });
  try { if (sb && me && !me.guest) await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body: "[PRON] " + text }); } catch (e) {}
  toast("تم تعيين جملة التحدي ✅");
  r6RenderPron();
}
async function r6PronRecord() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    r6PronRec = new MediaRecorder(stream);
    r6PronRec.ondataavailable = (e) => chunks.push(e.data);
    r6PronRec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: "audio/webm" });
      const url = URL.createObjectURL(blob);
      const box = document.getElementById("r6PronAudio");
      if (box) box.innerHTML = `<p class="muted">تسجيلك (على هاتفك فقط):</p><audio controls src="${url}" style="width:100%"></audio>`;
    };
    r6PronRec.start();
    const recBtn = document.getElementById("r6PronRecBtn"); if (recBtn) recBtn.disabled = true;
    const stopBtn = document.getElementById("r6PronStopBtn"); if (stopBtn) stopBtn.disabled = false;
    toast("يسجل الآن… 🎙️");
  } catch (e) { toast("تعذر الوصول للميكروفون."); }
}
function r6PronStop() {
  try { if (r6PronRec && r6PronRec.state !== "inactive") r6PronRec.stop(); } catch (e) {}
  const recBtn = document.getElementById("r6PronRecBtn"); if (recBtn) recBtn.disabled = false;
  const stopBtn = document.getElementById("r6PronStopBtn"); if (stopBtn) stopBtn.disabled = true;
}
async function r6PronCheckin() {
  const name = (me && me.username) || "أنا";
  const done = r4Get("ea_pron_done_local", []);
  if (!done.includes(name)) { done.push(name); r4Set("ea_pron_done_local", done); }
  try { if (sb && me && !me.guest) await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body: "[PRON-DONE] " + name }); } catch (e) {}
  toast("سُجلت مشاركتك ✅");
  r6PronLoad();
}
function r6PronPickBest(name) {
  r4Set("ea_pron_best", { name, date: todayStr() });
  toast("🏆 " + name + " هو الأفضل في هذا التحدي!");
  r6PronLoad();
}

/* ---------- 43 — عن التطبيق + الخصوصية + الشروط ---------- */
function r6RenderAbout() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>ℹ️ عن التطبيق</h2>
  <p><b>إنجليزي المهندسين — English for Engineers</b></p>
  <p class="muted">تطبيق تعلم إنجليزية مجاني لمجموعة صغيرة (حتى 10 أعضاء) — دروس متدرجة، تحديات يومية، ومسارات حاسوب وهندسة برمجيات.</p>
  <p class="muted">الإصدار: <b>${R6_VERSION}</b></p>
  <h3>🔒 سياسة الخصوصية</h3>
  <p class="muted">نحفظ فقط ما تحتاجه المجموعة: اسمك، بريدك، تقدمك ونقاطك. نقاطك لا يراها إلا أصدقاؤك المقبولون والأدمن. تسجيلاتك الصوتية تبقى على هاتفك ولا تُرفع. يمكنك حذف حسابك وبياناتك من الإعدادات في أي وقت.</p>
  <h3>📜 شروط الاستخدام</h3>
  <p class="muted">التطبيق مجاني للتعلم. لا تشارك حسابك مع غير أعضاء المجموعة. المحتوى التعليمي لأعضاء المجموعة فقط. الاحترام المتبادل في الدردشة والمجموعات شرط للبقاء.</p>
  <h3>🛠️ التقنية</h3>
  <p class="muted">يعمل بدون إنترنت للدروس المحفوظة، ويزامن تقدمك عند عودة النت. النطق عبر محرك النطق في هاتفك.</p></div>`;
}

/* ---------- 46 — ملف إنجاز (طباعة/PDF) ---------- */
function r6RenderPortfolio() {
  const certs = (() => { try { return getCerts(); } catch (e) { return []; } })();
  const badges = (() => { try { return (me && me.badges) ? me.badges : []; } catch (e) { return []; } })();
  const levelName = (() => { try { return levelOf(me && me.level).nameAr; } catch (e) { return (me && me.level) || ""; } })();
  const streak = (me && me.streak) || 0;
  const activeDays = (() => { try { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf("ea_xp_today_") === 0 && (parseInt(localStorage.getItem(k) || "0", 10) || 0) > 0) n++; } return n; } catch (e) { return 0; } })();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('profile')">← رجوع</button>
  <h2>📁 ملف إنجازي</h2><p class="muted">شهاداتك وإحصائياتك في ملف واحد — اطبعه أو احفظه PDF من نافذة الطباعة.</p>
  <button class="btn" onclick="window.print()">🖨️ طباعة / حفظ PDF</button>
  <div class="card"><h2>${esc((me && me.username) || "عضو")}</h2>
  <p class="muted">إنجليزي المهندسين • الإصدار ${R6_VERSION} • ${esc(todayStr())}</p>
  <p>المستوى: <b>${esc(levelName)}</b> • النقاط: <b>${(me && me.xp) || 0}</b> • السلسلة: <b>${streak} أيام</b></p>
  <p>الدروس المكتملة: <b>${doneLessons().length} / ${totalLessons()}</b> • الأيام النشطة: <b>${activeDays}</b></p></div>
  <h3>🏅 الشارات (${badges.length})</h3><p>${badges.length ? badges.map((b) => esc(b)).join(" • ") : "لا شارات بعد."}</p>
  <h3>📜 الشهادات (${certs.length})</h3>${certs.length ? certs.map((c) => `<div class="task-row"><div>📜 ${esc(c.level || "")} — ${esc(c.date || "")}</div></div>`).join("") : `<p class="muted">لا شهادات بعد — أكمل مستوى لتحصل على شهادتك.</p>`}
  ${window.r4ProfileExtrasHTML ? window.r4ProfileExtrasHTML() : ""}
  </div>`;
}

/* ---------- 47 — تصدير كلماتي CSV/Anki ---------- */
function r6RenderExportWords() {
  const favs = (() => { try { return getFavs(); } catch (e) { return []; } })();
  const hard = (() => { try { return getHard(); } catch (e) { return []; } })();
  const seen = {};
  const all = favs.concat(hard).filter((w) => { if (seen[w.en]) return false; seen[w.en] = 1; return true; });
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📤 تصدير كلماتي</h2><p class="muted">${all.length} كلمة (محفوظة + صعبة) جاهزة للتصدير.</p>
  <button class="btn" onclick="r6ExportCSV()" ${all.length ? "" : "disabled"}>📄 تصدير CSV</button>
  <button class="btn ghost" onclick="r6ExportAnki()" ${all.length ? "" : "disabled"}>🗂️ تصدير Anki (TSV)</button>
  ${all.length ? `<div style="max-height:300px;overflow:auto">${all.map((w) => `<div class="task-row"><div><b>${esc(w.en)}</b> — <span class="ar">${esc(w.ar)}</span></div></div>`).join("")}</div>` : r4Empty("📤", "لا كلمات بعد", "احفظ كلمات ⭐ من الدروس لتظهر هنا للتصدير.")}
  </div>`;
}
function r6ExportCSV() {
  const favs = (() => { try { return getFavs(); } catch (e) { return []; } })();
  const hard = (() => { try { return getHard(); } catch (e) { return []; } })();
  const seen = {};
  const all = favs.concat(hard).filter((w) => { if (seen[w.en]) return false; seen[w.en] = 1; return true; });
  const q = (s) => '"' + String(s || "").replace(/"/g, '""') + '"';
  const csv = "English,Arabic,Pronunciation,Example\n" + all.map((w) => [q(w.en), q(w.ar), q(w.pron), q(w.ex)].join(",")).join("\n");
  r4Download("my-words.csv", csv, "text/csv");
  toast("تم تصدير CSV ✅");
}
function r6ExportAnki() {
  const favs = (() => { try { return getFavs(); } catch (e) { return []; } })();
  const hard = (() => { try { return getHard(); } catch (e) { return []; } })();
  const seen = {};
  const all = favs.concat(hard).filter((w) => { if (seen[w.en]) return false; seen[w.en] = 1; return true; });
  const tsv = all.map((w) => `${w.en}\t${w.ar}${w.ex ? " — " + w.ex : ""}`).join("\n");
  r4Download("my-words-anki.txt", tsv, "text/plain");
  toast("تم تصدير Anki ✅ — استورده في Anki كملف نصي بفاصل Tab");
}

/* ---------- 48 — رسم دائري: مستواي في كل مهارة ---------- */
async function r6RenderSkillsDonut() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('profile')">← رجوع</button>
  <h2>🍩 مستواي في كل مهارة</h2>
  <div id="r6DonutBox"><p class="muted">جارٍ الحساب…</p></div></div>`;
  const box = document.getElementById("r6DonutBox");
  let vocab = 0, grammar = 0, listen = 0, speak = 0;
  try {
    const favs = getFavs().length, srs = Object.keys(getSrs()).length;
    const mastery = (typeof r2bMasteryGet === "function" ? r2bMasteryGet() : {});
    const mVals = Object.values(mastery || {});
    grammar = mVals.length ? Math.round(mVals.reduce((a, m) => a + (m.t ? (m.c / m.t) * 100 : 0), 0) / mVals.length) : 0;
    vocab = Math.min(100, favs + srs);
    listen = Math.min(100, (typeof r2bStatGet === "function" ? r2bStatGet("listen") : 0) * 10);
    speak = Math.min(100, (typeof r2bRecCount === "function" ? (await r2bRecCount()) : 0) * 10);
  } catch (e) {}
  const skills = [
    { name: "المفردات", pct: vocab, color: "#0f172a" },
    { name: "القواعد", pct: grammar, color: "#f59e0b" },
    { name: "الاستماع", pct: listen, color: "#22c55e" },
    { name: "التحدث", pct: speak, color: "#3b82f6" }
  ];
  const C = 2 * Math.PI * 70;
  let offset = 0;
  const rings = skills.map((s) => {
    const len = (s.pct / 100) * C;
    const ring = `<circle cx="100" cy="100" r="70" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)"/>`;
    offset += len;
    return ring;
  }).join("");
  const avg = Math.round((vocab + grammar + listen + speak) / 4);
  box.innerHTML = `<div class="center"><svg width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" fill="none" stroke="var(--border)" stroke-width="26"/>${rings}<text x="100" y="96" text-anchor="middle" font-size="30" font-weight="800" fill="var(--text)">${avg}%</text><text x="100" y="120" text-anchor="middle" font-size="12" fill="var(--muted)">المتوسط العام</text></svg></div>
  ${skills.map((s) => `<div class="task-row"><div><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${s.color}"></span> <b>${s.name}</b></div><b>${s.pct}%</b></div>`).join("")}
  <p class="muted">تُحسب من كلماتك المحفوظة، تمارين القواعد، جلسات الاستماع، وتسجيلاتك. زدها بالتعلم اليومي!</p>`;
}

/* ---------- التسجيل: الدرج + المسارات + خطافات الرئيسية ---------- */
if (typeof EA_DRAWER_FNS !== "undefined") {
  EA_DRAWER_FNS.push(function () {
    const adm = !!(typeof me !== "undefined" && me && me.is_admin);
    return [
      { title: "تعلّم بطرق جديدة", items: [
        { ico: "🔄", nav: "r6-translate", name: "ترجم الجملة", desc: "اسمع عربي واكتب إنجليزي" },
        { ico: "🃏", nav: "r6-flash", name: "بطاقات سريعة", desc: "اقلب البطاقة واحفظ" },
        { ico: "🎭", nav: "r6-contexts", name: "كلمة في 3 سياقات", desc: "شغل، حياة، رسمي" },
        { ico: "💬", nav: "r6-my-sentences", name: "كلماتي في جمل", desc: "جملة جديدة كل يوم" },
        { ico: "📚", nav: "r6-stories", name: "قصص متدرجة", desc: "اقرأ حسب مستواك" },
        { ico: "📝", nav: "r6-checkpoint", name: "اختبار قصير", desc: "10 أسئلة بعد كل 4 دروس" },
        { ico: "✍️", nav: "r6-fix", name: "صحّح جملتي", desc: "اكتب جملة ونصححها" }
      ] },
      { title: "قصص ومجتمع", items: [
        { ico: "📖", nav: "r6-story", name: "أكمل القصة", desc: "قصة جماعية جملة جملة" },
        { ico: "📅", nav: "r6-calendar", name: "تقويم التعلم", desc: "أيام تعلمك في الشهر" },
        { ico: "📈", nav: "r6-improved", name: "الأكثر تحسناً", desc: "من تقدم أكثر هذا الأسبوع" },
        { ico: "👥", nav: "r6-groups", name: "مجموعات دراسة", desc: "مجموعات صغيرة بهدف مشترك" },
        { ico: "🏆", nav: "r6-teams", name: "الفرق", desc: "تنافس جماعي بالنقاط" },
        { ico: "🤝", nav: "r6-partner", name: "شريك تدريب", desc: "زميل بنفس مستواك" },
        { ico: "🎙️", nav: "r6-pron", name: "تحدي النطق", desc: "سجّل جملة وتحدَّ" }
      ] },
      { title: "تقارير وأدوات", items: [
        { ico: "🍩", nav: "r6-skills-donut", name: "مستواي في كل مهارة", desc: "رسم دائري لمهاراتك" },
        { ico: "📁", nav: "r6-portfolio", name: "ملف إنجازي", desc: "شهاداتك وإحصائياتك" },
        { ico: "📤", nav: "r6-export-words", name: "تصدير كلماتي", desc: "CSV / Anki" },
        { ico: "📅", nav: "r6-week-plan", name: "خطة الأسبوع", desc: "دروس الأسبوع من الأدمن", hide: !adm },
        { ico: "ℹ️", nav: "r6-about", name: "عن التطبيق", desc: "النسخة والخصوصية" }
      ] }
    ];
  });
}
if (typeof EA_ROUTES !== "undefined") {
  Object.assign(EA_ROUTES, {
    "r6-translate": r6RenderTranslate,
    "r6-flash": r6RenderFlash,
    "r6-contexts": r6RenderContexts,
    "r6-my-sentences": r6RenderMySentences,
    "r6-fix": r6RenderFix,
    "r6-story": r6RenderStory,
    "r6-checkpoint": r6RenderCheckpoint,
    "r6-stories": r6RenderStories,
    "r6-calendar": r6RenderCalendar,
    "r6-improved": r6RenderImproved,
    "r6-groups": r6RenderGroups,
    "r6-teams": r6RenderTeams,
    "r6-partner": r6RenderPartner,
    "r6-pron": r6RenderPron,
    "r6-week-plan": r6RenderWeekPlan,
    "r6-about": r6RenderAbout,
    "r6-portfolio": r6RenderPortfolio,
    "r6-export-words": r6RenderExportWords,
    "r6-skills-donut": r6RenderSkillsDonut
  });
}
if (typeof EA_HOME_HTML !== "undefined") {
  EA_HOME_HTML.push(function () { return r6HomeHooksHTML(); });
  EA_HOME_HTML.push(function () { setTimeout(() => { try { r6FillHomeHooks(); } catch (e) {} }, 400); return ""; });
}
