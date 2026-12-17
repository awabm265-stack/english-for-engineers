"use strict";
/* ============================================================
   app11.js — «ENGLISH PRIME» | الاقتراحات 222–241
   (وافق أواب على بناء الكل 17 ديسمبر 2026؛ النشر مرة واحدة في النهاية)
   - طرق العرض: window.EA_ROUTES (معرّفات r11-*)، الدرج عبر r9Add
   - يعيد استخدام مساعدات app9/app10 (r9Get/r9Set/r9AllWords...) لأنه يُحمَّل بعدهما.
   - كل Supabase local-first مع بديل localStorage (part22 غير مشغَّل بعد).
   - لا درجات نطق آلية مزيّفة، لا أرقام مختلقة، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];

function r11Norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim(); }
function r11Words(s) { const n = r11Norm(s); return n ? n.split(" ") : []; }
/* نسبة الكلمات التي وصلت فعلاً + الكلمات الضائعة (قياس وضوح صادق 225) */
function r11WordOverlap(target, heard) {
  const t = r11Words(target), h = r11Words(heard);
  const bag = {}; h.forEach((w) => { bag[w] = (bag[w] || 0) + 1; });
  const lost = []; let hit = 0;
  t.forEach((w) => { if (bag[w] > 0) { bag[w]--; hit++; } else lost.push(w); });
  return { pct: t.length ? Math.round((hit / t.length) * 100) : 0, hit: hit, total: t.length, lost: lost };
}
function r11Timer(id, seconds, onDone) {
  let left = seconds;
  const el = () => document.getElementById(id);
  const tick = () => { const e = el(); if (!e) return; e.textContent = "⏱️ " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"); };
  tick();
  const iv = setInterval(() => {
    if (!el()) { clearInterval(iv); return; }
    left--; tick();
    if (left <= 0) { clearInterval(iv); if (onDone) onDone(); }
  }, 1000);
  return iv;
}
async function r11Record(maxSec) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("unsupported");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  return new Promise((resolve, reject) => {
    try {
      const chunks = []; const rec = new MediaRecorder(stream); const started = Date.now();
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        resolve({ blob: new Blob(chunks, { type: rec.mimeType || "audio/webm" }), seconds: Math.max(1, Math.round((Date.now() - started) / 1000)) });
      };
      rec.start();
      setTimeout(() => { try { rec.stop(); } catch (e) {} }, (maxSec || 60) * 1000);
      window.__r11Rec = rec;
    } catch (e) { stream.getTracks().forEach((x) => x.stop()); reject(e); }
  });
}
function r11StopRec() { try { if (window.__r11Rec) window.__r11Rec.stop(); } catch (e) {} }

/* ============================================================
   222 — خلط القواعد المتشابهة: «أي زمن هنا؟»
   بلا عنوان قاعدة قبل الإجابة؛ القرار نفسه هو التدريب.
   ============================================================ */
const R11_GRAMMAR = [
  { q: "I ___ my keys yesterday, but I found them this morning.", opts: ["lost", "have lost", "am losing"], a: 0, rule: "Past Simple", why: "«yesterday» وقت ماضٍ محدد منتهٍ → ماضٍ بسيط." },
  { q: "I ___ my keys! I can't open the door now.", opts: ["lost", "have lost", "lose"], a: 1, rule: "Present Perfect", why: "النتيجة حاضرة الآن ولا وقت محدد → حاضر تام." },
  { q: "Watch out! You ___ drop your phone.", opts: ["are going to", "dropped", "have dropped"], a: 0, rule: "going to", why: "دليل حاضر أمامك على وشك الحدوث → going to." },
  { q: "We ___ in Khartoum since 2015.", opts: ["live", "lived", "have lived"], a: 2, rule: "Present Perfect", why: "«since + نقطة بداية» وما زال مستمراً → حاضر تام." },
  { q: "She ___ to work by bus every day.", opts: ["go", "goes", "is go"], a: 1, rule: "Present Simple", why: "عادة يومية مع she → فعل + s." },
  { q: "Look! The baby ___ .", opts: ["cries", "is crying", "cry"], a: 1, rule: "Present Continuous", why: "«Look!» يحدث الآن أمامك → حاضر مستمر." },
  { q: "By the time we arrived, the meeting ___.", opts: ["started", "has started", "had started"], a: 2, rule: "Past Perfect", why: "حدث قبل حدث ماضٍ آخر → ماضٍ تام." },
  { q: "If it rains tomorrow, we ___ at home.", opts: ["stay", "will stay", "stayed"], a: 1, rule: "First Conditional", why: "شرط حقيقي مستقبلي: if + حاضر، والنتيجة will." },
  { q: "If I ___ rich, I would travel the world.", opts: ["am", "was", "were"], a: 2, rule: "Second Conditional", why: "تخيّل غير حقيقي → were مع كل الضمائر." },
  { q: "The report ___ by the team last night.", opts: ["wrote", "was written", "has write"], a: 1, rule: "Passive", why: "المفعول في المقدمة + وقت ماضٍ → was + تصريف ثالث." },
  { q: "He is taller ___ his brother.", opts: ["then", "than", "that"], a: 1, rule: "Comparative", why: "المقارنة تأخذ than لا then." },
  { q: "I have lived here ___ three years.", opts: ["since", "for", "from"], a: 1, rule: "for / since", why: "مدة (three years) → for؛ نقطة بداية → since." },
  { q: "She asked me where I ___.", opts: ["live", "lived", "lives"], a: 1, rule: "Reported Speech", why: "نقل كلام ماضٍ يرجع بالزمن خطوة للخلف." },
  { q: "You ___ smoke here. It's a hospital!", opts: ["mustn't", "don't have to", "needn't"], a: 0, rule: "mustn't", why: "منع تام → mustn't؛ أما don't have to فتعني «غير لازم»." },
  { q: "I'm used to ___ up early.", opts: ["wake", "waking", "woke"], a: 1, rule: "be used to + -ing", why: "بعد be used to يأتي فعل بـ ing." },
  { q: "The engineer ___ fixed the bug is my friend.", opts: ["which", "who", "whom"], a: 1, rule: "Relative Pronouns", why: "للعاقل الفاعل → who." },
  { q: "Neither the manager nor the team ___ ready.", opts: ["is", "are", "be"], a: 1, rule: "Agreement", why: "مع neither…nor يوافق الفعل أقرب اسم (the team → are)." },
  { q: "I wish I ___ more time yesterday.", opts: ["have", "had", "had had"], a: 2, rule: "wish + Past Perfect", why: "ندم على ماضٍ → wish + ماضٍ تام." },
  { q: "Hardly had we sat down ___ the phone rang.", opts: ["than", "when", "then"], a: 1, rule: "Hardly…when", why: "hardly/scarcely يقترنان بـ when." },
  { q: "The data ___ that users prefer the new design.", opts: ["show", "shows", "showing"], a: 1, rule: "Agreement", why: "data هنا اسم مفرد المعنى في سياق رسمي شائع → shows." },
  { q: "We need to deploy ___ Friday at the latest.", opts: ["until", "by", "since"], a: 1, rule: "by / until", why: "موعد نهائي أقصى → by؛ استمرار حتى وقت → until." },
  { q: "He denied ___ the file.", opts: ["to delete", "deleting", "delete"], a: 1, rule: "Verb Patterns", why: "deny يتبعه فعل بـ ing." },
  { q: "___ you ever worked with a remote team?", opts: ["Did", "Have", "Do"], a: 1, rule: "Present Perfect", why: "تجربة في الحياة بـ ever → Have you ever…؟" },
  { q: "The more you practice, ___ you become.", opts: ["the better", "more better", "best"], a: 0, rule: "the…the…", why: "تركيب the + مقارنة … the + مقارنة." }
];
let r11Gram = null;
function renderR11Grammar() {
  const hist = r9Get("ea11_grammar", []);
  const last = hist[hist.length - 1];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔀 أي زمن هنا؟</h2>
  <p class="muted">قواعد متشابهة مخلوطة في جلسة واحدة، <b>بلا عنوان يخبرك بالقاعدة</b> — لأن الكلام الحقيقي بلا عناوين. قرّر أنت: أي قاعدة تنطبق هنا؟</p>
  ${last ? `<p><span class="pill">آخر جلسة: ${last.got}/${last.total}</span> <span class="pill">جلسات: ${hist.length}</span></p>` : ""}
  <button class="btn green" onclick="r11GramStart()">▶️ جلسة خلط (10 أسئلة)</button>
  <div id="r11GramBox"></div></div>`;
}
function r11GramStart() {
  r11Gram = { qs: r9Shuffle(R11_GRAMMAR).slice(0, 10), i: 0, got: 0, answered: -1, byRule: {} };
  r11GramShow();
}
function r11GramShow() {
  const box = $("#r11GramBox"); if (!box) return;
  const q = r11Gram.qs[r11Gram.i];
  if (!q) {
    const weak = Object.keys(r11Gram.byRule).filter((r) => r11Gram.byRule[r].bad > 0);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🔀🎉</div>
    <p>أصبت <b>${r11Gram.got}/${r11Gram.qs.length}</b> في قرار «أي قاعدة؟»</p>
    ${weak.length ? `<p class="muted">راجع هذه القواعد: ${weak.map((r) => esc(r)).join("، ")}</p>` : `<p class="muted">قراراتك نظيفة هذه الجلسة 👏</p>`}
    <button class="btn green" onclick="r11GramStart()">جلسة أخرى</button></div>`;
    const hist = r9Get("ea11_grammar", []);
    hist.push({ date: r9Today(), got: r11Gram.got, total: r11Gram.qs.length });
    r9Set("ea11_grammar", hist.slice(-50));
    r9XpOnce("ea11_grammar_xp", 10, "grammar-mix");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r11Gram.i + 1} من ${r11Gram.qs.length} • لا عنوان قاعدة — قرّر بنفسك 🤔</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
  <div>${q.opts.map((o, j) => `<button class="opt" ${r11Gram.answered >= 0 ? "disabled" : ""} style="${r11Gram.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r11Gram.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11GramAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>
  ${r11Gram.answered >= 0 ? `<div class="accent-box"><p>${r11Gram.answered === q.a ? "✅ قرار صحيح" : "❌ الصحيحة: <b dir=\"ltr\">" + esc(q.opts[q.a]) + "</b>"} — القاعدة: <b dir="ltr">${esc(q.rule)}</b></p><p class="muted">${esc(q.why)}</p></div>
  <button class="btn green" onclick="r11Gram.i++;r11Gram.answered=-1;r11GramShow()">التالي ←</button>` : ""}
  </div>`;
}
function r11GramAnswer(j) {
  const q = r11Gram.qs[r11Gram.i];
  r11Gram.answered = j;
  const ok = j === q.a;
  if (ok) r11Gram.got++;
  r11Gram.byRule[q.rule] = r11Gram.byRule[q.rule] || { ok: 0, bad: 0 };
  r11Gram.byRule[q.rule][ok ? "ok" : "bad"]++;
  if (typeof playSound === "function") playSound(ok ? "correct" : "wrong");
  r11GramShow();
}
r9Add(2, "🔀", "r11-grammar", "أي زمن هنا؟", "قواعد مخلوطة بلا عنوان يخدعك");
EA_ROUTES["r11-grammar"] = renderR11Grammar;

/* ============================================================
   223 — عقد العادة: «بعد قهوتي أراجع 10 كلمات»
   ============================================================ */
function r11Habit() { return r9Get("ea11_habit", null); }
function r11HabitStreak(log) {
  let s = 0; let d = r9Today();
  if (!log[d]) d = r10AddDays(d, -1);
  while (log[d] && log[d] !== "missed") { s++; d = r10AddDays(d, -1); }
  return s;
}
function renderR11Habit() {
  const h = r11Habit(); const log = r9Get("ea11_habit_log", {});
  const today = log[r9Today()];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤝 عقد العادة</h2>
  <p class="muted">الساعة تُنسى، أما الموقف اليومي الثابت فيصبح هو التذكير نفسه. اكتب خطتك بصيغة: «عندما يحدث X سأفعل Y» مربوطة بعادة عندك أصلاً، مع خطة احتياطية لليوم الذي تنكسر فيه الأولى.</p>
  ${h ? `<div class="accent-box"><p>📜 <b>عقدك:</b> عندما ${esc(h.cue)}، سأ${esc(h.action)}.</p>
  <p class="muted">🛟 خطتك الاحتياطية: إذا فاتني ذلك، سأ${esc(h.backup)}.</p>
  <p><span class="pill">🔥 سلسلة العقد: ${r11HabitStreak(log)} يوم</span> ${today ? `<span class="pill">اليوم: ${today === "done" ? "✅ تمت" : today === "backup" ? "🛟 بالاحتياطية" : "❌ فاتت"}</span>` : ""}</p></div>
  <p><b>اليوم، بعد ${esc(h.cue)}:</b></p>
  <button class="btn green" onclick="r11HabitMark('done')">✅ عملتها</button>
  <button class="btn" onclick="r11HabitMark('backup')">🛟 عملت الاحتياطية</button>
  <button class="btn ghost" onclick="r11HabitMark('missed')">❌ فاتتني اليوم</button>
  <button class="btn ghost" onclick="r11HabitForm()">✏️ عدّل عقدي</button>
  <div id="r11HabitFormBox"></div>`
  : `<div id="r11HabitFormBox"></div>`}
  </div>`;
  if (!h) r11HabitForm();
}
function r11HabitForm() {
  const box = $("#r11HabitFormBox"); if (!box) return;
  const h = r11Habit() || {};
  box.innerHTML = `<div class="word-card">
  <p class="muted">أمثلة مواقف ثابتة: بعد صلاة الفجر • في المواصلات • بعد العشاء • بعد قهوتي</p>
  <label>عندما… (الموقف الثابت)<input id="r11HabitCue" placeholder="بعد صلاة الفجر" value="${esc(h.cue || "")}"></label>
  <label>سأ… (فعل صغير واضح)<input id="r11HabitAction" placeholder="أراجع 10 كلمات" value="${esc(h.action || "")}"></label>
  <label>إذا فاتني، سأ… (الاحتياطية)<input id="r11HabitBackup" placeholder="أراجع 5 كلمات قبل النوم" value="${esc(h.backup || "")}"></label>
  <button class="btn green" onclick="r11HabitSave()">📜 وقّع العقد</button></div>`;
}
function r11HabitSave() {
  const cue = ($("#r11HabitCue")?.value || "").trim();
  const action = ($("#r11HabitAction")?.value || "").trim();
  const backup = ($("#r11HabitBackup")?.value || "").trim();
  if (!cue || !action || !backup) return toast("✏️ املأ الخانات الثلاث — الاحتياطية مهمة كالأصلية");
  r9Set("ea11_habit", { cue: cue, action: action, backup: backup, since: r9Today() });
  toast("🤝 وُقّع عقدك — موقفك اليومي هو تذكيرك");
  renderR11Habit();
}
function r11HabitMark(v) {
  const log = r9Get("ea11_habit_log", {});
  log[r9Today()] = v;
  r9Set("ea11_habit_log", log);
  if (v !== "missed") r9XpOnce("ea11_habit_xp", 5, "habit-contract");
  toast(v === "done" ? "✅ عقد يُحترم!" : v === "backup" ? "🛟 الاحتياطية أنقذت اليوم" : "لا بأس — غداً موقفك الثابت يذكّرك");
  renderR11Habit();
}
r9Add(0, "🤝", "r11-habit", "عقد العادة", "موقفك اليومي الثابت هو تذكيرك");
EA_ROUTES["r11-habit"] = renderR11Habit;

/* ============================================================
   224 — «صِفها بدون ما تقولها»: الالتفاف حول الكلمة المفقودة
   ============================================================ */
let r11Circ = null;
async function renderR11Circ() {
  const res = await r2bLoadList("circumlocution_posts", "ea11_circ", "created_at");
  const rows = (res.rows || []).slice(0, 20);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌀 صِفها بدون ما تقولها</h2>
  <p class="muted">حين تغيب الكلمة في محادثة حقيقية، لا تتوقف ولا ترجع للعربي: الْتفّ حولها. صِف الكلمة في 30 ثانية دون قولها ولا كلمات قريبة منها، وصديق يخمّنها.</p>
  ${res.server ? "" : r9SqlNote("part22")}
  <button class="btn green" onclick="r11CircStart()">🎲 كلمة جديدة أصفها</button>
  <div id="r11CircBox"></div>
  <h3>🕵️ خمّن وصف صديق</h3>
  <div id="r11CircList">${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> <span class="muted">${esc(timeAgo(m.created_at))}</span></p>
    <p dir="ltr" style="text-align:left">“${esc(m.description || "")}”</p>
    <div class="input-row"><input id="r11CircGuess-${i}" dir="ltr" placeholder="The word is…" style="text-align:left">
    <button class="btn small green" onclick="r11CircCheck(${i})">خمّن</button></div>
    <div id="r11CircRes-${i}"></div></div>`).join("") : `<p class="muted">لا أوصاف بعد — صِف أول كلمة وادعُ صديقاً يخمّنها.</p>`}</div>
  </div>`;
  window.__r11CircRows = rows;
}
function r11CircStart() {
  const pool = r9AllWords().filter((w) => w.en.length >= 4 && !w.en.includes(" "));
  const w = pool[Math.floor(Math.random() * pool.length)];
  r11Circ = { w: w, stage: 0 };
  const box = $("#r11CircBox"); if (!box) return;
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمتك السرية (لا تقولها!):</p>
  <p class="quiz-q" dir="ltr">${esc(w.en)}</p>
  <p>🚫 ممنوع: <b dir="ltr">${esc(w.en)}</b> وأي كلمة من نفس العائلة</p>
  <div class="accent-box"><p class="muted">إطارات تنقذك:</p>
  <p dir="ltr" style="text-align:left">It's a kind of… • You use it to… • It's like… but… • You find it in…</p></div>
  <p id="r11CircTimer" class="pill">⏱️ 0:30</p>
  <textarea id="r11CircText" dir="ltr" rows="3" placeholder="Describe it in English…" style="text-align:left;width:100%"></textarea>
  <button class="btn ghost" onclick="r11CircSpeak()">🎙️ صِف بصوتك</button>
  <button class="btn green" onclick="r11CircSubmit()">انشر الوصف للتخمين</button>
  <div id="r11CircAfter"></div></div>`;
  r11Timer("r11CircTimer", 30, () => toast("⏱️ انتهت الـ30 ثانية — انشر وصفك كما هو"));
}
function r11CircSpeak() {
  if (typeof r9Listen !== "function") return toast("🎙️ التعرف الصوتي غير متاح هنا — اكتب وصفك");
  toast("🎙️ تحدث الآن…");
  r9Listen((t) => { const el = $("#r11CircText"); if (el) el.value = (el.value ? el.value + " " : "") + t; },
    () => toast("🎙️ لم يُلتقط الصوت — اكتب وصفك"));
}
async function r11CircSubmit() {
  const text = ($("#r11CircText")?.value || "").trim();
  if (r11Words(text).length < 5) return toast("✏️ وصفك قصير جداً — جملتان على الأقل");
  if (r11Norm(text).split(" ").includes(r11Circ.w.en.toLowerCase()))
    return toast("🚫 قلت الكلمة نفسها! الْتفّ حولها دون ذكرها");
  await r2bInsert("circumlocution_posts", "ea11_circ", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    word_en: r11Circ.w.en, description: text
  });
  r9XpOnce("ea11_circ_xp", 10, "circumlocution");
  const after = $("#r11CircAfter");
  if (after) after.innerHTML = `<div class="accent-box"><p>✅ نُشر وصفك! الآن الخطوة الأخيرة: استعمل <b dir="ltr">${esc(r11Circ.w.en)}</b> (${esc(r11Circ.w.ar)}) في جملة من عندك:</p>
  <div class="input-row"><input id="r11CircSent" dir="ltr" placeholder="My sentence…" style="text-align:left">
  <button class="btn small green" onclick="r11CircSentence()">تحقق</button></div><div id="r11CircSentRes"></div></div>`;
  toast("🌀 أحسنت الالتفاف!");
}
function r11CircSentence() {
  const s = ($("#r11CircSent")?.value || "").trim();
  const ok = r11Norm(s).split(" ").includes(r11Circ.w.en.toLowerCase()) && r11Words(s).length >= 4;
  const el = $("#r11CircSentRes");
  if (el) el.innerHTML = ok ? `<p>✅ جملة كاملة بالكلمة نفسها — أُغلقت الحلقة!</p>` : `<p class="muted">اكتب جملة كاملة فيها «${esc(r11Circ.w.en)}».</p>`;
  if (ok) r9XpOnce("ea11_circ_sent_xp", 5, "circumlocution-sentence");
}
function r11CircCheck(i) {
  const m = (window.__r11CircRows || [])[i]; if (!m) return;
  const g = r11Norm($("#r11CircGuess-" + i)?.value || "");
  const el = $("#r11CircRes-" + i);
  const ok = g === r11Norm(m.word_en);
  if (el) el.innerHTML = ok ? `<p>🎉 أصبت! الكلمة: <b dir="ltr">${esc(m.word_en)}</b></p>` : `<p class="muted">ليست هي — اقرأ الوصف مرة أخرى وخمّن.</p>`;
  if (ok) r9XpOnce("ea11_circ_guess_xp", 5, "circumlocution-guess");
}
r9Add(1, "🌀", "r11-circ", "صِفها بدون ما تقولها", "انقذ نفسك حين تغيب الكلمة");
EA_ROUTES["r11-circ"] = renderR11Circ;

/* ============================================================
   225 — اختبار «هل فُهمت؟»: صديق يكتب ما سمعه منك
   قياس وضوح صادق: كلمات وصلت فعلاً، لا درجة مختلقة.
   ============================================================ */
const R11_INTEL_PROMPTS = [
  "The server went down last night, but we fixed it in an hour.",
  "I need to finish this report before Thursday afternoon.",
  "Could you send me the file when you get a chance?",
  "We are going to deploy the new version on Sunday morning.",
  "The client asked for a small change in the design.",
  "I usually take the bus, but today I walked to work.",
  "Please check the database before you run the update.",
  "My phone battery died during the meeting yesterday."
];
async function renderR11Intel() {
  const res = await r2bLoadList("intelligibility_tests", "ea11_intel", "created_at");
  const rows = (res.rows || []).slice(0, 20);
  const prompt = R11_INTEL_PROMPTS[Math.floor(Math.random() * R11_INTEL_PROMPTS.length)];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👂 هل فُهمت؟</h2>
  <p class="muted">الهدف ليس أن تبدو ناطقاً أصلياً، بل أن <b>تصل رسالتك</b>. سجّل جملة، وصديق يسمعها دون رؤية النص ويكتب ما فهمه — فنحسب الكلمات التي وصلت فعلاً والكلمات الضائعة. لا درجة مختلقة.</p>
  ${res.server ? "" : r9SqlNote("part22")}
  <p class="muted">⚠️ صوتك يُحفظ على جهازك؛ يظهر لصديقك على نفس الجهاز، وبعد تشغيل SQL تصل بيانات الاختبار لأصدقائك.</p>
  <div class="word-card"><p class="muted">جملتك (اقرأها بصوتك الطبيعي):</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(prompt)}</p>
  <button class="btn ghost" onclick="speak('${esc(prompt.replace(/'/g, ""))}')">🔊 اسمعها أولاً</button>
  <button class="btn green" id="r11IntelBtn" onclick="r11IntelRec('${esc(prompt.replace(/'/g, "\\'"))}')">🎙️ سجّلها بصوتك</button></div>
  <h3>🎧 اختبارات تنتظر أذن صديق</h3>
  <div>${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> <span class="muted">${esc(timeAgo(m.created_at))} • ${m.seconds || "?"} ثانية</span></p>
    <button class="btn small" onclick="r11IntelPlay(${i})">▶️ اسمع (بلا نص!)</button>
    <div class="input-row"><input id="r11IntelHeard-${i}" dir="ltr" placeholder="Write exactly what you heard…" style="text-align:left">
    <button class="btn small green" onclick="r11IntelCheck(${i})">قارن</button></div>
    <div id="r11IntelRes-${i}"></div></div>`).join("") : `<p class="muted">لا اختبارات بعد — سجّل أول جملة.</p>`}</div>
  </div>`;
  window.__r11IntelRows = rows;
}
async function r11IntelRec(prompt) {
  const btn = $("#r11IntelBtn");
  if (window.__r11Rec) { r11StopRec(); return; }
  if (btn) btn.textContent = "⏹️ إيقاف وحفظ";
  toast("🎙️ يُسجَّل الآن… اقرأ الجملة");
  try {
    const r = await r11Record(30);
    window.__r11Rec = null;
    const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ("loc-" + Date.now());
    try { await idbPut("r11-intel::" + id, r.blob); } catch (e) {}
    await r2bInsert("intelligibility_tests", "ea11_intel", {
      id: id, author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
      target_text: prompt, seconds: r.seconds
    });
    r2bStatInc("rec", 1);
    r9XpOnce("ea11_intel_xp", 10, "intelligibility");
    toast("✅ حُفظ اختبارك — الآن أذن صديق تحكم");
    renderR11Intel();
  } catch (e) {
    window.__r11Rec = null;
    if (btn) btn.textContent = "🎙️ سجّلها بصوتك";
    toast("🎙️ تعذّر التسجيل — فعّل الميكروفون أو جرّب كروم");
  }
}
async function r11IntelPlay(i) {
  const m = (window.__r11IntelRows || [])[i]; if (!m) return;
  let blob = null;
  try { blob = await idbGet("r11-intel::" + m.id); } catch (e) {}
  if (!blob) return toast("⚠️ التسجيل على جهاز صاحبه بعد — اسمعه من جهازه");
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  a.onended = () => URL.revokeObjectURL(url);
  a.play().catch(() => toast("تعذّر تشغيل التسجيل"));
  r2bStatInc("listen", 1);
}
function r11IntelCheck(i) {
  const m = (window.__r11IntelRows || [])[i]; if (!m) return;
  const heard = ($("#r11IntelHeard-" + i)?.value || "").trim();
  if (!heard) return toast("✏️ اكتب ما سمعته أولاً");
  const r = r11WordOverlap(m.target_text, heard);
  const el = $("#r11IntelRes-" + i);
  if (el) el.innerHTML = `<div class="accent-box">
    <p>🎯 وصلت <b>${r.hit}/${r.total} كلمة (${r.pct}%)</b> من الرسالة</p>
    <p class="muted">النص الأصلي: <span dir="ltr">${esc(m.target_text)}</span></p>
    ${r.lost.length ? `<p>💨 كلمات ضاعت في الطريق: <b dir="ltr">${r.lost.map(esc).join(", ")}</b> — هذه أول ما يُصلَح: صوتها أو تشديدها.</p>` : `<p>🎉 رسالة كاملة بلا ضياع!</p>`}
  </div>`;
  r9XpOnce("ea11_intel_check_xp", 5, "intelligibility-check");
}
r9Add(1, "👂", "r11-intel", "هل فُهمت؟", "صديق يكتب ما سمعه منك فعلاً");
EA_ROUTES["r11-intel"] = renderR11Intel;

/* ============================================================
   226 — «ستاند أب» المهندس اليومي: 60 ثانية كل صباح
   ============================================================ */
const R11_STANDUP_PHRASES = {
  y: ["Yesterday I finished…", "Yesterday I worked on…", "Yesterday I fixed…"],
  t: ["Today I'm going to…", "Today I plan to…", "My main task today is…"],
  b: ["I'm blocked on…", "I need help with…", "No blockers today."]
};
function r11StandupStreak(log) {
  let s = 0; let d = r9Today();
  if (!log[d]) d = r10AddDays(d, -1);
  while (log[d]) { s++; d = r10AddDays(d, -1); }
  return s;
}
function renderR11Standup() {
  const log = r9Get("ea11_standup", {});
  const today = log[r9Today()] || {};
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧍 ستاند أب المهندس</h2>
  <p class="muted">كلام الشغل اليومي الأقصر والأكثر تكراراً: أمس، اليوم، والعائق — في أقل من دقيقة. القالب ثابت، فلا تخترع البنية كل مرة؛ فقط املأها عن شغلك أو دراستك الحقيقية.</p>
  <p><span class="pill">🔥 سلسلة الستاند أب: ${r11StandupStreak(log)} يوم</span> <span class="pill">أيام مسجلة: ${Object.keys(log).length}</span></p>
  ${["y", "t", "b"].map((k) => `<div class="word-card">
    <p><b>${k === "y" ? "📅 أمس" : k === "t" ? "🎯 اليوم" : "🧱 العائق"}</b></p>
    <p class="muted">${R11_STANDUP_PHRASES[k].map((p) => `<button class="btn small ghost" onclick="r11StandupFill('${k}','${esc(p.replace(/'/g, "\\'"))}')"><span dir="ltr">${esc(p)}</span></button>`).join(" ")}</p>
    <input id="r11Standup-${k}" dir="ltr" style="text-align:left;width:100%" placeholder="${esc(R11_STANDUP_PHRASES[k][0])}" value="${esc(today[k] || "")}">
  </div>`).join("")}
  <button class="btn ghost" onclick="r11StandupSpeak()">🔊 اسمع ستاند أبك</button>
  <button class="btn ghost" onclick="r11StandupVoice()">🎙️ قله بصوتك (تعرف صوتي)</button>
  <button class="btn green" onclick="r11StandupSave()">💾 احفظ ستاند أب اليوم</button>
  <button class="btn" onclick="r11StandupShare()">📣 شاركه مع الأصدقاء للتصحيح</button>
  <div id="r11StandupRes"></div></div>`;
}
function r11StandupFill(k, phrase) {
  const el = $("#r11Standup-" + k);
  if (el) { el.value = phrase.replace("…", ""); el.focus(); }
}
function r11StandupText() {
  return ["y", "t", "b"].map((k) => ($("#r11Standup-" + k)?.value || "").trim()).filter(Boolean).join(" ");
}
function r11StandupSpeak() {
  const t = r11StandupText();
  if (!t) return toast("✏️ املأ أجزاء الستاند أب أولاً");
  speak(t);
}
function r11StandupVoice() {
  if (typeof r9Listen !== "function") return toast("🎙️ التعرف الصوتي غير متاح هنا");
  toast("🎙️ قل ستاند أبك كاملاً في 60 ثانية…");
  r9Listen((t) => {
    const el = $("#r11StandupRes");
    if (el) el.innerHTML = `<div class="accent-box"><p class="muted">ما التقطه التعرف الصوتي من كلامك:</p><p dir="ltr" style="text-align:left">${esc(t)}</p><p class="muted">قارنه بما كتبته — الفرق هو ما يحتاج وضوحاً.</p></div>`;
    r2bStatInc("rec", 1);
  }, () => toast("🎙️ لم يُلتقط الصوت — جرّب مرة أخرى"));
}
function r11StandupSave() {
  const parts = { y: ($("#r11Standup-y")?.value || "").trim(), t: ($("#r11Standup-t")?.value || "").trim(), b: ($("#r11Standup-b")?.value || "").trim() };
  if (!parts.y || !parts.t || !parts.b) return toast("✏️ الستاند أب 3 أجزاء — املأها كلها (ولو: No blockers today)");
  const log = r9Get("ea11_standup", {});
  log[r9Today()] = parts;
  r9Set("ea11_standup", log);
  r9XpOnce("ea11_standup_xp", 10, "standup");
  toast("🧍 ستاند أب اليوم محفوظ — سلسلتك تكبر");
  renderR11Standup();
}
async function r11StandupShare() {
  const t = r11StandupText();
  if (r11Words(t).length < 8) return toast("✏️ أكمل ستاند أبك أولاً");
  r11StandupSave();
  await r2bInsert("moments", "ea2b_moments", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    text_en: "🧍 My standup: " + t
  });
  toast("📣 نُشر ستاند أبك — أصدقاؤك يصححونه");
}
r9Add(1, "🧍", "r11-standup", "ستاند أب المهندس", "أمس، اليوم، العائق — في دقيقة");
EA_ROUTES["r11-standup"] = renderR11Standup;

/* ============================================================
   227 — مراجعة ذكية FSRS: لكل كلمة صعوبتها وثباتها
   R = (1 + t/(9S))^-1 ؛ الفترة لهدف احتفاظ r: I = 9S(1/r − 1)
   ============================================================ */
function r11FsrsR(S, days) { return Math.pow(1 + Math.max(0, days) / (9 * Math.max(0.1, S)), -1); }
function r11FsrsInterval(S, target) { return Math.max(1, Math.round(9 * S * (1 / target - 1))); }
function r11FsrsGrade(card, grade, now) {
  /* grade: 1=Again 2=Hard 3=Good 4=Easy */
  const c = Object.assign({ S: 1, D: 5, reps: 0, lapses: 0, last: now }, card || {});
  const days = Math.max(0, (now - (c.last || now)) / 86400000);
  const R = c.reps ? r11FsrsR(c.S, days) : 1;
  if (grade === 1) {
    c.lapses++; c.D = Math.min(10, c.D + 1.2);
    c.S = Math.max(0.4, c.S * 0.35);
  } else {
    const bonus = grade === 2 ? 0.7 : grade === 3 ? 1.6 : 2.6;
    const diffFactor = (11 - c.D) / 10;
    const recallFactor = 1 + (1 - R) * 1.5;
    c.S = Math.max(0.5, c.S * (1 + bonus * diffFactor * recallFactor * 0.55));
    c.D = Math.max(1, Math.min(10, c.D + (grade === 2 ? 0.5 : grade === 4 ? -0.6 : -0.15)));
  }
  c.reps++; c.last = now;
  return c;
}
function r11FsrsData() { return r9Get("ea11_fsrs", { target: 0.9, cards: {} }); }
function r11FsrsPool() {
  let pool = [];
  try { pool = pool.concat(getHard() || [], getFavs() || []); } catch (e) {}
  const seen = new Set();
  return pool.filter((w) => w && w.en && w.ar && !seen.has(w.en.toLowerCase()) && seen.add(w.en.toLowerCase()));
}
let r11Fsrs = null;
function renderR11Fsrs() {
  const data = r11FsrsData();
  const pool = r11FsrsPool();
  const now = Date.now();
  const due = pool.filter((w) => {
    const c = data.cards[w.en.toLowerCase()];
    if (!c || !c.reps) return true;
    return r11FsrsR(c.S, (now - c.last) / 86400000) <= data.target;
  });
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧮 مراجعة FSRS الذكية</h2>
  <p class="muted">بدل 1/3/7 الثابتة: كل كلمة لها <b>صعوبة وثبات واحتمال تذكّر</b> خاص بها، وتعود إليك عندما يقترب احتمال تذكّرك من هدفك — فالكلمة السهلة لا ترجع بإيقاع الصعبة.</p>
  <p><span class="pill">كلمات في النظام: ${pool.length}</span> <span class="pill">⏰ مستحقة الآن: ${due.length}</span>
  <span class="pill">🎯 هدف الاحتفاظ: ${Math.round(data.target * 100)}%</span></p>
  <p class="muted">هدف الاحتفاظ:
  ${[0.85, 0.9, 0.95].map((t) => `<button class="btn small ${data.target === t ? "green" : "ghost"}" onclick="r11FsrsTarget(${t})">${Math.round(t * 100)}%</button>`).join(" ")}
  <span class="muted">(أعلى = مراجعات أكثر ونسيان أقل)</span></p>
  ${pool.length ? `<button class="btn green" onclick="r11FsrsStart()">▶️ جلسة FSRS (${Math.min(due.length || pool.length, 15)} كلمة)</button>` : `<p class="muted">احفظ كلمات أو أخطئ في تمرين أولاً — كلماتك المحفوظة والصعبة تدخل هذا النظام تلقائياً.</p>`}
  <div id="r11FsrsBox"></div></div>`;
}
function r11FsrsTarget(t) {
  const data = r11FsrsData(); data.target = t; r9Set("ea11_fsrs", data);
  renderR11Fsrs();
}
function r11FsrsStart() {
  const data = r11FsrsData(); const now = Date.now();
  const scored = r11FsrsPool().map((w) => {
    const c = data.cards[w.en.toLowerCase()];
    const R = (!c || !c.reps) ? 0 : r11FsrsR(c.S, (now - c.last) / 86400000);
    return { w: w, R: R };
  }).sort((a, b) => a.R - b.R);
  r11Fsrs = { list: scored.slice(0, 15), i: 0, revealed: false, done: 0 };
  r11FsrsShow();
}
function r11FsrsShow() {
  const box = $("#r11FsrsBox"); if (!box) return;
  const item = r11Fsrs.list[r11Fsrs.i];
  if (!item) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🧮🎉</div>
    <p>راجعت <b>${r11Fsrs.done}</b> كلمة بجدولة FSRS — كل واحدة ستعود في وقتها هي، لا وقت غيرها.</p>
    <button class="btn green" onclick="renderR11Fsrs()">لوحة FSRS</button></div>`;
    r9XpOnce("ea11_fsrs_xp", 10, "fsrs");
    return;
  }
  const data = r11FsrsData();
  const c = data.cards[item.w.en.toLowerCase()];
  box.innerHTML = `<div class="word-card" style="text-align:center">
  <p class="muted">كلمة ${r11Fsrs.i + 1} من ${r11Fsrs.list.length}
  ${c && c.reps ? `• احتمال تذكّرك الآن ≈ <b>${Math.round(item.R * 100)}%</b> • صعوبتها ${c.D.toFixed(1)}/10` : "• كلمة جديدة على النظام"}</p>
  <p class="quiz-q" dir="ltr">${esc(item.w.en)}</p>
  <button class="btn ghost" onclick="speak('${esc(item.w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
  ${r11Fsrs.revealed ? `<div class="accent-box"><p><b>${esc(item.w.ar)}</b>${item.w.ex ? `<br><span dir="ltr">${esc(item.w.ex)}</span>` : ""}</p></div>
  <p class="muted">كيف كان تذكّرك؟</p>
  <button class="btn" style="background:#fee2e2" onclick="r11FsrsAnswer(1)">😖 نسيتها</button>
  <button class="btn" style="background:#fef3c7" onclick="r11FsrsAnswer(2)">😐 بصعوبة</button>
  <button class="btn" style="background:#dcfce7" onclick="r11FsrsAnswer(3)">🙂 تذكّرتها</button>
  <button class="btn" style="background:#bbf7d0" onclick="r11FsrsAnswer(4)">😄 سهلة جداً</button>`
  : `<button class="btn green" onclick="r11Fsrs.revealed=true;r11FsrsShow()">👁️ أظهر المعنى</button>`}
  </div>`;
}
function r11FsrsAnswer(grade) {
  const item = r11Fsrs.list[r11Fsrs.i];
  const data = r11FsrsData();
  const key = item.w.en.toLowerCase();
  data.cards[key] = r11FsrsGrade(data.cards[key], grade, Date.now());
  r9Set("ea11_fsrs", data);
  const iv = r11FsrsInterval(data.cards[key].S, data.target);
  toast(grade === 1 ? "🔁 ستعود قريباً — لا بأس" : "⏰ موعدها التالي بعد ~" + iv + " يوم");
  r11Fsrs.done++; r11Fsrs.i++; r11Fsrs.revealed = false;
  r11FsrsShow();
}
r9Add(3, "🧮", "r11-fsrs", "مراجعة FSRS الذكية", "كل كلمة تعود في وقتها هي");
EA_ROUTES["r11-fsrs"] = renderR11Fsrs;

/* ============================================================
   228 — «مختبر تداخل العربي»
   ============================================================ */
const R11_ARABIC_LAB = [
  { id: "articles", title: "حذف a/an وإفراط the", why: "العربي عنده «ال» فقط وبلا أداة نكرة، فتسقط a/an وتزحف the إلى كل مكان.",
    items: [
      { q: "I am ___ engineer.", opts: ["a", "an", "the"], a: 1, why: "مهنة مفردة تبدأ بصوت متحرك → an." },
      { q: "___ life is hard sometimes.", opts: ["The", "A", "— (لا شيء)"], a: 2, why: "الحياة عموماً بلا أداة؛ the لشيء محدد معروف." },
      { q: "She bought ___ new phone yesterday.", opts: ["a", "the", "— (لا شيء)"], a: 0, why: "أول ذكر لشيء مفرد معدود → a." },
      { q: "___ sun rises in the east.", opts: ["A", "The", "— (لا شيء)"], a: 1, why: "شيء وحيد معروف للجميع → the." }
    ] },
  { id: "uncount", title: "informations و advices", why: "في العربي «معلومات/نصائح» جمع، لكن information وadvice في الإنجليزي لا تُجمع أبداً.",
    items: [
      { q: "I need some ___ about the course.", opts: ["informations", "information", "an information"], a: 1, why: "information لا تُجمع ولا تأخذ a." },
      { q: "He gave me two pieces of ___.", opts: ["advices", "advice", "an advice"], a: 1, why: "نعدّها بـ pieces of advice." },
      { q: "We bought new ___ for the office.", opts: ["equipments", "equipment", "an equipment"], a: 1, why: "equipment اسم لا يُعدّ." },
      { q: "___ is important in this job.", opts: ["Knowledges", "Knowledge", "A knowledge"], a: 1, why: "knowledge لا تُجمع." }
    ] },
  { id: "adjorder", title: "ترتيب الصفة", why: "العربي: «سيارة حمراء كبيرة» (الاسم ثم الصفة)؛ الإنجليزي يعكس: الصفة قبل الاسم دائماً.",
    items: [
      { q: "He drives a ___.", opts: ["car red big", "big red car", "red car big"], a: 1, why: "الحجم قبل اللون، وكلاهما قبل الاسم." },
      { q: "She has ___ hair.", opts: ["long black", "black long", "hair long black"], a: 0, why: "الطول قبل اللون قبل الاسم." },
      { q: "It was a ___ meeting.", opts: ["meeting long boring", "long boring meeting", "boring meeting long"], a: 1, why: "الصفة قبل الاسم دائماً." },
      { q: "I bought a ___ laptop.", opts: ["new powerful", "powerful new", "laptop new powerful"], a: 1, why: "الرأي/القوة قبل العمر: powerful new laptop." }
    ] },
  { id: "be", title: "حذف is/are", why: "«هو مهندس» بلا فعل في العربي، فتسقط is من جملتك الإنجليزية دون أن تشعر.",
    items: [
      { q: "My brother ___ a teacher.", opts: ["— (لا شيء)", "is", "be"], a: 1, why: "الإنجليزي يحتاج فعل be دائماً." },
      { q: "They ___ happy today.", opts: ["is", "are", "— (لا شيء)"], a: 1, why: "they تأخذ are." },
      { q: "The weather ___ hot in summer.", opts: ["— (لا شيء)", "is", "are"], a: 1, why: "the weather مفرد → is." },
      { q: "I ___ from Sudan.", opts: ["is", "am", "— (لا شيء)"], a: 1, why: "I تأخذ am." }
    ] },
  { id: "cluster", title: "istreet بدل street", why: "العربي لا يبدأ كلمة بساكنين، فتضيف صوتاً قبل street وschool دون قصد.",
    items: [
      { q: "أي نطق هو الصحيح لكلمة «شارع»؟", opts: ["istreet", "street", "sreet"], a: 1, why: "ابدأ بـ s مباشرة بلا صوت قبلها — اسمعها وكررها." },
      { q: "أي نطق هو الصحيح لكلمة «مدرسة»؟", opts: ["ischool", "school", "shool"], a: 1, why: "sk في البداية بلا همزة قبلها." },
      { q: "أي نطق هو الصحيح لكلمة «طالب»؟", opts: ["istudent", "student", "sudent"], a: 1, why: "st مباشرة — درّب فمك على البداية المزدحمة." },
      { q: "أي نطق هو الصحيح لكلمة «مشكلة»؟", opts: ["iproblem", "problem", "porblem"], a: 1, why: "pr في البداية بلا صوت زائد." }
    ] },
  { id: "andsent", title: "الجمل الطويلة الموصولة بـ and", why: "العربي يربط بـ«و» طويلاً؛ الإنجليزي المهني يفضّل جملاً أقصر ونقطة بدل and المتكررة.",
    items: [
      { q: "أي صياغة أنضج مهنياً؟", opts: ["We finished the task and we tested it and we sent it and the client was happy.", "We finished and tested the task, then sent it. The client was happy.", "And we finished and tested and sent and happy."], a: 1, why: "جملتان واضحتان خير من سلسلة and واحدة." },
      { q: "أي صياغة أنضج؟", opts: ["I woke up and I ate and I went to work and I started coding.", "I woke up, ate, and went to work, where I started coding.", "And I woke and ate and went and coded."], a: 1, why: "فواصل وربط متنوع بدل and في كل مكان." },
      { q: "أي صياغة أنضج؟", opts: ["The app is fast and it is secure and it is easy and users love it.", "The app is fast, secure, and easy to use — users love it.", "Fast and secure and easy and loved."], a: 1, why: "قائمة بفواصل ثم جملة جديدة للأثر." },
      { q: "أي صياغة أنضج؟", opts: ["He called me and he asked about the bug and I explained it and he understood.", "He called to ask about the bug. I explained it, and he understood.", "And he called and asked and explained and understood."], a: 1, why: "غرض المكالمة في جملة، والنتيجة في أخرى." }
    ] }
];
let r11Lab = null;
function renderR11Lab() {
  const done = r9Get("ea11_lab", {});
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔬 مختبر تداخل العربي</h2>
  <p class="muted">أخطاؤك لأنك عربي، لا لأنك ضعيف. كل نوع هنا سببه معروف مسبقاً من لغتك الأم — فالعلاج مباشر: افهم «ليه» ثم درّبها.</p>
  ${R11_ARABIC_LAB.map((c) => `<div class="word-card">
    <p><b>${esc(c.title)}</b> ${done[c.id] ? `<span class="pill">✅ ${done[c.id].got}/${done[c.id].total}</span>` : ""}</p>
    <p class="muted">${esc(c.why)}</p>
    <button class="btn small green" onclick="r11LabStart('${c.id}')">درّب هذا النوع</button>
  </div>`).join("")}
  <div id="r11LabBox"></div></div>`;
}
function r11LabStart(id) {
  const cat = R11_ARABIC_LAB.find((c) => c.id === id);
  r11Lab = { cat: cat, i: 0, got: 0, answered: -1 };
  r11LabShow();
  const box = $("#r11LabBox");
  if (box && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth" });
}
function r11LabShow() {
  const box = $("#r11LabBox"); if (!box) return;
  const q = r11Lab.cat.items[r11Lab.i];
  if (!q) {
    const done = r9Get("ea11_lab", {});
    done[r11Lab.cat.id] = { got: r11Lab.got, total: r11Lab.cat.items.length, date: r9Today() };
    r9Set("ea11_lab", done);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🔬✅</div>
    <p>«${esc(r11Lab.cat.title)}»: <b>${r11Lab.got}/${r11Lab.cat.items.length}</b></p>
    <button class="btn green" onclick="renderR11Lab()">عودة للمختبر</button></div>`;
    r9XpOnce("ea11_lab_xp", 10, "arabic-lab");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">${esc(r11Lab.cat.title)} • ${r11Lab.i + 1}/${r11Lab.cat.items.length}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
  <div>${q.opts.map((o, j) => `<button class="opt" ${r11Lab.answered >= 0 ? "disabled" : ""} style="${r11Lab.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r11Lab.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11LabAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>
  ${r11Lab.answered >= 0 ? `<div class="accent-box"><p>${r11Lab.answered === q.a ? "✅ صحيح" : "❌ الصحيحة: <b dir=\"ltr\">" + esc(q.opts[q.a]) + "</b>"}</p><p class="muted">${esc(q.why)}</p></div>
  <button class="btn green" onclick="r11Lab.i++;r11Lab.answered=-1;r11LabShow()">التالي ←</button>` : ""}
  </div>`;
}
function r11LabAnswer(j) {
  const q = r11Lab.cat.items[r11Lab.i];
  r11Lab.answered = j;
  if (j === q.a) r11Lab.got++;
  if (typeof playSound === "function") playSound(j === q.a ? "correct" : "wrong");
  r11LabShow();
}
r9Add(2, "🔬", "r11-lab", "مختبر تداخل العربي", "أخطاؤك لأنك عربي، لا لأنك ضعيف");
EA_ROUTES["r11-lab"] = renderR11Lab;

/* ============================================================
   229 — «كلمات خادعة» من لهجتنا
   ============================================================ */
const R11_FALSE_FRIENDS = [
  { ar: "ماركة", q: "عايز تقول: «دي ماركة معروفة» — بالإنجليزي الصحيح؟", opts: ["a famous mark", "a famous brand", "a famous sign"], a: 1, why: "«ماركة» عندنا = brand؛ أما mark فهي علامة/درجة." },
  { ar: "ليسانس", q: "«معاي ليسانس قيادة» — بالإنجليزي؟", opts: ["a driving licence", "a driving license paper", "a driving permission"], a: 0, why: "ليسانس القيادة = driving licence (بريطاني)؛ ليسانس الجامعة شيء آخر." },
  { ar: "أوكازيون", q: "المحل عامل «أوكازيون» (تخفيضات) — بالإنجليزي؟", opts: ["an occasion", "a sale", "a chance"], a: 1, why: "occasion = مناسبة؛ التخفيضات = sale." },
  { ar: "سولار", q: "«ركّبنا سولار للبيت» (طاقة شمسية) — بالإنجليزي؟", opts: ["solar panels", "a solar", "sun machine"], a: 0, why: "solar صفة (شمسي) لا اسم؛ نقول solar panels/system." },
  { ar: "كوستيم", q: "«لابس كوستيم» (بدلة) — بالإنجليزي؟", opts: ["a costume", "a suit", "a custom"], a: 1, why: "costume = زي تنكري/مسرحي؛ البدلة = suit." },
  { ar: "ستاج", q: "«عملت ستاج في شركة» (تدريب) — بالإنجليزي؟", opts: ["a stage", "an internship", "a training stage"], a: 1, why: "stage = مرحلة/مسرح؛ التدريب المهني = internship." },
  { ar: "كادر", q: "«كادر الشركة» (الطاقم) — بالإنجليزي؟", opts: ["the cadre", "the staff", "the frame"], a: 1, why: "cadre نادرة ومختلفة؛ طاقم العمل = staff." },
  { ar: "صالون", q: "«صالون الحلاقة» — بالإنجليزي؟", opts: ["a salon", "a saloon", "a living room"], a: 0, why: "salon = صالون تجميل/حلاقة؛ saloon = حانة قديمة!" },
  { ar: "بنك", q: "«قعدت على البنك» (مقعد في حديقة) — بالإنجليزي؟", opts: ["a bank", "a bench", "a chair bank"], a: 1, why: "bank = مصرف؛ المقعد الطويل = bench." },
  { ar: "جاكيت", q: "«لابس جاكيت» — بالإنجليزي الصحيح إملاءً؟", opts: ["a jaket", "a jacket", "a jakit"], a: 1, why: "jacket بحرف c قبل k." },
  { ar: "تلفزيون", q: "«شفتها في التلفزيون» — بالإنجليزي؟", opts: ["on the television", "on TV", "in the TV"], a: 1, why: "نقول on TV لا in the TV." },
  { ar: "كمبيوتر", q: "«اشتغلت على الكمبيوتر» — بالإنجليزي؟", opts: ["on the computer", "in the computer", "at computer"], a: 0, why: "on the computer للعمل عليه." },
  { ar: "موبايل", q: "في أمريكا، «موبايلي» يقولونها؟", opts: ["my mobile", "my cell phone", "my mobil"], a: 1, why: "بريطانياً mobile، أمريكياً cell phone." },
  { ar: "شيبسي", q: "«كيس شيبسي» في أمريكا؟", opts: ["a bag of chips", "a bag of crisps", "a bag of shebsy"], a: 0, why: "أمريكياً chips؛ بريطانياً crisps (وchips عندهم بطاطس مقلية)." },
  { ar: "كرت", q: "«كرت شحن» للهاتف — بالإنجليزي؟", opts: ["a charge card", "a recharge card", "a cart"], a: 1, why: "recharge/top-up card؛ أما cart فعربة تسوق." },
  { ar: "دكتور", q: "«الدكتور» بمعنى طبيب في عيادة — تناديه؟", opts: ["Doctor!", "Mr Doctor", "Hey doctor man"], a: 0, why: "Doctor وحدها أو Dr + الاسم." }
];
let r11Ff = null;
function renderR11FalseFriends() {
  const hist = r9Get("ea11_falsefriends", []);
  const last = hist[hist.length - 1];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎭 كلمات خادعة من لهجتنا</h2>
  <p class="muted">كلمات تعرفها من حياتك اليومية — ماركة، أوكازيون، سولار — لكن معناها الإنجليزي مختلف، فلا يصححها أحد لأنها <b>تبدو</b> صحيحة. اختر ما تقصده فعلاً.</p>
  ${last ? `<p><span class="pill">آخر اختبار: ${last.got}/${last.total}</span></p>` : ""}
  <button class="btn green" onclick="r11FfStart()">▶️ اختبار الخدع (10)</button>
  <div id="r11FfBox"></div></div>`;
}
function r11FfStart() {
  r11Ff = { qs: r9Shuffle(R11_FALSE_FRIENDS).slice(0, 10), i: 0, got: 0, answered: -1 };
  r11FfShow();
}
function r11FfShow() {
  const box = $("#r11FfBox"); if (!box) return;
  const q = r11Ff.qs[r11Ff.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🎭🎉</div>
    <p>نجوت من <b>${r11Ff.got}/${r11Ff.qs.length}</b> خدعة</p>
    <button class="btn green" onclick="r11FfStart()">اختبار آخر</button></div>`;
    const hist = r9Get("ea11_falsefriends", []);
    hist.push({ date: r9Today(), got: r11Ff.got, total: r11Ff.qs.length });
    r9Set("ea11_falsefriends", hist.slice(-30));
    r9XpOnce("ea11_ff_xp", 10, "false-friends");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">${r11Ff.i + 1}/${r11Ff.qs.length} • الكلمة الخادعة: <b>«${esc(q.ar)}»</b></p>
  <p class="quiz-q">${esc(q.q)}</p>
  <div>${q.opts.map((o, j) => `<button class="opt" ${r11Ff.answered >= 0 ? "disabled" : ""} style="${r11Ff.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r11Ff.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11FfAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>
  ${r11Ff.answered >= 0 ? `<div class="accent-box"><p>${r11Ff.answered === q.a ? "✅ نجوت من الخدعة" : "🎭 وقعت فيها! الصحيحة: <b dir=\"ltr\">" + esc(q.opts[q.a]) + "</b>"}</p><p class="muted">${esc(q.why)}</p></div>
  <button class="btn green" onclick="r11Ff.i++;r11Ff.answered=-1;r11FfShow()">التالي ←</button>` : ""}
  </div>`;
}
function r11FfAnswer(j) {
  const q = r11Ff.qs[r11Ff.i];
  r11Ff.answered = j;
  if (j === q.a) r11Ff.got++;
  if (typeof playSound === "function") playSound(j === q.a ? "correct" : "wrong");
  r11FfShow();
}
r9Add(2, "🎭", "r11-falsefriends", "كلمات خادعة من لهجتنا", "ماركة مش mark، سولار مش solar");
EA_ROUTES["r11-falsefriends"] = renderR11FalseFriends;

/* ============================================================
   230 — قراءة متكررة موقوتة: نفس النص 3 مرات (WCPM)
   ============================================================ */
const R11_RR_TEXTS = [
  { id: "rr1", title: "The Morning Bus", text: "Every morning, Ahmed waits for the bus near his house. The bus is often late, so he reads English words on his phone while he waits. When the bus finally comes, it is usually full of people going to work and school. Ahmed finds a seat near the window and watches the city wake up. Shops open their doors, and children walk to school with their bags. He listens to a short English lesson with his headphones. By the time he arrives at his office, he has learned five new words. Small habits like this, repeated every day, slowly change a life.",
    qs: [ { q: "What does Ahmed do while waiting?", opts: ["Sleeps", "Reads English words", "Drinks coffee"], a: 1 },
          { q: "How many new words does he learn?", opts: ["Two", "Ten", "Five"], a: 2 } ] },
  { id: "rr2", title: "A Small Bug", text: "Sara is a young engineer in a small company. One evening, a user reported a strange problem in the app. The login button worked for everyone except one person. Sara checked the code carefully, line by line. After an hour, she found the bug: a single letter was wrong in the user's email check. She fixed it, tested the app three times, and wrote a short message to the user. The next morning, her manager thanked her in front of the whole team. A small bug, found with patience, taught her more than a big success.",
    qs: [ { q: "What was wrong?", opts: ["The server was down", "One letter in an email check", "The button was missing"], a: 1 },
          { q: "How many times did she test the app?", opts: ["Once", "Twice", "Three times"], a: 2 } ] },
  { id: "rr3", title: "The Old Market", text: "In the old market, the smell of coffee and spices fills the narrow streets. Sellers call out to people passing by, offering fruit, cloth, and handmade shoes. An old man has sold tea in the same corner for forty years. He knows every customer by name and always asks about their families. Tourists take photos, but for the people of the city, this market is not a photo. It is their memory, their meeting place, and their daily bread. When the sun goes down, the lights come on, and the market becomes even more alive.",
    qs: [ { q: "How long has the old man sold tea there?", opts: ["Ten years", "Forty years", "Four years"], a: 1 },
          { q: "What happens when the sun goes down?", opts: ["The market closes", "Lights come on", "Sellers go home"], a: 1 } ] },
  { id: "rr4", title: "Learning to Swim", text: "When Omar was a child, he was afraid of deep water. At school, his friends jumped into the pool while he sat and watched. One summer, his uncle decided to teach him slowly. First, Omar learned to float. Then he learned to move his arms and legs together. Every day he stayed in the water a little longer. After two months, he swam across the whole pool without stopping. He was not the fastest swimmer, but he was no longer afraid. Courage, he learned, grows one small step at a time.",
    qs: [ { q: "What did Omar learn first?", opts: ["To dive", "To float", "To race"], a: 1 },
          { q: "How long until he crossed the pool?", opts: ["Two weeks", "Two months", "Two years"], a: 1 } ] }
];
function r11Wcpm(words, errors, seconds) {
  if (!seconds || seconds <= 0) return 0;
  return Math.max(0, Math.round(((words - errors) / seconds) * 60));
}
let r11Rr = null;
function renderR11Repeated() {
  const hist = r9Get("ea11_rr", {});
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⏱️ قراءة متكررة موقوتة</h2>
  <p class="muted">نفس النص القصير تقرأه بصوت عالٍ <b>3 مرات في الأسبوع</b> بمؤقت، وتعلّم أخطاءك — فنحسب كلماتك الصحيحة في الدقيقة. والسرعة لا تُحتسب إلا بعد سؤالَي فهم: سرعة بلا معنى لا قيمة لها.</p>
  ${R11_RR_TEXTS.map((t) => {
    const h = hist[t.id] || [];
    const best = h.length ? Math.max.apply(null, h.map((x) => x.wcpm)) : null;
    return `<div class="word-card"><p><b dir="ltr">${esc(t.title)}</b> <span class="muted">${r11Words(t.text).length} كلمة</span>
    ${h.length ? `<span class="pill">قراءات: ${h.length}</span> <span class="pill">أفضل: ${best} كلمة صحيحة/دقيقة</span>` : ""}</p>
    <button class="btn small green" onclick="r11RrStart('${t.id}')">📖 اقرأه الآن</button></div>`;
  }).join("")}
  <div id="r11RrBox"></div></div>`;
}
function r11RrStart(id) {
  const t = R11_RR_TEXTS.find((x) => x.id === id);
  r11Rr = { t: t, started: 0, errors: 0, stage: 0, qi: 0, qgot: 0, seconds: 0 };
  const box = $("#r11RrBox"); if (!box) return;
  box.innerHTML = `<div class="word-card">
  <p class="muted">اقرأ بصوت عالٍ من أول كلمة لآخر كلمة. اضغط «بدأت» ثم «انتهيت».</p>
  <p dir="ltr" style="text-align:left;font-size:18px;line-height:1.7">${esc(t.text)}</p>
  <p id="r11RrTimer" class="pill">⏱️ 0:00</p>
  <button class="btn green" id="r11RrBtn" onclick="r11RrToggle()">▶️ بدأت القراءة</button>
  <div id="r11RrAfter"></div></div>`;
  box.scrollIntoView && box.scrollIntoView({ behavior: "smooth" });
}
function r11RrToggle() {
  const btn = $("#r11RrBtn");
  if (!r11Rr.started) {
    r11Rr.started = Date.now();
    if (btn) btn.textContent = "⏹️ انتهيت";
    r11Rr.iv = setInterval(() => {
      const el = $("#r11RrTimer"); if (!el) { clearInterval(r11Rr.iv); return; }
      const s = Math.floor((Date.now() - r11Rr.started) / 1000);
      el.textContent = "⏱️ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }, 500);
    return;
  }
  clearInterval(r11Rr.iv);
  r11Rr.seconds = Math.max(5, Math.round((Date.now() - r11Rr.started) / 1000));
  if (btn) btn.disabled = true;
  const after = $("#r11RrAfter");
  if (after) after.innerHTML = `<div class="accent-box">
  <p>قرأت في <b>${r11Rr.seconds} ثانية</b>. بصدق: كم كلمة أخطأت فيها أو تخطيتها؟</p>
  <p><button class="btn small ghost" onclick="r11RrErr(-1)">−</button>
  <b id="r11RrErrN">0</b>
  <button class="btn small ghost" onclick="r11RrErr(1)">+</button> خطأ</p>
  <button class="btn green" onclick="r11RrQuiz()">لسؤالَي الفهم ←</button></div>`;
}
function r11RrErr(d) {
  r11Rr.errors = Math.max(0, Math.min(r11Words(r11Rr.t.text).length, r11Rr.errors + d));
  const el = $("#r11RrErrN"); if (el) el.textContent = r11Rr.errors;
}
function r11RrQuiz() {
  const q = r11Rr.t.qs[r11Rr.qi];
  const after = $("#r11RrAfter"); if (!after) return;
  if (!q) {
    const words = r11Words(r11Rr.t.text).length;
    const wcpm = r11Wcpm(words, r11Rr.errors, r11Rr.seconds);
    const hist = r9Get("ea11_rr", {});
    hist[r11Rr.t.id] = hist[r11Rr.t.id] || [];
    hist[r11Rr.t.id].push({ date: r9Today(), wcpm: wcpm, seconds: r11Rr.seconds, errors: r11Rr.errors, qgot: r11Rr.qgot });
    r9Set("ea11_rr", hist);
    const h = hist[r11Rr.t.id];
    after.innerHTML = `<div class="accent-box" style="text-align:center">
    <p>🏁 <b>${wcpm} كلمة صحيحة في الدقيقة</b> • فهمك: ${r11Rr.qgot}/2</p>
    <p class="muted">قراءاتك لهذا النص: ${h.map((x) => x.wcpm).join(" ← ")} — أعد قراءته بعد يومين وقارن.</p>
    <button class="btn green" onclick="renderR11Repeated()">كل النصوص</button></div>`;
    r9XpOnce("ea11_rr_xp", 10, "repeated-reading");
    return;
  }
  after.innerHTML = `<div class="accent-box"><p class="muted">سؤال فهم ${r11Rr.qi + 1}/2 — السرعة تُحتسب بالفهم</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
  ${q.opts.map((o, j) => `<button class="opt" onclick="r11RrAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>`;
}
function r11RrAnswer(j) {
  if (j === r11Rr.t.qs[r11Rr.qi].a) r11Rr.qgot++;
  r11Rr.qi++;
  r11RrQuiz();
}
r9Add(2, "⏱️", "r11-repeated", "قراءة متكررة موقوتة", "نفس النص 3 مرات وسرعتك تُقاس");
EA_ROUTES["r11-repeated"] = renderR11Repeated;

/* ============================================================
   231 — «نفس الصوت، إملاء مختلف»: homophones
   ============================================================ */
const R11_HOMOPHONES = [
  { g: "their / there / they're", trick: "their = ملكهم (فيها i مثل mine) • there = مكان (فيها here) • they're = they are", items: [
    { q: "___ house is near the school.", opts: ["Their", "There", "They're"], a: 0 },
    { q: "Put the bag over ___.", opts: ["their", "there", "they're"], a: 1 },
    { q: "___ coming to dinner tonight.", opts: ["Their", "There", "They're"], a: 2 },
    { q: "I left my keys ___ on the table.", opts: ["their", "there", "they're"], a: 1 } ] },
  { g: "to / too / two", trick: "too = أيضاً/جداً (فيها o زائدة = زيادة) • two = الرقم 2 • to = إلى/لـ", items: [
    { q: "I want to come ___.", opts: ["to", "too", "two"], a: 1 },
    { q: "She has ___ brothers.", opts: ["to", "too", "two"], a: 2 },
    { q: "We went ___ the market.", opts: ["to", "too", "two"], a: 0 },
    { q: "This bag is ___ heavy.", opts: ["to", "too", "two"], a: 1 } ] },
  { g: "your / you're", trick: "your = ملكك • you're = you are — جرّب تعويض you are: إن صحّت فهي you're", items: [
    { q: "Is this ___ phone?", opts: ["your", "you're"], a: 0 },
    { q: "___ doing great work!", opts: ["Your", "You're"], a: 1 },
    { q: "___ English is improving fast.", opts: ["Your", "You're"], a: 0 },
    { q: "I think ___ ready for the exam.", opts: ["your", "you're"], a: 1 } ] },
  { g: "hear / here", trick: "hear فيها ear (أذن) = يسمع • here = هنا (المكان)", items: [
    { q: "Can you ___ me?", opts: ["hear", "here"], a: 0 },
    { q: "Come ___ , please.", opts: ["hear", "here"], a: 1 },
    { q: "I can't ___ the teacher.", opts: ["hear", "here"], a: 0 },
    { q: "Your keys are ___ on the desk.", opts: ["hear", "here"], a: 1 } ] },
  { g: "its / it's", trick: "it's = it is دائماً • its = ملكه (بلا فاصلة مثل his)", items: [
    { q: "The cat hurt ___ leg.", opts: ["its", "it's"], a: 0 },
    { q: "___ raining outside.", opts: ["Its", "It's"], a: 1 },
    { q: "The company changed ___ logo.", opts: ["its", "it's"], a: 0 },
    { q: "___ time to deploy the update.", opts: ["Its", "It's"], a: 1 } ] }
];
let r11Homo = null;
function renderR11Homophones() {
  const hist = r9Get("ea11_homophones", []);
  const last = hist[hist.length - 1];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👯 نفس الصوت، إملاء مختلف</h2>
  <p class="muted">المدقق الإملائي لا يمسك هذه الأخطاء أبداً — كلها كلمات صحيحة الإملاء، لكن المعنى يفضحك في الإيميل وتعليقات الكود. إملاء بالمعنى لا بالسمع، مع حيلة قرار لكل مجموعة.</p>
  ${last ? `<p><span class="pill">آخر جلسة: ${last.got}/${last.total}</span></p>` : ""}
  <button class="btn green" onclick="r11HomoStart()">▶️ جلسة (10 جمل)</button>
  <div id="r11HomoBox"></div></div>`;
}
function r11HomoStart() {
  const all = [];
  R11_HOMOPHONES.forEach((g) => g.items.forEach((it) => all.push(Object.assign({ trick: g.trick, g: g.g }, it))));
  r11Homo = { qs: r9Shuffle(all).slice(0, 10), i: 0, got: 0, answered: -1 };
  r11HomoShow();
}
function r11HomoShow() {
  const box = $("#r11HomoBox"); if (!box) return;
  const q = r11Homo.qs[r11Homo.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">👯🎉</div>
    <p>أصبت <b>${r11Homo.got}/${r11Homo.qs.length}</b></p>
    <button class="btn green" onclick="r11HomoStart()">جلسة أخرى</button></div>`;
    const hist = r9Get("ea11_homophones", []);
    hist.push({ date: r9Today(), got: r11Homo.got, total: r11Homo.qs.length });
    r9Set("ea11_homophones", hist.slice(-30));
    r9XpOnce("ea11_homo_xp", 10, "homophones");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">${r11Homo.i + 1}/${r11Homo.qs.length} • المجموعة: <b dir="ltr">${esc(q.g)}</b></p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
  <div>${q.opts.map((o, j) => `<button class="opt" ${r11Homo.answered >= 0 ? "disabled" : ""} style="${r11Homo.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r11Homo.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11HomoAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>
  ${r11Homo.answered >= 0 ? `<div class="accent-box"><p>${r11Homo.answered === q.a ? "✅ صحيح" : "❌ الصحيحة: <b dir=\"ltr\">" + esc(q.opts[q.a]) + "</b>"}</p><p class="muted">💡 ${esc(q.trick)}</p></div>
  <button class="btn green" onclick="r11Homo.i++;r11Homo.answered=-1;r11HomoShow()">التالي ←</button>` : ""}
  </div>`;
}
function r11HomoAnswer(j) {
  const q = r11Homo.qs[r11Homo.i];
  r11Homo.answered = j;
  if (j === q.a) r11Homo.got++;
  if (typeof playSound === "function") playSound(j === q.a ? "correct" : "wrong");
  r11HomoShow();
}
r9Add(2, "👯", "r11-homophones", "نفس الصوت، إملاء مختلف", "their/there/they're بلا فضيحة");
EA_ROUTES["r11-homophones"] = renderR11Homophones;

/* ============================================================
   232 — قائمة «أقدر أعمل» بدليل (CEFR can-do)
   ============================================================ */
const R11_CANDO = [
  { level: "A1", items: ["أقدّم نفسي واسمي وبلدي", "أطلب قهوة أو شاياً في كافيه", "أقول الوقت واليوم والتاريخ", "أصف عائلتي بجمل بسيطة"] },
  { level: "A2", items: ["أطلب تغيير موعد اجتماع", "أصف طريقي للعمل أو الجامعة", "أتحدث عن عطلة نهاية الأسبوع الماضية", "أشتري شيئاً وأسأل عن سعره ومقاسه"] },
  { level: "B1", items: ["أقدّم نفسي في اجتماع عمل", "أشرح مشكلة تقنية بسيطة لزميلي", "أحكي قصة حدثت لي بالتفصيل", "أعبّر عن رأيي وأبرره بسببين"] },
  { level: "B2", items: ["أدافع عن قرار تقني أمام فريقي", "أتفاوض على موعد تسليم بلا رفض", "ألخّص مقالاً طويلاً في دقيقة", "أتعامل مع مكالمة دعم كاملة بالإنجليزي"] },
  { level: "C1", items: ["أقدّم عرضاً تقنياً وأجيب عن أسئلة مفاجئة", "أكتب تقريراً رسمياً بلا مساعدة", "أفهم النكات والتلميحات في اجتماع", "أشرح مشروعي لعميل غير تقني بثقة"] }
];
async function renderR11CanDo() {
  const mine = r9Get("ea11_cando", {});
  const res = await r2bLoadList("cando_evidence", "ea11_cando_server", "created_at");
  const rows = (res.rows || []).filter((m) => !me || m.author_id !== me.id).slice(0, 15);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>✅ أقدر أعمل… بدليل</h2>
  <p class="muted">لا علامة صح سهلة تخدع بها نفسك: كل مهمة تحتاج <b>دليلاً</b> — جملة كتبتها أو مهمة أنجزتها — وصديق يؤكد أن الدليل يكفي.</p>
  ${res.server ? "" : r9SqlNote("part22")}
  ${R11_CANDO.map((lv) => `<h3>مستوى ${lv.level}</h3>` + lv.items.map((item, i) => {
    const key = lv.level + "-" + i;
    const st = mine[key];
    return `<div class="word-card"><p>${st && st.status === "confirmed" ? "🏅" : st ? "📎" : "⬜"} ${esc(item)}
    ${st ? `<span class="pill">${st.status === "confirmed" ? "مؤكدة من صديق" : "دليل مرفق — بانتظار تأكيد"}</span>` : ""}</p>
    ${st ? `<p class="muted">دليلك: <span dir="ltr">${esc(st.evidence)}</span></p>` : ""}
    <div class="input-row"><input id="r11CandoEv-${key}" dir="ltr" placeholder="Your evidence in English…" style="text-align:left">
    <button class="btn small green" onclick="r11CandoSubmit('${key}','${esc(item.replace(/'/g, "\\'"))}')">أرفق دليلاً</button></div></div>`;
  }).join("")).join("")}
  <h3>👥 أدلة أصدقاء تنتظر تأكيدك</h3>
  <div>${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> يدّعي: ${esc(m.task_ar || "")}</p>
    <p class="muted">دليله: <span dir="ltr">${esc(m.evidence || "")}</span></p>
    <button class="btn small green" onclick="r11CandoConfirm(${i})">✅ الدليل يكفي — أؤكد</button>
  </div>`).join("") : `<p class="muted">لا أدلة معلّقة الآن.</p>`}</div>
  </div>`;
  window.__r11CandoRows = rows;
}
async function r11CandoSubmit(key, item) {
  const ev = ($("#r11CandoEv-" + key)?.value || "").trim();
  if (r11Words(ev).length < 4) return toast("✏️ دليلك جملة إنجليزية كاملة على الأقل");
  const mine = r9Get("ea11_cando", {});
  mine[key] = { evidence: ev, status: "evidence", date: r9Today() };
  r9Set("ea11_cando", mine);
  await r2bInsert("cando_evidence", "ea11_cando_server", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    task_key: key, task_ar: item, evidence: ev
  });
  r9XpOnce("ea11_cando_xp", 10, "can-do");
  toast("📎 أُرفق دليلك — صديق يؤكده");
  renderR11CanDo();
}
async function r11CandoConfirm(i) {
  const m = (window.__r11CandoRows || [])[i]; if (!m) return;
  await r2bInsert("cando_confirmations", "ea11_cando_conf", {
    evidence_id: m.id, confirmer_id: me ? me.id : "anon", confirmer_name: me ? me.username : "زائر"
  });
  toast("🏅 أكّدت دليل صديقك — هكذا يُبنى التقدم الحقيقي");
  r9XpOnce("ea11_cando_conf_xp", 5, "can-do-confirm");
  renderR11CanDo();
}
r9Add(0, "✅", "r11-cando", "أقدر أعمل… بدليل", "تقدم يُقاس بما تقدر تعمله فعلاً");
EA_ROUTES["r11-cando"] = renderR11CanDo;

/* ============================================================
   233 — «كم كلمة تعرف؟»: تقدير حجم المفردات بعينة
   8 نطاقات تكرار × 1000 كلمة، كلمات وهمية لكشف التخمين.
   ============================================================ */
const R11_VOCAB_BANDS = [
  [["water", "ماء", ["نار", "هواء"]], ["house", "بيت", ["سيارة", "شجرة"]], ["friend", "صديق", ["عدو", "غريب"]], ["eat", "يأكل", ["ينام", "يركض"]], ["big", "كبير", ["صغير", "سريع"]], ["school", "مدرسة", ["مستشفى", "سوق"]], ["money", "مال", ["وقت", "طعام"]], ["happy", "سعيد", ["حزين", "متعب"]], ["work", "عمل", ["لعب", "سفر"]], ["city", "مدينة", ["قرية", "نهر"]]],
  [["decide", "يقرر", ["ينسى", "يخفي"]], ["journey", "رحلة", ["وجبة", "رسالة"]], ["polite", "مهذب", ["وقح", "صامت"]], ["borrow", "يستعير", ["يسرق", "يبيع"]], ["weather", "طقس", ["موسم", "مناخ سياسي"]], ["arrive", "يصل", ["يغادر", "ينتظر"]], ["careful", "حذر", ["مهمل", "سريع"]], ["message", "رسالة", ["هدية", "صورة"]], ["quiet", "هادئ", ["صاخب", "مزدحم"]], ["remember", "يتذكر", ["ينسى", "يتخيل"]]],
  [["achieve", "يحقق", ["يفشل", "يؤجل"]], ["candidate", "مرشح", ["ناخب", "حكم"]], ["demand", "طلب/مطالبة", ["عرض", "رفض"]], ["efficient", "فعّال", ["بطيء", "مكلف"]], ["frequent", "متكرر", ["نادر", "مفاجئ"]], ["habit", "عادة", ["صدفة", "مهارة"]], ["local", "محلي", ["أجنبي", "عالمي"]], ["prevent", "يمنع", ["يسمح", "يشجع"]], ["require", "يتطلب", ["يعرض", "يرفض"]], ["traffic", "حركة مرور", ["ازدحام سكان", "طريق سريع"]]],
  [["allocate", "يخصص", ["يجمع", "يحذف"]], ["circumstance", "ظرف", ["قرار", "نتيجة"]], ["dedicate", "يكرّس", ["يهمل", "يوزع"]], ["estimate", "يقدّر", ["يؤكد", "يقيس بدقة"]], ["flexible", "مرن", ["صلب", "ثابت"]], ["generate", "يولّد", ["يستهلك", "يخزن"]], ["hierarchy", "تسلسل هرمي", ["مساواة", "فوضى"]], ["implement", "ينفّذ", ["يخطط فقط", "يلغي"]], ["justify", "يبرر", ["يعتذر", "يخفي"]], ["negotiate", "يتفاوض", ["يفرض", "يستسلم"]]],
  [["ambiguous", "غامض", ["واضح", "دقيق"]], ["coherent", "متماسك", ["مفكك", "عشوائي"]], ["diminish", "يقلّل", ["يزيد", "يثبّت"]], ["elaborate", "يفصّل/مفصّل", ["يختصر", "بسيط"]], ["feasible", "قابل للتنفيذ", ["مستحيل", "مكلف"]], ["inevitable", "حتمي", ["محتمل", "نادر"]], ["legitimate", "مشروع", ["مزيف", "مؤقت"]], ["notion", "فكرة/تصور", ["حقيقة مثبتة", "عادة"]], ["precede", "يسبق", ["يتبع", "يرافق"]], ["reluctant", "متردد/غير راغب", ["متحمس", "واثق"]]],
  [["abundant", "وفير", ["شحيح", "كافٍ بالكاد"]], ["comply", "يمتثل", ["يخالف", "يتجاهل"]], ["deviate", "ينحرف", ["يستقيم", "يثبت"]], ["explicit", "صريح", ["ضمني", "غامض"]], ["fluctuate", "يتذبذب", ["يستقر", "يرتفع فقط"]], ["inherent", "متأصل", ["مكتسب", "طارئ"]], ["manifest", "يُظهر/واضح", ["يخفي", "غامض"]], ["obscure", "غامض/مبهم", ["مشهور", "واضح"]], ["plausible", "معقول ظاهرياً", ["مؤكد", "مستحيل"]], ["scrutiny", "تدقيق", ["إهمال", "مدح"]]],
  [["alleviate", "يخفف", ["يفاقم", "يسبب"]], ["conspicuous", "بارز للعيان", ["مخفي", "عادي"]], ["discrepancy", "تباين/اختلاف", ["تطابق", "اتفاق"]], ["exacerbate", "يفاقم", ["يخفف", "يصلح"]], ["formidable", "مهيب/صعب", ["سهل", "ضعيف"]], ["impetus", "دافع/زخم", ["عائق", "نتيجة"]], ["juxtapose", "يضع جنباً لجنب للمقارنة", ["يفصل", "يخفي"]], ["meticulous", "دقيق جداً", ["مهمل", "سريع"]], ["paradox", "مفارقة", ["بديهية", "قاعدة"]], ["resilient", "مرن/صامد", ["هش", "بطيء"]]],
  [["abstruse", "عويص الفهم", ["بسيط", "شائع"]], ["circumvent", "يتحايل/يتجنب", ["يواجه", "يطيع"]], ["dichotomy", "ثنائية متقابلة", ["وحدة", "تسلسل"]], ["ephemeral", "زائل سريعاً", ["دائم", "بطيء"]], ["fortuitous", "بمحض الصدفة السعيدة", ["مخطط", "متوقع"]], ["gregarious", "اجتماعي محب للناس", ["منعزل", "خجول"]], ["hegemony", "هيمنة", ["مساواة", "تبعية"]], ["idiosyncrasy", "سمة خاصة غريبة", ["عادة عامة", "قاعدة"]], ["laconic", "موجز الكلام", ["ثرثار", "مفصّل"]], ["obfuscate", "يُعتم/يُغموض", ["يوضح", "يبسّط"]]]
];
const R11_PSEUDO = ["florn", "tasping", "merdle", "quintle", "snarp", "velmic", "dront", "paskle"];
function r11VocabEstimate(bandResults, pseudoClaimed, pseudoTotal) {
  /* bandResults: [{correct,total}] لكل نطاق 1000 كلمة */
  let est = 0;
  bandResults.forEach((b) => { if (b.total) est += (b.correct / b.total) * 1000; });
  const falseRate = pseudoTotal ? pseudoClaimed / pseudoTotal : 0;
  est = Math.max(0, Math.round(est * (1 - falseRate * 0.5)));
  const margin = Math.max(150, Math.round(est * 0.12));
  return { estimate: est, margin: margin };
}
let r11Voc = null;
function renderR11VocabSize() {
  const hist = r9Get("ea11_vocabsize", []);
  const last = hist[hist.length - 1];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📏 كم كلمة تعرف؟</h2>
  <p class="muted">40 كلمة من نطاقات تكرار متدرجة — من الشائع جداً إلى النادر — مع كلمات وهمية لكشف التخمين. النتيجة تقدير صادق بهامش خطأ لمفرداتك كلها، لا كلمات دروسنا فقط.</p>
  ${last ? `<p><span class="pill">آخر تقدير: حوالي ${last.estimate.toLocaleString("en")} كلمة ±${last.margin}</span></p>` : ""}
  <button class="btn green" onclick="r11VocStart()">▶️ ابدأ العينة (40 كلمة)</button>
  <div id="r11VocBox"></div></div>`;
}
function r11VocStart() {
  const qs = [];
  R11_VOCAB_BANDS.forEach((band, bi) => {
    r9Shuffle(band).slice(0, 4).forEach((w) => qs.push({ en: w[0], ar: w[1], wrong: w[2], band: bi, pseudo: false }));
  });
  r9Shuffle(R11_PSEUDO).slice(0, 8).forEach((p) => qs.push({ en: p, ar: null, wrong: ["معنى أول", "معنى ثانٍ"], band: -1, pseudo: true }));
  r11Voc = { qs: r9Shuffle(qs), i: 0, bands: R11_VOCAB_BANDS.map(() => ({ correct: 0, total: 0 })), pseudoClaimed: 0, pseudoTotal: 0, answered: false };
  r11VocShow();
}
function r11VocShow() {
  const box = $("#r11VocBox"); if (!box) return;
  const q = r11Voc.qs[r11Voc.i];
  if (!q) {
    const r = r11VocabEstimate(r11Voc.bands, r11Voc.pseudoClaimed, r11Voc.pseudoTotal);
    const need = Math.max(0, 3000 - r.estimate);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">📏</div>
    <p>تعرف حوالي <b>${r.estimate.toLocaleString("en")} كلمة ±${r.margin}</b></p>
    <p class="muted">${need > 0 ? "ينقصك نحو " + need.toLocaleString("en") + " كلمة للقراءة المريحة (3000+) — وكل كلمة تحفظها هنا تقرّبك." : "تجاوزت عتبة القراءة المريحة (3000+) — اقرأ كثيراً الآن! 📚"}</p>
    ${r11Voc.pseudoClaimed ? `<p class="muted">⚠️ ادّعيت معرفة ${r11Voc.pseudoClaimed} كلمة وهمية — خُصم أثر التخمين من تقديرك.</p>` : ""}
    <button class="btn green" onclick="renderR11VocabSize()">حسناً</button></div>`;
    const hist = r9Get("ea11_vocabsize", []);
    hist.push({ date: r9Today(), estimate: r.estimate, margin: r.margin });
    r9Set("ea11_vocabsize", hist.slice(-20));
    r9XpOnce("ea11_vocabsize_xp", 10, "vocab-size");
    return;
  }
  const opts = q.pseudo
    ? r9Shuffle([{ t: q.wrong[0], ok: false }, { t: q.wrong[1], ok: false }])
    : r9Shuffle([{ t: q.ar, ok: true }].concat(q.wrong.map((w) => ({ t: w, ok: false }))));
  r11Voc.opts = opts;
  box.innerHTML = `<div class="word-card" style="text-align:center">
  <p class="muted">كلمة ${r11Voc.i + 1} من ${r11Voc.qs.length} — بصدق، التخمين يضر تقديرك</p>
  <p class="quiz-q" dir="ltr">${esc(q.en)}</p>
  <div>${opts.map((o, j) => `<button class="opt" onclick="r11VocAnswer(${j})">${esc(o.t)}</button>`).join("")}
  <button class="opt" onclick="r11VocAnswer(-1)">🤷 ما بعرفها</button></div>
  </div>`;
}
function r11VocAnswer(j) {
  const q = r11Voc.qs[r11Voc.i];
  if (q.pseudo) {
    r11Voc.pseudoTotal++;
    if (j >= 0) r11Voc.pseudoClaimed++;
  } else {
    r11Voc.bands[q.band].total++;
    if (j >= 0 && r11Voc.opts[j].ok) r11Voc.bands[q.band].correct++;
  }
  r11Voc.i++;
  r11VocShow();
}
r9Add(0, "📏", "r11-vocabsize", "كم كلمة تعرف؟", "تقدير مفرداتك كلها بهامش خطأ");
EA_ROUTES["r11-vocabsize"] = renderR11VocabSize;

/* ============================================================
   234 — التنغيم يغيّر المعنى
   ملاحظة صادقة: نغمة TTS تقريبية (pitch/rate) لا صوت بشري.
   ============================================================ */
const R11_INTONE = [
  { text: "You're coming", ar: "أنت قادم" },
  { text: "We finished the task", ar: "أنهينا المهمة" },
  { text: "The meeting is today", ar: "الاجتماع اليوم" },
  { text: "You fixed the bug", ar: "أصلحت العطل" },
  { text: "She passed the exam", ar: "نجحت في الامتحان" },
  { text: "We deploy on Sunday", ar: "ننشر يوم الأحد" }
];
const R11_INTONE_KINDS = [
  { id: "statement", label: "📰 خبر مؤكد", pitch: 0.85, rate: 0.95, arrow: "➘", punct: "." },
  { id: "question", label: "❓ سؤال متردد", pitch: 1.45, rate: 0.95, arrow: "➚", punct: "?" },
  { id: "surprise", label: "😲 دهشة وحماس", pitch: 1.7, rate: 1.12, arrow: "⬆", punct: "!" }
];
function r11IntoneSpeak(text, kind) {
  const k = R11_INTONE_KINDS.find((x) => x.id === kind);
  try { speakSafe(text + k.punct, getAccent(), { rate: k.rate, pitch: k.pitch }); }
  catch (e) { speak(text + k.punct); }
}
let r11Into = null;
function renderR11Intonation() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎵 التنغيم يغيّر المعنى</h2>
  <p class="muted">نفس الجملة بثلاث نغمات: خبر، سؤال، دهشة — والنغمة وحدها تقلب المعنى بلا تغيير أي كلمة. العربي ينقل نغمة العربي للإنجليزي فيبدو سؤاله أمراً.</p>
  <p class="muted">⚠️ بصدق: نغمة الصوت الآلي هنا تقريبية (درجة صوت وسرعة) لتدريب أذنك على الاتجاه، لا بديل عن سماع بشر.</p>
  <button class="btn green" onclick="r11IntoStart()">🎧 اسمع وخمّن القصد</button>
  <button class="btn" onclick="r11IntoPractice()">🎙️ تدرّب بصوتك</button>
  <div id="r11IntoBox"></div></div>`;
}
function r11IntoStart() {
  r11Into = { qs: r9Shuffle(R11_INTONE).slice(0, 6).map((s) => ({ s: s, kind: R11_INTONE_KINDS[Math.floor(Math.random() * 3)].id })), i: 0, got: 0, answered: "" };
  r11IntoShow();
}
function r11IntoShow() {
  const box = $("#r11IntoBox"); if (!box) return;
  const q = r11Into.qs[r11Into.i];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🎵🎉</div>
    <p>ميّزت قصد المتكلم في <b>${r11Into.got}/${r11Into.qs.length}</b></p>
    <button class="btn green" onclick="r11IntoStart()">جولة أخرى</button></div>`;
    r9XpOnce("ea11_intone_xp", 10, "intonation");
    return;
  }
  box.innerHTML = `<div class="word-card" style="text-align:center">
  <p class="muted">${r11Into.i + 1}/${r11Into.qs.length} • الجملة: <b dir="ltr">${esc(q.s.text)}</b> (${esc(q.s.ar)})</p>
  <button class="btn" onclick="r11IntoneSpeak('${esc(q.s.text.replace(/'/g, "\\'"))}','${q.kind}')">🔊 اسمع النغمة</button>
  <p class="muted">ما قصد المتكلم؟</p>
  <div>${R11_INTONE_KINDS.map((k) => `<button class="opt" ${r11Into.answered ? "disabled" : ""} style="${r11Into.answered && k.id === q.kind ? "border-color:#22c55e;background:#dcfce7" : r11Into.answered === k.id ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11IntoAnswer('${k.id}')">${k.label} ${k.arrow}</button>`).join("")}</div>
  ${r11Into.answered ? `<p>${r11Into.answered === q.kind ? "✅ أذنك التقطت النغمة" : "❌ كانت: " + esc(R11_INTONE_KINDS.find((k) => k.id === q.kind).label)}</p>
  <button class="btn green" onclick="r11Into.i++;r11Into.answered='';r11IntoShow()">التالي ←</button>` : ""}
  </div>`;
}
function r11IntoAnswer(kind) {
  r11Into.answered = kind;
  if (kind === r11Into.qs[r11Into.i].kind) r11Into.got++;
  if (typeof playSound === "function") playSound(kind === r11Into.qs[r11Into.i].kind ? "correct" : "wrong");
  r11IntoShow();
}
function r11IntoPractice() {
  const s = R11_INTONE[Math.floor(Math.random() * R11_INTONE.length)];
  const k = R11_INTONE_KINDS[Math.floor(Math.random() * 3)];
  const box = $("#r11IntoBox"); if (!box) return;
  box.innerHTML = `<div class="word-card" style="text-align:center">
  <p class="muted">قُلها بنغمة: <b>${k.label}</b> <span style="font-size:28px">${k.arrow}</span></p>
  <p class="quiz-q" dir="ltr">${esc(s.text)}${k.punct}</p>
  <button class="btn ghost" onclick="r11IntoneSpeak('${esc(s.text.replace(/'/g, "\\'"))}','${k.id}')">🔊 اسمع النموذج</button>
  <button class="btn green" onclick="r11IntoRecord('${esc(s.text.replace(/'/g, "\\'"))}')">🎙️ سجّل صوتك وقارن</button>
  <div id="r11IntoRecRes"></div>
  <button class="btn ghost" onclick="r11IntoPractice()">🎲 جملة ونغمة أخرى</button></div>`;
}
function r11IntoRecord(text) {
  if (typeof r9Listen !== "function") return toast("🎙️ التعرف الصوتي غير متاح — سجّل بهاتفك وقارن بنفسك");
  toast("🎙️ قُل الجملة بالنغمة المطلوبة…");
  r9Listen((t) => {
    const r = r11WordOverlap(text, t);
    const el = $("#r11IntoRecRes");
    if (el) el.innerHTML = `<div class="accent-box"><p>سمعك التعرف الصوتي: <span dir="ltr">${esc(t)}</span></p>
    <p class="muted">كلماتك وصلت ${r.pct}% — أما النغمة نفسها فاحكم عليها بأذنك: هل صعد صوتك أم نزل كما في السهم؟ لا درجة آلية هنا بصدق.</p></div>`;
    r2bStatInc("rec", 1);
  }, () => toast("🎙️ لم يُلتقط الصوت — جرّب مرة أخرى"));
}
r9Add(1, "🎵", "r11-intonation", "التنغيم يغيّر المعنى", "خبر ولا سؤال ولا دهشة؟");
EA_ROUTES["r11-intonation"] = renderR11Intonation;

/* ============================================================
   235 — «الكلمات اللي عدّيتها»: ما تخطيته في القراءة
   ============================================================ */
const R11_SKIP_TEXTS = [
  { id: "sk1", title: "The Night Shift", text: "Working at night is difficult for many people. The body wants to sleep, but the job needs attention. Nurses, guards, and engineers keep the city running while others rest. They drink coffee, walk around, and talk to stay awake. In the morning, they go home against the traffic, eat breakfast, and close the curtains. Their day is upside down, yet their work is essential. Without them, hospitals and networks would stop every night." },
  { id: "sk2", title: "A Letter Home", text: "Dear mother, I arrived safely in the new city. My room is small but clean, and the university is near. I miss your cooking and the sound of our street in the evening. Classes start next week, and I already met two students from Sudan. Do not worry about me. I study hard, I eat well, and I pray for you every day. When I finish my degree, I will come home and make you proud. Your son, with love." }
];
let r11Skip = null;
function renderR11Skipped() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⏭️ الكلمات اللي عدّيتها</h2>
  <p class="muted">أخطر كلمات هي التي تخطيتها ظناً أنك فهمتها. اقرأ النص واضغط أي كلمة لا تعرفها لترى معناها — وفي النهاية نجمع لك الكلمات التي <b>مررت عليها بلا ضغط</b> لتقرر: أعرفها، احفظها، أو اتركها. بلا مقاطعة أثناء القراءة.</p>
  ${R11_SKIP_TEXTS.map((t) => `<div class="word-card"><p><b dir="ltr">${esc(t.title)}</b> <span class="muted">${r11Words(t.text).length} كلمة</span></p>
  <button class="btn small green" onclick="r11SkipStart('${t.id}')">📖 اقرأه</button></div>`).join("")}
  <div id="r11SkipBox"></div></div>`;
}
function r11SkipStart(id) {
  const t = R11_SKIP_TEXTS.find((x) => x.id === id);
  const dict = (typeof r9Dict === "function") ? r9Dict() : {};
  r11Skip = { t: t, tapped: {}, dict: dict };
  const box = $("#r11SkipBox"); if (!box) return;
  const html = t.text.split(/(\s+)/).map((tok) => {
    const clean = r11Norm(tok);
    if (!clean || clean.includes(" ")) return esc(tok);
    return `<span dir="ltr" style="cursor:pointer;border-bottom:1px dotted #94a3b8" onclick="r11SkipTap('${esc(clean)}',this)">${esc(tok)}</span>`;
  }).join("");
  box.innerHTML = `<div class="word-card">
  <p dir="ltr" style="text-align:left;font-size:18px;line-height:1.9">${html}</p>
  <div id="r11SkipMean" class="accent-box"><p class="muted">اضغط كلمة لترى معناها — أو أكمل القراءة وعدِّها، وسنجمعها لك في النهاية.</p></div>
  <button class="btn green" onclick="r11SkipFinish()">🏁 انتهيت من القراءة</button>
  <div id="r11SkipAfter"></div></div>`;
  box.scrollIntoView && box.scrollIntoView({ behavior: "smooth" });
}
function r11SkipTap(word, el) {
  r11Skip.tapped[word] = true;
  if (el) el.style.background = "#fef3c7";
  const w = r11Skip.dict[word];
  const box = $("#r11SkipMean");
  if (box) box.innerHTML = w
    ? `<p><b dir="ltr">${esc(w.en)}</b> — ${esc(w.ar)} <button class="btn small ghost" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊</button>
       <button class="btn small green" onclick="r9SaveWord({en:'${esc(w.en.replace(/'/g, "\\'"))}',ar:'${esc(w.ar.replace(/'/g, "\\'"))}'})">⭐ احفظها</button></p>`
    : `<p><b dir="ltr">${esc(word)}</b> — ليست في قاموس دروسنا بعد؛ اسمعها وخمّن من السياق <button class="btn small ghost" onclick="speak('${esc(word)}')">🔊</button></p>`;
}
function r11SkipFinish() {
  const known = new Set();
  try { (getFavs() || []).forEach((w) => known.add(w.en.toLowerCase())); } catch (e) {}
  const stop = new Set("the a an and or but of to in on at for with is are was were be been it its this that i you he she we they my his her our their me him them us not do does did have has had will would can could".split(" "));
  const skipped = [];
  const seen = new Set();
  r11Words(r11Skip.t.text).forEach((w) => {
    if (w.length < 4 || stop.has(w) || seen.has(w)) return;
    seen.add(w);
    if (!r11Skip.tapped[w] && !known.has(w) && r11Skip.dict[w]) skipped.push(r11Skip.dict[w]);
  });
  const after = $("#r11SkipAfter"); if (!after) return;
  if (!skipped.length) {
    after.innerHTML = `<div class="accent-box"><p>🎉 لا كلمات متخطاة مجهولة — قراءتك واعية!</p></div>`;
    r9XpOnce("ea11_skip_xp", 10, "skipped-words");
    return;
  }
  after.innerHTML = `<div class="accent-box"><p>⏭️ عدّيت <b>${skipped.length} كلمة</b> بلا ضغط. راجع قرارك مرة واحدة:</p>
  ${skipped.slice(0, 15).map((w, i) => `<div class="word-card" id="r11SkipRow-${i}">
    <p><b dir="ltr">${esc(w.en)}</b> <button class="btn small ghost" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊</button>
    <span class="muted" id="r11SkipMean-${i}" style="display:none">— ${esc(w.ar)}</span></p>
    <button class="btn small" onclick="document.getElementById('r11SkipMean-${i}').style.display='inline'">👁️ أظهر المعنى</button>
    <button class="btn small green" onclick="r9SaveWord({en:'${esc(w.en.replace(/'/g, "\\'"))}',ar:'${esc(w.ar.replace(/'/g, "\\'"))}'});document.getElementById('r11SkipRow-${i}').style.opacity=.5">⭐ احفظها للمراجعة</button>
    <button class="btn small ghost" onclick="document.getElementById('r11SkipRow-${i}').style.opacity=.5">✅ أعرفها / اتركها</button>
  </div>`).join("")}</div>`;
  r9XpOnce("ea11_skip_xp", 10, "skipped-words");
}
r9Add(2, "⏭️", "r11-skipped", "الكلمات اللي عدّيتها", "ما تخطيته ظناً أنك فهمته");
EA_ROUTES["r11-skipped"] = renderR11Skipped;

/* ============================================================
   236 — «وصّل الرسالة»: وساطة لشخص ثالث
   ============================================================ */
const R11_MEDIATION = [
  { id: "m1", from: "العميل (بالعربي)", msg: "قول للفريق: الموقع بطيء من أمس، والزبائن بيشتكوا. عايزين إصلاح قبل نهاية الأسبوع، ولو في تكلفة إضافية يبلغونا قبل ما يشتغلوا.",
    points: ["الموقع بطيء منذ أمس والزبائن يشتكون", "الإصلاح قبل نهاية الأسبوع", "إبلاغ العميل بأي تكلفة إضافية قبل البدء"],
    qs: [ { q: "What is the problem?", opts: ["The site is slow", "The site is expensive", "The site is closed"], a: 0 },
          { q: "When must it be fixed?", opts: ["Today", "Before the weekend", "Next month"], a: 1 } ] },
  { id: "m2", from: "Your manager (in English)", msg: "Please tell the client that the new feature is ready for testing. We need their feedback by Tuesday, and the final release is planned for the following Monday if everything goes well.",
    points: ["الميزة الجديدة جاهزة للاختبار", "نحتاج ملاحظات العميل بحلول الثلاثاء", "الإطلاق النهائي الاثنين التالي إن سار كل شيء جيداً"],
    qs: [ { q: "What is ready?", opts: ["The final release", "A new feature for testing", "A new contract"], a: 1 },
          { q: "When is feedback needed?", opts: ["By Tuesday", "Next Monday", "Today"], a: 0 } ] },
  { id: "m3", from: "زميلك (بالعربي)", msg: "أنا مسافر بكرة ثلاثة أيام. لو حصل عطل في السيرفر، كلم أحمد أولاً، ولو ما رد، أعد تشغيل الخدمة من لوحة التحكم. كلمة السر عند المدير.",
    points: ["الزميل مسافر غداً لثلاثة أيام", "عند عطل السيرفر: أحمد أولاً", "إن لم يرد: إعادة تشغيل الخدمة، وكلمة السر عند المدير"],
    qs: [ { q: "How long is he travelling?", opts: ["One day", "Three days", "A week"], a: 1 },
          { q: "Who do you call first if the server fails?", opts: ["The manager", "Ahmed", "The client"], a: 1 } ] }
];
let r11Med = null;
async function renderR11Mediation() {
  const res = await r2bLoadList("mediation_relays", "ea11_mediation", "created_at");
  const rows = (res.rows || []).slice(0, 15);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📨 وصّل الرسالة</h2>
  <p class="muted">مهارة شغل حقيقية: تنقل كلام العميل للفريق وكلام الفريق للعميل — لا ترجمة حرفية، بل أهم النقاط فقط. إسقاط نقطة واحدة في النقل يكلّف أكثر من خطأ قواعد.</p>
  ${res.server ? "" : r9SqlNote("part22")}
  ${R11_MEDIATION.map((m) => `<div class="word-card"><p><b>رسالة من: ${esc(m.from)}</b></p>
  <button class="btn small green" onclick="r11MedStart('${m.id}')">📨 وصّلها بالإنجليزي</button></div>`).join("")}
  <div id="r11MedBox"></div>
  <h3>📬 رسائل وصلتك: هل وصل المعنى؟</h3>
  <div>${rows.length ? rows.map((m, i) => `<div class="word-card">
    <p><b>${esc(m.author_name || "صديق")}</b> <span class="muted">${esc(timeAgo(m.created_at))}</span></p>
    <p dir="ltr" style="text-align:left">“${esc(m.relay_text || "")}”</p>
    <button class="btn small" onclick="r11MedAnswer(${i})">❓ أجب عن سؤالَي التحقق</button>
    <div id="r11MedQ-${i}"></div></div>`).join("") : `<p class="muted">لا رسائل موصّلة بعد.</p>`}</div>
  </div>`;
  window.__r11MedRows = rows;
}
function r11MedStart(id) {
  const m = R11_MEDIATION.find((x) => x.id === id);
  r11Med = { m: m, checked: {} };
  const box = $("#r11MedBox"); if (!box) return;
  box.innerHTML = `<div class="word-card">
  <p class="muted">الرسالة الأصلية من ${esc(m.from)}:</p>
  <div class="accent-box"><p>${esc(m.msg)}</p></div>
  <p>وصّل مضمونها بالإنجليزي بصوتك أو كتابة — أهم النقاط فقط:</p>
  <textarea id="r11MedText" dir="ltr" rows="3" placeholder="The client says that…" style="text-align:left;width:100%"></textarea>
  <button class="btn ghost" onclick="r11MedVoice()">🎙️ وصّلها بصوتك</button>
  <p class="muted">قبل الإرسال، راجع نفسك: هل نقلت كل نقطة؟</p>
  ${m.points.map((p, i) => `<label style="display:block"><input type="checkbox" onchange="r11Med.checked[${i}]=this.checked"> ${esc(p)}</label>`).join("")}
  <button class="btn green" onclick="r11MedSend()">📨 أرسل الرسالة الموصّلة</button></div>`;
  box.scrollIntoView && box.scrollIntoView({ behavior: "smooth" });
}
function r11MedVoice() {
  if (typeof r9Listen !== "function") return toast("🎙️ التعرف الصوتي غير متاح — اكتبها");
  toast("🎙️ وصّل الرسالة بصوتك…");
  r9Listen((t) => { const el = $("#r11MedText"); if (el) el.value = (el.value ? el.value + " " : "") + t; },
    () => toast("🎙️ لم يُلتقط الصوت — اكتبها"));
}
async function r11MedSend() {
  const text = ($("#r11MedText")?.value || "").trim();
  if (r11Words(text).length < 8) return toast("✏️ رسالتك قصيرة جداً — انقل النقاط كلها");
  const missed = r11Med.m.points.filter((p, i) => !r11Med.checked[i]);
  if (missed.length) return toast("⚠️ راجع قائمة النقاط: بقي " + missed.length + " بلا تأكيد");
  await r2bInsert("mediation_relays", "ea11_mediation", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    message_id: r11Med.m.id, relay_text: text
  });
  r9XpOnce("ea11_mediation_xp", 10, "mediation");
  toast("📨 وُصّلت الرسالة — المستقبِل يتحقق بسؤالين");
  renderR11Mediation();
}
function r11MedAnswer(i) {
  const m = (window.__r11MedRows || [])[i]; if (!m) return;
  const src = R11_MEDIATION.find((x) => x.id === m.message_id);
  const el = $("#r11MedQ-" + i); if (!el || !src) return;
  el.innerHTML = src.qs.map((q, qi) => `<div class="accent-box">
    <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
    ${q.opts.map((o, j) => `<button class="opt" onclick="r11MedCheck(${i},${qi},${j},this)"><span dir="ltr">${esc(o)}</span></button>`).join("")}
  </div>`).join("");
}
function r11MedCheck(i, qi, j, btn) {
  const m = (window.__r11MedRows || [])[i];
  const src = R11_MEDIATION.find((x) => x.id === m.message_id);
  const ok = j === src.qs[qi].a;
  if (btn) btn.style.cssText = ok ? "border-color:#22c55e;background:#dcfce7" : "border-color:#ef4444;background:#fee2e2";
  toast(ok ? "✅ الرسالة وصلت في هذه النقطة" : "❌ هذه النقطة ضاعت في النقل — أخبر الموصِّل");
  if (ok) r9XpOnce("ea11_mediation_q_xp", 5, "mediation-check");
}
r9Add(4, "📨", "r11-mediation", "وصّل الرسالة", "انقل المعنى لشخص ثالث بلا إسقاط");
EA_ROUTES["r11-mediation"] = renderR11Mediation;

/* ============================================================
   237 — «احكها أسرع»: 4 ثم 3 ثم دقيقتان (4/3/2)
   ============================================================ */
const R11_432_TOPICS = [
  "احكِ عن يومك أمس من الصباح للمساء",
  "لخّص مشروعاً عملت عليه: المشكلة، الحل، النتيجة",
  "احكِ قصة تعلّمك شيئاً صعباً",
  "صِف مدينتك لزائر لم يرها أبداً",
  "احكِ عن رحلة أو سفرية لا تنساها"
];
let r11T432 = null;
function renderR11Talk432() {
  const hist = r9Get("ea11_432", []);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🏃 احكها أسرع</h2>
  <p class="muted">نفس الحكاية ثلاث مرات: في <b>4 دقائق، ثم 3، ثم دقيقتين</b>. الوقت يضيق فيجبرك تستدعي نفس الكلمات أسرع كل مرة — فتتحول المعرفة البطيئة إلى كلام جاهز بلا ترجمة في رأسك.</p>
  ${hist.length ? `<p><span class="pill">جلسات 4/3/2: ${hist.length}</span></p>` : ""}
  <button class="btn green" onclick="r11T432Start()">🎲 موضوع جديد وابدأ</button>
  <div id="r11T432Box"></div></div>`;
}
function r11T432Start() {
  const topic = R11_432_TOPICS[Math.floor(Math.random() * R11_432_TOPICS.length)];
  r11T432 = { topic: topic, round: 0, rounds: [], started: 0 };
  r11T432Show();
}
function r11T432Show() {
  const box = $("#r11T432Box"); if (!box) return;
  const limits = [240, 180, 120];
  if (r11T432.round >= 3) {
    const r = r11T432.rounds;
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🏃🎉</div>
    <p>حكيتها ثلاث مرات: ${r.map((x, i) => `الجولة ${i + 1}: ${x.words} كلمة في ${x.seconds} ثانية (${x.wpm}/دقيقة)`).join(" • ")}</p>
    <p class="muted">لاحظ: نفس المعنى، كلمات أسرع استدعاءً. هذه هي الطلاقة تُبنى.</p>
    <button class="btn green" onclick="r11T432Start()">موضوع آخر</button></div>`;
    const hist = r9Get("ea11_432", []);
    hist.push({ date: r9Today(), topic: r11T432.topic, rounds: r });
    r9Set("ea11_432", hist.slice(-20));
    r9XpOnce("ea11_432_xp", 15, "talk-432");
    return;
  }
  box.innerHTML = `<div class="word-card" style="text-align:center">
  <p class="muted">الموضوع: <b>${esc(r11T432.topic)}</b></p>
  <p>الجولة ${r11T432.round + 1} من 3 — عندك <b>${limits[r11T432.round] / 60} دقائق</b> ${r11T432.round ? "(نفس الحكاية، أسرع!)" : ""}</p>
  <p id="r11T432Timer" class="pill">⏱️ ${limits[r11T432.round] / 60}:00</p>
  <textarea id="r11T432Text" dir="ltr" rows="4" placeholder="Speak or write your story in English…" style="text-align:left;width:100%"></textarea>
  <button class="btn ghost" onclick="r11T432Voice()">🎙️ احكِ بصوتك</button>
  <button class="btn green" id="r11T432Btn" onclick="r11T432Toggle()">▶️ ابدأ الجولة</button>
  </div>`;
}
function r11T432Voice() {
  if (typeof r9Listen !== "function") return toast("🎙️ التعرف الصوتي غير متاح — اكتب حكايتك");
  toast("🎙️ احكِ الآن…");
  r9Listen((t) => { const el = $("#r11T432Text"); if (el) el.value = (el.value ? el.value + " " : "") + t; r2bStatInc("rec", 1); },
    () => toast("🎙️ لم يُلتقط الصوت — أكمل كتابة"));
}
function r11T432Toggle() {
  const limits = [240, 180, 120];
  const btn = $("#r11T432Btn");
  if (!r11T432.started) {
    r11T432.started = Date.now();
    if (btn) btn.textContent = "⏹️ أنهيت الحكاية";
    r11Timer("r11T432Timer", limits[r11T432.round], () => toast("⏱️ انتهى وقت الجولة — أنهِ جملتك واضغط الإنهاء"));
    return;
  }
  const seconds = Math.max(10, Math.round((Date.now() - r11T432.started) / 1000));
  const text = ($("#r11T432Text")?.value || "").trim();
  const words = r11Words(text).length;
  if (words < 20) return toast("✏️ حكايتك قصيرة جداً — 20 كلمة على الأقل في الجولة");
  r11T432.rounds.push({ words: words, seconds: seconds, wpm: Math.round((words / seconds) * 60) });
  r11T432.round++; r11T432.started = 0;
  toast("✅ جولة تمت — " + words + " كلمة");
  r11T432Show();
}
r9Add(1, "🏃", "r11-talk432", "احكها أسرع", "نفس القصة في 4 ثم 3 ثم دقيقتين");
EA_ROUTES["r11-talk432"] = renderR11Talk432;

/* ============================================================
   238 — «سكريبتاتي الجاهزة»
   ============================================================ */
const R11_SCRIPT_TEMPLATES = [
  { title: "أعرّف بنفسي", lines: ["Hello, my name is … and I am from Sudan.", "I study information technology at university.", "I am interested in software and data.", "In my free time, I learn English every day.", "It is nice to meet you."] },
  { title: "أشرح سبب تأخير", lines: ["I am sorry for the delay.", "We found an unexpected problem in the system.", "We fixed the main issue yesterday.", "Now we are testing everything carefully.", "The new delivery date is Thursday."] },
  { title: "أطلب مساعدة", lines: ["Excuse me, could you help me, please?", "I am trying to finish this task.", "I tried two solutions, but they did not work.", "Could you show me the right way?", "Thank you very much for your time."] }
];
function renderR11Scripts() {
  const scripts = r9Get("ea11_scripts", []);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📜 سكريبتاتي الجاهزة</h2>
  <p class="muted">أغلب كلامك الحقيقي يدور حول مواضيع قليلة تتكرر. اكتب سكريبتاً من 5 جمل لكل موقف، صحّحه مع الأصدقاء، وتدرّب عليه حتى يخرج تلقائياً — مع نسخ محفوظة بتاريخها لترى تطوره.</p>
  <div class="word-card"><p><b>سكريبت جديد</b></p>
  <input id="r11ScriptTitle" placeholder="الموقف: أعرّف بمشروعي…" style="width:100%">
  ${[0, 1, 2, 3, 4].map((i) => `<input id="r11ScriptLine-${i}" dir="ltr" placeholder="Sentence ${i + 1}…" style="text-align:left;width:100%;margin-top:4px">`).join("")}
  <button class="btn green" onclick="r11ScriptSave(-1)">💾 احفظ السكريبت</button>
  <p class="muted">أو ابدأ من قالب: ${R11_SCRIPT_TEMPLATES.map((t, i) => `<button class="btn small ghost" onclick="r11ScriptTemplate(${i})">${esc(t.title)}</button>`).join(" ")}</p></div>
  <div id="r11ScriptList">${scripts.length ? scripts.map((s, i) => `<div class="word-card">
    <p><b>${esc(s.title)}</b> <span class="muted">نسخ: ${s.versions.length} • آخر تحديث ${esc(s.versions[s.versions.length - 1].date)}</span></p>
    <ol dir="ltr" style="text-align:left">${s.versions[s.versions.length - 1].lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>
    <button class="btn small" onclick="speak('${esc(s.versions[s.versions.length - 1].lines.join(" ").replace(/'/g, ""))}')">🔊 اسمعه</button>
    <button class="btn small green" onclick="r11ScriptPractice(${i})">🎙️ تدرّب سطراً سطراً</button>
    <button class="btn small ghost" onclick="r11ScriptEdit(${i})">✏️ نسخة جديدة</button>
    <button class="btn small ghost" onclick="r11ScriptShare(${i})">📣 صحّحوه لي</button>
    <div id="r11ScriptBox-${i}"></div></div>`).join("") : `<p class="muted">لا سكريبتات بعد — ابدأ بقالب أو اكتب موقفك الأول.</p>`}</div>
  </div>`;
}
function r11ScriptTemplate(i) {
  const t = R11_SCRIPT_TEMPLATES[i];
  const title = $("#r11ScriptTitle"); if (title) title.value = t.title;
  t.lines.forEach((l, j) => { const el = $("#r11ScriptLine-" + j); if (el) el.value = l; });
  toast("📜 عدّل القالب ليصبح سكريبتك أنت");
}
function r11ScriptSave(idx) {
  const title = ($("#r11ScriptTitle")?.value || "").trim();
  const lines = [0, 1, 2, 3, 4].map((i) => ($("#r11ScriptLine-" + i)?.value || "").trim()).filter(Boolean);
  if (!title || lines.length < 3) return toast("✏️ عنوان و3 جمل على الأقل");
  const scripts = r9Get("ea11_scripts", []);
  if (idx >= 0 && scripts[idx]) scripts[idx].versions.push({ date: r9Today(), lines: lines });
  else scripts.push({ title: title, versions: [{ date: r9Today(), lines: lines }] });
  r9Set("ea11_scripts", scripts);
  r9XpOnce("ea11_scripts_xp", 10, "scripts");
  toast("📜 حُفظ سكريبتك");
  renderR11Scripts();
}
function r11ScriptEdit(i) {
  const s = r9Get("ea11_scripts", [])[i]; if (!s) return;
  const title = $("#r11ScriptTitle"); if (title) title.value = s.title;
  const lines = s.versions[s.versions.length - 1].lines;
  [0, 1, 2, 3, 4].forEach((j) => { const el = $("#r11ScriptLine-" + j); if (el) el.value = lines[j] || ""; });
  toast("✏️ عدّل ثم احفظ — ستُحفظ كنسخة جديدة بتاريخها (القديمة تبقى)");
  window.scrollTo(0, 0);
}
let r11ScriptP = null;
function r11ScriptPractice(i) {
  const s = r9Get("ea11_scripts", [])[i]; if (!s) return;
  r11ScriptP = { i: i, line: 0, lines: s.versions[s.versions.length - 1].lines, shown: false };
  r11ScriptPracticeShow();
}
function r11ScriptPracticeShow() {
  const box = $("#r11ScriptBox-" + r11ScriptP.i); if (!box) return;
  const line = r11ScriptP.lines[r11ScriptP.line];
  if (!line) {
    box.innerHTML = `<div class="accent-box"><p>🎉 قلت سكريبتك كاملاً — كرره غداً حتى يخرج بلا تفكير.</p></div>`;
    r9XpOnce("ea11_script_practice_xp", 10, "script-practice");
    return;
  }
  box.innerHTML = `<div class="accent-box">
  <p class="muted">سطر ${r11ScriptP.line + 1}/${r11ScriptP.lines.length} — قله من ذاكرتك أولاً، ثم اكشفه:</p>
  ${r11ScriptP.shown ? `<p dir="ltr" style="text-align:left"><b>${esc(line)}</b></p>
  <button class="btn small ghost" onclick="speak('${esc(line.replace(/'/g, ""))}')">🔊 اسمعه</button>
  <button class="btn small green" onclick="r11ScriptP.line++;r11ScriptP.shown=false;r11ScriptPracticeShow()">السطر التالي ←</button>`
  : `<button class="btn small green" onclick="r11ScriptP.shown=true;r11ScriptPracticeShow()">👁️ اكشف السطر</button>`}
  </div>`;
}
async function r11ScriptShare(i) {
  const s = r9Get("ea11_scripts", [])[i]; if (!s) return;
  await r2bInsert("moments", "ea2b_moments", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    text_en: "📜 My script (" + s.title + "): " + s.versions[s.versions.length - 1].lines.join(" ")
  });
  toast("📣 نُشر سكريبتك — أصدقاؤك يصححونه");
}
r9Add(1, "📜", "r11-scripts", "سكريبتاتي الجاهزة", "5 جمل محفوظة لمواقفك المتكررة");
EA_ROUTES["r11-scripts"] = renderR11Scripts;

/* ============================================================
   239 — «شوف الكلمة في 10 سطور»: كونكوردانس
   ============================================================ */
const R11_CONCORDANCE = {
  fix: { ar: "يصلح", lines: ["We need to fix this bug today.", "Can you fix the login page?", "He fixed the server last night.", "The team is fixing the payment issue.", "Please fix your code before Friday.", "She fixed the problem in one hour.", "We must fix the database first.", "They fixed three bugs this week.", "I will fix it after the meeting.", "Fix the error and test again."],
    quiz: { q: "We need to ___ the bug before release.", opts: ["fix", "make fix", "do fix"], a: 0, why: "fix فعل مباشر: fix + الشيء، بلا make/do." } },
  deploy: { ar: "ينشر (نسخة)", lines: ["We deploy every Sunday morning.", "Deploy the update to production.", "She deployed the new version yesterday.", "The team is deploying the fix now.", "Do not deploy on Friday night.", "He deploys code after testing.", "We will deploy when tests pass.", "They deployed to all servers.", "Deploy carefully and watch the logs.", "I deployed my first app last year."],
    quiz: { q: "We ___ the new version last night.", opts: ["deployed", "made deploy", "deploy yesterday"], a: 0, why: "ماضٍ بسيط: deployed." } },
  issue: { ar: "مشكلة/قضية", lines: ["There is an issue with the login.", "Users reported an issue yesterday.", "We fixed the issue quickly.", "This issue affects all customers.", "Please open an issue on GitHub.", "The main issue is speed.", "She solved the issue alone.", "No issues were found in testing.", "That issue is still open.", "We discussed the issue in the meeting."],
    quiz: { q: "There is an ___ with the payment page.", opts: ["issue", "issues", "issuing"], a: 0, why: "an + اسم مفرد: an issue." } },
  handle: { ar: "يتعامل مع/يعالج", lines: ["Can you handle this task?", "The server handles many users.", "She handled the complaint politely.", "We need to handle errors carefully.", "He handles support tickets daily.", "This code handles empty input.", "They handled the pressure well.", "Handle the data with care.", "I will handle the client call.", "The app handles offline mode."],
    quiz: { q: "The system can ___ a thousand users.", opts: ["handle", "handles", "handling"], a: 0, why: "بعد can فعل مجرد: handle." } },
  meet: { ar: "يقابل/يلبي", lines: ["We meet every Monday morning.", "Nice to meet you.", "She met the client yesterday.", "The team meets online daily.", "We must meet the deadline.", "He met all the requirements.", "Meet me at the office.", "They meet to plan the week.", "I met my friend at the station.", "The product meets our needs."],
    quiz: { q: "We must ___ the deadline on Friday.", opts: ["meet", "meet with", "make meet"], a: 0, why: "meet the deadline = نفي بالموعد، بلا with." } },
  run: { ar: "يشغّل/يدير", lines: ["Run the tests before you push.", "She runs the team meetings.", "The server runs all night.", "He ran the script twice.", "We run a small company.", "Run the app and check the logs.", "They run backups every day.", "I run in the morning for health.", "The program runs slowly here.", "Who runs this project?"],
    quiz: { q: "Please ___ the tests first.", opts: ["run", "make run", "do run"], a: 0, why: "run + الشيء مباشرة." } }
};
let r11Conc = null;
function renderR11Concordance() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔍 شوف الكلمة في 10 سطور</h2>
  <p class="muted">كلمة شغل مهمة في 10 سطور مصطفة وهي في المنتصف — لاحظ بنفسك ما يأتي قبلها وبعدها، ثم اختبر النمط الذي اكتشفته. الاكتشاف يثبت أكثر من الشرح الجاهز.</p>
  <p>${Object.keys(R11_CONCORDANCE).map((w) => `<button class="btn small" onclick="r11ConcShow('${w}')"><span dir="ltr">${w}</span> (${esc(R11_CONCORDANCE[w].ar)})</button>`).join(" ")}</p>
  <div id="r11ConcBox"></div></div>`;
}
function r11ConcShow(word) {
  const data = R11_CONCORDANCE[word];
  r11Conc = { word: word, answered: -1 };
  const box = $("#r11ConcBox"); if (!box) return;
  const lines = data.lines.map((l) => {
    const re = new RegExp("\\b(" + word + "\\w*)\\b", "i");
    const m = l.match(re);
    if (!m) return `<p dir="ltr" style="text-align:left;font-family:monospace">${esc(l)}</p>`;
    const idx = l.toLowerCase().indexOf(m[1].toLowerCase());
    const before = l.slice(0, idx), hit = l.slice(idx, idx + m[1].length), after = l.slice(idx + m[1].length);
    return `<p dir="ltr" style="text-align:left;font-family:monospace"><span style="opacity:.65">${esc(before)}</span><b style="background:#fef3c7;padding:0 4px">${esc(hit)}</b><span style="opacity:.65">${esc(after)}</span></p>`;
  }).join("");
  box.innerHTML = `<div class="word-card">
  <p class="muted">لاحظ: ما الذي يأتي قبل <b dir="ltr">${esc(word)}</b> وما الذي يأتي بعدها في كل سطر؟</p>
  ${lines}
  <div class="accent-box"><p><b>اختبر النمط الذي اكتشفته:</b></p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(data.quiz.q)}</p>
  <div>${data.quiz.opts.map((o, j) => `<button class="opt" onclick="r11ConcAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}</div>
  <div id="r11ConcRes"></div></div></div>`;
}
function r11ConcAnswer(j) {
  const data = R11_CONCORDANCE[r11Conc.word];
  const ok = j === data.quiz.a;
  const el = $("#r11ConcRes");
  if (el) el.innerHTML = `<p>${ok ? "✅ اكتشفت النمط بنفسك" : "❌ الصحيحة: <b dir=\"ltr\">" + esc(data.quiz.opts[data.quiz.a]) + "</b>"}</p><p class="muted">${esc(data.quiz.why)}</p>`;
  if (ok) r9XpOnce("ea11_conc_xp", 10, "concordance");
  if (typeof playSound === "function") playSound(ok ? "correct" : "wrong");
}
r9Add(2, "🔍", "r11-concordance", "شوف الكلمة في 10 سطور", "اكتشف النمط من الأدلة بنفسك");
EA_ROUTES["r11-concordance"] = renderR11Concordance;

/* ============================================================
   240 — «أقفل التصحيح»: كرّر الصح واستعمله في جملة جديدة
   ============================================================ */
async function renderR11CloseCorrection() {
  const mine = r9Get("ea11_closures", []);
  const res = await r2bLoadList("chat_corrections", "ea2b_chatcorr", "created_at");
  const received = (res.rows || []).slice(0, 10);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔒 أقفل التصحيح</h2>
  <p class="muted">قراءة التصحيح وحدها لا تغيّر كلامك. أي تصحيح يصلك لا يُغلق إلا بخطوتين: <b>كرّر الجملة الصحيحة بصوتك 3 مرات</b>، ثم <b>استعمل نفس التركيب في جملة جديدة</b> من عندك خلال 24 ساعة — وعندها فقط يصبح «مُتقَناً».</p>
  <div class="word-card"><p><b>أضف تصحيحاً وصلك</b></p>
  <input id="r11CloseWrong" dir="ltr" placeholder="What I said/wrote…" style="text-align:left;width:100%">
  <input id="r11CloseRight" dir="ltr" placeholder="The correct sentence…" style="text-align:left;width:100%;margin-top:4px">
  <input id="r11CloseBy" placeholder="من صحّح لك؟ (اسمه)" style="width:100%;margin-top:4px">
  <button class="btn green" onclick="r11CloseAdd()">➕ أضف للإغلاق</button></div>
  ${received.length ? `<h3>📩 تصحيحات في الدردشة</h3>${received.map((m, i) => `<div class="word-card">
    <p class="muted">${esc(m.author_name || "صديق")} صحّح: <span dir="ltr">${esc(m.correction || "")}</span></p>
    <button class="btn small" onclick="r11CloseFromChat(${i})">🔒 أغلق هذا التصحيح</button></div>`).join("")}` : ""}
  <h3>🔒 تصحيحاتك</h3>
  <div>${mine.length ? mine.map((c, i) => `<div class="word-card">
    <p>${c.status === "mastered" ? "🏅 مُتقَن" : "⏳ مفتوح"} ${c.wrong ? `<span dir="ltr" style="text-decoration:line-through;opacity:.6">${esc(c.wrong)}</span> ← ` : ""}<b dir="ltr">${esc(c.right)}</b></p>
    <p class="muted">صحّحه: ${esc(c.by || "صديق")} • تكرارات: ${c.repeats || 0}/3 ${c.deadline ? "• مهلة الجملة الجديدة: " + esc(c.deadline) : ""}</p>
    ${c.status !== "mastered" ? `
    <button class="btn small ghost" onclick="speak('${esc(c.right.replace(/'/g, ""))}')">🔊 اسمع الصحيحة</button>
    <button class="btn small" onclick="r11CloseRepeat(${i})">🎙️ كرّرتها بصوتي (${c.repeats || 0}/3)</button>
    <div class="input-row"><input id="r11CloseNew-${i}" dir="ltr" placeholder="My new sentence with the same structure…" style="text-align:left">
    <button class="btn small green" onclick="r11CloseNewSentence(${i})">جملة جديدة</button></div>` : `<p class="muted">جملتك الجديدة: <span dir="ltr">${esc(c.newSentence || "")}</span></p>`}
  </div>`).join("") : `<p class="muted">لا تصحيحات بعد — اطلب من صديق تصحيح جملة وأضفها هنا.</p>`}</div>
  </div>`;
  window.__r11CloseReceived = received;
}
function r11CloseAdd() {
  const wrong = ($("#r11CloseWrong")?.value || "").trim();
  const right = ($("#r11CloseRight")?.value || "").trim();
  const by = ($("#r11CloseBy")?.value || "").trim();
  if (r11Words(right).length < 3) return toast("✏️ اكتب الجملة الصحيحة كاملة");
  const mine = r9Get("ea11_closures", []);
  mine.unshift({ wrong: wrong, right: right, by: by, repeats: 0, status: "open", date: r9Today(), deadline: r10AddDays(r9Today(), 1) });
  r9Set("ea11_closures", mine.slice(0, 50));
  toast("🔒 أُضيف — كرّرها 3 مرات ثم جملة جديدة خلال 24 ساعة");
  renderR11CloseCorrection();
}
function r11CloseFromChat(i) {
  const m = (window.__r11CloseReceived || [])[i]; if (!m) return;
  const mine = r9Get("ea11_closures", []);
  mine.unshift({ wrong: "", right: m.correction || "", by: m.author_name || "صديق", repeats: 0, status: "open", date: r9Today(), deadline: r10AddDays(r9Today(), 1) });
  r9Set("ea11_closures", mine.slice(0, 50));
  renderR11CloseCorrection();
}
function r11CloseRepeat(i) {
  const mine = r9Get("ea11_closures", []);
  const c = mine[i]; if (!c) return;
  const finish = () => {
    c.repeats = Math.min(3, (c.repeats || 0) + 1);
    r9Set("ea11_closures", mine);
    toast(c.repeats >= 3 ? "✅ 3 تكرارات تمت — الآن جملة جديدة من عندك" : "🎙️ تكرار " + c.repeats + "/3");
    renderR11CloseCorrection();
  };
  if (typeof r9Listen === "function") {
    toast("🎙️ كرّر الجملة الصحيحة بصوتك…");
    r9Listen((t) => {
      const r = r11WordOverlap(c.right, t);
      if (r.pct >= 60) finish();
      else toast("🎙️ سمعنا: «" + t + "» — قرّبها أكثر من الصحيحة وكرر");
    }, () => { toast("🎙️ بلا تعرف صوتي: كرّرها بصوت عالٍ واضغط مجدداً"); finish(); });
  } else finish();
}
async function r11CloseNewSentence(i) {
  const mine = r9Get("ea11_closures", []);
  const c = mine[i]; if (!c) return;
  const s = ($("#r11CloseNew-" + i)?.value || "").trim();
  if ((c.repeats || 0) < 3) return toast("🎙️ كرّر الصحيحة 3 مرات أولاً (" + (c.repeats || 0) + "/3)");
  if (r11Words(s).length < 4) return toast("✏️ جملة جديدة كاملة من عندك");
  if (r11Norm(s) === r11Norm(c.right)) return toast("✏️ هذه نفس الجملة — اصنع جملة جديدة بنفس التركيب");
  c.newSentence = s; c.status = "mastered"; c.masteredDate = r9Today();
  r9Set("ea11_closures", mine);
  await r2bInsert("correction_closures", "ea11_closures_server", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    correct_sentence: c.right, new_sentence: s, corrector_name: c.by || ""
  });
  r9XpOnce("ea11_close_xp", 15, "close-correction");
  toast("🏅 أُغلق التصحيح وأُتقن — ومصحّحك يستحق شكراً (وXP عند تفعيل الخادم)");
  renderR11CloseCorrection();
}
r9Add(4, "🔒", "r11-close", "أقفل التصحيح", "كرّر الصح واستعمله في جملة جديدة");
EA_ROUTES["r11-close"] = renderR11CloseCorrection;

/* ============================================================
   241 — حالتان لكل كلمة: «أعرفها» غير «أستعملها»
   ============================================================ */
function r11WordStates() { return r9Get("ea11_wordstates", {}); }
let r11Ws = null;
function renderR11WordStates() {
  const states = r11WordStates();
  const keys = Object.keys(states);
  const stuck = keys.filter((k) => states[k].rec && !states[k].prod);
  const mastered = keys.filter((k) => states[k].prod);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🪜 أعرفها… لكن هل أستعملها؟</h2>
  <p class="muted">كل كلمة لها مساران: <b>استقبالي</b> (تفهمها إذا قرأتها) و<b>إنتاجي</b> (تستعملها في جملة من عندك بلا مساعدة). لا تُحتسب «متقنة» إلا بالإنتاجي — فلا يخدعك وهم «أعرف 3000 كلمة».</p>
  <p><span class="pill">كلمات متتبعة: ${keys.length}</span> <span class="pill">🪜 عالقة بين الحالتين: ${stuck.length}</span> <span class="pill">🏅 إنتاجية متقنة: ${mastered.length}</span></p>
  <button class="btn green" onclick="r11WsStart('rec')">👁️ اختبار الاستقبالي (أفهمها؟)</button>
  <button class="btn" onclick="r11WsStart('prod')">✍️ اختبار الإنتاجي (أستعملها؟)</button>
  ${stuck.length ? `<div class="accent-box"><p><b>🪜 كلماتك العالقة</b> — تعرفها ولا تستعملها بعد:</p>
  <p>${stuck.slice(0, 20).map((k) => `<span class="pill" dir="ltr">${esc(k)}</span>`).join(" ")}</p>
  <button class="btn small green" onclick="r11WsStart('stuck')">درّب العالقة تحديداً</button></div>` : ""}
  <div id="r11WsBox"></div></div>`;
}
function r11WsStart(mode) {
  const states = r11WordStates();
  let pool = r9AllWords();
  if (mode === "stuck") {
    const stuck = Object.keys(states).filter((k) => states[k].rec && !states[k].prod);
    pool = pool.filter((w) => stuck.includes(w.en.toLowerCase()));
    mode = "prod";
  }
  if (!pool.length) return toast("لا كلمات عالقة الآن — ابدأ بالاستقبالي");
  r11Ws = { mode: mode, qs: r9Shuffle(pool).slice(0, 10), i: 0, got: 0, answered: -1 };
  r11WsShow();
}
function r11WsShow() {
  const box = $("#r11WsBox"); if (!box) return;
  const w = r11Ws.qs[r11Ws.i];
  if (!w) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🪜🎉</div>
    <p>${r11Ws.mode === "rec" ? "استقبالياً" : "إنتاجياً"}: <b>${r11Ws.got}/${r11Ws.qs.length}</b></p>
    <button class="btn green" onclick="renderR11WordStates()">لوحة الحالتين</button></div>`;
    r9XpOnce("ea11_wordstates_xp", 10, "word-states");
    return;
  }
  if (r11Ws.mode === "rec") {
    const all = r9AllWords();
    const opts = r9Shuffle([w.ar].concat(r9Shuffle(all.filter((x) => x.ar !== w.ar)).slice(0, 3).map((x) => x.ar)));
    r11Ws.opts = opts;
    box.innerHTML = `<div class="word-card" style="text-align:center">
    <p class="muted">👁️ استقبالي ${r11Ws.i + 1}/${r11Ws.qs.length} — ما معنى:</p>
    <p class="quiz-q" dir="ltr">${esc(w.en)}</p>
    <div>${opts.map((o, j) => `<button class="opt" ${r11Ws.answered >= 0 ? "disabled" : ""} style="${r11Ws.answered >= 0 && o === w.ar ? "border-color:#22c55e;background:#dcfce7" : r11Ws.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r11WsAnswerRec(${j})">${esc(o)}</button>`).join("")}</div>
    ${r11Ws.answered >= 0 ? `<button class="btn green" onclick="r11Ws.i++;r11Ws.answered=-1;r11WsShow()">التالي ←</button>` : ""}
    </div>`;
  } else {
    box.innerHTML = `<div class="word-card">
    <p class="muted">✍️ إنتاجي ${r11Ws.i + 1}/${r11Ws.qs.length} — استعمل الكلمة في جملة من عندك بلا مساعدة:</p>
    <p class="quiz-q" dir="ltr" style="text-align:center">${esc(w.en)}</p>
    <input id="r11WsSent" dir="ltr" placeholder="My own sentence…" style="text-align:left;width:100%">
    <button class="btn green" onclick="r11WsAnswerProd()">تحقق</button>
    <button class="btn ghost" onclick="r11WsSkip()">🤷 لا أستطيع بعد</button>
    <div id="r11WsRes"></div></div>`;
  }
}
function r11WsMark(w, mode, ok) {
  const states = r11WordStates();
  const key = w.en.toLowerCase();
  states[key] = states[key] || { rec: false, prod: false };
  if (ok) states[key][mode] = true;
  states[key].ar = w.ar;
  r9Set("ea11_wordstates", states);
}
function r11WsAnswerRec(j) {
  const w = r11Ws.qs[r11Ws.i];
  r11Ws.answered = j;
  const ok = r11Ws.opts[j] === w.ar;
  if (ok) r11Ws.got++;
  r11WsMark(w, "rec", ok);
  if (typeof playSound === "function") playSound(ok ? "correct" : "wrong");
  r11WsShow();
}
function r11WsAnswerProd() {
  const w = r11Ws.qs[r11Ws.i];
  const s = ($("#r11WsSent")?.value || "").trim();
  const used = r11Norm(s).split(" ").some((x) => x.startsWith(w.en.toLowerCase().replace(/e$/, "")));
  const ok = used && r11Words(s).length >= 5;
  const el = $("#r11WsRes");
  if (!ok) {
    if (el) el.innerHTML = `<p class="muted">جملة كاملة (5 كلمات+) فيها «${esc(w.en)}» أو صورة منها — بلا نسخ مثال جاهز.</p>`;
    return;
  }
  r11Ws.got++;
  r11WsMark(w, "prod", true);
  r11WsMark(w, "rec", true);
  if (el) el.innerHTML = `<p>🏅 إنتاجية! «${esc(w.en)}» صارت كلمتك فعلاً.</p>
  <button class="btn green" onclick="r11Ws.i++;r11WsShow()">التالي ←</button>`;
}
function r11WsSkip() {
  const w = r11Ws.qs[r11Ws.i];
  r11WsMark(w, "rec", true);
  toast("🪜 سُجّلت عالقة: تعرفها ولا تستعملها بعد — سنعود لها");
  r11Ws.i++;
  r11WsShow();
}
r9Add(3, "🪜", "r11-wordstates", "أعرفها غير أستعملها", "حالتان لكل كلمة، والإتقان إنتاجي");
EA_ROUTES["r11-wordstates"] = renderR11WordStates;
