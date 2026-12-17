"use strict";
/* ============================================================
   app12.js — «ENGLISH PRIME» | الاقتراحات 242–261
   (وافق أواب على بناء الكل 17 ديسمبر 2026؛ النشر مرة واحدة في النهاية)
   - طرق العرض: window.EA_ROUTES (معرّفات r12-*)، الدرج عبر r9Add
   - يعيد استخدام مساعدات app9/app10/app11 لأنه يُحمَّل بعدهما.
   - كل Supabase local-first مع بديل localStorage (part23 غير مشغَّل بعد).
   - لا درجات نطق آلية مزيّفة، لا أرقام مختلقة، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];

function r12QuizDone(key, got, total, xp, reason) {
  const hist = r9Get(key, []);
  hist.push({ date: r9Today(), got: got, total: total });
  r9Set(key, hist.slice(-50));
  if (total && got / total >= 0.6) r9XpOnce(key + "_xp", xp || 10, reason || "r12");
}
function r12Last(key) { const h = r9Get(key, []); return h[h.length - 1] || null; }
function r12Pills(key) {
  const h = r9Get(key, []); const last = h[h.length - 1];
  return last ? `<p><span class="pill">آخر جلسة: ${last.got}/${last.total}</span> <span class="pill">جلسات: ${h.length}</span></p>` : "";
}
function r12OptBtns(opts, answered, correct, fn) {
  return opts.map((o, j) => `<button class="opt" ${answered >= 0 ? "disabled" : ""} style="${answered >= 0 && j === correct ? "border-color:#22c55e;background:#dcfce7" : answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="${fn}(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("");
}
/* نشر محلي-أولاً لجدول صديق (part23) */
async function r12Post(table, lsKey, row) {
  row.author_id = me ? me.id : null;
  row.author_name = me ? (me.name || me.email || "") : "ضيف";
  return r2bInsert(table, lsKey, row);
}
async function r12Feed(table, lsKey) { return r2bLoadList(table, lsKey, "created_at"); }
function r12FeedHTML(rows, render) {
  if (!rows.length) return `<p class="muted">لا شيء منشور بعد — كن أول من ينشر.</p>`;
  return rows.slice(0, 10).map(render).join("");
}

/* ============================================================
   242 — «كل واحد عنده نص الصورة»: فجوة معلومات
   نصف الجدول عندك والنصف عند «شريكك»؛ اسأل بالإنجليزي لتملأ الفراغات.
   ============================================================ */
const R12_GAP = [
  { id: "sched", title: "جدول اجتماعات الفريق", ar: "عندك أيام الاثنين والأربعاء، وشريكك عنده الثلاثاء والخميس والجمعة.",
    rows: [
      { label: "Monday", val: "Team standup, 9:00", mine: true },
      { label: "Tuesday", val: "Client call, 11:00", mine: false, q: "What is on Tuesday?", opts: ["What is on Tuesday?", "Where is Tuesday?", "Who is Tuesday?"] },
      { label: "Wednesday", val: "Code review, 14:00", mine: true },
      { label: "Thursday", val: "Training session, 10:00", mine: false, q: "What time is the training on Thursday?", opts: ["What time is the training on Thursday?", "How many Thursday?", "Is Thursday a person?"] },
      { label: "Friday", val: "Demo day, 16:00", mine: false, q: "When is the demo?", opts: ["When is the demo?", "What colour is the demo?", "Do you like demos?"] }
    ] },
  { id: "bug", title: "تقرير عطل ناقص", ar: "عندك نصف بيانات العطل، وشريكك عنده الباقي: الإصدار والجهاز وكم مرة حدث.",
    rows: [
      { label: "Problem", val: "The app closes on login", mine: true },
      { label: "Version", val: "2.4.1", mine: false, q: "Which version has the problem?", opts: ["Which version has the problem?", "Who is version?", "Where version go?"] },
      { label: "Device", val: "Android phone", mine: false, q: "Which device did you test on?", opts: ["Which device did you test on?", "How device is?", "Device when?"] },
      { label: "Frequency", val: "Every time", mine: false, q: "How often does it happen?", opts: ["How often does it happen?", "How much happen?", "Often is who?"] },
      { label: "Workaround", val: "Restart the phone", mine: true }
    ] },
  { id: "trip", title: "خطة رحلة عمل", ar: "عندك موعد الطيران والفندق، وشريكك عنده الاجتماع والعودة والسائق.",
    rows: [
      { label: "Flight", val: "Sunday, 8:30", mine: true },
      { label: "Hotel", val: "Nile Hotel, 3 nights", mine: true },
      { label: "Meeting", val: "Monday, 10:00, office B", mine: false, q: "When and where is the meeting?", opts: ["When and where is the meeting?", "Meeting is happy?", "How meeting?"] },
      { label: "Return", val: "Wednesday evening", mine: false, q: "When do we fly back?", opts: ["When do we fly back?", "Fly back who?", "Back is where?"] },
      { label: "Driver", val: "Ahmed, at the airport", mine: false, q: "Who will meet us at the airport?", opts: ["Who will meet us at the airport?", "Airport meet how?", "Who airport is?"] }
    ] }
];
let r12Gap = null;
function renderR12Gap() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 كل واحد عنده نص الصورة</h2>
  <p class="muted">مهمة فجوة معلومات: نصف الجدول عندك، والنصف الثاني عند شريكك. لا تكتمل المهمة إلا بأن <b>تسأل بالإنجليزي</b> وتملأ الفراغات — السؤال هنا ضرورة حقيقية، لا تمرين شكلي.</p>
  ${r12Pills("ea12_gap")}
  ${R12_GAP.map((s, i) => `<div class="word-card"><b>${esc(s.title)}</b><p class="muted">${esc(s.ar)}</p>
  <button class="btn green" onclick="r12GapStart(${i})">ابدأ المهمة</button></div>`).join("")}
  <div id="r12GapBox"></div></div>`;
}
function r12GapStart(i) {
  const s = R12_GAP[i];
  r12Gap = { s: s, asked: {}, filled: {}, wrongQ: 0 };
  r12GapShow();
  const b = $("#r12GapBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12GapShow(msg) {
  const box = $("#r12GapBox"); if (!box || !r12Gap) return;
  const s = r12Gap.s;
  const missing = s.rows.filter((r) => !r.mine);
  const done = missing.every((r) => r12Gap.filled[r.label]);
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(s.title)}</h3>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  <table style="width:100%">${s.rows.map((r) => `<tr><td dir="ltr" style="text-align:left"><b>${esc(r.label)}</b></td>
    <td dir="ltr" style="text-align:left">${r.mine ? esc(r.val) : r12Gap.asked[r.label] ? esc(r.val) : "❓ عند شريكك"}</td></tr>`).join("")}</table>
  ${missing.filter((r) => !r12Gap.asked[r.label]).map((r) => `<div class="accent-box">
    <p class="muted">اسأل شريكك عن <b dir="ltr">${esc(r.label)}</b> — اختر السؤال الصحيح:</p>
    ${r9Shuffle(r.opts.map((o, j) => ({ o: o, j: j }))).map((x) => `<button class="opt" onclick="r12GapAsk('${esc(r.label)}',${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
    </div>`).join("")}
  ${missing.filter((r) => r12Gap.asked[r.label] && !r12Gap.filled[r.label]).map((r) => `<div class="accent-box">
    <p>شريكك قال: <b dir="ltr">“${esc(r.val)}”</b> <button class="btn" onclick="speak('${esc(r.val.replace(/'/g, ""))}')">🔊</button></p>
    <p class="muted">اكتب المعلومة في جدولك (نسخاً من كلامه) لتثبتها:</p>
    <input id="r12GapIn_${esc(r.label)}" dir="ltr" style="width:100%" placeholder="${esc(r.label)}: ...">
    <button class="btn green" onclick="r12GapFill('${esc(r.label)}')">ثبّت في الجدول</button></div>`).join("")}
  ${done ? `<div class="accent-box" style="text-align:center"><div class="big">🧩🎉</div>
    <p>اكتمل الجدول! أخطاء أسئلة: <b>${r12Gap.wrongQ}</b></p>
    <p class="muted">جرّبها مع صديق حقيقي: أرسل له نصف جدول من عندك واسأله صوتاً أو كتابة.</p></div>` : ""}
  </div>`;
  if (done && !r12Gap.saved) {
    r12Gap.saved = true;
    r12QuizDone("ea12_gap", Math.max(0, missing.length - r12Gap.wrongQ), missing.length, 15, "info-gap");
  }
}
function r12GapAsk(label, j) {
  const r = r12Gap.s.rows.find((x) => x.label === label);
  if (j === 0) { r12Gap.asked[label] = true; speak(r.val); r12GapShow(`✅ سؤال صحيح: <b dir="ltr">${esc(r.q)}</b>`); }
  else { r12Gap.wrongQ++; r12GapShow(`❌ شريكك لم يفهم السؤال — جرّب صياغة أخرى (كلمة سؤال + فعل مساعد).`); }
}
function r12GapFill(label) {
  const r = r12Gap.s.rows.find((x) => x.label === label);
  const v = ($("#r12GapIn_" + label)?.value || "").trim();
  const ov = r11WordOverlap(r.val, v);
  if (ov.pct >= 60) { r12Gap.filled[label] = true; r12GapShow(`✅ ثبتت «${esc(label)}» في جدولك.`); }
  else r12GapShow(`⚠️ ما كتبته لا يطابق كلام شريكك (${ov.pct}٪ من الكلمات) — اسمعه مرة أخرى وانسخ المعلومة.`);
}
r9Add(4, "🧩", "r12-gap", "كل واحد عنده نص الصورة", "اسأل لتملأ الفراغ — المعلومة عند صديقك");
EA_ROUTES["r12-gap"] = renderR12Gap;

/* ============================================================
   243 — Dictogloss: اسمع، كلمات مفتاحية، أعد البناء، قارن
   ============================================================ */
const R12_DICTO = [
  { title: "اجتماع الاثنين", text: "On Monday, the team found a serious problem in the login page. Sara fixed it in two hours, but the manager asked for a full report before Friday." },
  { title: "رحلة القطار", text: "The train was late because of the rain, so Ahmed missed his meeting in the city. He called his manager and moved the meeting to the next morning." },
  { title: "تطبيق جديد", text: "Our company released a new app last week. Users liked the design, but some of them complained that the app was slow on old phones." },
  { title: "يوم في السوق", text: "Fatima went to the market early in the morning. She bought bread, cheese and fruit, and she saved money because prices were lower than yesterday." },
  { title: "مشروع المدرسة", text: "The students built a small robot for the science fair. It could move and carry a cup of water, and the judges gave them the first prize." }
];
let r12Dicto = null;
function r12ContentWords(text) {
  const stop = { the: 1, a: 1, an: 1, and: 1, or: 1, but: 1, of: 1, to: 1, in: 1, on: 1, for: 1, was: 1, were: 1, is: 1, are: 1, it: 1, he: 1, she: 1, they: 1, his: 1, her: 1, them: 1, so: 1, because: 1 };
  return r11Words(text).filter((w) => !stop[w]);
}
function renderR12Dicto() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎧 اسمع واكتب كلمات مفتاحية ثم أعد بناء النص</h2>
  <p class="muted">Dictogloss: تسمع النص مرتين وتدوّن <b>كلمات مفتاحية فقط</b> (ممنوع نسخ الجمل)، ثم تعيد بناءه بكلماتك، وبعدها تقارن بالأصل وتظهر فجواتك الحقيقية في الزمن وحرف الجر والتركيب.</p>
  ${r12Pills("ea12_dicto")}
  ${R12_DICTO.map((t, i) => `<button class="btn" onclick="r12DictoStart(${i})">${esc(t.title)}</button>`).join(" ")}
  <div id="r12DictoBox"></div></div>`;
}
function r12DictoStart(i) {
  r12Dicto = { t: R12_DICTO[i], listens: 0, stage: "listen" };
  r12DictoShow();
  const b = $("#r12DictoBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12DictoShow() {
  const box = $("#r12DictoBox"); if (!box || !r12Dicto) return;
  const d = r12Dicto;
  if (d.stage === "listen") {
    box.innerHTML = `<div class="word-card"><h3>${esc(d.t.title)}</h3>
    <p class="muted">اسمع النص (مرتين كحد أقصى) ودوّن كلمات مفتاحية فقط:</p>
    <button class="btn green" ${d.listens >= 2 ? "disabled" : ""} onclick="r12DictoListen()">🔊 اسمع (${d.listens}/2)</button>
    <textarea id="r12DictoKeys" dir="ltr" rows="3" style="width:100%" placeholder="keywords only: monday, team, problem...">${esc(d.keys || "")}</textarea>
    <div id="r12DictoWarn"></div>
    <button class="btn green" onclick="r12DictoBuild()">أعد بناء النص ←</button></div>`;
  } else if (d.stage === "build") {
    box.innerHTML = `<div class="word-card"><h3>${esc(d.t.title)} — أعد البناء</h3>
    <p class="muted">كلماتك المفتاحية: <b dir="ltr">${esc(d.keys)}</b></p>
    <p class="muted">اكتب النص كاملاً بكلماتك أنت (جمل كاملة، لا نسخ):</p>
    <textarea id="r12DictoText" dir="ltr" rows="5" style="width:100%" placeholder="On Monday, ..."></textarea>
    <button class="btn green" onclick="r12DictoCompare()">قارن بالأصل</button></div>`;
  }
}
function r12DictoListen() {
  if (r12Dicto.listens >= 2) return;
  r12Dicto.listens++;
  r12Dicto.keys = $("#r12DictoKeys")?.value || "";
  speak(r12Dicto.t.text);
  r12DictoShow();
}
function r12DictoBuild() {
  const keys = ($("#r12DictoKeys")?.value || "").trim();
  if (r12Dicto.listens === 0) return toast("🎧 اسمع النص مرة على الأقل أولاً");
  if (!keys) return toast("✏️ دوّن كلمات مفتاحية أولاً");
  const sentences = keys.split(/[.!?]/).filter((x) => r11Words(x).length >= 6);
  if (sentences.length) {
    const w = $("#r12DictoWarn");
    if (w) w.innerHTML = `<p class="banner warn">⚠️ يبدو أنك نسخت جملاً كاملة — Dictogloss يمنع ذلك. اختصرها لكلمات مفتاحية فقط، فالبناء من فهمك هو التدريب.</p>`;
    return;
  }
  r12Dicto.keys = keys;
  r12Dicto.stage = "build";
  r12DictoShow();
}
function r12DictoCompare() {
  const mine = ($("#r12DictoText")?.value || "").trim();
  if (r11Words(mine).length < 8) return toast("✏️ اكتب نصاً كاملاً أولاً");
  const orig = r12ContentWords(r12Dicto.t.text);
  const ov = r11WordOverlap(orig.join(" "), mine);
  const box = $("#r12DictoBox");
  box.innerHTML = `<div class="word-card"><h3>المقارنة بالأصل</h3>
  <p>التقطت <b>${ov.hit}/${ov.total}</b> من كلمات المحتوى (${ov.pct}٪)</p>
  <p class="muted">الأصل:</p><p dir="ltr" style="text-align:left" class="accent-box">${esc(r12Dicto.t.text)}</p>
  <button class="btn" onclick="speak('${esc(r12Dicto.t.text.replace(/'/g, ""))}')">🔊 اسمع الأصل</button>
  <p class="muted">نصّك:</p><p dir="ltr" style="text-align:left" class="accent-box">${esc(mine)}</p>
  ${ov.lost.length ? `<p>كلمات فاتتك: <b dir="ltr">${ov.lost.map((w) => esc(w)).join(", ")}</b></p>` : `<p>🎉 لم يفتك شيء من المحتوى!</p>`}
  <p class="muted">قارن بنفسك: هل اختلف الزمن؟ حرف جر؟ ترتيب كلمات؟ هذه الفروق هي درسك الحقيقي.</p>
  <button class="btn green" onclick="renderR12Dicto()">نص آخر</button></div>`;
  r12QuizDone("ea12_dicto", ov.hit, ov.total, 15, "dictogloss");
}
r9Add(1, "🎧", "r12-dictogloss", "أعد بناء النص (Dictogloss)", "اسمع، كلمات مفتاحية، ابنِ من فهمك");
EA_ROUTES["r12-dictogloss"] = renderR12Dicto;

/* ============================================================
   244 — «نفس الصوت من أفواه كثيرة»: تدريب أذن متعدد الأصوات
   أصوات الجهاز المتاحة + سرعات وطبقات مختلفة؛ اختبار أخير بإعداد جديد.
   ============================================================ */
const R12_VOICES = [
  { pair: ["ship", "sheep"], ar: "سفينة / خروف" },
  { pair: ["pat", "bat"], ar: "يربّت / خفاش" },
  { pair: ["thin", "sin"], ar: "نحيف / خطيئة" },
  { pair: ["full", "fool"], ar: "ممتلئ / أحمق" },
  { pair: ["live", "leave"], ar: "يعيش / يغادر" },
  { pair: ["bad", "bed"], ar: "سيئ / سرير" },
  { pair: ["cap", "cup"], ar: "قبعة / كوب" },
  { pair: ["think", "sink"], ar: "يفكّر / حوض" }
];
function r12EnVoices() {
  try {
    const vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter((v) => /^en/i.test(v.lang));
    return vs;
  } catch (e) { return []; }
}
function r12SpeakVaried(text, variant) {
  try {
    if (!window.speechSynthesis) { speak(text); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const vs = r12EnVoices();
    if (vs.length) u.voice = vs[variant % vs.length];
    u.lang = (u.voice && u.voice.lang) || "en-US";
    u.rate = [0.85, 1, 1.15, 0.95][variant % 4];
    u.pitch = [1, 0.8, 1.25, 0.95][variant % 4];
    speechSynthesis.speak(u);
  } catch (e) { speak(text); }
}
let r12Mv = null;
function renderR12MultiVoice() {
  const n = r12EnVoices().length;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👥 نفس الصوت من أفواه كثيرة</h2>
  <p class="muted">الصوت الصعب تسمعه بأصوات وسرعات وطبقات مختلفة من أصوات جهازك، والاختبار الأخير بإعداد صوت لم تسمعه في التدريب — لأن أذنك في الحياة لا تسمع صوت التطبيق وحده.</p>
  <p><span class="pill">أصوات إنجليزية على جهازك: ${n}</span></p>
  ${n < 2 ? `<p class="banner warn">جهازك فيه صوت إنجليزي واحد أو لا شيء — سننوّع السرعة والطبقة بدلاً من ذلك، والتنويع ما زال مفيداً.</p>` : ""}
  ${r12Pills("ea12_multivoice")}
  <button class="btn green" onclick="r12MvStart()">▶️ جلسة (8 كلمات + اختبار أخير)</button>
  <div id="r12MvBox"></div></div>`;
}
function r12MvStart() {
  const items = r9Shuffle(R12_VOICES).map((v, i) => ({ v: v, a: Math.random() < 0.5 ? 0 : 1, variant: i }));
  items.push({ v: R12_VOICES[Math.floor(Math.random() * R12_VOICES.length)], a: Math.random() < 0.5 ? 0 : 1, variant: 99, final: true });
  r12Mv = { items: items, i: 0, got: 0, answered: -1, played: false };
  r12MvShow();
}
function r12MvShow() {
  const box = $("#r12MvBox"); if (!box || !r12Mv) return;
  const it = r12Mv.items[r12Mv.i];
  if (!it) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">👥🎉</div>
    <p>أصبت <b>${r12Mv.got}/${r12Mv.items.length}</b> عبر أصوات مختلفة</p>
    <button class="btn green" onclick="r12MvStart()">جلسة أخرى</button></div>`;
    r12QuizDone("ea12_multivoice", r12Mv.got, r12Mv.items.length, 10, "multi-voice");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">${it.final ? "🏁 الاختبار الأخير — إعداد صوت جديد لم تسمعه في التدريب" : `كلمة ${r12Mv.i + 1} من ${r12Mv.items.length - 1} — صوت/سرعة مختلفة كل مرة`} • ${esc(it.v.ar)}</p>
  <button class="btn green" onclick="r12MvPlay()">🔊 اسمع الكلمة</button>
  <div>${r12OptBtns(it.v.pair, r12Mv.answered, it.a, "r12MvAnswer")}</div>
  ${r12Mv.answered >= 0 ? `<div class="accent-box"><p>${r12Mv.answered === it.a ? "✅ سمعتها صح" : "❌ كانت: <b dir=\"ltr\">" + esc(it.v.pair[it.a]) + "</b>"}</p></div>
  <button class="btn green" onclick="r12Mv.i++;r12Mv.answered=-1;r12Mv.played=false;r12MvShow()">التالي ←</button>` : ""}
  </div>`;
}
function r12MvPlay() {
  const it = r12Mv.items[r12Mv.i];
  r12Mv.played = true;
  r12SpeakVaried(it.v.pair[it.a], it.variant);
}
function r12MvAnswer(j) {
  if (!r12Mv.played) return toast("🔊 اسمع الكلمة أولاً");
  const it = r12Mv.items[r12Mv.i];
  r12Mv.answered = j;
  if (j === it.a) r12Mv.got++;
  r12MvShow();
}
r9Add(1, "👥", "r12-multivoice", "نفس الصوت من أفواه كثيرة", "أذنك تتدرّب على متحدثين مختلفين");
EA_ROUTES["r12-multivoice"] = renderR12MultiVoice;

/* ============================================================
   245 — «سخّن قبل المهمة»: 6 عبارات ثم مهمة ثم مراجعة
   ============================================================ */
const R12_WARM = [
  { id: "meeting", title: "اجتماع فريق", mission: "تحدّث دقيقة عن تقدم مشروعك: ما تم، ما التالي، ما العائق.",
    phrases: [
      { en: "Let me give you a quick update.", ar: "دعني أعطيك تحديثاً سريعاً" },
      { en: "We finished the first part.", ar: "أنهينا الجزء الأول" },
      { en: "The next step is testing.", ar: "الخطوة التالية هي الاختبار" },
      { en: "We are blocked by one problem.", ar: "يعيقنا مشكلة واحدة" },
      { en: "I need your help with this.", ar: "أحتاج مساعدتك في هذا" },
      { en: "Does that make sense?", ar: "هل هذا واضح؟" }
    ] },
  { id: "interview", title: "مقابلة عمل", mission: "عرّف بنفسك في دقيقة: خبرتك، أقوى مهارة، ولماذا هذه الشركة.",
    phrases: [
      { en: "I have two years of experience.", ar: "عندي سنتان من الخبرة" },
      { en: "My strongest skill is problem solving.", ar: "أقوى مهاراتي حل المشكلات" },
      { en: "I worked on a team project.", ar: "عملت على مشروع فريق" },
      { en: "I learn new tools quickly.", ar: "أتعلّم الأدوات الجديدة بسرعة" },
      { en: "I am excited about this role.", ar: "أنا متحمس لهذا الدور" },
      { en: "Thank you for your time.", ar: "شكراً لوقتك" }
    ] },
  { id: "support", title: "مكالمة دعم", mission: "اشرح مشكلة في تطبيقك واطلب حلاً واضحاً وموعداً.",
    phrases: [
      { en: "I have a problem with my account.", ar: "عندي مشكلة في حسابي" },
      { en: "It started yesterday morning.", ar: "بدأت صباح أمس" },
      { en: "I already tried restarting it.", ar: "جرّبت إعادة التشغيل أصلاً" },
      { en: "Could you check, please?", ar: "هل يمكنك الفحص من فضلك؟" },
      { en: "How long will it take?", ar: "كم سيستغرق؟" },
      { en: "Please send me an update.", ar: "أرسل لي تحديثاً من فضلك" }
    ] }
];
let r12Warm = null;
function renderR12Warm() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔥 سخّن قبل المهمة</h2>
  <p class="muted">قبل أي مهمة كلام: دقيقتان تدريب على <b>6 عبارات ستحتاجها فيها تحديداً</b>، ثم المهمة مع قائمة تعلّم فيها ما استعملته فعلاً، ثم مراجعة قصيرة لما لم تستعمله. العبارة التي تستعملها بعد دقيقتين تثبت.</p>
  ${r12Pills("ea12_warm")}
  ${R12_WARM.map((t, i) => `<button class="btn" onclick="r12WarmStart(${i})">${esc(t.title)}</button>`).join(" ")}
  <div id="r12WarmBox"></div></div>`;
}
function r12WarmStart(i) {
  r12Warm = { t: R12_WARM[i], stage: "drill", qi: 0, got: 0, answered: -1, used: {} };
  r12WarmShow();
  const b = $("#r12WarmBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12WarmShow() {
  const box = $("#r12WarmBox"); if (!box || !r12Warm) return;
  const w = r12Warm, t = w.t;
  if (w.stage === "drill") {
    const p = t.phrases[w.qi];
    if (!p) { w.stage = "mission"; return r12WarmShow(); }
    const opts = r9Shuffle([p.ar].concat(r9Shuffle(t.phrases.filter((x) => x !== p)).slice(0, 2).map((x) => x.ar)));
    w.opts = opts;
    box.innerHTML = `<div class="word-card"><p class="muted">تسخين ${esc(t.title)} — عبارة ${w.qi + 1}/6</p>
    <p class="quiz-q" dir="ltr" style="text-align:left">${esc(p.en)}</p>
    <button class="btn" onclick="speak('${esc(p.en.replace(/'/g, ""))}')">🔊 اسمع وكرّر بصوت عالٍ</button>
    <p class="muted">ما معناها؟</p>
    <div>${opts.map((o, j) => `<button class="opt" ${w.answered >= 0 ? "disabled" : ""} onclick="r12WarmAnswer(${j})">${esc(o)}</button>`).join("")}</div>
    ${w.answered >= 0 ? `<div class="accent-box">${opts[w.answered] === p.ar ? "✅" : "❌ المعنى: " + esc(p.ar)}</div>
    <button class="btn green" onclick="r12Warm.qi++;r12Warm.answered=-1;r12WarmShow()">التالي ←</button>` : ""}
    </div>`;
  } else if (w.stage === "mission") {
    box.innerHTML = `<div class="word-card"><h3>🎯 المهمة: ${esc(t.title)}</h3>
    <p>${esc(t.mission)}</p>
    <p class="muted">تكلّم بصوت عالٍ (سجّل إن أردت)، وعلّم كل عبارة تستعملها فعلاً:</p>
    <p id="r12WarmTimer" class="pill">⏱️ 1:00</p>
    <button class="btn" onclick="r11Timer('r12WarmTimer',60)">▶️ مؤقت دقيقة</button>
    <button class="btn" onclick="r12WarmRec()">🎙️ سجّل</button> <span id="r12WarmRecOut"></span>
    ${t.phrases.map((p, j) => `<label style="display:block;margin:6px 0"><input type="checkbox" ${w.used[j] ? "checked" : ""} onchange="r12Warm.used[${j}]=this.checked"> <span dir="ltr">${esc(p.en)}</span></label>`).join("")}
    <button class="btn green" onclick="r12Warm.stage='review';r12WarmShow()">أنهيت المهمة — راجع</button></div>`;
  } else {
    const used = t.phrases.filter((p, j) => w.used[j]);
    const unused = t.phrases.filter((p, j) => !w.used[j]);
    box.innerHTML = `<div class="word-card"><h3>مراجعة التسخين</h3>
    <p>استعملت <b>${used.length}/6</b> من عبارات التسخين في كلامك فعلاً.</p>
    ${unused.length ? `<p class="muted">لم تستعمل:</p>${unused.map((p) => `<p dir="ltr" style="text-align:left">• ${esc(p.en)} <button class="btn" onclick="speak('${esc(p.en.replace(/'/g, ""))}')">🔊</button></p>`).join("")}
    <p class="muted">أعد المهمة الآن وحاول إدخال عبارتين منها — الاستعمال الثاني هو التثبيت.</p>` : `<p>🏅 استعملتها كلها!</p>`}
    <button class="btn green" onclick="r12Warm.stage='mission';r12Warm.used={};r12WarmShow()">أعد المهمة</button>
    <button class="btn" onclick="renderR12Warm()">مهمة أخرى</button></div>`;
    if (!w.saved) { w.saved = true; r12QuizDone("ea12_warm", used.length, 6, 15, "warm-up"); }
  }
}
function r12WarmAnswer(j) {
  const w = r12Warm, p = w.t.phrases[w.qi];
  w.answered = j;
  if (w.opts[j] === p.ar) w.got++;
  r12WarmShow();
}
async function r12WarmRec() {
  const out = $("#r12WarmRecOut");
  try {
    if (out) out.textContent = "🎙️ يسجّل… اضغط إيقاف";
    const p = r11Record(60);
    if (out) out.innerHTML = `<button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button>`;
    const r = await p;
    const url = URL.createObjectURL(r.blob);
    if (out) out.innerHTML = `<audio controls src="${url}"></audio> <span class="muted">${r.seconds} ثانية — اسمع نفسك، لا درجة آلية</span>`;
  } catch (e) { if (out) out.textContent = "الميكروفون غير متاح — تكلّم بصوت عالٍ بدون تسجيل."; }
}
r9Add(1, "🔥", "r12-warmup", "سخّن قبل المهمة", "6 عبارات قبل الكلام، ثم استعملها فيه");
EA_ROUTES["r12-warmup"] = renderR12Warm;

/* ============================================================
   246 — «سلّم الإصلاح»: ما تقوله حين لا تفهم
   4 حركات: أشر للمشكلة، حدّد الناقص، اختبر فهمك، أكّد وكمّل.
   ============================================================ */
const R12_REPAIR = [
  { scene: "مديرك يقول بسرعة: «Send the file to Sara before the call, and update the second sheet.» لم تلتقط اسم الملف.",
    steps: [
      { move: "أشر للمشكلة", q: "ماذا تقول أولاً؟", opts: ["Sorry, I didn't catch the file name.", "Yes, yes.", "What?"], a: 0, why: "تحديد الجزء الفائت بدقة أسرع من «لم أفهم» العامة." },
      { move: "حدّد الناقص", q: "كيف تضيّق الاحتمالات؟", opts: ["Did you say the budget file or the design file?", "Say everything again slowly.", "Never mind."], a: 0, why: "سؤال بخيارين يسهّل على الطرف الآخر الإجابة." },
      { move: "اختبر فهمك", q: "كيف تتأكد قبل التنفيذ؟", opts: ["So you need the budget file before the call, right?", "OK bye.", "I will guess."], a: 0, why: "إعادة صياغة فهمك تكشف الخطأ قبل أن يكلّفك." },
      { move: "أكّد وكمّل", q: "كيف تختم؟", opts: ["Got it, thanks. I'll send it now.", "Maybe.", "Silence."], a: 0, why: "تأكيد قصير + فعل تالٍ يغلق الحلقة." }
    ] },
  { scene: "عميل في مكالمة: «We need it by Thursday, not Friday, because the board meets early.» التبس عليك اليوم.",
    steps: [
      { move: "أشر للمشكلة", q: "ماذا تقول؟", opts: ["Sorry, I missed the day.", "Yes, Friday.", "Hmm."], a: 0, why: "لا تخمّن موعداً — اسأل عنه صراحة." },
      { move: "حدّد الناقص", q: "كيف تسأل؟", opts: ["Did you say Tuesday or Thursday?", "When?", "What day is today?"], a: 0, why: "Tuesday/Thursday أكثر يومين يلتبسان سماعاً." },
      { move: "اختبر فهمك", q: "كيف تتأكد؟", opts: ["So the deadline is Thursday, correct?", "Friday then.", "OK."], a: 0, why: "تثبيت الموعد بصوت عالٍ يمنع تسليماً متأخراً." },
      { move: "أكّد وكمّل", q: "الخاتمة؟", opts: ["Perfect, Thursday it is. I'll confirm by email.", "Fine.", "Bye."], a: 0, why: "تأكيد مكتوب بعد المكالمة يحمي الطرفين." }
    ] },
  { scene: "زميل يشرح خطوات تقنية بسرعة وتضيع عند الخطوة الثالثة.",
    steps: [
      { move: "أشر للمشكلة", q: "ماذا تقول؟", opts: ["Sorry, I lost you at step three.", "Continue.", "I know everything."], a: 0, why: "«فقدتك عند الخطوة الثالثة» توفّر إعادة الشرح كله." },
      { move: "حدّد الناقص", q: "كيف تضيّق؟", opts: ["Do I restart the server before or after the update?", "Explain again.", "What?"], a: 0, why: "سؤال ترتيب محدد بدل طلب إعادة عام." },
      { move: "اختبر فهمك", q: "كيف تتأكد؟", opts: ["So: update first, then restart. Right?", "Whatever.", "Yes."], a: 0, why: "تلخيص الترتيب يكشف أي قلب في الخطوات." },
      { move: "أكّد وكمّل", q: "الخاتمة؟", opts: ["Clear now, thank you. I'll do it and tell you.", "OK.", "Later."], a: 0, why: "شكر + التزام بإخبار النتيجة." }
    ] }
];
let r12Rep = null;
function renderR12Repair() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🪜 سلّم الإصلاح</h2>
  <p class="muted">ما تقوله حين لا تفهم، بدل أخطر عادة: هزّ الرأس وكأنك فهمت. أربع حركات: <b>أشر للمشكلة ← حدّد الناقص ← اختبر فهمك ← أكّد وكمّل</b>.</p>
  ${r12Pills("ea12_repair")}
  ${R12_REPAIR.map((s, i) => `<div class="word-card"><p>${esc(s.scene)}</p>
  <button class="btn green" onclick="r12RepStart(${i})">اصعد السلّم</button></div>`).join("")}
  <div id="r12RepBox"></div></div>`;
}
function r12RepStart(i) {
  r12Rep = { s: R12_REPAIR[i], i: 0, got: 0, answered: -1, order: null };
  r12RepShow();
  const b = $("#r12RepBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12RepShow() {
  const box = $("#r12RepBox"); if (!box || !r12Rep) return;
  const st = r12Rep.s.steps[r12Rep.i];
  if (!st) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🪜🎉</div>
    <p>صعدت السلّم كاملاً: <b>${r12Rep.got}/4</b> حركات صحيحة</p>
    <p class="muted">احفظ الحركات الأربع بترتيبها — هي شبكتك في أي اجتماع.</p>
    <button class="btn green" onclick="renderR12Repair()">موقف آخر</button></div>`;
    r12QuizDone("ea12_repair", r12Rep.got, 4, 10, "repair-ladder");
    return;
  }
  if (!r12Rep.order) r12Rep.order = r9Shuffle(st.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card">
  <p class="muted">الحركة ${r12Rep.i + 1}/4: <b>${esc(st.move)}</b></p>
  <p>${esc(st.q)}</p>
  <div>${r12Rep.order.map((x) => `<button class="opt" ${r12Rep.answered >= 0 ? "disabled" : ""} style="${r12Rep.answered >= 0 && x.j === st.a ? "border-color:#22c55e;background:#dcfce7" : r12Rep.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12RepAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}</div>
  ${r12Rep.answered >= 0 ? `<div class="accent-box"><p>${r12Rep.answered === st.a ? "✅" : "❌"} ${esc(st.why)}</p>
  <button class="btn" onclick="speak('${esc(st.opts[st.a].replace(/'/g, ""))}')">🔊 اسمعها وكرّرها</button></div>
  <button class="btn green" onclick="r12Rep.i++;r12Rep.answered=-1;r12Rep.order=null;r12RepShow()">الحركة التالية ←</button>` : ""}
  </div>`;
}
function r12RepAnswer(j) {
  const st = r12Rep.s.steps[r12Rep.i];
  r12Rep.answered = j;
  if (j === st.a) r12Rep.got++;
  r12RepShow();
}
r9Add(1, "🪜", "r12-repair", "سلّم الإصلاح", "ما تقوله حين لا تفهم، بدل السكوت");
EA_ROUTES["r12-repair"] = renderR12Repair;

/* ============================================================
   247 — «نفس الرسالة لثلاثة ناس»: بدّل الرسمية حسب المخاطَب
   ============================================================ */
const R12_REG = [
  { id: "delay", title: "تأجيل اجتماع الغد",
    models: {
      friend: "Hey! Can we move tomorrow's meeting? Something came up. Sorry!",
      colleague: "Hi team, could we move tomorrow's meeting to Thursday? Something urgent came up. Thanks!",
      manager: "Dear Ms. Ahmed, I am writing to request that we reschedule tomorrow's meeting, as an urgent matter has arisen. I apologise for any inconvenience and would be grateful for an alternative time."
    },
    notes: "صديق: اختصار وHey. زميل: could we + سبب قصير. مدير: Dear + I am writing to request + اعتذار رسمي بلا اختصارات." },
  { id: "help", title: "طلب مساعدة في مشكلة",
    models: {
      friend: "Hey, can you help me with this bug? It's driving me crazy!",
      colleague: "Hi Sara, could you take a look at this bug when you have a moment? I'd really appreciate it.",
      manager: "Dear Mr. Khalid, I would be grateful for your guidance on a technical issue we are facing. Please let me know a convenient time to discuss it."
    },
    notes: "كلما علت مكانة المخاطَب: خفّف الطلب (could / would be grateful) واذكر وقته واحترمه." },
  { id: "sorry", title: "اعتذار عن تأخير تسليم",
    models: {
      friend: "Sorry I'm late with the file! Sending it now.",
      colleague: "Sorry for the delay — the report took longer than expected. It's attached now.",
      manager: "Please accept my apologies for the delay in submitting the report. It is now complete and attached for your review."
    },
    notes: "الاعتذار الرسمي: Please accept my apologies + سبب بلا تبرير طويل + ما تم الآن." }
];
let r12Reg = null;
function r12RegCheck(text, level) {
  const t = " " + String(text || "") + " ";
  const has = (re) => re.test(t);
  const checks = [];
  if (level === "friend") {
    checks.push({ ok: has(/\b(hey|hi)\b/i), label: "تحية خفيفة (Hey/Hi)" });
    checks.push({ ok: has(/\b(can|could|please|thanks|sorry)\b/i), label: "طلب/اعتذار واضح" });
    checks.push({ ok: !has(/\b(dear|grateful|apologise|apologize)\b/i), label: "بلا رسمية جامدة" });
  } else if (level === "colleague") {
    checks.push({ ok: has(/\b(could|would|please)\b/i), label: "تخفيف الطلب (could/would/please)" });
    checks.push({ ok: has(/\b(thanks|thank you|appreciate)\b/i), label: "شكر" });
    checks.push({ ok: !has(/\bgonna\b|\bwanna\b/i), label: "بلا عامية مفرطة" });
  } else {
    checks.push({ ok: has(/\bdear\b/i), label: "تحية رسمية (Dear…)" });
    checks.push({ ok: has(/\b(grateful|apolog|request|please let me know|convenient)\b/i), label: "صيغة رسمية مهذبة" });
    checks.push({ ok: !has(/\b(hey|gonna|wanna|can't|don't|it's)\b/i), label: "بلا اختصارات (can't → cannot)" });
  }
  return checks;
}
async function renderR12Register() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎩 نفس الرسالة لثلاثة ناس</h2>
  <p class="muted">المشكلة ليست صحة الجملة بل مناسبتها للشخص: كلام الأصدقاء مع المدير يبدو مهملاً، والرسمي الجامد مع الصديق يبدو بارداً. اكتب الرسالة نفسها لصديق وزميل ومدير، وقارن ما تغيّر.</p>
  ${r12Pills("ea12_register")}
  ${R12_REG.map((t, i) => `<button class="btn" onclick="r12RegStart(${i})">${esc(t.title)}</button>`).join(" ")}
  <div id="r12RegBox"></div>
  <div class="word-card"><h3>👥 رسائل الأصدقاء للتصحيح</h3><div id="r12RegFeed"><p class="muted">جارٍ التحميل…</p></div></div></div>`;
  const feed = await r12Feed("register_posts", "ea12_register_posts");
  const el = $("#r12RegFeed");
  if (el) el.innerHTML = (feed.server ? "" : r9SqlNote("part23")) + r12FeedHTML(feed.rows, (r) =>
    `<div class="accent-box"><p class="muted">${esc(r.author_name || "")} • ${esc(r.task_title || "")} • ${r.created_at ? timeAgo(r.created_at) : ""}</p>
     <p dir="ltr" style="text-align:left"><b>Friend:</b> ${esc(r.friend_text || "")}<br><b>Colleague:</b> ${esc(r.colleague_text || "")}<br><b>Manager:</b> ${esc(r.manager_text || "")}</p></div>`);
}
function r12RegStart(i) {
  r12Reg = { t: R12_REG[i], shown: false };
  const box = $("#r12RegBox");
  box.innerHTML = `<div class="word-card"><h3>${esc(r12Reg.t.title)}</h3>
  ${[["friend", "🧑 لصديق"], ["colleague", "👔 لزميل"], ["manager", "🎩 لمدير/عميل"]].map(([k, label]) =>
    `<p><b>${label}</b></p><textarea id="r12Reg_${k}" dir="ltr" rows="3" style="width:100%" placeholder="Write it for this person..."></textarea>`).join("")}
  <button class="btn green" onclick="r12RegGrade()">قيّم وقارن بالنماذج</button>
  <div id="r12RegRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}
async function r12RegGrade() {
  const vals = {};
  let total = 0, got = 0, html = "";
  for (const k of ["friend", "colleague", "manager"]) {
    vals[k] = ($("#r12Reg_" + k)?.value || "").trim();
    if (r11Words(vals[k]).length < 4) return toast("✏️ اكتب النسخ الثلاث أولاً");
    const checks = r12RegCheck(vals[k], k);
    total += checks.length; got += checks.filter((c) => c.ok).length;
    html += `<div class="accent-box"><p><b>${k === "friend" ? "🧑 صديق" : k === "colleague" ? "👔 زميل" : "🎩 مدير"}</b></p>
    ${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
    <p class="muted">نموذج:</p><p dir="ltr" style="text-align:left">${esc(r12Reg.t.models[k])}</p></div>`;
  }
  html += `<p class="muted">${esc(r12Reg.t.notes)}</p>
  <button class="btn green" onclick="r12RegPost()">📤 انشرها لتصحيح الأصدقاء</button> <span id="r12RegPostOut"></span>`;
  $("#r12RegRes").innerHTML = html;
  r12Reg.vals = vals;
  r12QuizDone("ea12_register", got, total, 15, "register");
}
async function r12RegPost() {
  if (!r12Reg || !r12Reg.vals) return;
  const r = await r12Post("register_posts", "ea12_register_posts", {
    task_title: r12Reg.t.title, friend_text: r12Reg.vals.friend,
    colleague_text: r12Reg.vals.colleague, manager_text: r12Reg.vals.manager
  });
  const out = $("#r12RegPostOut");
  if (out) out.textContent = r.server ? "نُشرت ✅" : "حُفظت على جهازك (part23 غير مشغَّل بعد)";
}
r9Add(2, "🎩", "r12-register", "نفس الرسالة لثلاثة ناس", "بدّل الرسمية: صديق، زميل، مدير");
EA_ROUTES["r12-register"] = renderR12Register;

/* ============================================================
   248 — سجل قراءة موسعة: دقائق لا اختبار
   ============================================================ */
function r12ReadLog() { return r9Get("ea12_reading", []); }
function r12WeekMinutes(log, now) {
  const d = now ? new Date(now) : new Date();
  const day = (d.getDay() + 6) % 7; // الاثنين = 0
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  return log.filter((x) => new Date(x.date + "T00:00:00") >= monday)
    .reduce((s, x) => s + (Number(x.minutes) || 0), 0);
}
let r12ReadTimer = null;
async function renderR12Reading() {
  const log = r12ReadLog();
  const goal = r9Get("ea12_reading_goal", 60);
  const week = r12WeekMinutes(log);
  const pct = Math.min(100, Math.round((week / Math.max(1, goal)) * 100));
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📚 سجل قراءة موسعة</h2>
  <p class="muted">اقرأ السهل كثيراً وسجّل <b>الدقائق لا الاختبار</b>: نصوص سهلة تختارها أنت، رد فعل من سطرين بالإنجليزي، وبلا أسئلة فهم كل مرة — الحجم والاستمتاع أولاً.</p>
  <div class="accent-box"><p>هذا الأسبوع: <b>${week}</b> من <b>${goal}</b> دقيقة (${pct}٪)</p>
  <div style="background:#e5e7eb;border-radius:8px;height:14px"><div style="background:#22c55e;height:14px;border-radius:8px;width:${pct}%"></div></div>
  <p class="muted">الهدف الأسبوعي:
  ${[30, 60, 105, 150].map((g) => `<button class="btn" onclick="r9Set('ea12_reading_goal',${g});renderR12Reading()">${g} د</button>`).join(" ")}</p></div>
  <div class="word-card"><h3>جلسة قراءة الآن</h3>
  <p id="r12ReadClock" class="pill">⏱️ 0:00</p>
  <button class="btn green" onclick="r12ReadStartClock()">▶️ ابدأ المؤقت واقرأ</button>
  <button class="btn" onclick="r12ReadStopClock()">⏹️ أوقف</button>
  <p><input id="r12ReadTitle" dir="ltr" style="width:100%" placeholder="What did you read? (title)"></p>
  <p><input id="r12ReadMins" type="number" min="1" max="600" style="width:110px" placeholder="الدقائق"> دقيقة</p>
  <textarea id="r12ReadReact" dir="ltr" rows="2" style="width:100%" placeholder="Two lines in English: I liked... / I learned..."></textarea>
  <button class="btn green" onclick="r12ReadSave()">💾 سجّل الجلسة</button> <span id="r12ReadOut"></span></div>
  <div class="word-card"><h3>سجلّك</h3>
  ${log.length ? log.slice(0, 10).map((x) => `<p>📖 <b dir="ltr">${esc(x.title)}</b> — ${x.minutes} دقيقة • ${esc(x.date)}<br><span class="muted" dir="ltr">${esc(x.reaction || "")}</span></p>`).join("") : `<p class="muted">لا جلسات بعد — أول 15 دقيقة اليوم؟</p>`}
  </div>
  <div class="word-card"><h3>👥 دقائق المجموعة (المنشورة)</h3><div id="r12ReadFeed"><p class="muted">جارٍ التحميل…</p></div></div></div>`;
  const feed = await r12Feed("reading_logs", "ea12_reading_posts");
  const el = $("#r12ReadFeed");
  if (el) {
    const total = feed.rows.reduce((s, r) => s + (Number(r.minutes) || 0), 0);
    el.innerHTML = (feed.server ? "" : r9SqlNote("part23")) +
      `<p>مجموع المنشور: <b>${total}</b> دقيقة من ${feed.rows.length} جلسة</p>` +
      r12FeedHTML(feed.rows, (r) => `<p>📖 ${esc(r.author_name || "")} — <b dir="ltr">${esc(r.title || "")}</b> • ${r.minutes} دقيقة</p>`);
  }
}
function r12ReadStartClock() {
  r12ReadStopClock();
  const t0 = Date.now();
  r12ReadTimer = setInterval(() => {
    const el = $("#r12ReadClock");
    if (!el) { r12ReadStopClock(); return; }
    const s = Math.floor((Date.now() - t0) / 1000);
    el.textContent = "⏱️ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    const inp = $("#r12ReadMins");
    if (inp && s >= 60) inp.value = Math.max(1, Math.round(s / 60));
  }, 1000);
  toast("📚 اقرأ براحتك — المؤقت يعمل");
}
function r12ReadStopClock() { if (r12ReadTimer) { clearInterval(r12ReadTimer); r12ReadTimer = null; } }
async function r12ReadSave() {
  const title = ($("#r12ReadTitle")?.value || "").trim();
  const mins = parseInt($("#r12ReadMins")?.value || "0", 10);
  const react = ($("#r12ReadReact")?.value || "").trim();
  if (!title) return toast("✏️ اكتب عنوان ما قرأته");
  if (!mins || mins < 1) return toast("⏱️ اكتب عدد الدقائق");
  if (r11Words(react).length < 5) return toast("✏️ رد فعل من سطرين بالإنجليزي (5 كلمات+)");
  const log = r12ReadLog();
  log.unshift({ date: r9Today(), title: title, minutes: mins, reaction: react });
  r9Set("ea12_reading", log.slice(0, 200));
  r12ReadStopClock();
  const r = await r12Post("reading_logs", "ea12_reading_posts", { title: title, minutes: mins, reaction: react });
  r9XpOnce("ea12_reading_xp", 10, "extensive-reading");
  toast(r.server ? "📚 سُجّلت ونُشرت للمجموعة ✅" : "📚 سُجّلت على جهازك ✅");
  renderR12Reading();
}
r9Add(2, "📚", "r12-reading", "سجل قراءة موسعة", "اقرأ السهل كثيراً، سجّل الدقائق");
EA_ROUTES["r12-reading"] = renderR12Reading;

/* ============================================================
   249 — «اكتب تقرير عطل يفهمه أي مهندس»
   ============================================================ */
const R12_BUG_TASKS = [
  "زر تسجيل الدخول لا يعمل في تطبيق الهاتف بعد التحديث الأخير.",
  "الصورة الشخصية تظهر مقلوبة عند رفعها من الكاميرا.",
  "الإشعارات تصل مرتين لكل رسالة جديدة."
];
function r12BugCheck(f) {
  return [
    { ok: r11Words(f.title).length >= 4, label: "عنوان محدد (4 كلمات+): ماذا + أين" },
    { ok: /\d/.test(f.env) && r11Words(f.env).length >= 2, label: "بيئة: إصدار/جهاز/متصفح برقم" },
    { ok: f.steps.split("\n").filter((x) => x.trim()).length >= 3, label: "خطوات إعادة إنتاج مرقمة (3+)" },
    { ok: r11Words(f.expected).length >= 3, label: "المتوقع مكتوب" },
    { ok: r11Words(f.actual).length >= 3, label: "الفعلي مكتوب" },
    { ok: /\b(always|every|sometimes|once|\d+\s*(times|of))\b/i.test(f.freq), label: "كم مرة حدث (always / 3 of 5…)" }
  ];
}
async function renderR12Bug() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🐞 اكتب تقرير عطل يفهمه أي مهندس</h2>
  <p class="muted">عنوان محدد، بيئة، خطوات إعادة إنتاج مرقمة، المتوقع مقابل الفعلي، وكم مرة حدث — ثم صديق يحاول «إعادة الإنتاج» من نصّك وحده ويقول أين علق. خطوة ناقصة واحدة تكلّف فريقاً يوماً.</p>
  ${r12Pills("ea12_bug")}
  <div class="word-card"><p class="muted">مهمتك:</p><p><b>${esc(R12_BUG_TASKS[new Date().getDate() % R12_BUG_TASKS.length])}</b></p>
  <p><b>Title</b></p><input id="r12BugTitle" dir="ltr" style="width:100%" placeholder="Login button does nothing on Android">
  <p><b>Environment</b> (version / device / browser)</p><input id="r12BugEnv" dir="ltr" style="width:100%" placeholder="App 2.4.1, Android 14, Chrome 120">
  <p><b>Steps to reproduce</b> (one step per line)</p><textarea id="r12BugSteps" dir="ltr" rows="4" style="width:100%" placeholder="1. Open the app&#10;2. Tap Login&#10;3. Enter email and password"></textarea>
  <p><b>Expected</b></p><input id="r12BugExpected" dir="ltr" style="width:100%" placeholder="The home screen opens">
  <p><b>Actual</b></p><input id="r12BugActual" dir="ltr" style="width:100%" placeholder="Nothing happens, no error message">
  <p><b>How often?</b></p><input id="r12BugFreq" dir="ltr" style="width:100%" placeholder="Every time (5 of 5)">
  <button class="btn green" onclick="r12BugGrade()">افحص التقرير</button>
  <div id="r12BugRes"></div></div>
  <div class="word-card"><h3>👥 تقارير الأصدقاء — حاول إعادة الإنتاج من النص وحده</h3><div id="r12BugFeed"><p class="muted">جارٍ التحميل…</p></div></div></div>`;
  const feed = await r12Feed("bug_reports", "ea12_bug_posts");
  const el = $("#r12BugFeed");
  if (el) el.innerHTML = (feed.server ? "" : r9SqlNote("part23")) + r12FeedHTML(feed.rows, (r) =>
    `<div class="accent-box"><p class="muted">${esc(r.author_name || "")} • ${r.created_at ? timeAgo(r.created_at) : ""}</p>
     <p dir="ltr" style="text-align:left"><b>${esc(r.title || "")}</b><br>${esc(r.body || "").replace(/\n/g, "<br>")}</p>
     <p class="muted">هل تستطيع إعادة الإنتاج من هذا النص وحده؟ أين علقت؟ اكتب له في دردشة الأصدقاء.</p></div>`);
}
function r12BugFields() {
  return {
    title: ($("#r12BugTitle")?.value || "").trim(), env: ($("#r12BugEnv")?.value || "").trim(),
    steps: ($("#r12BugSteps")?.value || "").trim(), expected: ($("#r12BugExpected")?.value || "").trim(),
    actual: ($("#r12BugActual")?.value || "").trim(), freq: ($("#r12BugFreq")?.value || "").trim()
  };
}
function r12BugGrade() {
  const f = r12BugFields();
  const checks = r12BugCheck(f);
  const got = checks.filter((c) => c.ok).length;
  $("#r12BugRes").innerHTML = `<div class="accent-box">
  ${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p><b>${got}/${checks.length}</b> ${got === checks.length ? "— تقرير يفهمه أي مهندس 🐞✅" : "— أكمل الناقص قبل الإرسال"}</p>
  ${got >= 4 ? `<button class="btn green" onclick="r12BugPost()">📤 انشره ليجرّب صديق إعادة الإنتاج</button> <span id="r12BugPostOut"></span>` : ""}
  </div>`;
  r12QuizDone("ea12_bug", got, checks.length, 15, "bug-report");
}
async function r12BugPost() {
  const f = r12BugFields();
  const body = "Environment: " + f.env + "\nSteps:\n" + f.steps + "\nExpected: " + f.expected + "\nActual: " + f.actual + "\nFrequency: " + f.freq;
  const r = await r12Post("bug_reports", "ea12_bug_posts", { title: f.title, body: body });
  const out = $("#r12BugPostOut");
  if (out) out.textContent = r.server ? "نُشر ✅" : "حُفظ على جهازك (part23 غير مشغَّل بعد)";
}
r9Add(2, "🐞", "r12-bugreport", "اكتب تقرير عطل", "يفهمه أي مهندس من أول قراءة");
EA_ROUTES["r12-bugreport"] = renderR12Bug;

/* ============================================================
   250 — «كلمة واحدة، خمسة معانٍ»: شبكة معاني run/set/issue…
   ============================================================ */
const R12_POLY = [
  { word: "run", core: "المعنى الأساسي: يجري / يتحرك باستمرار", items: [
    { s: "She runs a small company in Khartoum.", opts: ["تدير", "تركض", "تهرب"], a: 0 },
    { s: "The app runs slowly on old phones.", opts: ["يعمل/يشتغل", "يركض", "يدير"], a: 0 },
    { s: "Please run the tests before you push.", opts: ["شغّل/نفّذ", "اركض", "أدر"], a: 0 },
    { s: "We ran out of time in the meeting.", opts: ["نفد وقتنا", "ركضنا خارجاً", "أدرنا الوقت"], a: 0 } ] },
  { word: "issue", core: "المعنى الأساسي: شيء يخرج/يُطرح", items: [
    { s: "There is an issue with the login page.", opts: ["مشكلة", "إصدار مجلة", "يُصدر"], a: 0 },
    { s: "I bought the June issue of the magazine.", opts: ["عدد/إصدار", "مشكلة", "قضية"], a: 0 },
    { s: "The bank will issue a new card.", opts: ["يُصدر", "يشتكي", "يناقش"], a: 0 },
    { s: "Climate is a serious issue for farmers.", opts: ["قضية/موضوع مهم", "بطاقة", "عدد"], a: 0 } ] },
  { word: "set", core: "المعنى الأساسي: يضع شيئاً في مكانه", items: [
    { s: "Set the meeting for Monday morning.", opts: ["حدّد/رتّب", "اجلس", "مجموعة"], a: 0 },
    { s: "I bought a set of tools.", opts: ["مجموعة/طقم", "حدّد", "غروب"], a: 0 },
    { s: "The sun sets at six in winter.", opts: ["تغرب", "تحدّد", "تجلس"], a: 0 },
    { s: "Are you all set for the trip?", opts: ["جاهز تماماً", "جالس", "محدد"], a: 0 } ] },
  { word: "get", core: "المعنى الأساسي: يحصل/يصل", items: [
    { s: "I got your email this morning.", opts: ["وصلني/استلمت", "فهمت", "أصبحت"], a: 0 },
    { s: "I don't get this joke.", opts: ["لا أفهم", "لا أستلم", "لا أصل"], a: 0 },
    { s: "It is getting cold outside.", opts: ["يصبح/يزداد", "يحصل", "يصل"], a: 0 },
    { s: "We get to the office at eight.", opts: ["نصل", "نفهم", "نصبح"], a: 0 } ] },
  { word: "point", core: "المعنى الأساسي: نقطة/اتجاه", items: [
    { s: "That is a good point.", opts: ["نقطة/ملاحظة مهمة", "يشير", "هدف"], a: 0 },
    { s: "Please point to the error.", opts: ["أشر إلى", "لاحظ", "سجّل"], a: 0 },
    { s: "What is the point of this meeting?", opts: ["الهدف/الفائدة", "النقطة", "الاتجاه"], a: 0 },
    { s: "At this point, we need a decision.", opts: ["في هذه المرحلة", "عند هذه النقطة على الخريطة", "بهذا الهدف"], a: 0 } ] }
];
let r12Poly = null;
function renderR12Poly() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🕸️ كلمة واحدة، خمسة معانٍ</h2>
  <p class="muted">أخطر كلمة هي التي تظن أنك تعرفها بمعنى واحد، فتقرأ الجملة كلها غلط بثقة. اختر المعنى من السياق واربطه بالمعنى الأساسي، ثم استعمل معنى جديداً في جملة من عندك.</p>
  ${r12Pills("ea12_poly")}
  ${R12_POLY.map((w, i) => `<button class="btn" onclick="r12PolyStart(${i})"><span dir="ltr">${esc(w.word)}</span></button>`).join(" ")}
  <div id="r12PolyBox"></div></div>`;
}
function r12PolyStart(i) {
  const w = R12_POLY[i];
  r12Poly = { w: w, items: r9Shuffle(w.items), i: 0, got: 0, answered: -1, order: null };
  r12PolyShow();
  const b = $("#r12PolyBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12PolyShow() {
  const box = $("#r12PolyBox"); if (!box || !r12Poly) return;
  const it = r12Poly.items[r12Poly.i];
  if (!it) {
    box.innerHTML = `<div class="word-card"><h3>شبكة «<span dir="ltr">${esc(r12Poly.w.word)}</span>»</h3>
    <p>أصبت <b>${r12Poly.got}/${r12Poly.items.length}</b> معانٍ من السياق.</p>
    <p class="muted">الآن استعمل معنى جديداً عليك في جملة من عندك:</p>
    <textarea id="r12PolySent" dir="ltr" rows="2" style="width:100%" placeholder="Write your sentence with ${esc(r12Poly.w.word)}..."></textarea>
    <button class="btn green" onclick="r12PolySentence()">تحقق</button>
    <div id="r12PolySentRes"></div></div>`;
    r12QuizDone("ea12_poly", r12Poly.got, r12Poly.items.length, 10, "polysemy");
    return;
  }
  if (!r12Poly.order) r12Poly.order = r9Shuffle(it.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card">
  <p class="muted">${esc(r12Poly.w.core)} • جملة ${r12Poly.i + 1}/${r12Poly.items.length}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(it.s)}</p>
  <button class="btn" onclick="speak('${esc(it.s.replace(/'/g, ""))}')">🔊</button>
  <p class="muted">ما معنى «<span dir="ltr">${esc(r12Poly.w.word)}</span>» هنا؟</p>
  <div>${r12Poly.order.map((x) => `<button class="opt" ${r12Poly.answered >= 0 ? "disabled" : ""} style="${r12Poly.answered >= 0 && x.j === it.a ? "border-color:#22c55e;background:#dcfce7" : r12Poly.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12PolyAnswer(${x.j})">${esc(x.o)}</button>`).join("")}</div>
  ${r12Poly.answered >= 0 ? `<button class="btn green" onclick="r12Poly.i++;r12Poly.answered=-1;r12Poly.order=null;r12PolyShow()">التالي ←</button>` : ""}
  </div>`;
}
function r12PolyAnswer(j) {
  const it = r12Poly.items[r12Poly.i];
  r12Poly.answered = j;
  if (j === it.a) r12Poly.got++;
  r12PolyShow();
}
function r12PolySentence() {
  const s = ($("#r12PolySent")?.value || "").trim();
  const used = r11Words(s).some((x) => x.startsWith(r12Poly.w.word));
  const el = $("#r12PolySentRes");
  if (used && r11Words(s).length >= 5) {
    el.innerHTML = `<p>🏅 جملة من عندك بالمعنى الجديد — هكذا تثبت الشبكة.</p>
    <button class="btn green" onclick="renderR12Poly()">كلمة أخرى</button>`;
    r9XpOnce("ea12_poly_sent_xp", 5, "polysemy-sentence");
  } else el.innerHTML = `<p class="muted">جملة كاملة (5 كلمات+) فيها «<span dir="ltr">${esc(r12Poly.w.word)}</span>» أو صورة منها.</p>`;
}
r9Add(3, "🕸️", "r12-polysemy", "كلمة واحدة، خمسة معانٍ", "run وset وissue من السياق");
EA_ROUTES["r12-polysemy"] = renderR12Poly;

/* ============================================================
   251 — «توقّع قبل ما تسمع»: خمّن المحتوى ثم تحقق
   ============================================================ */
const R12_PREDICT = [
  { title: "A Problem with the New Update", keys: ["update", "slow", "fix"],
    text: "Sara: Did you install the new update? Omar: Yes, but the app is very slow now. Sara: The company knows about it. They will fix it this week. Omar: Good. I will wait for the fix." },
  { title: "Planning the Team Trip", keys: ["bus", "Saturday", "food"],
    text: "Ali: We will travel by bus on Saturday morning. Mona: Who will bring the food? Ali: Each person brings one dish. Mona: Perfect. I will bring sandwiches for everyone." },
  { title: "The Job Interview", keys: ["experience", "team", "start"],
    text: "Manager: Tell me about your experience. Huda: I worked with a small team for two years. Manager: When can you start? Huda: I can start next Monday." },
  { title: "A Call to the Doctor", keys: ["pain", "appointment", "tomorrow"],
    text: "Patient: I have pain in my back since yesterday. Doctor: You need an appointment for a check. Patient: Can I come tomorrow? Doctor: Yes, tomorrow at ten in the morning." }
];
let r12Pred = null;
function renderR12Predict() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔮 توقّع قبل ما تسمع</h2>
  <p class="muted">العنوان و3 كلمات مفتاحية فقط: اكتب توقعين قبل السماع، ثم اسمع وعلّم توقعاتك صح/جزئي/غلط، واسمع مرة ثانية لتلتقط ما فاتك. التوقع يجهّز أذنك لما تبحث عنه.</p>
  ${r12Pills("ea12_predict")}
  ${R12_PREDICT.map((t, i) => `<div class="word-card"><b dir="ltr">${esc(t.title)}</b>
  <p class="muted">كلمات مفتاحية: <span dir="ltr">${t.keys.map((k) => esc(k)).join(" • ")}</span></p>
  <button class="btn green" onclick="r12PredStart(${i})">توقّع ثم اسمع</button></div>`).join("")}
  <div id="r12PredBox"></div></div>`;
}
function r12PredStart(i) {
  r12Pred = { t: R12_PREDICT[i], stage: "predict", listens: 0, marks: {} };
  r12PredShow();
  const b = $("#r12PredBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12PredShow() {
  const box = $("#r12PredBox"); if (!box || !r12Pred) return;
  const p = r12Pred, t = p.t;
  if (p.stage === "predict") {
    box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(t.title)}</h3>
    <p class="muted">من العنوان والكلمات (${t.keys.map((k) => esc(k)).join("، ")}): من يتكلم؟ ما المشكلة؟ ما القرار؟ اكتب توقعين:</p>
    <p><input id="r12Pred1" dir="ltr" style="width:100%" placeholder="I think the problem is..."></p>
    <p><input id="r12Pred2" dir="ltr" style="width:100%" placeholder="I think they will decide..."></p>
    <button class="btn green" onclick="r12PredListenStage()">🎧 اسمع الآن وتحقق</button></div>`;
  } else {
    box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(t.title)}</h3>
    <p class="muted">توقعاك:</p>
    ${p.preds.map((x, j) => `<div class="accent-box"><p dir="ltr" style="text-align:left">${esc(x)}</p>
      ${["صح ✅", "جزئي 🟡", "غلط ❌"].map((m, k) => `<button class="btn" style="${p.marks[j] === k ? "border:2px solid #22c55e" : ""}" onclick="r12PredMark(${j},${k})">${m}</button>`).join(" ")}
      </div>`).join("")}
    <button class="btn green" onclick="r12PredPlay()">🔊 اسمع الحوار (${p.listens})</button>
    <p class="muted">اسمع مرة ثانية بعد تعليم التوقعات لتلتقط ما فاتك، ثم افتح النص:</p>
    <button class="btn" onclick="r12PredReveal()">👀 أظهر النص</button>
    <div id="r12PredText"></div></div>`;
  }
}
function r12PredListenStage() {
  const a = ($("#r12Pred1")?.value || "").trim();
  const b = ($("#r12Pred2")?.value || "").trim();
  if (r11Words(a).length < 3 || r11Words(b).length < 3) return toast("✏️ اكتب توقعين كاملين أولاً");
  r12Pred.preds = [a, b];
  r12Pred.stage = "listen";
  r12PredShow();
  r12PredPlay();
}
function r12PredPlay() {
  r12Pred.listens++;
  speak(r12Pred.t.text);
  const box = $("#r12PredBox");
  if (box) r12PredShow();
}
function r12PredMark(j, k) {
  r12Pred.marks[j] = k;
  r12PredShow();
  if (Object.keys(r12Pred.marks).length === 2 && !r12Pred.saved) {
    r12Pred.saved = true;
    const score = [0, 1].reduce((s, x) => s + (r12Pred.marks[x] === 0 ? 2 : r12Pred.marks[x] === 1 ? 1 : 0), 0);
    r12QuizDone("ea12_predict", score, 4, 10, "pre-listening");
    toast("🔮 سُجّلت توقعاتك: " + score + "/4");
  }
}
function r12PredReveal() {
  if (r12Pred.listens < 2) return toast("🎧 اسمع مرتين أولاً — الثانية لالتقاط ما فاتك");
  const el = $("#r12PredText");
  if (el) el.innerHTML = `<p dir="ltr" style="text-align:left" class="accent-box">${esc(r12Pred.t.text)}</p>
  <button class="btn green" onclick="renderR12Predict()">حوار آخر</button>`;
}
r9Add(1, "🔮", "r12-predict", "توقّع قبل ما تسمع", "خمّن المحتوى ثم تحقق بأذنك");
EA_ROUTES["r12-predict"] = renderR12Predict;

/* ============================================================
   252 — «صحّح بالتلميح، ما بالإجابة»
   تلميح نوع الخطأ ← أول كلمة صحيحة ← الإجابة؛ XP إن أصلحتها قبل كشفها.
   ============================================================ */
const R12_HINT_SEED = [
  { original: "I go to work yesterday by bus.", corrected: "I went to work yesterday by bus.", hint_type: "زمن الفعل (yesterday = ماضٍ)" },
  { original: "She don't like coffee.", corrected: "She doesn't like coffee.", hint_type: "اتفاق الفاعل مع الفعل (she)" },
  { original: "I am engineer in a big company.", corrected: "I am an engineer in a big company.", hint_type: "أداة نكرة قبل المهنة" },
  { original: "He is more taller than his brother.", corrected: "He is taller than his brother.", hint_type: "مقارنة مزدوجة" },
  { original: "We discussed about the plan.", corrected: "We discussed the plan.", hint_type: "حرف جر زائد بعد الفعل" },
  { original: "I have lived here since three years.", corrected: "I have lived here for three years.", hint_type: "for للمدة وsince لنقطة البداية" }
];
function r12FirstDiffWord(original, corrected) {
  const a = r11Words(original), b = r11Words(corrected);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return b[i] || "";
  }
  return "";
}
let r12Hint = null;
async function renderR12Hint() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>💡 صحّح بالتلميح، ما بالإجابة</h2>
  <p class="muted">حين يصحح صديق جملتك لا ترى الإجابة فوراً: تلميح بنوع الخطأ، ثم أول كلمة صحيحة، ثم الإجابة — وتحاول إصلاحها بنفسك بين كل مستوى. الإصلاح الذي تصنعه بنفسك يثبت أكثر.</p>
  ${r12Pills("ea12_hint")}
  <button class="btn green" onclick="r12HintStart()">▶️ جلسة تصحيح بالتلميح</button>
  <div id="r12HintBox"></div>
  <div class="word-card"><h3>✏️ أضف جملة لصديقك (أصل + تصحيح + نوع الخطأ)</h3>
  <p><input id="r12HintOrig" dir="ltr" style="width:100%" placeholder="Original (with the mistake)"></p>
  <p><input id="r12HintCorr" dir="ltr" style="width:100%" placeholder="Corrected version"></p>
  <p><input id="r12HintType" style="width:100%" placeholder="نوع الخطأ: زمن / حرف جر / ترتيب…"></p>
  <button class="btn green" onclick="r12HintPost()">📤 انشرها كتحدي تلميح</button> <span id="r12HintPostOut"></span>
  <div id="r12HintFeed"><p class="muted">جارٍ التحميل…</p></div></div></div>`;
  const feed = await r12Feed("hint_corrections", "ea12_hint_posts");
  const el = $("#r12HintFeed");
  if (el) {
    r12HintFeedRows = feed.rows;
    el.innerHTML = (feed.server ? "" : r9SqlNote("part23")) +
      (feed.rows.length ? `<p class="muted">${feed.rows.length} تحدياً من الأصدقاء سيدخل جلستك القادمة.</p>` : `<p class="muted">لا تحديات أصدقاء بعد — الجلسة تستعمل أمثلة جاهزة.</p>`);
  }
}
let r12HintFeedRows = [];
function r12HintStart() {
  const fromFriends = (r12HintFeedRows || []).map((r) => ({ original: r.original, corrected: r.corrected, hint_type: r.hint_type || "خطأ ما" }));
  const pool = r9Shuffle(fromFriends.concat(R12_HINT_SEED)).slice(0, 6);
  r12Hint = { items: pool, i: 0, level: 0, got: 0, revealed: false };
  r12HintShow();
}
function r12HintShow(msg) {
  const box = $("#r12HintBox"); if (!box || !r12Hint) return;
  const it = r12Hint.items[r12Hint.i];
  if (!it) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">💡🎉</div>
    <p>أصلحت بنفسك <b>${r12Hint.got}/${r12Hint.items.length}</b> قبل كشف الإجابة</p>
    <button class="btn green" onclick="r12HintStart()">جلسة أخرى</button></div>`;
    r12QuizDone("ea12_hint", r12Hint.got, r12Hint.items.length, 15, "hint-correction");
    return;
  }
  const firstWord = r12FirstDiffWord(it.original, it.corrected);
  box.innerHTML = `<div class="word-card">
  <p class="muted">جملة ${r12Hint.i + 1}/${r12Hint.items.length} — فيها خطأ واحد. أصلحها بنفسك:</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(it.original)}</p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  ${r12Hint.level >= 1 ? `<p>💡 تلميح 1 — نوع الخطأ: <b>${esc(it.hint_type)}</b></p>` : ""}
  ${r12Hint.level >= 2 ? `<p>💡 تلميح 2 — الكلمة الصحيحة في موضع الخطأ تبدأ بـ: <b dir="ltr">${esc(firstWord)}</b></p>` : ""}
  ${r12Hint.revealed ? `<p>✅ الإجابة: <b dir="ltr">${esc(it.corrected)}</b></p>
    <button class="btn green" onclick="r12Hint.i++;r12Hint.level=0;r12Hint.revealed=false;r12HintShow()">التالي ←</button>`
  : `<textarea id="r12HintTry" dir="ltr" rows="2" style="width:100%" placeholder="Write the corrected sentence..."></textarea>
    <button class="btn green" onclick="r12HintTry()">تحقق من إصلاحي</button>
    ${r12Hint.level < 2 ? `<button class="btn" onclick="r12Hint.level++;r12HintShow()">💡 تلميح أقوى</button>` : `<button class="btn" onclick="r12Hint.revealed=true;r12HintShow()">👀 اكشف الإجابة</button>`}`}
  </div>`;
}
function r12HintTry() {
  const it = r12Hint.items[r12Hint.i];
  const v = ($("#r12HintTry")?.value || "").trim();
  if (r11Norm(v) === r11Norm(it.corrected)) {
    r12Hint.got++;
    r12Hint.revealed = true;
    r12HintShow(`🏅 أصلحتها بنفسك${r12Hint.level === 0 ? " بلا أي تلميح!" : " بعد " + r12Hint.level + " تلميح"} — هذا الإصلاح يثبت.`);
  } else {
    const ov = r11WordOverlap(it.corrected, v);
    r12HintShow(`⚠️ ليست بعد (${ov.pct}٪ من كلمات الإجابة) — جرّب تلميحاً أقوى أو حاول مجدداً.`);
  }
}
async function r12HintPost() {
  const original = ($("#r12HintOrig")?.value || "").trim();
  const corrected = ($("#r12HintCorr")?.value || "").trim();
  const hintType = ($("#r12HintType")?.value || "").trim();
  if (r11Words(original).length < 3 || r11Words(corrected).length < 3) return toast("✏️ اكتب الأصل والتصحيح");
  if (r11Norm(original) === r11Norm(corrected)) return toast("⚠️ الأصل والتصحيح متطابقان — أين الخطأ؟");
  if (!hintType) return toast("💡 اكتب نوع الخطأ (هو التلميح الأول)");
  const r = await r12Post("hint_corrections", "ea12_hint_posts", { original: original, corrected: corrected, hint_type: hintType });
  const out = $("#r12HintPostOut");
  if (out) out.textContent = r.server ? "نُشرت ✅" : "حُفظت على جهازك (part23 غير مشغَّل بعد)";
  renderR12Hint();
}
r9Add(4, "💡", "r12-hintfix", "صحّح بالتلميح، ما بالإجابة", "أصلح خطأك بنفسك قبل كشف الصح");
EA_ROUTES["r12-hintfix"] = renderR12Hint;

/* ============================================================
   253 — «وين وقفت؟»: خريطة تعثرك أثناء الكلام
   زر «علقت هنا» أثناء دقيقة كلام + خط زمني + إعادة جملة التعثر.
   ============================================================ */
let r12Stall = null;
function renderR12Stall() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🗺️ وين وقفت؟</h2>
  <p class="muted">تكلّم دقيقة حرة واضغط <b>«علقت هنا»</b> كلما تعثرت أو بحثت عن كلمة. سترى خطاً زمنياً بعلامات تعثرك، فتتدرب على نقطة الانكسار نفسها بدل إعادة الكلام كله. لا درجة نطق مختلقة — العلامات منك أنت.</p>
  ${r12Pills("ea12_stall")}
  <div class="word-card">
  <p class="muted">موضوعك: <b>${esc(["احكِ عن يومك أمس", "صف مدينتك لزائر", "اشرح مشروعاً عملت عليه", "ماذا ستفعل في العطلة؟"][new Date().getDate() % 4])}</b></p>
  <p id="r12StallClock" class="pill">⏱️ 0:00 / 1:00</p>
  <button class="btn green" onclick="r12StallStart()">🎙️ ابدأ الدقيقة</button>
  <button class="btn" id="r12StallBtn" disabled onclick="r12StallMark()">🛑 علقت هنا</button>
  <button class="btn" onclick="r12StallFinish()">⏹️ أنهيت</button>
  <div id="r12StallMap"></div>
  <div id="r12StallRetry"></div>
  </div></div>`;
}
function r12StallStart() {
  r12Stall = { t0: Date.now(), marks: [], done: false };
  const btn = $("#r12StallBtn"); if (btn) btn.disabled = false;
  r12Stall.recP = r11Record(60).catch(() => null);
  r12Stall.iv = setInterval(() => {
    const el = $("#r12StallClock");
    if (!el || !r12Stall) { if (r12Stall && r12Stall.iv) clearInterval(r12Stall.iv); return; }
    const s = Math.min(60, Math.floor((Date.now() - r12Stall.t0) / 1000));
    el.textContent = "⏱️ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " / 1:00";
    if (s >= 60) r12StallFinish();
  }, 500);
  r12StallDraw();
}
function r12StallMark() {
  if (!r12Stall || r12Stall.done) return;
  const s = Math.round((Date.now() - r12Stall.t0) / 1000);
  r12Stall.marks.push(Math.min(60, s));
  r12StallDraw();
}
function r12StallDraw() {
  const el = $("#r12StallMap"); if (!el || !r12Stall) return;
  el.innerHTML = `<div style="position:relative;background:#e5e7eb;border-radius:8px;height:22px;margin:10px 0">
  ${r12Stall.marks.map((m) => `<span title="${m}s" style="position:absolute;left:${(m / 60) * 100}%;top:1px">🛑</span>`).join("")}
  </div><p class="muted">علامات التعثر: ${r12Stall.marks.length}${r12Stall.marks.length ? " عند الثواني: " + r12Stall.marks.join("، ") : " — اضغط «علقت هنا» عند كل تعثر"}</p>`;
}
async function r12StallFinish() {
  if (!r12Stall || r12Stall.done) return;
  r12Stall.done = true;
  if (r12Stall.iv) clearInterval(r12Stall.iv);
  const btn = $("#r12StallBtn"); if (btn) btn.disabled = true;
  r11StopRec();
  const rec = r12Stall.recP ? await r12Stall.recP : null;
  r12StallDraw();
  const el = $("#r12StallRetry");
  const marks = r12Stall.marks.slice();
  if (el) el.innerHTML = `
  ${rec ? `<p><audio controls src="${URL.createObjectURL(rec.blob)}"></audio> <span class="muted">اسمع نفسك عند علامات 🛑</span></p>` : `<p class="muted">لا تسجيل (الميكروفون غير متاح) — الخريطة وحدها تكفي للتدريب.</p>`}
  <p><b>أعد جملة التعثر وحدها:</b> اكتب الجملة التي علقت فيها، والكلمة التي بحثت عنها ستدخل مراجعتك.</p>
  <textarea id="r12StallSent" dir="ltr" rows="2" style="width:100%" placeholder="The sentence where I got stuck..."></textarea>
  <p><input id="r12StallWord" dir="ltr" style="width:60%" placeholder="The word I searched for">
  <input id="r12StallWordAr" style="width:35%" placeholder="معناها بالعربي"></p>
  <button class="btn green" onclick="r12StallSave()">💾 احفظ وأعد تسجيل الجملة</button>
  <span id="r12StallOut"></span>`;
  const score = Math.max(0, 10 - marks.length);
  r12QuizDone("ea12_stall", score, 10, 10, "stall-map");
}
async function r12StallSave() {
  const sent = ($("#r12StallSent")?.value || "").trim();
  const word = ($("#r12StallWord")?.value || "").trim();
  const ar = ($("#r12StallWordAr")?.value || "").trim();
  if (r11Words(sent).length < 4) return toast("✏️ اكتب جملة التعثر كاملة");
  if (word && ar && typeof r9SaveWord === "function") r9SaveWord({ en: word, ar: ar });
  const out = $("#r12StallOut");
  if (out) out.innerHTML = `<button class="btn" onclick="speak('${esc(sent.replace(/'/g, ""))}')">🔊 اسمعها صحيحة وكرّرها</button>
  <span class="muted">${word ? "«" + esc(word) + "» دخلت كلماتك للمراجعة ✅" : ""}</span>`;
  r9XpOnce("ea12_stall_retry_xp", 5, "stall-retry");
}
r9Add(1, "🗺️", "r12-stallmap", "وين وقفت؟", "خريطة تعثرك أثناء الكلام");
EA_ROUTES["r12-stallmap"] = renderR12Stall;

/* ============================================================
   254 — «النتيجة أولاً» (BLUF): تحديث يفهمه المدير في 10 ثوانٍ
   ============================================================ */
const R12_BLUF = [
  { messy: ["The server was old and the team worked all night.", "We need one more week to finish the migration.", "The launch will move from Monday to next Monday.", "I need your approval for the new date today."],
    order: [2, 3, 1, 0], why: "النتيجة (تأجيل الإطلاق) أولاً، ثم القرار المطلوب، ثم السبب، والتفاصيل أخيراً." },
  { messy: ["We tested three payment companies and read their documents.", "Payments are working again for all users.", "One company was cheaper but slower.", "No action is needed from you."],
    order: [1, 3, 0, 2], why: "الخبر الجيد أولاً: عادت المدفوعات. ثم «لا إجراء مطلوب» حتى لا يقلق المدير." },
  { messy: ["The design files arrived late from the client.", "We can still finish on time if we cut the reports page.", "The main screens are ready.", "Please choose: cut reports, or delay one week."],
    order: [1, 3, 2, 0], why: "الخلاصة مع الحل أولاً، ثم القرار المطلوب بصيغة خيارين واضحين." }
];
let r12Bluf = null;
function renderR12Bluf() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📌 النتيجة أولاً (BLUF)</h2>
  <p class="muted">تحديث يفهمه المدير في 10 ثوانٍ: الخلاصة والأثر أولاً، ثم القرار المطلوب، والتفاصيل التقنية بعدها. المهندس الذي يبدأ بالسبب التقني يخسر انتباه المدير قبل أن يصل للنتيجة.</p>
  ${r12Pills("ea12_bluf")}
  <button class="btn green" onclick="r12BlufStart()">▶️ تمرين إعادة ترتيب</button>
  <div id="r12BlufBox"></div>
  <div class="word-card"><h3>✏️ اكتب تحديثك أنت</h3>
  <p><b>1) النتيجة/الأثر</b> (جملة واحدة)</p><input id="r12BlufBottom" dir="ltr" style="width:100%" placeholder="The launch will move to next Monday.">
  <p><b>2) ما أحتاجه منك</b></p><input id="r12BlufAsk" dir="ltr" style="width:100%" placeholder="I need your approval today.">
  <p><b>3) التفاصيل</b> (بعدها فقط)</p><textarea id="r12BlufDetails" dir="ltr" rows="3" style="width:100%" placeholder="Background and technical details..."></textarea>
  <button class="btn green" onclick="r12BlufWrite()">افحص واعرض النسختين</button>
  <div id="r12BlufWriteRes"></div></div></div>`;
}
function r12BlufStart() {
  const t = R12_BLUF[Math.floor(Math.random() * R12_BLUF.length)];
  r12Bluf = { t: t, picked: [] };
  r12BlufShow();
}
function r12BlufShow() {
  const box = $("#r12BlufBox"); if (!box || !r12Bluf) return;
  const t = r12Bluf.t;
  const done = r12Bluf.picked.length === t.messy.length;
  box.innerHTML = `<div class="word-card">
  <p class="muted">اضغط الجمل بترتيب BLUF الصحيح (نتيجة ← قرار ← سبب ← تفاصيل):</p>
  ${t.messy.map((s, j) => `<button class="opt" ${r12Bluf.picked.includes(j) ? "disabled style=\"opacity:.45\"" : ""} onclick="r12BlufPick(${j})"><span dir="ltr">${r12Bluf.picked.includes(j) ? (r12Bluf.picked.indexOf(j) + 1) + ". " : ""}${esc(s)}</span></button>`).join("")}
  ${done ? `<div class="accent-box"><p>${JSON.stringify(r12Bluf.picked) === JSON.stringify(t.order) ? "✅ ترتيب BLUF مثالي" : "❌ الترتيب الأقوى: " + t.order.map((j) => "«" + esc(t.messy[j]) + "»").join(" ← ")}</p>
  <p class="muted">${esc(t.why)}</p></div>
  <button class="btn green" onclick="r12BlufStart()">تمرين آخر</button>` : ""}
  </div>`;
  if (done && !r12Bluf.saved) {
    r12Bluf.saved = true;
    const got = r12Bluf.picked.filter((j, i) => t.order[i] === j).length;
    r12QuizDone("ea12_bluf", got, t.messy.length, 10, "bluf");
  }
}
function r12BlufPick(j) {
  if (!r12Bluf.picked.includes(j)) r12Bluf.picked.push(j);
  r12BlufShow();
}
function r12BlufWrite() {
  const bottom = ($("#r12BlufBottom")?.value || "").trim();
  const ask = ($("#r12BlufAsk")?.value || "").trim();
  const details = ($("#r12BlufDetails")?.value || "").trim();
  if (r11Words(bottom).length < 4) return toast("📌 اكتب النتيجة في جملة كاملة أولاً");
  if (r11Words(ask).length < 3) return toast("📌 اكتب ما تحتاجه من المدير");
  const checks = [
    { ok: r11Words(bottom).length <= 20, label: "النتيجة قصيرة (20 كلمة أو أقل) — تُقرأ في 10 ثوانٍ" },
    { ok: /\b(need|please|approve|approval|decide|decision|choose)\b/i.test(ask), label: "طلب/قرار واضح في سطر الاحتياج" },
    { ok: !/\b(server|database|code|bug|api)\b/i.test(bottom), label: "النتيجة بلا مصطلحات تقنية (التفاصيل لاحقاً)" }
  ];
  const got = checks.filter((c) => c.ok).length;
  $("#r12BlufWriteRes").innerHTML = `<div class="accent-box">
  ${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">للمدير/العميل:</p>
  <p dir="ltr" style="text-align:left"><b>${esc(bottom)}</b> ${esc(ask)}${details ? "<br>" + esc(details) : ""}</p>
  <p class="muted">لزميل تقني (التفاصيل أولاً مقبولة هنا):</p>
  <p dir="ltr" style="text-align:left">${details ? esc(details) + "<br>" : ""}<b>${esc(bottom)}</b> ${esc(ask)}</p>
  <button class="btn" onclick="speak('${esc((bottom + " " + ask).replace(/'/g, ""))}')">🔊 قلها بصوتك</button></div>`;
  r12QuizDone("ea12_bluf_write", got, checks.length, 10, "bluf-write");
}
r9Add(2, "📌", "r12-bluf", "النتيجة أولاً (BLUF)", "تحديث يفهمه المدير في 10 ثوانٍ");
EA_ROUTES["r12-bluf"] = renderR12Bluf;

/* ============================================================
   255 — إنجليزي مراجعة الكود: علّق وردّ بلا ما تزعّل زميلك
   ============================================================ */
const R12_REVIEW = [
  { kind: "rewrite", level: "اقتراح", harsh: "This is wrong. Rewrite it.",
    opts: ["Could we handle the empty case here? What do you think?", "You always make mistakes.", "Fix this now."], a: 0,
    why: "سؤال + سبب محدد بدل أمر عام — الزميل يتعلم ولا يدافع." },
  { kind: "rewrite", level: "nit صغير", harsh: "Bad name. Change it.",
    opts: ["Nit: maybe `userCount` would be clearer here.", "Your naming is terrible.", "Rename everything."], a: 0,
    why: "كلمة Nit تعني «ملاحظة صغيرة غير مانعة» — تخفف وقع التعليق." },
  { kind: "rewrite", level: "مانع دمج", harsh: "This will break production. No.",
    opts: ["Blocking: this deletes user data if the list is empty. Could we add a check first?", "Never merge this.", "Bad code."], a: 0,
    why: "المانع يحتاج سبباً محدداً وخطراً واضحاً، لا رفضاً مجرداً." },
  { kind: "reply", level: "الرد على ملاحظة", harsh: "Reviewer: \"This function is too long. Could we split it?\"",
    opts: ["Good catch — split it into two functions in the latest commit.", "It works, so leave it.", "You don't understand my code."], a: 0,
    why: "Good catch + ما فعلته + أين — رد بلا دفاعية يغلق النقاش." },
  { kind: "reply", level: "الاختلاف بأدب", harsh: "Reviewer: \"Please use a library for this instead.\"",
    opts: ["Thanks for the idea. I kept it manual because the library adds 200KB — happy to switch if you prefer.", "No.", "Libraries are bad."], a: 0,
    why: "اشكر، اذكر سببك برقم، واترك القرار مفتوحاً." },
  { kind: "rewrite", level: "سؤال", harsh: "Why did you do it this way??",
    opts: ["Could you help me understand this part? I expected a loop here.", "Explain yourself.", "This makes no sense."], a: 0,
    why: "«ساعدني أفهم» تفتح شرحاً؛ «لماذا فعلت؟؟» تفتح دفاعاً." }
];
let r12Rev = null;
function renderR12Review() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔎 إنجليزي مراجعة الكود</h2>
  <p class="muted">علّق على كود زميلك بصيغة طلب لا أمر، وردّ على ملاحظة على كودك بلا دفاعية. كلمة واحدة حادة هنا تصنع عداوة.</p>
  ${r12Pills("ea12_review")}
  <button class="btn green" onclick="r12RevStart()">▶️ جلسة مراجعة</button>
  <div id="r12RevBox"></div>
  <div class="word-card"><h3>✏️ أعد كتابة تعليق حاد بنفسك</h3>
  <p dir="ltr" style="text-align:left" class="accent-box">"This code is messy and slow. Fix it."</p>
  <textarea id="r12RevOwn" dir="ltr" rows="2" style="width:100%" placeholder="Could we...? What do you think about...?"></textarea>
  <button class="btn green" onclick="r12RevOwnCheck()">افحص صياغتي</button>
  <div id="r12RevOwnRes"></div></div></div>`;
}
function r12RevStart() {
  r12Rev = { items: r9Shuffle(R12_REVIEW), i: 0, got: 0, answered: -1, order: null };
  r12RevShow();
}
function r12RevShow() {
  const box = $("#r12RevBox"); if (!box || !r12Rev) return;
  const it = r12Rev.items[r12Rev.i];
  if (!it) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🔎🎉</div>
    <p>أصبت <b>${r12Rev.got}/${r12Rev.items.length}</b> صياغات مهنية</p>
    <button class="btn green" onclick="r12RevStart()">جلسة أخرى</button></div>`;
    r12QuizDone("ea12_review", r12Rev.got, r12Rev.items.length, 10, "code-review");
    return;
  }
  if (!r12Rev.order) r12Rev.order = r9Shuffle(it.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card">
  <p class="muted">${esc(it.level)} • ${r12Rev.i + 1}/${r12Rev.items.length}</p>
  <p dir="ltr" style="text-align:left" class="accent-box">${esc(it.harsh)}</p>
  <p class="muted">${it.kind === "reply" ? "أفضل رد:" : "أفضل إعادة كتابة:"}</p>
  <div>${r12Rev.order.map((x) => `<button class="opt" ${r12Rev.answered >= 0 ? "disabled" : ""} style="${r12Rev.answered >= 0 && x.j === it.a ? "border-color:#22c55e;background:#dcfce7" : r12Rev.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12RevAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}</div>
  ${r12Rev.answered >= 0 ? `<div class="accent-box"><p>${r12Rev.answered === it.a ? "✅" : "❌"} ${esc(it.why)}</p></div>
  <button class="btn green" onclick="r12Rev.i++;r12Rev.answered=-1;r12Rev.order=null;r12RevShow()">التالي ←</button>` : ""}
  </div>`;
}
function r12RevAnswer(j) {
  const it = r12Rev.items[r12Rev.i];
  r12Rev.answered = j;
  if (j === it.a) r12Rev.got++;
  r12RevShow();
}
function r12RevOwnCheck() {
  const v = ($("#r12RevOwn")?.value || "").trim();
  if (r11Words(v).length < 5) return toast("✏️ اكتب تعليقك كاملاً");
  const checks = [
    { ok: /\b(could|would|maybe|what do you think)\b/i.test(v), label: "صيغة طلب/اقتراح (Could we…?)" },
    { ok: !/\b(stupid|terrible|messy|bad|always|never)\b/i.test(v), label: "بلا كلمات جارحة أو تعميم" },
    { ok: /\?/.test(v), label: "سؤال يدعو للنقاش" }
  ];
  const got = checks.filter((c) => c.ok).length;
  $("#r12RevOwnRes").innerHTML = `<div class="accent-box">
  ${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">نموذج: <span dir="ltr">"Could we split this function? It might be faster and easier to read. What do you think?"</span></p></div>`;
  r12QuizDone("ea12_review_own", got, checks.length, 10, "code-review-own");
}
r9Add(2, "🔎", "r12-codereview", "إنجليزي مراجعة الكود", "علّق وردّ بلا ما تزعّل زميلك");
EA_ROUTES["r12-codereview"] = renderR12Review;

/* ============================================================
   256 — «فكّ رسالة الخطأ»: اقرأ الخطأ واعرف خطوتك التالية
   ============================================================ */
const R12_ERRORS = [
  { msg: "TypeError: Cannot read properties of undefined (reading 'name')",
    what: { q: "ماذا حدث؟", opts: ["الكود حاول قراءة خاصية من قيمة غير موجودة", "الإنترنت انقطع", "كلمة المرور خطأ"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["افحص أين تأتي القيمة ولماذا هي undefined قبل قراءتها", "أعد تشغيل الجهاز", "غيّر كلمة المرور"], a: 0 },
    words: "undefined = غير معرّفة/لا قيمة لها • property = خاصية" },
  { msg: "Permission denied (publickey)",
    what: { q: "ماذا حدث؟", opts: ["السيرفر رفض مفتاح الدخول", "الملف كبير جداً", "الوقت انتهى"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["تأكد أن مفتاحك العام مضاف عند السيرفر وأنك تستعمل المفتاح الصحيح", "احذف المشروع", "جرّب بعد ساعة"], a: 0 },
    words: "permission = إذن • denied = مرفوض • publickey = المفتاح العام" },
  { msg: "Connection timed out after 30000ms",
    what: { q: "ماذا حدث؟", opts: ["انتظرنا الرد 30 ثانية ولم يصل", "كلمة المرور قصيرة", "الذاكرة ممتلئة"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["افحص الشبكة/عنوان السيرفر، وهل الخدمة تعمل أصلاً", "غيّر اسم الملف", "أضف مستخدماً جديداً"], a: 0 },
    words: "timed out = انتهت مهلة الانتظار • connection = اتصال" },
  { msg: "404 Not Found: /api/users/999",
    what: { q: "ماذا حدث؟", opts: ["العنوان المطلوب غير موجود عند السيرفر", "السيرفر احترق", "أنت ممنوع"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["تأكد من العنوان ورقم المستخدم — ربما حُذف أو كُتب خطأ", "أعد تثبيت التطبيق", "زد الذاكرة"], a: 0 },
    words: "not found = غير موجود • 404 = رمز «لا شيء هنا»" },
  { msg: "SyntaxError: Unexpected token '}'",
    what: { q: "ماذا حدث؟", opts: ["قوس زائد أو ناقص كسر بنية الكود", "الشبكة بطيئة", "المستخدم غير موجود"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["عدّ الأقواس قبل هذا السطر — غالباً قوس أُغلق مرتين", "غيّر كلمة المرور", "اتصل بالدعم"], a: 0 },
    words: "syntax = بنية/قواعد الكتابة • unexpected = غير متوقع • token = رمز" },
  { msg: "ENOSPC: no space left on device",
    what: { q: "ماذا حدث؟", opts: ["القرص ممتلئ تماماً", "لا إذن للكتابة", "الملف تالف"], a: 0 },
    next: { q: "الخطوة التالية؟", opts: ["احذف ملفات مؤقتة/قديمة ثم أعد المحاولة", "أعد تشغيل المتصفح", "غيّر اللغة"], a: 0 },
    words: "space = مساحة • device = جهاز/قرص • left = متبقٍّ" }
];
let r12Err = null;
function renderR12Errors() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧯 فكّ رسالة الخطأ</h2>
  <p class="muted">رسالة الخطأ نص تقرأه كل يوم تحت ضغط. فكّكها بأسئلة ثابتة: <b>ماذا حدث؟ أين؟ ما الخطوة التالية؟</b> — فهمها بسرعة بلا ترجمة حرفية يوفّر وقتاً حقيقياً.</p>
  ${r12Pills("ea12_errors")}
  <button class="btn green" onclick="r12ErrStart()">▶️ جلسة فكّ أخطاء</button>
  <div id="r12ErrBox"></div></div>`;
}
function r12ErrStart() {
  r12Err = { items: r9Shuffle(R12_ERRORS), i: 0, phase: "what", got: 0, answered: -1, order: null, t0: Date.now() };
  r12ErrShow();
}
function r12ErrShow() {
  const box = $("#r12ErrBox"); if (!box || !r12Err) return;
  const it = r12Err.items[r12Err.i];
  if (!it) {
    const secs = Math.round((Date.now() - r12Err.t0) / 1000);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🧯🎉</div>
    <p>فككت <b>${r12Err.got}/${r12Err.items.length * 2}</b> قرارات في ${secs} ثانية</p>
    <button class="btn green" onclick="r12ErrStart()">جلسة أخرى</button></div>`;
    r12QuizDone("ea12_errors", r12Err.got, r12Err.items.length * 2, 10, "error-messages");
    return;
  }
  const q = it[r12Err.phase];
  if (!r12Err.order) r12Err.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card">
  <p class="muted">خطأ ${r12Err.i + 1}/${r12Err.items.length} — ${r12Err.phase === "what" ? "ماذا حدث؟" : "ما الخطوة التالية؟"}</p>
  <p dir="ltr" style="text-align:left" class="accent-box"><code>${esc(it.msg)}</code></p>
  <p>${esc(q.q)}</p>
  <div>${r12Err.order.map((x) => `<button class="opt" ${r12Err.answered >= 0 ? "disabled" : ""} style="${r12Err.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Err.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12ErrAnswer(${x.j})">${esc(x.o)}</button>`).join("")}</div>
  ${r12Err.answered >= 0 ? `<div class="accent-box"><p class="muted">كلمات الخطأ: ${esc(it.words)}</p></div>
  <button class="btn green" onclick="r12ErrNext()">التالي ←</button>` : ""}
  </div>`;
}
function r12ErrAnswer(j) {
  const it = r12Err.items[r12Err.i];
  r12Err.answered = j;
  if (j === it[r12Err.phase].a) r12Err.got++;
  r12ErrShow();
}
function r12ErrNext() {
  if (r12Err.phase === "what") r12Err.phase = "next";
  else { r12Err.phase = "what"; r12Err.i++; }
  r12Err.answered = -1;
  r12Err.order = null;
  r12ErrShow();
}
r9Add(2, "🧯", "r12-errors", "فكّ رسالة الخطأ", "اقرأ الخطأ واعرف خطوتك التالية");
EA_ROUTES["r12-errors"] = renderR12Errors;

/* ============================================================
   257 — «في كم ثانية جاتك الكلمة؟»: سرعة الاستدعاء
   ============================================================ */
function r12LatencyData() { return r9Get("ea12_latency", {}); }
function r12LatencyAvg(list) {
  if (!list || !list.length) return null;
  return Math.round(list.reduce((s, x) => s + x, 0) / list.length);
}
let r12Lat = null;
function renderR12Latency() {
  const data = r12LatencyData();
  const slow = Object.keys(data).map((w) => ({ w: w, avg: r12LatencyAvg(data[w]) }))
    .filter((x) => x.avg !== null).sort((a, b) => b.avg - a.avg).slice(0, 5);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⚡ في كم ثانية جاتك الكلمة؟</h2>
  <p class="muted">يظهر المعنى بالعربي وتكتب الكلمة بالإنجليزي، فنقيس <b>زمن الاستدعاء</b> لا صحته فقط. كلمة تعرفها لكنها تصلك بعد 8 ثوانٍ، في الاجتماع تكون الجملة قد مضت.</p>
  ${r12Pills("ea12_latency_hist")}
  ${slow.length ? `<div class="accent-box"><p class="muted">أبطأ كلماتك استدعاءً (متوسط):</p>
  ${slow.map((x) => `<p dir="ltr" style="text-align:left"><b>${esc(x.w)}</b> — ${(x.avg / 1000).toFixed(1)}s</p>`).join("")}</div>` : ""}
  <button class="btn green" onclick="r12LatStart()">▶️ جلسة سرعة (10 كلمات)</button>
  <div id="r12LatBox"></div></div>`;
}
function r12LatStart() {
  let pool = [];
  try { pool = (typeof r9AllWords === "function" ? r9AllWords() : []).filter((w) => w.en && w.ar && /^[a-zA-Z' -]+$/.test(w.en)); } catch (e) {}
  if (pool.length < 10) pool = pool.concat([
    { en: "meeting", ar: "اجتماع" }, { en: "deadline", ar: "موعد نهائي" }, { en: "password", ar: "كلمة مرور" },
    { en: "journey", ar: "رحلة" }, { en: "decision", ar: "قرار" }, { en: "problem", ar: "مشكلة" },
    { en: "important", ar: "مهم" }, { en: "quickly", ar: "بسرعة" }, { en: "library", ar: "مكتبة" }, { en: "weather", ar: "طقس" }
  ]);
  const data = r12LatencyData();
  const slowFirst = pool.slice().sort((a, b) => (r12LatencyAvg(data[b.en.toLowerCase()]) || 0) - (r12LatencyAvg(data[a.en.toLowerCase()]) || 0));
  r12Lat = { items: r9Shuffle(slowFirst.slice(0, 20)).slice(0, 10), i: 0, got: 0, times: [], t0: 0, answered: false };
  r12LatShow();
}
function r12LatShow(msg) {
  const box = $("#r12LatBox"); if (!box || !r12Lat) return;
  const it = r12Lat.items[r12Lat.i];
  if (!it) {
    const avg = r12LatencyAvg(r12Lat.times);
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">⚡🎉</div>
    <p>صحيحة: <b>${r12Lat.got}/${r12Lat.items.length}</b>${avg !== null ? ` • متوسط زمن الاستدعاء: <b>${(avg / 1000).toFixed(1)} ثانية</b>` : ""}</p>
    <p class="muted">الكلمات البطيئة الصحيحة ستعود أولاً في جلستك القادمة حتى تقصر مدتها.</p>
    <button class="btn green" onclick="r12LatStart()">جلسة أخرى</button></div>`;
    r12QuizDone("ea12_latency_hist", r12Lat.got, r12Lat.items.length, 10, "retrieval-latency");
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمة ${r12Lat.i + 1}/${r12Lat.items.length} — المؤقت يعمل من الآن ⚡</p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  <p class="quiz-q">${esc(it.ar)}</p>
  <input id="r12LatIn" dir="ltr" style="width:100%" placeholder="Type the English word..." autocomplete="off" autocapitalize="off"
    onkeydown="if(event.key==='Enter')r12LatAnswer()">
  <button class="btn green" onclick="r12LatAnswer()">تحقق</button>
  <button class="btn" onclick="r12LatSkip()">لا أعرفها</button>
  </div>`;
  r12Lat.t0 = Date.now();
  r12Lat.answered = false;
  const inp = $("#r12LatIn"); if (inp && inp.focus) inp.focus();
}
function r12LatAnswer() {
  if (!r12Lat || r12Lat.answered) return;
  const it = r12Lat.items[r12Lat.i];
  const v = ($("#r12LatIn")?.value || "").trim().toLowerCase();
  if (!v) return;
  const ms = Date.now() - r12Lat.t0;
  r12Lat.answered = true;
  const ok = v === it.en.toLowerCase();
  if (ok) {
    r12Lat.got++;
    r12Lat.times.push(ms);
    const data = r12LatencyData();
    const k = it.en.toLowerCase();
    data[k] = (data[k] || []).concat([ms]).slice(-10);
    r9Set("ea12_latency", data);
  }
  r12Lat.i++;
  r12LatShow(ok
    ? `✅ <b dir="ltr">${esc(it.en)}</b> في ${(ms / 1000).toFixed(1)} ثانية${ms > 5000 ? " — صحيحة لكن بطيئة، ستعود للتدريب" : ms < 2000 ? " — استدعاء سريع ⚡" : ""}`
    : `❌ الصحيحة: <b dir="ltr">${esc(it.en)}</b> — ستعود لك قريباً`);
}
function r12LatSkip() {
  if (!r12Lat || r12Lat.answered) return;
  const it = r12Lat.items[r12Lat.i];
  r12Lat.answered = true;
  r12Lat.i++;
  r12LatShow(`👀 الكلمة: <b dir="ltr">${esc(it.en)}</b> (${esc(it.ar)}) — قلها بصوت عالٍ مرة.`);
}
r9Add(3, "⚡", "r12-latency", "في كم ثانية جاتك الكلمة؟", "سرعة الاستدعاء لا صحته فقط");
EA_ROUTES["r12-latency"] = renderR12Latency;

/* ============================================================
   258 — «الترتيب الطبيعي»: ثنائيات لا تنعكس
   ============================================================ */
const R12_BINOM = [
  { phrase: "pros and cons", ar: "الإيجابيات والسلبيات" },
  { phrase: "back and forth", ar: "ذهاباً وإياباً" },
  { phrase: "sooner or later", ar: "عاجلاً أم آجلاً" },
  { phrase: "safe and sound", ar: "سالماً غانماً" },
  { phrase: "trial and error", ar: "المحاولة والخطأ" },
  { phrase: "by and large", ar: "عموماً/في المجمل" },
  { phrase: "now and then", ar: "بين الحين والآخر" },
  { phrase: "give and take", ar: "أخذ وعطاء/تنازل متبادل" },
  { phrase: "peace and quiet", ar: "هدوء وسكينة" },
  { phrase: "black and white", ar: "أبيض وأسود/واضح تماماً" }
];
function r12BinomReverse(phrase) {
  const parts = phrase.split(/\s+(and|or)\s+/);
  if (parts.length !== 3) return phrase;
  return parts[2] + " " + parts[1] + " " + parts[0];
}
let r12Bin = null;
function renderR12Binom() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔗 الترتيب الطبيعي</h2>
  <p class="muted">عبارات ثنائية ثابتة الترتيب: الخطأ ليس في اختيار كلمة بل في قلب ترتيب عبارة يعرفها كل ناطق — و«cons and pros» تفضح المتعلم فوراً رغم صحة كلماتها.</p>
  ${r12Pills("ea12_binom")}
  <button class="btn green" onclick="r12BinStart()">▶️ جلسة ثنائيات</button>
  <div id="r12BinBox"></div></div>`;
}
function r12BinStart() {
  r12Bin = { items: r9Shuffle(R12_BINOM), i: 0, got: 0, answered: -1, opts: null };
  r12BinShow();
}
function r12BinShow() {
  const box = $("#r12BinBox"); if (!box || !r12Bin) return;
  const it = r12Bin.items[r12Bin.i];
  if (!it) {
    box.innerHTML = `<div class="word-card"><h3>استعمل واحدة في جملة من شغلك</h3>
    <p>أصبت <b>${r12Bin.got}/${r12Bin.items.length}</b> ترتيبات طبيعية.</p>
    <textarea id="r12BinSent" dir="ltr" rows="2" style="width:100%" placeholder="We discussed the pros and cons of..."></textarea>
    <button class="btn green" onclick="r12BinSentence()">تحقق</button>
    <div id="r12BinSentRes"></div></div>`;
    r12QuizDone("ea12_binom", r12Bin.got, r12Bin.items.length, 10, "binomials");
    return;
  }
  if (!r12Bin.opts) r12Bin.opts = r9Shuffle([it.phrase, r12BinomReverse(it.phrase)]);
  const correct = r12Bin.opts.indexOf(it.phrase);
  box.innerHTML = `<div class="word-card">
  <p class="muted">${r12Bin.i + 1}/${r12Bin.items.length} • ${esc(it.ar)} — أي ترتيب طبيعي؟</p>
  <div>${r12OptBtns(r12Bin.opts, r12Bin.answered, correct, "r12BinAnswer")}</div>
  ${r12Bin.answered >= 0 ? `<div class="accent-box"><p>${r12Bin.answered === correct ? "✅" : "❌ الطبيعي: <b dir=\"ltr\">" + esc(it.phrase) + "</b>"}</p>
  <button class="btn" onclick="speak('${esc(it.phrase)}')">🔊 اسمعها كوحدة واحدة</button></div>
  <button class="btn green" onclick="r12Bin.i++;r12Bin.answered=-1;r12Bin.opts=null;r12BinShow()">التالي ←</button>` : ""}
  </div>`;
}
function r12BinAnswer(j) {
  const it = r12Bin.items[r12Bin.i];
  r12Bin.answered = j;
  if (r12Bin.opts[j] === it.phrase) r12Bin.got++;
  r12BinShow();
}
function r12BinSentence() {
  const s = ($("#r12BinSent")?.value || "").trim();
  const found = R12_BINOM.find((b) => r11Norm(s).includes(b.phrase));
  const el = $("#r12BinSentRes");
  if (found && r11Words(s).length >= 6) {
    el.innerHTML = `<p>🏅 استعملت «<span dir="ltr">${esc(found.phrase)}</span>» بترتيبها الطبيعي في جملة من عندك.</p>
    <button class="btn green" onclick="renderR12Binom()">جلسة أخرى</button>`;
    r9XpOnce("ea12_binom_sent_xp", 5, "binomial-sentence");
  } else el.innerHTML = `<p class="muted">جملة كاملة (6 كلمات+) فيها عبارة ثنائية بترتيبها الصحيح — وانتبه ألا تقلبها.</p>`;
}
r9Add(3, "🔗", "r12-binomials", "الترتيب الطبيعي", "pros and cons لا تنعكس أبداً");
EA_ROUTES["r12-binomials"] = renderR12Binom;

/* ============================================================
   259 — «دقيقة تخطيط، بلا سكريبت»: حضّر، تكلّم، بدّل الشرط
   ============================================================ */
const R12_PLAN = [
  { task: "اشرح لماذا تأخر مشروعك وما خطتك للإصلاح.", switchTo: "المستمع الآن عميل غير تقني — بسّط بلا مصطلحات." },
  { task: "صف مدينة تريد زيارتها ولماذا.", switchTo: "سؤال مفاجئ: وماذا لو أُلغيت الرحلة؟ ما البديل؟" },
  { task: "أقنع مديرك بالعمل من البيت يومين أسبوعياً.", switchTo: "المدير قلق من التواصل — رد على قلقه تحديداً." },
  { task: "احكِ عن مهارة تعلمتها مؤخراً وكيف.", switchTo: "المستمع مبتدئ تماماً — أعطه أول خطوة عملية." }
];
let r12Plan = null;
function r12PlanKeywordsOk(lines) {
  const bad = lines.filter((l) => r11Words(l).length > 3);
  return { ok: lines.length >= 3 && bad.length === 0, bad: bad };
}
function renderR12Plan() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🗒️ دقيقة تخطيط، بلا سكريبت</h2>
  <p class="muted">60 ثانية تكتب فيها <b>3 كلمات مفتاحية وترتيب أفكارك فقط</b> (ممنوع جمل كاملة)، ثم تتكلم، ثم تعيد المهمة بتغيير شرط واحد وبلا وقت تخطيط — حتى لا يبقى إتقانك مربوطاً بالإجابة المحضّرة حرفياً.</p>
  ${r12Pills("ea12_plan")}
  ${R12_PLAN.map((t, i) => `<div class="word-card"><p>${esc(t.task)}</p>
  <button class="btn green" onclick="r12PlanStart(${i})">ابدأ التخطيط</button></div>`).join("")}
  <div id="r12PlanBox"></div></div>`;
}
function r12PlanStart(i) {
  r12Plan = { t: R12_PLAN[i], stage: "plan", round: 1 };
  r12PlanShow();
  const b = $("#r12PlanBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12PlanShow() {
  const box = $("#r12PlanBox"); if (!box || !r12Plan) return;
  const p = r12Plan, t = p.t;
  if (p.stage === "plan") {
    box.innerHTML = `<div class="word-card"><h3>🗒️ خطّط (60 ثانية)</h3>
    <p>${esc(t.task)}</p>
    <p id="r12PlanTimer" class="pill">⏱️ 1:00</p>
    <p class="muted">3 كلمات مفتاحية فقط، سطر لكل فكرة — لا جمل كاملة:</p>
    <textarea id="r12PlanKeys" dir="ltr" rows="3" style="width:100%" placeholder="delay reason&#10;fix plan&#10;new date"></textarea>
    <div id="r12PlanWarn"></div>
    <button class="btn green" onclick="r12PlanSpeakStage()">🎙️ تكلّم الآن</button></div>`;
    r11Timer("r12PlanTimer", 60);
  } else if (p.stage === "speak") {
    box.innerHTML = `<div class="word-card"><h3>${p.round === 1 ? "🎙️ تكلّم (دقيقة)" : "🔀 بدّل الشرط وتكلّم بلا تخطيط"}</h3>
    <p>${p.round === 1 ? esc(t.task) : "<b>" + esc(t.switchTo) + "</b>"}</p>
    ${p.round === 1 ? `<p class="muted">كلماتك: <b dir="ltr">${esc(p.keys.join(" • "))}</b></p>` : `<p class="muted">بلا كلمات مفتاحية هذه المرة — النقل الحقيقي لمهارتك.</p>`}
    <p id="r12PlanTimer" class="pill">⏱️ 1:00</p>
    <button class="btn" onclick="r11Timer('r12PlanTimer',60)">▶️ مؤقت</button>
    <button class="btn" onclick="r12PlanRec()">🎙️ سجّل</button> <span id="r12PlanRecOut"></span>
    <p><button class="btn green" onclick="r12PlanNext()">${p.round === 1 ? "أنهيت — بدّل الشرط ←" : "أنهيت الجولة الثانية"}</button></p></div>`;
  } else {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🗒️🎉</div>
    <p>خطّطت بلا سكريبت، تكلّمت، ثم نقلت المهارة لشرط جديد بلا تحضير.</p>
    <p class="muted">قيّم نفسك بصدق: أين تعثرت في الجولة الثانية؟ تلك فجوتك التالية.</p>
    <button class="btn green" onclick="renderR12Plan()">مهمة أخرى</button></div>`;
    r12QuizDone("ea12_plan", 2, 2, 15, "plan-speak-switch");
  }
}
function r12PlanSpeakStage() {
  const lines = ($("#r12PlanKeys")?.value || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const check = r12PlanKeywordsOk(lines);
  if (!check.ok) {
    const w = $("#r12PlanWarn");
    if (w) w.innerHTML = `<p class="banner warn">⚠️ ${lines.length < 3 ? "اكتب 3 كلمات مفتاحية على الأقل." : "هذا سكريبت لا تخطيط: «" + esc(check.bad[0]) + "» جملة كاملة. اختصرها لكلمة أو كلمتين."}</p>`;
    return;
  }
  r12Plan.keys = lines;
  r12Plan.stage = "speak";
  r12PlanShow();
}
function r12PlanNext() {
  if (r12Plan.round === 1) { r12Plan.round = 2; r12Plan.stage = "speak"; }
  else r12Plan.stage = "done";
  r12PlanShow();
}
async function r12PlanRec() {
  const out = $("#r12PlanRecOut");
  try {
    if (out) out.innerHTML = `<button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button> 🎙️ يسجّل…`;
    const r = await r11Record(60);
    if (out) out.innerHTML = `<audio controls src="${URL.createObjectURL(r.blob)}"></audio> <span class="muted">${r.seconds} ثانية</span>`;
  } catch (e) { if (out) out.textContent = "الميكروفون غير متاح — تكلّم بصوت عالٍ بدون تسجيل."; }
}
r9Add(1, "🗒️", "r12-plan", "دقيقة تخطيط، بلا سكريبت", "حضّر، تكلّم، ثم بدّل الشرط");
EA_ROUTES["r12-plan"] = renderR12Plan;

/* ============================================================
   260 — «كم مساعدة احتجت؟»: تقييم ديناميكي
   نتيجتان: وحدك، وكم مستوى مساعدة احتجت.
   ============================================================ */
const R12_DYN = [
  { q: "If I ___ more time, I would learn Spanish.", opts: ["have", "had", "will have"], a: 1,
    hints: ["الجملة تخيّل غير حقيقي (would في النتيجة).", "بعد If في التخيّل نستعمل الماضي: had.", "الصيغة: If + past simple, would + verb."] },
  { q: "The report ___ yesterday by the team.", opts: ["wrote", "was written", "has wrote"], a: 1,
    hints: ["التقرير لا يكتب نفسه — مبني للمجهول.", "المبني للمجهول: be + التصريف الثالث.", "yesterday ماضٍ: was + written."] },
  { q: "She has worked here ___ 2020.", opts: ["for", "since", "from"], a: 1,
    hints: ["2020 نقطة بداية لا مدة.", "نقطة البداية تأخذ since، والمدة تأخذ for.", "since + سنة/يوم محدد."] },
  { q: "You ___ wear a helmet on the site. It's the rule.", opts: ["must", "might", "would"], a: 0,
    hints: ["قاعدة سلامة ملزمة، لا احتمال.", "الإلزام القوي: must.", "must = يجب (قانون/قاعدة)."] },
  { q: "I look forward to ___ from you.", opts: ["hear", "hearing", "heard"], a: 1,
    hints: ["to هنا حرف جر لا مصدر.", "بعد حرف الجر يأتي فعل بـ ing.", "look forward to + -ing دائماً."] },
  { q: "Neither answer ___ correct.", opts: ["are", "is", "were"], a: 1,
    hints: ["Neither تعني «لا هذا ولا ذاك» — مفرد المعنى.", "الفاعل المفرد يأخذ is.", "Neither + اسم مفرد + is."] },
  { q: "By next year, we ___ the new system.", opts: ["will launch", "will have launched", "launch yesterday"], a: 1,
    hints: ["By + وقت مستقبلي = اكتمل قبل ذلك الوقت.", "المستقبل التام: will have + التصريف الثالث.", "will have launched."] },
  { q: "He denied ___ the money.", opts: ["to take", "taking", "take"], a: 1,
    hints: ["deny من الأفعال التي يتبعها ing.", "deny / avoid / enjoy + -ing.", "denied taking."] }
];
let r12Dyn = null;
function renderR12Dyn() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🪜 كم مساعدة احتجت؟</h2>
  <p class="muted">اختبار يقيس <b>قابلية التعلم لا النتيجة فقط</b>: إن أخطأت لا تنتهي المسألة — تلميح خفيف، ثم أقوى، ثم شرح صريح. تُسجَّل نتيجتان: نتيجتك وحدك، وكم مستوى مساعدة احتجت. شخصان بنفس الدرجة قد يختلف درسهما التالي تماماً.</p>
  ${r12Pills("ea12_dyn")}
  <button class="btn green" onclick="r12DynStart()">▶️ اختبار ديناميكي (8 أسئلة)</button>
  <div id="r12DynBox"></div></div>`;
}
function r12DynStart() {
  r12Dyn = { items: r9Shuffle(R12_DYN), i: 0, solo: 0, helped: 0, hintsUsed: 0, hintLevel: 0, answered: -1, order: null };
  r12DynShow();
}
function r12DynShow(msg) {
  const box = $("#r12DynBox"); if (!box || !r12Dyn) return;
  const it = r12Dyn.items[r12Dyn.i];
  if (!it) {
    const advice = r12Dyn.solo >= 6 ? "مستواك ثابت وحدك — انتقل لمواضيع أصعب."
      : r12Dyn.helped >= 6 ? "تتعلم بسرعة من التلميح — درسك التالي: تدريب موجّه قصير على هذه القواعد ثم إعادة بلا مساعدة."
      : "تحتاج شرحاً صريحاً أكثر — راجع دروس القواعد الأساسية قبل الاختبارات.";
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🪜🎉</div>
    <p>وحدك: <b>${r12Dyn.solo}/${r12Dyn.items.length}</b> • بمساعدة: <b>${r12Dyn.helped}/${r12Dyn.items.length}</b> • مستويات مساعدة استعملتها: <b>${r12Dyn.hintsUsed}</b></p>
    <p class="muted">${advice}</p>
    <button class="btn green" onclick="r12DynStart()">اختبار آخر</button></div>`;
    r12QuizDone("ea12_dyn", r12Dyn.solo, r12Dyn.items.length, 10, "dynamic-assessment");
    return;
  }
  if (!r12Dyn.order) r12Dyn.order = r9Shuffle(it.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r12Dyn.i + 1}/${r12Dyn.items.length}${r12Dyn.hintLevel ? " • مساعدة مستوى " + r12Dyn.hintLevel : " • بلا مساعدة بعد"}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(it.q)}</p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  ${it.hints.slice(0, r12Dyn.hintLevel).map((h, k) => `<p>💡 ${k + 1}: ${esc(h)}</p>`).join("")}
  <div>${r12Dyn.order.map((x) => `<button class="opt" ${r12Dyn.answered >= 0 ? "disabled" : ""} style="${r12Dyn.answered >= 0 && x.j === it.a ? "border-color:#22c55e;background:#dcfce7" : r12Dyn.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12DynAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}</div>
  ${r12Dyn.answered >= 0
    ? `<button class="btn green" onclick="r12Dyn.i++;r12Dyn.hintLevel=0;r12Dyn.answered=-1;r12Dyn.order=null;r12DynShow()">التالي ←</button>`
    : r12Dyn.hintLevel < 3 ? `<button class="btn" onclick="r12Dyn.hintLevel++;r12Dyn.hintsUsed++;r12DynShow()">💡 مساعدة (مستوى ${r12Dyn.hintLevel + 1})</button>` : ""}
  </div>`;
}
function r12DynAnswer(j) {
  const it = r12Dyn.items[r12Dyn.i];
  if (j === it.a) {
    r12Dyn.answered = j;
    r12Dyn.helped++;
    if (r12Dyn.hintLevel === 0) r12Dyn.solo++;
    r12DynShow(r12Dyn.hintLevel === 0 ? "✅ وحدك بلا مساعدة!" : `✅ وصلت بمساعدة مستوى ${r12Dyn.hintLevel} — الاستجابة للتلميح قوة.`);
  } else if (r12Dyn.hintLevel < 3) {
    r12Dyn.hintLevel++;
    r12Dyn.hintsUsed++;
    r12DynShow("❌ ليست هذه — خذ مساعدة وحاول مجدداً، المسألة لم تنتهِ.");
  } else {
    r12Dyn.answered = j;
    r12DynShow(`❌ الصحيحة: <b dir="ltr">${esc(it.opts[it.a])}</b> — راجع الشرح أعلاه، فهو درسك التالي.`);
  }
}
r9Add(0, "🪜", "r12-dynamic", "كم مساعدة احتجت؟", "اختبار يقيس قابلية تعلمك");
EA_ROUTES["r12-dynamic"] = renderR12Dyn;

/* ============================================================
   261 — «اشرح الرسم البياني»: لغة الأرقام والاتجاهات
   ============================================================ */
const R12_CHARTS = [
  { title: "Response time (ms)", unit: "ms", data: [["Jan", 420], ["Feb", 380], ["Mar", 310], ["Apr", 240], ["May", 190]],
    trend: "fell", from: 420, to: 190, by: 230,
    traps: [
      { q: "Response time fell ___ 230ms.", opts: ["by", "to", "from"], a: 0, why: "by = مقدار التغير (420−190=230)." },
      { q: "Response time fell ___ 190ms in May.", opts: ["by", "to", "at"], a: 1, why: "to = المستوى النهائي الذي وصل إليه." },
      { q: "أي جملة أصح؟", opts: ["There was a sharp fall in response time.", "Response time was a sharp fall.", "It fell sharp."], a: 0, why: "a sharp fall اسم؛ وfell sharply فعل + ظرف." }
    ] },
  { title: "Monthly users (thousands)", unit: "k", data: [["Jan", 12], ["Feb", 15], ["Mar", 21], ["Apr", 20], ["May", 28]],
    trend: "rose", from: 12, to: 28, by: 16,
    traps: [
      { q: "Users rose ___ 12k ___ 28k.", opts: ["from … to", "by … by", "to … from"], a: 0, why: "from نقطة البداية وto نقطة النهاية." },
      { q: "Users increased ___ 16k.", opts: ["to", "by", "from"], a: 1, why: "by = مقدار الزيادة (28−12=16)." },
      { q: "أي جملة أصح؟", opts: ["Users rose sharply in May.", "Users rose sharp in May.", "A sharp rose happened."], a: 0, why: "rose sharply: فعل + ظرف." }
    ] },
  { title: "Errors per day", unit: "", data: [["Mon", 40], ["Tue", 38], ["Wed", 55], ["Thu", 30], ["Fri", 18]],
    trend: "fell", from: 40, to: 18, by: 22,
    traps: [
      { q: "Errors fell ___ 18 on Friday.", opts: ["by", "to", "from"], a: 1, why: "to = المستوى النهائي (18)." },
      { q: "Errors dropped ___ 22 during the week.", opts: ["by", "to", "at"], a: 0, why: "by = مقدار الانخفاض (40−18=22)." },
      { q: "أي وصف أدق للأربعاء؟", opts: ["Errors peaked on Wednesday.", "Errors fell on Wednesday.", "Errors were flat all week."], a: 0, why: "55 هي القمة — peaked." }
    ] }
];
let r12Chart = null;
function r12ChartBars(c) {
  const max = Math.max.apply(null, c.data.map((d) => d[1]));
  return `<div style="display:flex;align-items:flex-end;gap:8px;height:130px;margin:10px 0" dir="ltr">
  ${c.data.map((d) => `<div style="flex:1;text-align:center">
    <div class="muted">${d[1]}${esc(c.unit)}</div>
    <div style="background:#3b82f6;border-radius:6px 6px 0 0;height:${Math.max(8, Math.round((d[1] / max) * 90))}px"></div>
    <div class="muted">${esc(d[0])}</div></div>`).join("")}
  </div>`;
}
function renderR12Chart() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📊 اشرح الرسم البياني</h2>
  <p class="muted">المهندس يعرض رسوماً كل أسبوع. الترتيب الثابت: <b>الاتجاه العام أولاً، ثم أهم رقمين، ثم تفسير حذر</b> (The data suggests…). وانتبه لفخ by/to: مقدار التغير غير مستواه النهائي.</p>
  ${r12Pills("ea12_chart")}
  ${R12_CHARTS.map((c, i) => `<button class="btn" onclick="r12ChartStart(${i})"><span dir="ltr">${esc(c.title)}</span></button>`).join(" ")}
  <div id="r12ChartBox"></div></div>`;
}
function r12ChartStart(i) {
  r12Chart = { c: R12_CHARTS[i], stage: "describe", qi: 0, got: 0, answered: -1, order: null };
  r12ChartShow();
  const b = $("#r12ChartBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r12ChartShow() {
  const box = $("#r12ChartBox"); if (!box || !r12Chart) return;
  const c = r12Chart.c;
  if (r12Chart.stage === "describe") {
    box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(c.title)}</h3>
    ${r12ChartBars(c)}
    <p><b>1) الاتجاه العام</b></p><input id="r12ChartTrend" dir="ltr" style="width:100%" placeholder="Overall, ... rose/fell from ... to ...">
    <p><b>2) أهم رقمين</b></p><input id="r12ChartNums" dir="ltr" style="width:100%" placeholder="It changed by ... , reaching ...">
    <p><b>3) تفسير حذر</b></p><input id="r12ChartInterp" dir="ltr" style="width:100%" placeholder="The data suggests that...">
    <button class="btn green" onclick="r12ChartGrade()">افحص وصفي</button>
    <div id="r12ChartRes"></div></div>`;
    return;
  }
  const q = c.traps[r12Chart.qi];
  if (!q) {
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">📊🎉</div>
    <p>فخاخ by/to: <b>${r12Chart.got}/${c.traps.length}</b></p>
    <button class="btn green" onclick="renderR12Chart()">رسم آخر</button></div>`;
    r12QuizDone("ea12_chart", r12Chart.got, c.traps.length, 10, "chart-talk");
    return;
  }
  if (!r12Chart.order) r12Chart.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(c.title)}</h3>
  ${r12ChartBars(c)}
  <p class="muted">فخ ${r12Chart.qi + 1}/${c.traps.length}</p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.q)}</p>
  <div>${r12Chart.order.map((x) => `<button class="opt" ${r12Chart.answered >= 0 ? "disabled" : ""} style="${r12Chart.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Chart.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12ChartAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}</div>
  ${r12Chart.answered >= 0 ? `<div class="accent-box"><p>${r12Chart.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</p></div>
  <button class="btn green" onclick="r12Chart.qi++;r12Chart.answered=-1;r12Chart.order=null;r12ChartShow()">التالي ←</button>` : ""}
  </div>`;
}
function r12ChartGrade() {
  const c = r12Chart.c;
  const trend = ($("#r12ChartTrend")?.value || "").trim();
  const nums = ($("#r12ChartNums")?.value || "").trim();
  const interp = ($("#r12ChartInterp")?.value || "").trim();
  const hasNum = (s, n) => new RegExp("\\b" + n + "\\b").test(s);
  const checks = [
    { ok: new RegExp("\\b" + c.trend + "\\b|\\b" + (c.trend === "rose" ? "increased|grew" : "dropped|decreased") + "\\b", "i").test(trend), label: "اتجاه عام صحيح (" + c.trend + ")" },
    { ok: hasNum(trend + " " + nums, c.from) && hasNum(trend + " " + nums, c.to), label: "أهم رقمين: من " + c.from + " إلى " + c.to },
    { ok: new RegExp("\\bby\\s+" + c.by + "\\b", "i").test(nums) || hasNum(nums, c.by), label: "مقدار التغير مذكور (by " + c.by + ")" },
    { ok: /\b(suggests|may|might|probably|seems)\b/i.test(interp), label: "تفسير حذر (suggests/may…)" }
  ];
  const got = checks.filter((x) => x.ok).length;
  $("#r12ChartRes").innerHTML = `<div class="accent-box">
  ${checks.map((x) => `<p>${x.ok ? "✅" : "❌"} ${esc(x.label)}</p>`).join("")}
  <p class="muted">نموذج:</p>
  <p dir="ltr" style="text-align:left">Overall, it ${c.trend} from ${c.from}${esc(c.unit)} to ${c.to}${esc(c.unit)}, a change of ${c.by}${esc(c.unit)}. The data suggests the trend is continuing.</p>
  <button class="btn" onclick="speak('Overall, it ${c.trend} from ${c.from} to ${c.to}. The data suggests the trend is continuing.')">🔊 قلها بصوتك</button>
  <button class="btn green" onclick="r12Chart.stage='traps';r12ChartShow()">تدريب فخاخ by/to ←</button></div>`;
  r12QuizDone("ea12_chart_desc", got, checks.length, 10, "chart-describe");
}
function r12ChartAnswer(j) {
  const q = r12Chart.c.traps[r12Chart.qi];
  r12Chart.answered = j;
  if (j === q.a) r12Chart.got++;
  r12ChartShow();
}
r9Add(2, "📊", "r12-chart", "اشرح الرسم البياني", "اتجاه، رقمان، تفسير حذر");
EA_ROUTES["r12-chart"] = renderR12Chart;

/* ============================================================
   الاقتراحات 262–281 (نفس الملف؛ النشر مرة واحدة في النهاية)
   ============================================================ */
function r12Head(ico, title, desc, key) {
  return `${r2bBack()}<h2>${ico} ${esc(title)}</h2><p class="muted">${desc}</p>${key ? r12Pills(key) : ""}`;
}
function r12SayBtn(text, label) {
  return `<button class="btn" onclick="speak('${esc(String(text).replace(/'/g, ""))}')">${label || "🔊 اسمع"}</button>`;
}
function r12Words(s) { return r11Words(s); }
function r12HasAny(s, list) { const n = " " + r11Norm(s) + " "; return list.some((w) => n.includes(" " + w + " ") || n.includes(w)); }

/* ============================================================
   262 — «راجعها بالاتجاهين»: استدعاء متغير
   ============================================================ */
const R12_DIRS = [
  { id: "en2ar", label: "إنجليزي ← عربي (الأسهل)" },
  { id: "ar2en", label: "عربي ← إنجليزي (الأصعب)" },
  { id: "hear", label: "سماع ← كتابة" },
  { id: "say", label: "معنى ← نطق" }
];
function r12DirFor(i, seed) { return R12_DIRS[(i + (seed || 0)) % R12_DIRS.length]; }
let r12Both = null;
function renderR12Both() {
  view.innerHTML = `<div class="card">${r12Head("🔀", "راجعها بالاتجاهين", "نفس الكلمة تُراجَع مرة إنجليزي→عربي ومرة عربي→إنجليزي، وأحياناً سماعاً أو نطقاً. التطبيق يبدّل الاتجاه عمداً — لأن فهم الكلمة إذا رأيتها لا يعني أنك تستدعيها إذا احتجت قولها.", "ea12_both")}
  <button class="btn green" onclick="r12BothStart()">ابدأ جلسة 10 كلمات</button>
  <div id="r12BothBox"></div></div>`;
}
function r12BothStart() {
  const pool = r9Shuffle(r9AllWords()).slice(0, 10);
  r12Both = { pool: pool, i: 0, seed: Math.floor(Math.random() * 4), score: {}, answered: -1, typed: null, said: null };
  R12_DIRS.forEach((d) => { r12Both.score[d.id] = { got: 0, total: 0 }; });
  r12BothShow();
}
function r12BothOpts(w, field) {
  const others = r9Shuffle(r9AllWords().filter((x) => x.en !== w.en)).slice(0, 3);
  return r9Shuffle([w].concat(others)).map((x) => x[field]);
}
function r12BothShow(msg) {
  const box = $("#r12BothBox"); if (!box || !r12Both) return;
  const b = r12Both;
  if (b.i >= b.pool.length) {
    const got = R12_DIRS.reduce((a, d) => a + b.score[d.id].got, 0);
    const weak = R12_DIRS.slice().sort((x, y) => (b.score[x.id].got / Math.max(1, b.score[x.id].total)) - (b.score[y.id].got / Math.max(1, b.score[y.id].total)))[0];
    box.innerHTML = `<div class="word-card"><div class="big">🔀 ${got}/${b.pool.length}</div>
    ${R12_DIRS.map((d) => `<p><span class="pill">${esc(d.label)}: ${b.score[d.id].got}/${b.score[d.id].total}</span></p>`).join("")}
    <p class="muted">أضعف اتجاه عندك: <b>${esc(weak.label)}</b> — هذا هو الضعف الذي يخفيه تثبيت اتجاه واحد. الجلسة الجاية تبدأ منه.</p>
    <button class="btn green" onclick="r12BothStart()">جلسة جديدة</button></div>`;
    if (!b.saved) { b.saved = true; r12QuizDone("ea12_both", got, b.pool.length, 15, "both-ways"); }
    return;
  }
  const w = b.pool[b.i], dir = r12DirFor(b.i, b.seed);
  if (!b.opts) b.opts = dir.id === "en2ar" ? r12BothOpts(w, "ar") : dir.id === "ar2en" ? r12BothOpts(w, "en") : null;
  let body = "";
  if (dir.id === "en2ar") body = `<p class="quiz-q" dir="ltr" style="text-align:left">${esc(w.en)} ${r12SayBtn(w.en, "🔊")}</p><p class="muted">ما معناها؟</p>${r12OptBtns(b.opts, b.answered, b.opts.indexOf(w.ar), "r12BothAnswer")}`;
  else if (dir.id === "ar2en") body = `<p class="quiz-q">${esc(w.ar)}</p><p class="muted">كيف تقولها بالإنجليزي؟</p>${r12OptBtns(b.opts, b.answered, b.opts.indexOf(w.en), "r12BothAnswer")}`;
  else if (dir.id === "hear") body = `<p class="muted">اسمع الكلمة واكتبها بالإنجليزي:</p><p>${r12SayBtn(w.en, "🔊 اسمع الكلمة")} ${r12SayBtn(w.en, "🔁 مرة ثانية")}</p>
    <input id="r12BothIn" dir="ltr" style="width:100%" placeholder="اكتب ما سمعته…" ${b.typed !== null ? "disabled" : ""} value="${esc(b.typed || "")}">
    ${b.typed === null ? `<button class="btn green" onclick="r12BothType()">تحقق</button>` : `<div class="accent-box">${r11Norm(b.typed) === r11Norm(w.en) ? "✅" : "❌"} الكلمة: <b dir="ltr">${esc(w.en)}</b> = ${esc(w.ar)}</div>`}`;
  else body = `<p class="quiz-q">${esc(w.ar)}</p><p class="muted">قلها بالإنجليزي بصوتك:</p>
    <button class="btn" onclick="r12BothSay()">🎤 سجّل صوتك</button> <span id="r12BothSaid" class="muted">${esc(b.said || "")}</span>
    ${b.said !== null ? `<div class="accent-box">${r11Norm(b.said).includes(r11Norm(w.en)) ? "✅ وصلت الكلمة" : "❌ لم تصل"}: <b dir="ltr">${esc(w.en)}</b> ${r12SayBtn(w.en, "🔊 اسمعها")}</div>` : `<p class="muted">لا ميكروفون؟ قلها بصوت عالٍ ثم اضغط «قلتها» لتقييم نفسك بصدق.</p><button class="btn" onclick="r12BothSelf()">قلتها — أرني الكلمة</button>`}`;
  const done = b.answered >= 0 || b.typed !== null || b.said !== null;
  box.innerHTML = `<div class="word-card"><p><span class="pill">${b.i + 1}/${b.pool.length}</span> <span class="pill">${esc(dir.label)}</span></p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}${body}
  ${done ? `<button class="btn green" onclick="r12BothNext()">التالي ←</button>` : ""}</div>`;
}
function r12BothMark(ok) { const d = r12DirFor(r12Both.i, r12Both.seed); r12Both.score[d.id].total++; if (ok) r12Both.score[d.id].got++; }
function r12BothAnswer(j) {
  const b = r12Both, w = b.pool[b.i], dir = r12DirFor(b.i, b.seed);
  b.answered = j;
  r12BothMark(b.opts[j] === (dir.id === "en2ar" ? w.ar : w.en));
  r12BothShow();
}
function r12BothType() { const v = ($("#r12BothIn")?.value || "").trim(); if (!v) return toast("✏️ اكتب ما سمعته أولاً"); r12Both.typed = v; r12BothMark(r11Norm(v) === r11Norm(r12Both.pool[r12Both.i].en)); r12BothShow(); }
function r12BothSay() {
  r9Listen((t) => { r12Both.said = t; r12BothMark(r11Norm(t).includes(r11Norm(r12Both.pool[r12Both.i].en))); r12BothShow(); },
    () => toast("🎤 التعرف على الصوت غير متاح هنا — قلها بصوت عالٍ واضغط «قلتها»"));
}
function r12BothSelf() { r12Both.said = "(تقييم ذاتي)"; r12BothShow(`<b dir="ltr">${esc(r12Both.pool[r12Both.i].en)}</b> — هل قلتها صح؟ <button class="btn small green" onclick="r12BothSelfMark(1)">✅ نعم</button> <button class="btn small" onclick="r12BothSelfMark(0)">❌ لا</button>`); }
function r12BothSelfMark(ok) { if (!r12Both.selfMarked) { r12Both.selfMarked = true; r12BothMark(!!ok); } r12BothShow(); }
function r12BothNext() { r12Both.i++; r12Both.answered = -1; r12Both.typed = null; r12Both.said = null; r12Both.opts = null; r12Both.selfMarked = false; r12BothShow(); }
r9Add(3, "🔀", "r12-both", "راجعها بالاتجاهين", "استدعاء متغير لا اتجاه واحد");
EA_ROUTES["r12-both"] = renderR12Both;

/* ============================================================
   263 — «قولها بثلاث طرق»: إعادة صياغة في 90 ثانية
   ============================================================ */
const R12_PARA = [
  { s: "The meeting was cancelled because the manager was sick.", ar: "أُلغي الاجتماع لمرض المدير", model: ["The manager's illness forced us to cancel the meeting.", "We had to call off the meeting since the manager was unwell.", "No manager, no meeting — he was sick, so we moved it."] },
  { s: "This tool makes the work much faster.", ar: "هذه الأداة تسرّع العمل كثيراً", model: ["With this tool, tasks take far less time.", "The work speeds up a lot when we use this tool.", "It is like adding a second pair of hands."] },
  { s: "Please send me the file before Friday.", ar: "أرسل لي الملف قبل الجمعة", model: ["I need the file by Friday, please.", "Could you share the file before the weekend?", "Friday is the deadline for sending me the file."] },
  { s: "The new system is difficult for beginners.", ar: "النظام الجديد صعب على المبتدئين", model: ["Beginners find the new system hard to use.", "If you are new, the system takes time to learn.", "It is not beginner-friendly yet."] },
  { s: "We fixed the problem and the app works again.", ar: "أصلحنا المشكلة وعاد التطبيق يعمل", model: ["The problem is solved and the app is back.", "After our fix, the app started working again.", "Good news: it works now."] },
  { s: "He speaks English well but writes slowly.", ar: "يتكلم إنجليزي جيداً لكنه يكتب ببطء", model: ["His speaking is strong; his writing is slower.", "Although he speaks well, writing takes him longer.", "Talking: great. Writing: needs more time."] }
];
const R12_PARA_WAYS = ["١) بدّل كلمة مفتاحية", "٢) غيّر تركيب الجملة", "٣) مثال ملموس أو تبسيط"];
function r12ParaCheck(texts) {
  const filled = texts.filter((t) => r12Words(t).length >= 4);
  let distinct = true;
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++)
    if (texts[i] && texts[j] && r11WordOverlap(texts[i], texts[j]).pct > 80) distinct = false;
  return { filled: filled.length, distinct: distinct, ok: filled.length === 3 && distinct };
}
let r12Para = null;
function renderR12Para() {
  view.innerHTML = `<div class="card">${r12Head("🗣️", "قولها بثلاث طرق", "جملة واحدة تعيد قولها بثلاث صيغ في 90 ثانية. حين لا يفهمك المستمع، تكرار نفس الجملة بصوت أعلى لا ينفع — الخطة البديلة هي نفس المعنى ببنية أخرى.", "ea12_para")}
  ${R12_PARA.map((p, i) => `<div class="word-card"><p dir="ltr" style="text-align:left"><b>${esc(p.s)}</b> ${r12SayBtn(p.s, "🔊")}</p><p class="muted">${esc(p.ar)}</p>
  <button class="btn green" onclick="r12ParaStart(${i})">ابدأ 90 ثانية</button></div>`).join("")}
  <div id="r12ParaBox"></div><div id="r12ParaFeed"></div></div>`;
  r12ParaFeed();
}
function r12ParaStart(i) {
  r12Para = { p: R12_PARA[i], done: false };
  const box = $("#r12ParaBox");
  box.innerHTML = `<div class="word-card"><p dir="ltr" style="text-align:left"><b>${esc(r12Para.p.s)}</b></p><p id="r12ParaTimer" class="big">⏱️ 1:30</p>
  ${R12_PARA_WAYS.map((w, j) => `<p class="muted">${esc(w)}</p><textarea id="r12ParaIn${j}" dir="ltr" rows="2" style="width:100%" placeholder="Write it another way…"></textarea>`).join("")}
  <button class="btn green" onclick="r12ParaSubmit()">انتهيت — قيّم ونشر للأصدقاء</button><div id="r12ParaRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
  r11Timer("r12ParaTimer", 90, () => toast("⏱️ انتهت الـ90 ثانية — أكمل بلا ضغط، السرعة تأتي مع التكرار"));
}
async function r12ParaSubmit() {
  const texts = [0, 1, 2].map((j) => ($("#r12ParaIn" + j)?.value || "").trim());
  const chk = r12ParaCheck(texts);
  $("#r12ParaRes").innerHTML = `<div class="accent-box">
  <p>${chk.filled === 3 ? "✅" : "❌"} ثلاث صيغ مكتملة (4 كلمات فأكثر لكل واحدة): ${chk.filled}/3</p>
  <p>${chk.distinct ? "✅" : "❌"} الصيغ مختلفة فعلاً، لا نسخاً من بعضها</p>
  <p class="muted">صيغ نموذجية للمقارنة:</p>
  ${r12Para.p.model.map((m) => `<p dir="ltr" style="text-align:left">• ${esc(m)} ${r12SayBtn(m, "🔊")}</p>`).join("")}</div>`;
  r12QuizDone("ea12_para", (chk.filled === 3 ? 1 : 0) + (chk.distinct ? 1 : 0), 2, 10, "paraphrase-3ways");
  if (chk.filled >= 2) {
    await r12Post("paraphrase_posts", "ea12_para_posts", { original: r12Para.p.s, way1: texts[0], way2: texts[1], way3: texts[2] });
    toast("📨 نُشرت صيغك — الأصدقاء يختارون أوضحها");
    r12ParaFeed();
  }
}
async function r12ParaFeed() {
  const el = $("#r12ParaFeed"); if (!el) return;
  const rows = await r12Feed("paraphrase_posts", "ea12_para_posts");
  const votes = r9Get("ea12_para_votes", {});
  el.innerHTML = `<h3>👥 صيغ الأصدقاء — اختر أوضح صيغة</h3>` + r12FeedHTML(rows, (r, i) => {
    const ways = [r.way1, r.way2, r.way3].filter(Boolean);
    const key = (r.id || i) + "";
    return `<div class="word-card"><p class="muted">${esc(r.author_name || "صديق")} — الأصل:</p>
    <p dir="ltr" style="text-align:left"><b>${esc(r.original || "")}</b></p>
    ${ways.map((w, j) => `<button class="opt" onclick="r12ParaVote('${esc(key)}',${j})"><span dir="ltr">${esc(w)}</span> ${votes[key] === j ? "⭐ الأوضح عندك" : ""}</button>`).join("")}</div>`;
  }) + r9SqlNote("part24");
}
function r12ParaVote(key, j) { const v = r9Get("ea12_para_votes", {}); v[key] = j; r9Set("ea12_para_votes", v); r12ParaFeed(); }
r9Add(2, "🗣️", "r12-para", "قولها بثلاث طرق", "إعادة صياغة في 90 ثانية");
EA_ROUTES["r12-para"] = renderR12Para;

/* ============================================================
   264 — «اصطاد المعلومة»: مسح سريع موقوت
   ============================================================ */
const R12_SCAN = [
  { title: "إيميل اجتماع", doc: "Hi team, our weekly meeting moves from Monday 10:00 to Tuesday 11:30 starting next week. The room changes too: we will meet in Room B4, not B2. Please bring the sales report. The budget review stays on Thursday 14:00 in Room B2. Contact Sara (sara@company.com) if you cannot come. The client demo is on Friday 16:00.",
    qs: [
      { q: "متى الاجتماع الأسبوعي الجديد؟", opts: ["Monday 10:00", "Tuesday 11:30", "Thursday 14:00", "Friday 16:00"], a: 1, why: "moves from Monday 10:00 to Tuesday 11:30 — الفخ هو الموعد القديم." },
      { q: "في أي غرفة الاجتماع الأسبوعي؟", opts: ["Room B2", "Room B4", "المكتب الرئيسي", "غير مذكور"], a: 1, why: "we will meet in Room B4, not B2 — B2 لمراجعة الميزانية." }
    ] },
  { title: "عرض سعر", doc: "Quotation No. 4521. Laptop model X200: $850 each. Mouse: $25. Delivery: $40 for orders under $1,000, free above $1,000. Warranty: 2 years for laptops, 6 months for accessories. This offer is valid until 30 March. Payment: 50% now, 50% on delivery. Our other offer No. 4512 expired on 15 March.",
    qs: [
      { q: "كم سعر اللابتوب؟", opts: ["$25", "$40", "$850", "$1,000"], a: 2, why: "Laptop model X200: $850 each." },
      { q: "حتى متى العرض ساري؟", opts: ["15 March", "30 March", "سنتان", "6 أشهر"], a: 1, why: "valid until 30 March — أما 15 March فانتهاء عرض آخر." }
    ] },
  { title: "إعلان وظيفة", doc: "We are hiring a support engineer. Experience: 2 years minimum. English: good speaking required. Work: remote, 5 days a week, shifts include one weekend day per month. Salary: $600–$800 per month. Apply before 10 April by email to jobs@techco.com. Interviews start 20 April. Our Khartoum office opens in June.",
    qs: [
      { q: "آخر موعد للتقديم؟", opts: ["10 April", "20 April", "June", "غير مذكور"], a: 0, why: "Apply before 10 April — أما 20 April فبداية المقابلات." },
      { q: "كم الراتب الشهري؟", opts: ["$600 بالضبط", "$800 بالضبط", "$600–$800", "حسب الخبرة فقط"], a: 2, why: "Salary: $600–$800 per month." }
    ] },
  { title: "تعليمات تركيب", doc: "Step 1: turn off the power. Step 2: connect the red wire to port A and the black wire to port B. Never connect red to port B. Step 3: wait 5 minutes before turning the power on. The green light means ready; a red light means error. For help call 0900 123 456, Saturday to Thursday, 8:00–16:00.",
    qs: [
      { q: "السلك الأحمر يتصل بأي منفذ؟", opts: ["Port B", "Port A", "أي منفذ", "غير مذكور"], a: 1, why: "red wire to port A — والتحذير Never connect red to port B هو الفخ." },
      { q: "كم تنتظر قبل تشغيل الكهرباء؟", opts: ["لا تنتظر", "5 دقائق", "16 دقيقة", "ساعة"], a: 1, why: "wait 5 minutes before turning the power on." }
    ] }
];
let r12Scan = null;
function renderR12Scan() {
  view.innerHTML = `<div class="card">${r12Head("🎯", "اصطاد المعلومة", "وثيقة طويلة وسؤال واحد محدد، وعليك إيجاد الجواب في 30 ثانية وسط فخاخ أرقام وتواريخ متشابهة. المهندس لا يقرأ كل التوثيق كلمة كلمة.", "ea12_scan")}
  ${R12_SCAN.map((d, i) => `<div class="word-card"><b>${esc(d.title)}</b> <span class="pill">${d.qs.length} أسئلة</span>
  <button class="btn green" onclick="r12ScanStart(${i})">ابدأ المسح</button></div>`).join("")}
  <div id="r12ScanBox"></div></div>`;
}
function r12ScanStart(i) {
  r12Scan = { d: R12_SCAN[i], qi: 0, got: 0, answered: -1, order: null, t0: Date.now(), times: [] };
  r12ScanShow();
  $("#r12ScanBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12ScanShow() {
  const box = $("#r12ScanBox"); if (!box || !r12Scan) return;
  const s = r12Scan, d = s.d;
  if (s.qi >= d.qs.length) {
    const avg = s.times.length ? Math.round(s.times.reduce((a, x) => a + x, 0) / s.times.length) : 0;
    box.innerHTML = `<div class="word-card"><div class="big">🎯 ${s.got}/${d.qs.length}</div>
    <p>متوسط زمن الصيد: <b>${avg} ثانية</b> ${avg && avg <= 30 ? "⚡ داخل الهدف" : "— الهدف 30 ثانية أو أقل"}</p>
    <button class="btn green" onclick="renderR12Scan()">وثيقة أخرى</button></div>`;
    if (!s.saved) { s.saved = true; r12QuizDone("ea12_scan", s.got, d.qs.length, 10, "scan-info"); }
    return;
  }
  const q = d.qs[s.qi];
  if (!s.order) { s.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j }))); s.t0 = Date.now(); }
  box.innerHTML = `<div class="word-card"><h3>${esc(d.title)}</h3>
  <p class="quiz-q">${esc(q.q)}</p><p id="r12ScanTimer" class="pill">⏱️ 0:30</p>
  <div dir="ltr" style="text-align:left;background:var(--inner);border:1px solid var(--border);border-radius:12px;padding:12px;line-height:1.7">${esc(d.doc)}</div>
  <div>${s.order.map((x) => `<button class="opt" ${s.answered >= 0 ? "disabled" : ""} style="${s.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : s.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12ScanAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}</div>
  ${s.answered >= 0 ? `<div class="accent-box"><p>${s.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</p><p class="muted">زمنك: ${s.times[s.times.length - 1]} ثانية. أكّد دائماً بقراءة الجملة حول المعلومة فقط.</p></div>
  <button class="btn green" onclick="r12Scan.qi++;r12Scan.answered=-1;r12Scan.order=null;r12ScanShow()">التالي ←</button>` : ""}</div>`;
  if (s.answered < 0) r11Timer("r12ScanTimer", 30, () => toast("⏱️ مرت 30 ثانية — أكمل، ولاحظ أين ضاع وقتك"));
}
function r12ScanAnswer(j) {
  const s = r12Scan, q = s.d.qs[s.qi];
  s.answered = j;
  s.times.push(Math.max(1, Math.round((Date.now() - s.t0) / 1000)));
  if (j === q.a) s.got++;
  r12ScanShow();
}
r9Add(2, "🎯", "r12-scan", "اصطاد المعلومة", "مسح سريع موقوت في نص طويل");
EA_ROUTES["r12-scan"] = renderR12Scan;

/* ============================================================
   265 — «طلّع مهام الاجتماع»: قرار، مسؤول، موعد
   ============================================================ */
const R12_MEET = [
  { title: "اجتماع إطلاق التطبيق", lines: [
      "Sara: Good morning everyone. We must decide the launch date today.",
      "Omar: The payment page still has a bug. I can fix it by Wednesday.",
      "Sara: Then we launch on Monday, not Friday. Decision: launch moves to Monday.",
      "Lina: I will prepare the announcement post before Sunday evening.",
      "Sara: Omar, after the fix, please test the payment page with Lina.",
      "Omar: Agreed. Next step: I fix the bug, Lina tests with me on Thursday." ],
    answer: { decision: "launch moves to Monday", owner: "Omar fixes the payment bug, Lina prepares the announcement", deadline: "bug fixed by Wednesday, post before Sunday evening", next: "Omar and Lina test the payment page on Thursday" } },
  { title: "اجتماع عميل", lines: [
      "Client: The report is good, but we need it every week, not every month.",
      "Ahmed: We can send it every Monday morning. Is that acceptable?",
      "Client: Yes. Decision: weekly report every Monday.",
      "Mona: I will build the automatic report this week.",
      "Ahmed: The first weekly report goes out next Monday at 9:00.",
      "Client: Perfect. Next step: Mona builds it, Ahmed checks the first one." ],
    answer: { decision: "weekly report every Monday", owner: "Mona builds the automatic report, Ahmed checks it", deadline: "first report next Monday at 9:00", next: "Mona builds the report this week" } },
  { title: "اجتماع صيانة", lines: [
      "Khalid: The server was slow yesterday. Users complained twice.",
      "Nour: The database needs cleaning. I can do it on Saturday night.",
      "Khalid: Decision: maintenance on Saturday night, from 11 pm to 1 am.",
      "Nour: I will inform the users on Friday morning.",
      "Khalid: Next step: Nour sends the message, then we clean the database together." ],
    answer: { decision: "maintenance on Saturday night 11 pm to 1 am", owner: "Nour informs users and cleans the database with Khalid", deadline: "message on Friday morning, maintenance Saturday night", next: "Nour sends the user message first" } }
];
const R12_MEET_FIELDS = [
  { id: "decision", label: "📌 القرار (Decision)" },
  { id: "owner", label: "👤 المسؤول (Who)" },
  { id: "deadline", label: "📅 الموعد النهائي (When)" },
  { id: "next", label: "➡️ الخطوة التالية (Next step)" }
];
let r12Meet = null;
function renderR12Meet() {
  view.innerHTML = `<div class="card">${r12Head("📋", "طلّع مهام الاجتماع", "تسمع اجتماعاً قصيراً وتملأ 4 خانات فقط: القرار، المسؤول، الموعد، الخطوة التالية. في الاجتماع الحقيقي لا تحتاج نسخ كل كلمة — بل ألا يضيع منك من سيفعل ماذا ومتى.", "ea12_meet")}
  ${R12_MEET.map((m, i) => `<div class="word-card"><b>${esc(m.title)}</b> <span class="pill">${m.lines.length} أسطر</span>
  <button class="btn green" onclick="r12MeetStart(${i})">اسمع وابدأ</button></div>`).join("")}
  <div id="r12MeetBox"></div></div>`;
}
function r12MeetStart(i) {
  r12Meet = { m: R12_MEET[i], heard: false, graded: false };
  const box = $("#r12MeetBox");
  box.innerHTML = `<div class="word-card"><h3>${esc(r12Meet.m.title)}</h3>
  <p><button class="btn" onclick="r12MeetPlay()">🔊 اسمع الاجتماع كاملاً</button>
  <button class="btn" onclick="r12MeetPlaySlow()">🐢 ببطء</button></p>
  <p class="muted">اسمع أولاً بلا نص، ثم املأ الجدول بالإنجليزي (كلمات مفتاحية تكفي):</p>
  ${R12_MEET_FIELDS.map((f) => `<p class="muted">${esc(f.label)}</p><input id="r12Meet_${f.id}" dir="ltr" style="width:100%" placeholder="…">`).join("")}
  <button class="btn green" onclick="r12MeetGrade()">قارن بالحل</button>
  <div id="r12MeetRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}
function r12MeetPlay() { speak(r12Meet.m.lines.join(" ")); }
function r12MeetPlaySlow() { try { speakSlow(r12Meet.m.lines.join(" ")); } catch (e) { speak(r12Meet.m.lines.join(" ")); } }
function r12MeetGrade() {
  const m = r12Meet.m;
  const rows = R12_MEET_FIELDS.map((f) => {
    const v = ($("#r12Meet_" + f.id)?.value || "").trim();
    const ov = r11WordOverlap(m.answer[f.id], v);
    return { f: f, v: v, pct: ov.pct, ok: ov.pct >= 40 };
  });
  const got = rows.filter((r) => r.ok).length;
  $("#r12MeetRes").innerHTML = `<div class="accent-box">
  ${rows.map((r) => `<p>${r.ok ? "✅" : "❌"} ${esc(r.f.label)}<br><span class="muted">الحل:</span> <b dir="ltr">${esc(m.answer[r.f.id])}</b></p>`).join("")}
  <p><b>${got}/4</b> خانات وصلت كلماتها المفتاحية.</p>
  <p class="muted">النص الكامل — أعد سماع المواضع التي فاتتك:</p>
  ${m.lines.map((l) => `<p dir="ltr" style="text-align:left">${esc(l)} ${r12SayBtn(l, "🔊")}</p>`).join("")}</div>`;
  if (!r12Meet.graded) { r12Meet.graded = true; r12QuizDone("ea12_meet", got, 4, 10, "meeting-actions"); }
}
r9Add(1, "📋", "r12-meet", "طلّع مهام الاجتماع", "قرار، مسؤول، موعد، خطوة تالية");
EA_ROUTES["r12-meet"] = renderR12Meet;

/* ============================================================
   266 — «اكتب قصة مستخدم ومعايير قبولها»
   ============================================================ */
const R12_STORY = [
  { vague: "عايزين الزبون يقدر يدفع بسرعة وبسهولة من التطبيق.", en: "Customers should pay quickly and easily in the app.", hint: "من هو المستخدم؟ يدفع بماذا؟ ما معنى «بسرعة» برقم؟ ماذا لو فشل الدفع؟" },
  { vague: "المدير عايز تقرير كويس عن المبيعات يوصل بدري.", en: "The manager wants a good sales report early.", hint: "ما محتوى التقرير؟ «بدري» أي ساعة وأي يوم؟ بأي صيغة؟" },
  { vague: "المستخدم ينسى كلمة السر كتير، عايزين حل ساهل.", en: "Users forget passwords; we need an easy solution.", hint: "إعادة تعيين بإيميل أم رسالة؟ كم دقيقة صلاحية الرابط؟ ماذا لو الرابط انتهى؟" },
  { vague: "عايزين بحث سريع في المنتجات زي المواقع الكبيرة.", en: "We want fast product search like big websites.", hint: "بحث بالاسم أم الرقم؟ كم ثانية «سريع»؟ ماذا عند لا نتائج؟" }
];
const R12_VAGUE_WORDS = ["fast", "quickly", "easily", "easy", "good", "soon", "early", "nice", "better", "simple", "user-friendly", "asap"];
function r12StoryCheck(story, criteria) {
  const checks = [];
  checks.push({ ok: /as an?\b/i.test(story) && /\bi want\b/i.test(story) && /\bso that\b/i.test(story), label: "الصيغة كاملة: As a… I want… so that…" });
  const full = criteria.filter((c) => /\bgiven\b/i.test(c) && /\bwhen\b/i.test(c) && /\bthen\b/i.test(c));
  checks.push({ ok: full.length >= 4, label: "4 معايير قبول على الأقل بصيغة Given/When/Then (" + full.length + ")" });
  checks.push({ ok: criteria.some((c) => /\b(invalid|empty|error|fail|wrong|expired|missing|reject)/i.test(c)), label: "حالة رفض أو edge case واحدة على الأقل" });
  const vague = R12_VAGUE_WORDS.filter((w) => new RegExp("\\b" + w + "\\b", "i").test(story + " " + criteria.join(" ")));
  checks.push({ ok: vague.length === 0, label: vague.length ? "كلمات غامضة باقية: " + vague.join(", ") + " — استبدلها برقم أو شرط" : "لا كلمات غامضة (fast/good/soon…)" });
  return checks;
}
let r12Story = null;
function renderR12Story() {
  view.innerHTML = `<div class="card">${r12Head("🧾", "اكتب قصة مستخدم ومعايير قبولها", "طلب عميل غامض تحوّله إلى As a… I want… so that… ثم معايير Given/When/Then. معيار قبول غامض واحد يعني إعادة شغل لفريق كامل.", "ea12_story")}
  ${R12_STORY.map((s, i) => `<div class="word-card"><p><b>طلب العميل:</b> ${esc(s.vague)}</p>
  <p dir="ltr" style="text-align:left" class="muted">“${esc(s.en)}”</p>
  <button class="btn green" onclick="r12StoryStart(${i})">حوّله لقصة ومعايير</button></div>`).join("")}
  <div id="r12StoryBox"></div><div id="r12StoryFeed"></div></div>`;
  r12StoryFeed();
}
function r12StoryStart(i) {
  r12Story = { s: R12_STORY[i], n: 4 };
  r12StoryShow();
  $("#r12StoryBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12StoryShow() {
  const box = $("#r12StoryBox"); if (!box || !r12Story) return;
  const keep = r12Story.keep || { story: "", crit: [] };
  box.innerHTML = `<div class="word-card"><p><b>طلب العميل:</b> ${esc(r12Story.s.vague)}</p>
  <p class="muted">💡 أسئلة تكشف الغموض: ${esc(r12Story.s.hint)}</p>
  <p class="muted">القصة:</p>
  <textarea id="r12StoryText" dir="ltr" rows="2" style="width:100%" placeholder="As a customer, I want to …, so that …">${esc(keep.story)}</textarea>
  <p class="muted">معايير القبول (واحدة منها حالة رفض):</p>
  ${Array.from({ length: r12Story.n }, (_, j) => `<textarea id="r12Crit${j}" dir="ltr" rows="2" style="width:100%" placeholder="Given …, when …, then …">${esc(keep.crit[j] || "")}</textarea>`).join("")}
  ${r12Story.n < 6 ? `<button class="btn" onclick="r12StoryAdd()">➕ معيار إضافي</button>` : ""}
  <button class="btn green" onclick="r12StorySubmit()">افحص وانشر لصديق يصطاد الغموض</button>
  <div id="r12StoryRes"></div></div>`;
}
function r12StoryKeep() {
  r12Story.keep = { story: $("#r12StoryText")?.value || "", crit: Array.from({ length: r12Story.n }, (_, j) => $("#r12Crit" + j)?.value || "") };
}
function r12StoryAdd() { r12StoryKeep(); r12Story.n++; r12StoryShow(); }
async function r12StorySubmit() {
  r12StoryKeep();
  const story = r12Story.keep.story.trim();
  const criteria = r12Story.keep.crit.map((c) => c.trim()).filter(Boolean);
  const checks = r12StoryCheck(story, criteria);
  const got = checks.filter((c) => c.ok).length;
  $("#r12StoryRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">نموذج لمعيار رفض: <span dir="ltr">Given an expired link, when the user opens it, then the app shows an error and offers a new link.</span></p></div>`;
  r12QuizDone("ea12_story", got, checks.length, 10, "user-story");
  if (story && criteria.length >= 2) {
    await r12Post("user_stories", "ea12_stories", { request_text: r12Story.s.vague, story: story, criteria: criteria.join("\n") });
    toast("📨 نُشرت — صديق يحاول إيجاد الغموض فيها");
    r12StoryFeed();
  }
}
async function r12StoryFeed() {
  const el = $("#r12StoryFeed"); if (!el) return;
  const rows = await r12Feed("user_stories", "ea12_stories");
  el.innerHTML = `<h3>👥 قصص الأصدقاء — اصطد الغموض</h3>` + r12FeedHTML(rows, (r) => `<div class="word-card">
  <p class="muted">${esc(r.author_name || "صديق")} — الطلب: ${esc(r.request_text || "")}</p>
  <p dir="ltr" style="text-align:left"><b>${esc(r.story || "")}</b></p>
  <pre dir="ltr" style="text-align:left;white-space:pre-wrap">${esc(r.criteria || "")}</pre>
  <p class="muted">سؤالك للكاتب: ما الرقم؟ ما الشرط؟ ماذا لو فشل؟ — ناقشه في محادثة الأصدقاء.</p></div>`) + r9SqlNote("part24");
}
r9Add(2, "🧾", "r12-story", "قصة مستخدم ومعايير قبول", "As a… I want… so that…");
EA_ROUTES["r12-story"] = renderR12Story;

/* ============================================================
   267 — «قسّم كلامك لمجموعات»: وقفة بين كل فكرة وفكرة
   ============================================================ */
const R12_CHUNK = [
  { s: "When the server went down last night / we moved all users / to the backup system / in less than ten minutes.", ar: "عندما توقف الخادم الليلة الماضية نقلنا كل المستخدمين للنظام الاحتياطي في أقل من عشر دقائق" },
  { s: "Before you send the report / please check the numbers / and add the date / at the top of the page.", ar: "قبل إرسال التقرير راجع الأرقام وأضف التاريخ أعلى الصفحة" },
  { s: "The new version / which we released on Monday / fixed the login problem / for most of our users.", ar: "الإصدار الجديد الذي أطلقناه الاثنين أصلح مشكلة الدخول لمعظم المستخدمين" },
  { s: "If the client agrees / we can start the project / at the beginning of next month / with a small team.", ar: "إذا وافق العميل نبدأ المشروع بداية الشهر القادم بفريق صغير" },
  { s: "I usually review my notes / early in the morning / before the first meeting / while the office is quiet.", ar: "أراجع ملاحظاتي عادة باكراً قبل أول اجتماع والمكتب هادئ" },
  { s: "Because the road was closed / the delivery arrived late / but the customer / understood the situation.", ar: "لأن الطريق كان مغلقاً وصل التوصيل متأخراً لكن الزبون تفهم" }
];
function r12ChunkPlain(s) { return s.replace(/\s*\/\s*/g, " "); }
function r12ChunkGroups(s) { return s.split("/").map((x) => x.trim()).filter(Boolean); }
let r12Chunk = null;
function renderR12Chunk() {
  view.innerHTML = `<div class="card">${r12Head("✂️", "قسّم كلامك لمجموعات", "جمل طويلة مقسمة بشرطات (/) إلى مجموعات معنى: اسمعها، سجّلها بنفس الوقفات، ثم تختفي الشرطات وتعيدها وحدك. الوقفة في مكانها الصحيح تجعل نفس الإنجليزي أسهل فهماً فوراً.", "ea12_chunk")}
  ${R12_CHUNK.map((c, i) => `<div class="word-card"><p class="muted">${esc(c.ar)}</p>
  <button class="btn green" onclick="r12ChunkStart(${i})">ابدأ الجملة</button></div>`).join("")}
  <div id="r12ChunkBox"></div></div>`;
}
function r12ChunkStart(i) { r12Chunk = { c: R12_CHUNK[i], stage: 1, said: null, saved: false }; r12ChunkShow(); $("#r12ChunkBox")?.scrollIntoView({ behavior: "smooth" }); }
function r12ChunkShow() {
  const box = $("#r12ChunkBox"); if (!box || !r12Chunk) return;
  const c = r12Chunk.c, plain = r12ChunkPlain(c.s);
  let body = "";
  if (r12Chunk.stage === 1) body = `<p class="muted">المرحلة ١: اسمع ولاحظ الوقفات عند كل شرطة:</p>
    <p dir="ltr" style="text-align:left;font-size:18px;line-height:1.8">${r12ChunkGroups(c.s).map((g) => `<span class="pill" dir="ltr">${esc(g)}</span>`).join(" / ")}</p>
    <p>${r12SayBtn(plain, "🔊 اسمعها كاملة")}</p>
    <button class="btn green" onclick="r12Chunk.stage=2;r12ChunkShow()">المرحلة ٢: سجّلها بنفس الوقفات ←</button>`;
  else if (r12Chunk.stage === 2) body = `<p class="muted">المرحلة ٢: اقرأها بصوتك واقفاً وقفة قصيرة عند كل شرطة:</p>
    <p dir="ltr" style="text-align:left;font-size:18px;line-height:1.8">${esc(c.s)}</p>
    <button class="btn" onclick="r12ChunkSay()">🎤 سجّل قراءتي</button> <span class="muted" id="r12ChunkSaid">${esc(r12Chunk.said || "")}</span>
    ${r12Chunk.said ? `<div class="accent-box">وصل من كلمات الجملة: <b>${r11WordOverlap(plain, r12Chunk.said).pct}%</b> — هذا قياس وصول الكلمات، لا درجة نطق. الوقفات نفسها قيّمها بأذنك: هل وقفت عند الشرطات؟</div>` : `<p class="muted">لا ميكروفون؟ اقرأها بصوت عالٍ مرتين ثم تابع.</p>`}
    <button class="btn green" onclick="r12Chunk.stage=3;r12Chunk.said=null;r12ChunkShow()">المرحلة ٣: الشرطات تختفي ←</button>`;
  else body = `<p class="muted">المرحلة ٣: بلا شرطات — قسّمها أنت بوقفاتك:</p>
    <p dir="ltr" style="text-align:left;font-size:18px;line-height:1.8">${esc(plain)}</p>
    <button class="btn" onclick="r12ChunkSay()">🎤 سجّلها وحدك</button> <span class="muted">${esc(r12Chunk.said || "")}</span>
    ${r12Chunk.said ? `<div class="accent-box">وصل من الكلمات: <b>${r11WordOverlap(plain, r12Chunk.said).pct}%</b>. قارن بإحساسك: هل بقيت الوقفات في أماكنها؟</div>` : ""}
    <p>${r12SayBtn(plain, "🔊 قارن بالنموذج")}</p>
    <button class="btn green" onclick="r12ChunkDone()">أنهيت الجملة ✓</button>`;
  box.innerHTML = `<div class="word-card">${body}</div>`;
}
function r12ChunkSay() {
  r9Listen((t) => { r12Chunk.said = t; r12ChunkShow(); },
    () => toast("🎤 التعرف على الصوت غير متاح — اقرأ بصوت عالٍ وقيّم وقفاتك بنفسك"));
}
function r12ChunkDone() {
  const pct = r12Chunk.said ? r11WordOverlap(r12ChunkPlain(r12Chunk.c.s), r12Chunk.said).pct : 0;
  $("#r12ChunkBox").innerHTML = `<div class="word-card"><div class="big">✂️🎉</div>
  <p>أنهيت المراحل الثلاث. ${r12Chunk.said ? "وصول الكلمات في المحاولة الأخيرة: <b>" + pct + "%</b>." : "في المرة القادمة جرّب التسجيل إن توفر الميكروفون."}</p>
  <button class="btn green" onclick="renderR12Chunk()">جملة أخرى</button></div>`;
  if (!r12Chunk.saved) { r12Chunk.saved = true; r12QuizDone("ea12_chunk", pct >= 70 ? 1 : 0, 1, 10, "thought-groups"); }
}
r9Add(1, "✂️", "r12-chunk", "قسّم كلامك لمجموعات", "وقفة قصيرة بين كل فكرة وفكرة");
EA_ROUTES["r12-chunk"] = renderR12Chunk;

/* ============================================================
   268 — «ما توعد بيقين ما عندك»: سلّم يقين للتقديرات
   ============================================================ */
const R12_HEDGE_LADDER = [
  { level: "مؤكد 100%", phrase: "It will be ready on Monday.", ar: "عندك دليل كامل وانتهى العمل تقريباً" },
  { level: "واثق غالباً", phrase: "It should be ready on Monday.", ar: "الخطة ماشية، احتمال صغير للتأخير" },
  { level: "تقدير مع شرط", phrase: "It should take around two days, assuming no new problems.", ar: "تقدير مبني على افتراض تذكره صراحة" },
  { level: "غير مؤكد", phrase: "It might take two to three days; I will confirm tomorrow.", ar: "لا تعرف بعد، وتعد بالتأكيد لا بالنتيجة" },
  { level: "مجهول", phrase: "I don't know yet. Let me check and come back to you by 4 pm.", ar: "أصدق إجابة، مع موعد للرد" }
];
const R12_HEDGE_Q = [
  { sit: "أنهيت العمل واختبرته، وبقي النشر فقط غداً صباحاً.", opts: ["It might be ready sometime next week.", "It will be ready tomorrow morning.", "I don't know anything about it."], a: 1, why: "عندك دليل كامل — التخفيف الزائد هنا يبدو غير واثق." },
  { sit: "قدّرت العمل بيومين، لكنك لم ترَ الكود القديم بعد.", opts: ["It will take exactly two days.", "It should take around two days, assuming the old code is clean.", "Two days, guaranteed."], a: 1, why: "تقدير مع افتراض مذكور — لا وعد بيقين لا تملكه." },
  { sit: "المدير يسأل عن عطل لم تبدأ فحصه أصلاً.", opts: ["It will be fixed today.", "It should be fixed today, probably.", "I don't know yet. Let me check and come back to you by 4 pm."], a: 2, why: "لا دليل عندك — وعد بالتأكيد في موعد، لا بالنتيجة." },
  { sit: "أنجزت 80% والباقي واضح، لكن مراجعة زميلك قد تتأخر.", opts: ["It should be ready on Monday.", "It will definitely be ready on Monday, 100%.", "Maybe next month."], a: 0, why: "should = واثق غالباً مع احتمال صغير خارج يدك." },
  { sit: "المهمة جديدة عليك تماماً ولا تعرف حجمها.", opts: ["It will take one day.", "It might take two to three days; I will confirm tomorrow.", "It takes one hour, easy."], a: 1, why: "مدى زمني + موعد تأكيد = مهنية بلا وعد كاذب." }
];
let r12Hedge = null;
function renderR12Hedge() {
  view.innerHTML = `<div class="card">${r12Head("🎚️", "ما توعد بيقين ما عندك", "المهندس الذي يقول will عن تقدير غير مؤكد يصنع التزاماً مكسوراً، والذي يخفف كل شيء يبدو غير واثق. المهارة: مطابقة قوة الكلمة لقوة الدليل.", "ea12_hedge")}
  <div class="word-card"><h3>سلّم اليقين</h3>
  ${R12_HEDGE_LADDER.map((l) => `<p><span class="pill">${esc(l.level)}</span> <span dir="ltr"><b>${esc(l.phrase)}</b></span> ${r12SayBtn(l.phrase, "🔊")}<br><span class="muted">${esc(l.ar)}</span></p>`).join("")}
  <button class="btn green" onclick="r12HedgeStart()">اختبر اختيار الدرجة</button></div>
  <div id="r12HedgeBox"></div>
  <div class="word-card"><h3>✍️ حوّل وعداً خطيراً</h3>
  <p dir="ltr" style="text-align:left"><b>“The new page will take two days.”</b></p>
  <p class="muted">أعد كتابته بدرجة يقين مهنية واذكر افتراضك (assuming…):</p>
  <textarea id="r12HedgeIn" dir="ltr" rows="2" style="width:100%" placeholder="It should take around …, assuming …"></textarea>
  <button class="btn green" onclick="r12HedgeRewrite()">افحص صياغتي</button>
  <div id="r12HedgeRes"></div></div></div>`;
}
function r12HedgeStart() { r12Hedge = { i: 0, got: 0, answered: -1, order: null }; r12HedgeShow(); $("#r12HedgeBox")?.scrollIntoView({ behavior: "smooth" }); }
function r12HedgeShow() {
  const box = $("#r12HedgeBox"); if (!box || !r12Hedge) return;
  if (r12Hedge.i >= R12_HEDGE_Q.length) {
    box.innerHTML = `<div class="word-card"><div class="big">🎚️ ${r12Hedge.got}/${R12_HEDGE_Q.length}</div>
    <button class="btn green" onclick="r12HedgeStart()">مرة أخرى</button></div>`;
    if (!r12Hedge.saved) { r12Hedge.saved = true; r12QuizDone("ea12_hedge", r12Hedge.got, R12_HEDGE_Q.length, 10, "hedging"); }
    return;
  }
  const q = R12_HEDGE_Q[r12Hedge.i];
  if (!r12Hedge.order) r12Hedge.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><p><span class="pill">${r12Hedge.i + 1}/${R12_HEDGE_Q.length}</span></p>
  <p class="quiz-q">${esc(q.sit)}</p><p class="muted">ما الصياغة المهنية؟</p>
  ${r12Hedge.order.map((x) => `<button class="opt" ${r12Hedge.answered >= 0 ? "disabled" : ""} style="${r12Hedge.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Hedge.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12HedgeAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
  ${r12Hedge.answered >= 0 ? `<div class="accent-box">${r12Hedge.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</div>
  <button class="btn green" onclick="r12Hedge.i++;r12Hedge.answered=-1;r12Hedge.order=null;r12HedgeShow()">التالي ←</button>` : ""}</div>`;
}
function r12HedgeAnswer(j) { r12Hedge.answered = j; if (j === R12_HEDGE_Q[r12Hedge.i].a) r12Hedge.got++; r12HedgeShow(); }
function r12HedgeCheck(s) {
  return [
    { ok: /\b(should|might|may|probably|around|about)\b/i.test(s), label: "درجة يقين مخففة (should / around / might…)" },
    { ok: /\b(assuming|if|provided)\b/i.test(s), label: "افتراض مذكور صراحة (assuming…)" },
    { ok: !/\bwill take exactly\b|\bguaranteed\b/i.test(s), label: "لا وعد مطلق (exactly / guaranteed)" }
  ];
}
function r12HedgeRewrite() {
  const v = ($("#r12HedgeIn")?.value || "").trim();
  if (!v) return toast("✏️ اكتب صياغتك أولاً");
  const checks = r12HedgeCheck(v);
  $("#r12HedgeRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">نموذج: <span dir="ltr">It should take around two days, assuming the design does not change.</span> ${r12SayBtn("It should take around two days, assuming the design does not change.", "🔊")}</p></div>`;
}
r9Add(2, "🎚️", "r12-hedge", "ما توعد بيقين ما عندك", "سلّم يقين للتقديرات");
EA_ROUTES["r12-hedge"] = renderR12Hedge;

/* ============================================================
   269 — «إنقاذ مكالمة الفيديو»: عبارات الثواني المحرجة
   ============================================================ */
const R12_CALL = [
  { sit: "زميلك يتكلم منذ دقيقة ولا أحد يسمعه.", opts: ["Open your voice!", "You're on mute.", "Speak louder please now."], a: 1, why: "You're on mute — العبارة الثابتة في كل اجتماع." },
  { sit: "صوت المدير تقطّع ولم تسمع نهاية جملته.", opts: ["You cut out there. Could you repeat the last part?", "Your voice is broken bad.", "Say again all meeting."], a: 0, why: "You cut out there = تقطّع صوتك." },
  { sit: "بدأت مشاركة شاشتك ولا تعرف إن كانوا يرونها.", opts: ["See my screen yes?", "Can everyone see my screen?", "Look at my computer."], a: 1, why: "Can everyone see my screen? — سؤال البداية القياسي." },
  { sit: "دخلت الاجتماع متأخراً 5 دقائق.", opts: ["Sorry I'm late — please continue.", "I am late, start again.", "Traffic is my problem."], a: 0, why: "اعتذار قصير وطلب متابعة، بلا شرح طويل." },
  { sit: "تريد مقاطعة بأدب لأن عندك نقطة مهمة.", opts: ["Stop, I talk now.", "Sorry to interrupt — one quick point.", "Me me, listen."], a: 1, why: "Sorry to interrupt تفتح الباب بأدب." },
  { sit: "النقاش طال في تفصيلة تخص شخصين فقط.", opts: ["Let's take this offline.", "Go away and talk alone.", "This is boring for us."], a: 0, why: "Let's take this offline = نكملها خارج الاجتماع." },
  { sit: "يجب أن تخرج قبل نهاية الاجتماع.", opts: ["I go now bye.", "I have to drop off early — please send me the notes.", "Meeting is long for me."], a: 1, why: "drop off = أغادر المكالمة، مع طلب الملخص." },
  { sit: "شاشة المتحدث تجمدت وصوته اختفى.", opts: ["You froze — we lost you for a moment.", "You are ice now.", "Your face stopped moving funny."], a: 0, why: "You froze = تجمدت صورتك." }
];
let r12Call = null;
function renderR12Call() {
  view.innerHTML = `<div class="card">${r12Head("📹", "إنقاذ مكالمة الفيديو", "عبارات ثابتة صغيرة تحتاجها في أول 10 ثوانٍ من أي اجتماع عن بُعد. ترجمتها الحرفية من العربي تفضح المتعلم رغم بساطتها.", "ea12_call")}
  <button class="btn green" onclick="r12CallStart()">ابدأ المواقف (${R12_CALL.length})</button>
  <div id="r12CallBox"></div></div>`;
}
function r12CallStart() { r12Call = { i: 0, got: 0, answered: -1, order: null }; r12CallShow(); }
function r12CallShow() {
  const box = $("#r12CallBox"); if (!box || !r12Call) return;
  if (r12Call.i >= R12_CALL.length) {
    box.innerHTML = `<div class="word-card"><div class="big">📹 ${r12Call.got}/${R12_CALL.length}</div>
    <p class="muted">احفظ عبارات الإنقاذ الثماني — ستستعملها كل أسبوع.</p>
    <button class="btn green" onclick="r12CallStart()">مرة أخرى</button></div>`;
    if (!r12Call.saved) { r12Call.saved = true; r12QuizDone("ea12_call", r12Call.got, R12_CALL.length, 10, "video-call-rescue"); }
    return;
  }
  const q = R12_CALL[r12Call.i];
  if (!r12Call.order) r12Call.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><p><span class="pill">${r12Call.i + 1}/${R12_CALL.length}</span></p>
  <p class="quiz-q">${esc(q.sit)}</p><p class="muted">ما العبارة الطبيعية؟</p>
  ${r12Call.order.map((x) => `<button class="opt" ${r12Call.answered >= 0 ? "disabled" : ""} style="${r12Call.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Call.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12CallAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
  ${r12Call.answered >= 0 ? `<div class="accent-box"><p>${r12Call.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</p>
  <p dir="ltr" style="text-align:left"><b>${esc(q.opts[q.a])}</b> ${r12SayBtn(q.opts[q.a], "🔊 اسمعها وكررها بصوتك")}</p></div>
  <button class="btn green" onclick="r12Call.i++;r12Call.answered=-1;r12Call.order=null;r12CallShow()">الموقف التالي ←</button>` : ""}</div>`;
}
function r12CallAnswer(j) { r12Call.answered = j; if (j === R12_CALL[r12Call.i].a) r12Call.got++; r12CallShow(); }
r9Add(1, "📹", "r12-call", "إنقاذ مكالمة الفيديو", "عبارات الثواني المحرجة");
EA_ROUTES["r12-call"] = renderR12Call;

/* ============================================================
   270 — «نفس المعنى، إحساس مختلف»: سلّم إيحاء الكلمة
   ============================================================ */
const R12_CONNOT = [
  { ladder: ["affordable", "cheap", "shoddy"], ar: "من «سعره مناسب» إلى «رخيص رديء»", qs: [
    { sit: "تمدح منتج شركتك لعميل: سعره مناسب وجودته جيدة.", opts: ["shoddy", "affordable", "cheap"], a: 1, why: "affordable مدح، أما cheap فتوحي بجودة رديئة." },
    { sit: "تصف حذاءً تمزق بعد أسبوع.", opts: ["affordable", "shoddy", "priceless"], a: 1, why: "shoddy = رديء الصنع." } ] },
  { ladder: ["confident", "assertive", "arrogant"], ar: "من «واثق» إلى «متكبر»", qs: [
    { sit: "تمدح زميلاً في تقييم أداء: يعرف قدراته ويتكلم بثقة.", opts: ["arrogant", "confident", "shy"], a: 1, why: "confident مدح؛ arrogant إهانة." },
    { sit: "شخص يرفض كل الآراء ويظن نفسه فوق الجميع.", opts: ["confident", "arrogant", "humble"], a: 1, why: "هنا الإيحاء السلبي مقصود: arrogant." } ] },
  { ladder: ["thorough", "detailed", "fussy"], ar: "من «شامل دقيق» إلى «مدقق مزعج»", qs: [
    { sit: "تمدح تقرير زميلك الشامل.", opts: ["fussy", "thorough", "careless"], a: 1, why: "thorough مدح مهني." },
    { sit: "مدير يرفض التقرير لأن خط العنوان ليس كما يحب بالضبط، كل مرة.", opts: ["thorough", "fussy", "generous"], a: 1, why: "fussy = تدقيق مزعج في الصغائر." } ] },
  { ladder: ["slim", "thin", "skinny"], ar: "من «رشيق» إلى «نحيف جداً» (فخ الاسم)", qs: [
    { sit: "تمدح صديقاً خسر وزناً ويبدو صحياً.", opts: ["skinny", "slim", "fat"], a: 1, why: "slim مدح؛ skinny قد تجرح." },
    { sit: "تصف هاتفاً جديداً بفخر في إعلان.", opts: ["skinny phone", "slim phone", "thin excuse"], a: 1, why: "مع الأجهزة slim إيحاؤها إيجابي تسويقياً." } ] },
  { ladder: ["curious", "interested", "nosy"], ar: "من «فضولي معرفياً» إلى «متطفل»", qs: [
    { sit: "تمدح مهندساً يسأل دائماً كيف تعمل الأشياء.", opts: ["nosy", "curious", "bored"], a: 1, why: "curious مدح في الشغل." },
    { sit: "جار يسأل عن راتبك وكل تفاصيل حياتك.", opts: ["curious", "nosy", "polite"], a: 1, why: "nosy = متطفل في شؤون غيره." } ] },
  { ladder: ["determined", "stubborn", "obstinate"], ar: "من «مصمم» إلى «عنيد»", qs: [
    { sit: "تمدح نفسك في مقابلة: لا تستسلم أمام المشاكل الصعبة.", opts: ["stubborn", "determined", "lazy"], a: 1, why: "determined هي كلمة المقابلات؛ stubborn ضدك." },
    { sit: "زميل يرفض تغيير رأيه رغم الدليل الواضح.", opts: ["determined", "stubborn", "flexible"], a: 1, why: "stubborn هنا ذم مقصود." } ] }
];
let r12Connot = null;
function renderR12Connot() {
  view.innerHTML = `<div class="card">${r12Head("🎨", "نفس المعنى، إحساس مختلف", "القاموس يقول إن cheap وaffordable قريبتان، لكن الأولى توحي بجودة رديئة. كلمة واحدة بإيحاء غلط قد تهين زميلاً وأنت تظن أنك مدحته.", "ea12_connot")}
  ${R12_CONNOT.map((l) => `<div class="word-card"><p dir="ltr" style="text-align:left">${l.ladder.map((w) => `<span class="pill" dir="ltr">${esc(w)}</span>`).join(" ← ")}</p>
  <p class="muted">${esc(l.ar)}</p></div>`).join("")}
  <button class="btn green" onclick="r12ConnotStart()">اختبر اختيار الكلمة للموقف</button>
  <div id="r12ConnotBox"></div></div>`;
}
function r12ConnotStart() {
  const qs = [];
  R12_CONNOT.forEach((l) => l.qs.forEach((q) => qs.push(q)));
  r12Connot = { qs: r9Shuffle(qs), i: 0, got: 0, answered: -1, order: null };
  r12ConnotShow(); $("#r12ConnotBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12ConnotShow() {
  const box = $("#r12ConnotBox"); if (!box || !r12Connot) return;
  if (r12Connot.i >= r12Connot.qs.length) {
    box.innerHTML = `<div class="word-card"><div class="big">🎨 ${r12Connot.got}/${r12Connot.qs.length}</div>
    <button class="btn green" onclick="r12ConnotStart()">مرة أخرى</button></div>`;
    if (!r12Connot.saved) { r12Connot.saved = true; r12QuizDone("ea12_connot", r12Connot.got, r12Connot.qs.length, 10, "connotation"); }
    return;
  }
  const q = r12Connot.qs[r12Connot.i];
  if (!r12Connot.order) r12Connot.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><p><span class="pill">${r12Connot.i + 1}/${r12Connot.qs.length}</span></p>
  <p class="quiz-q">${esc(q.sit)}</p>
  ${r12Connot.order.map((x) => `<button class="opt" ${r12Connot.answered >= 0 ? "disabled" : ""} style="${r12Connot.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Connot.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12ConnotAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
  ${r12Connot.answered >= 0 ? `<div class="accent-box">${r12Connot.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</div>
  <button class="btn green" onclick="r12Connot.i++;r12Connot.answered=-1;r12Connot.order=null;r12ConnotShow()">التالي ←</button>` : ""}</div>`;
}
function r12ConnotAnswer(j) { r12Connot.answered = j; if (j === r12Connot.qs[r12Connot.i].a) r12Connot.got++; r12ConnotShow(); }
r9Add(2, "🎨", "r12-connot", "نفس المعنى، إحساس مختلف", "سلّم إيحاء الكلمة");
EA_ROUTES["r12-connot"] = renderR12Connot;

/* ============================================================
   271 — «أيوه، إذا…»: تفاوض الموعد والنطاق بلا رفض
   ============================================================ */
const R12_YESIF = [
  { demand: "المدير: «عايز كل المزايا العشر يوم الجمعة!»", en: "I need all ten features by Friday!", model: "Yes, if we drop the reports feature, the other nine can be ready on Friday. Or all ten by next Wednesday. Which matters more to you?" },
  { demand: "العميل: «ضيفوا الدفع بالبطاقة والمحفظة والتحويل، بنفس السعر ونفس الموعد.»", en: "Add card, wallet and bank transfer — same price, same date.", model: "Yes, if we start with card payment this month and add the wallet next month. Or all three together, two weeks later." },
  { demand: "المدير: «التقرير بكرة الصباح، وفيه تحليل سنة كاملة.»", en: "The report tomorrow morning, with a full year of analysis.", model: "Yes, if a summary of the last three months is enough for tomorrow. The full year needs until Thursday." },
  { demand: "زميل: «راجع لي الكود كله الليلة، أنا مستعجل.»", en: "Review my whole code tonight, I'm in a hurry.", model: "Yes, if you point me to the riskiest part — I can review that tonight, and the rest tomorrow morning." }
];
const R12_YESIF_PRESSURE = [
  { sit: "المدير يضغط: «ما في حذف ولا تأجيل، كل شيء الجمعة!»", opts: ["OK, I will try my best and hope.", "I understand Friday matters. The risk is quality: untested features may break for users. Which feature protects Friday best?", "No. Impossible. Goodbye."], a: 1, why: "اذكر الخطر بصراحة وأعد سؤال الأولوية لصاحب القرار." },
  { sit: "العميل: «المنافس وعدنا بكل شيء في أسبوع.»", opts: ["Then go to the competitor.", "They may deliver fast; our offer protects your launch date with the core features tested. Shall we compare what is included?", "We promise everything in three days then."], a: 1, why: "قارن بالمفاضلة الظاهرة، لا بوعد أكبر." }
];
function r12YesIfCheck(s) {
  return [
    { ok: /\byes,? if\b/i.test(s), label: "تبدأ بـ Yes, if…" },
    { ok: /\bor\b/i.test(s), label: "خيار ثانٍ واضح بـ or" },
    { ok: /\b(friday|monday|tuesday|wednesday|thursday|saturday|sunday|tomorrow|next|week|month|date|\d)/i.test(s), label: "موعد أو تاريخ في أحد الخيارين" },
    { ok: !/^\s*no\b/i.test(s), label: "لا تبدأ بـ «لا»" }
  ];
}
let r12YesIf = null;
function renderR12YesIf() {
  view.innerHTML = `<div class="card">${r12Head("🤝", "أيوه، إذا…", "أصعب كلام المهندس ليس شرح ما بناه، بل حماية موعد ونطاق بلا أن يبدو رافضاً. «لا» وحدها تخسره، أما الخياران بالمفاضلة الظاهرة فينقلان القرار لصاحبه.", "ea12_yesif")}
  ${R12_YESIF.map((y, i) => `<div class="word-card"><p><b>${esc(y.demand)}</b></p>
  <p dir="ltr" style="text-align:left" class="muted">“${esc(y.en)}”</p>
  <button class="btn green" onclick="r12YesIfStart(${i})">حوّله لخيارين</button></div>`).join("")}
  <div id="r12YesIfBox"></div>
  <div class="word-card"><h3>🔥 جولة الضغط</h3><button class="btn" onclick="r12YesIfPressure()">المدير يضغط عليك…</button>
  <div id="r12YesIfPress"></div></div></div>`;
}
function r12YesIfStart(i) {
  r12YesIf = { y: R12_YESIF[i] };
  $("#r12YesIfBox").innerHTML = `<div class="word-card"><p><b>${esc(r12YesIf.y.demand)}</b></p>
  <p class="muted">اكتب ردك: Yes, if… (خيار أول) Or… (خيار ثانٍ بموعد آخر)، واختم بسؤال أولوية:</p>
  <textarea id="r12YesIfIn" dir="ltr" rows="3" style="width:100%" placeholder="Yes, if we …, … can be ready on …. Or …, by …. Which matters more?"></textarea>
  <button class="btn green" onclick="r12YesIfSubmit()">افحص ردّي</button><div id="r12YesIfRes"></div></div>`;
  $("#r12YesIfBox").scrollIntoView({ behavior: "smooth" });
}
function r12YesIfSubmit() {
  const v = ($("#r12YesIfIn")?.value || "").trim();
  if (!v) return toast("✏️ اكتب ردك أولاً");
  const checks = r12YesIfCheck(v);
  const got = checks.filter((c) => c.ok).length;
  $("#r12YesIfRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">نموذج:</p><p dir="ltr" style="text-align:left">${esc(r12YesIf.y.model)} ${r12SayBtn(r12YesIf.y.model, "🔊")}</p></div>`;
  r12QuizDone("ea12_yesif", got, checks.length, 10, "yes-if");
}
function r12YesIfPressure() {
  r12YesIf = r12YesIf || {};
  r12YesIf.press = { i: 0, got: 0, answered: -1, order: null };
  r12YesIfPressShow();
}
function r12YesIfPressShow() {
  const box = $("#r12YesIfPress"); if (!box) return;
  const p = r12YesIf.press;
  if (p.i >= R12_YESIF_PRESSURE.length) {
    box.innerHTML = `<div class="accent-box"><b>🔥 ${p.got}/${R12_YESIF_PRESSURE.length}</b> — حماية الموعد بلا رفض مهارة تُبنى بالتكرار.</div>`;
    return;
  }
  const q = R12_YESIF_PRESSURE[p.i];
  if (!p.order) p.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<p class="quiz-q">${esc(q.sit)}</p>
  ${p.order.map((x) => `<button class="opt" ${p.answered >= 0 ? "disabled" : ""} style="${p.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : p.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12YesIfPressAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
  ${p.answered >= 0 ? `<div class="accent-box">${p.answered === q.a ? "✅" : "❌"} ${esc(q.why)}</div>
  <button class="btn green" onclick="r12YesIf.press.i++;r12YesIf.press.answered=-1;r12YesIf.press.order=null;r12YesIfPressShow()">التالي ←</button>` : ""}`;
}
function r12YesIfPressAnswer(j) { const p = r12YesIf.press; p.answered = j; if (j === R12_YESIF_PRESSURE[p.i].a) p.got++; r12YesIfPressShow(); }
r9Add(1, "🤝", "r12-yesif", "أيوه، إذا…", "تفاوض الموعد والنطاق بلا رفض");
EA_ROUTES["r12-yesif"] = renderR12YesIf;

/* ============================================================
   272 — «الكلمات الصغيرة بتختفي»: كلام متصل
   ============================================================ */
const R12_CONNECTED = [
  { s: "Turn it off and lock the door.", heard: "Turn it off", opts: ["Turn it off", "Turn eat off", "Turn it of a lock"], a: 0, note: "turn_it: آخر حرف ساكن يلتصق بالمتحرك بعده فتبدو كلمة واحدة: tur-nit-off." },
  { s: "I want to go to the office.", heard: "want to", opts: ["want two", "wanna (want to)", "want tea"], a: 1, note: "want to تنكمش في الكلام الطبيعي إلى wanna، وto تصبح صوتاً خفيفاً (schwa)." },
  { s: "A cup of tea, please.", heard: "cup of", opts: ["cup of (cuppa)", "cup off", "cap of"], a: 0, note: "of تنكمش إلى صوت خفيف: cuppa tea." },
  { s: "Fish and chips for lunch.", heard: "fish and chips", opts: ["fish in chips", "fish'n'chips (fish and chips)", "fish end chips"], a: 1, note: "and تنكمش إلى 'n' خفيفة بين الكلمات." },
  { s: "I can do it today.", heard: "can", opts: ["can بقوة كاملة كأنها can علبة", "can خفيفة سريعة (kən)", "can't"], a: 1, note: "can في الجملة المثبتة ضعيفة خفيفة، أما can't فأقوى وأطول — الفرق مهم!" },
  { s: "Pick it up from the table.", heard: "pick it up", opts: ["pick it up (pi-ki-tup)", "pick eat up", "pick it down"], a: 0, note: "سلسلة ربط: pick_it_up تبدو كلمة واحدة طويلة." },
  { s: "What do you want for dinner?", heard: "what do you", opts: ["what do you ببطء كلمة كلمة", "whaddaya (what do you)", "what does you"], a: 1, note: "what do you تنضغط في الكلام السريع إلى whaddaya." },
  { s: "I'm going to call him tonight.", heard: "going to", opts: ["going two", "gonna (going to)", "going tea"], a: 1, note: "going to = gonna في الكلام اليومي، لكن اكتبها كاملة في الشغل الرسمي." }
];
let r12Conn = null;
function renderR12Conn() {
  view.innerHTML = `<div class="card">${r12Head("🔗", "الكلمات الصغيرة بتختفي", "تعرف كل كلمة مكتوبة ولا تتعرف عليها مسموعة، لأن to وof وand تنكمش وتلتصق بما بعدها. هذا سبب رئيسي لشعور «بيتكلموا بسرعة شديد».", "ea12_conn")}
  <button class="btn green" onclick="r12ConnStart()">ابدأ تدريب الأذن (${R12_CONNECTED.length})</button>
  <div id="r12ConnBox"></div></div>`;
}
function r12ConnStart() { r12Conn = { i: 0, got: 0, answered: -1, order: null, said: null }; r12ConnShow(); }
function r12ConnShow() {
  const box = $("#r12ConnBox"); if (!box || !r12Conn) return;
  if (r12Conn.i >= R12_CONNECTED.length) {
    box.innerHTML = `<div class="word-card"><div class="big">🔗 ${r12Conn.got}/${R12_CONNECTED.length}</div>
    <p class="muted">الآن أذنك تعرف أين تختفي الكلمات الصغيرة — اسمع أي جملة وابحث عن الربط فيها.</p>
    <button class="btn green" onclick="r12ConnStart()">مرة أخرى</button></div>`;
    if (!r12Conn.saved) { r12Conn.saved = true; r12QuizDone("ea12_conn", r12Conn.got, R12_CONNECTED.length, 10, "connected-speech"); }
    return;
  }
  const q = R12_CONNECTED[r12Conn.i];
  if (!r12Conn.order) r12Conn.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><p><span class="pill">${r12Conn.i + 1}/${R12_CONNECTED.length}</span></p>
  <p class="muted">اسمع الجملة طبيعية، ثم اختر ما سمعته فعلاً في موضع الربط:</p>
  <p>${r12SayBtn(q.s, "🔊 اسمع الجملة")} ${r12SayBtn(q.s, "🔁 مرة ثانية")}</p>
  ${r12Conn.order.map((x) => `<button class="opt" ${r12Conn.answered >= 0 ? "disabled" : ""} style="${r12Conn.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Conn.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12ConnAnswer(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}
  ${r12Conn.answered >= 0 ? `<div class="accent-box"><p>${r12Conn.answered === q.a ? "✅" : "❌"} ${esc(q.note)}</p>
  <p dir="ltr" style="text-align:left"><b>${esc(q.s)}</b></p>
  <button class="btn" onclick="r12ConnSay()">🎤 سجّلها بنفس الربط</button> <span class="muted">${esc(r12Conn.said || "")}</span>
  ${r12Conn.said ? `<p>وصل من الكلمات: <b>${r11WordOverlap(q.s, r12Conn.said).pct}%</b> (قياس وصول، لا درجة نطق)</p>` : ""}</div>
  <button class="btn green" onclick="r12Conn.i++;r12Conn.answered=-1;r12Conn.order=null;r12Conn.said=null;r12ConnShow()">التالي ←</button>` : ""}</div>`;
}
function r12ConnAnswer(j) { r12Conn.answered = j; if (j === R12_CONNECTED[r12Conn.i].a) r12Conn.got++; r12ConnShow(); }
function r12ConnSay() { r9Listen((t) => { r12Conn.said = t; r12ConnShow(); }, () => toast("🎤 التعرف على الصوت غير متاح — كررها بصوت عالٍ بنفس الربط")); }
r9Add(1, "🔗", "r12-conn", "الكلمات الصغيرة بتختفي", "كلام متصل: أشكال ضعيفة وربط");
EA_ROUTES["r12-conn"] = renderR12Conn;

/* ============================================================
   273 — «تقرير ما بعد الحادث بلا لوم»
   ============================================================ */
const R12_POST = [
  { title: "توقف الدفع ساعتين", facts: "يوم الثلاثاء 14:05 UTC توقفت مدفوعات التطبيق بعد نشر إصدار جديد. المهندس نشر دون تشغيل اختبار الدفع لأن خط الأنابيب لم يطلب الاختبار أصلاً. عاد الدفع 16:10 UTC بعد التراجع عن الإصدار. تأثر نحو 300 مستخدم." },
  { title: "رسائل لا تصل", facts: "الأربعاء 09:20 UTC توقفت رسائل التأكيد. امتلأ قرص الخادم بسجلات قديمة لم تُحذف منذ 6 أشهر، ولا تنبيه لامتلاء القرص. حُرر القرص 11:45 UTC وعادت الرسائل. تأخرت 1,200 رسالة." },
  { title: "بطء شديد في البحث", facts: "الخميس 18:00 UTC صار البحث بطيئاً (20 ثانية) بعد حملة إعلانية ضاعفت المستخدمين. لم يكن هناك حد لعدد الطلبات ولا ذاكرة تخزين للنتائج الشائعة. أُضيف التخزين الجمعة 10:00 UTC وعادت السرعة طبيعية." }
];
const R12_POST_FIELDS = [
  { id: "summary", label: "١) الملخص والأثر (Summary & impact)", ph: "On Tuesday, payments stopped for about two hours. Around 300 users were affected…" },
  { id: "timeline", label: "٢) الخط الزمني بـUTC (Timeline)", ph: "14:05 UTC — …\n15:00 UTC — …\n16:10 UTC — …" },
  { id: "root", label: "٣) السبب الجذري مقابل العوامل المساهمة (Root cause)", ph: "Root cause: … Contributing factors: …" },
  { id: "lessons", label: "٤) الدروس (Lessons)", ph: "We learned that …" },
  { id: "actions", label: "٥) مهام بمالك وموعد (Action items)", ph: "Omar: add payment test to pipeline by 20 Dec. Lina: add alert by 22 Dec." }
];
const R12_BLAME = [/\bforgot\b/i, /\bwas lazy\b/i, /\bcareless\b/i, /\bstupid\b/i, /\bhis fault\b/i, /\bher fault\b/i, /\bblame\b/i, /\bdid not care\b/i, /\bmistake of\b/i];
function r12PostCheck(fields) {
  const all = Object.values(fields).join("\n");
  const blame = R12_BLAME.some((r) => r.test(all));
  return [
    { ok: r12Words(fields.summary || "").length >= 8, label: "ملخص وأثر واضح (من تأثر وكم المدة)" },
    { ok: /\b\d{1,2}:\d{2}\s*UTC\b/i.test(fields.timeline || ""), label: "خط زمني بأوقات UTC" },
    { ok: /\broot cause\b/i.test(fields.root || ""), label: "سبب جذري مسمى صراحة (Root cause)" },
    { ok: r12Words(fields.lessons || "").length >= 5, label: "دروس مستفادة مكتوبة" },
    { ok: /:\s/.test(fields.actions || "") && /\bby\b/i.test(fields.actions || ""), label: "مهام بمالك وموعد (Name: task by date)" },
    { ok: !blame, label: blame ? "وجدت لغة لوم (forgot / careless / fault…) — حوّلها لصيغة نظام: The pipeline did not catch…" : "لا لغة لوم — التقرير عن النظام لا عن الأشخاص" }
  ];
}
let r12PostM = null;
function renderR12Post() {
  view.innerHTML = `<div class="card">${r12Head("🧯", "تقرير ما بعد الحادث بلا لوم", "كتابة بعد الكارثة يقرأها مدير وعميل. كلمة لوم واحدة تدمر ثقافة الفريق وثقة القارئ — التقرير الجيد يلوم النظام ويصلحه.", "ea12_post")}
  ${R12_POST.map((p, i) => `<div class="word-card"><b>${esc(p.title)}</b><p class="muted">${esc(p.facts)}</p>
  <button class="btn green" onclick="r12PostStart(${i})">اكتب التقرير</button></div>`).join("")}
  <div id="r12PostBox"></div><div id="r12PostFeed"></div></div>`;
  r12PostFeed();
}
function r12PostStart(i) {
  r12PostM = { p: R12_POST[i] };
  $("#r12PostBox").innerHTML = `<div class="word-card"><h3>${esc(r12PostM.p.title)}</h3>
  <p class="muted">${esc(r12PostM.p.facts)}</p>
  <p class="muted">⚠️ فخ اللوم: لا تكتب «The engineer forgot…» بل «The pipeline did not require the test…»</p>
  ${R12_POST_FIELDS.map((f) => `<p class="muted">${esc(f.label)}</p><textarea id="r12Post_${f.id}" dir="ltr" rows="2" style="width:100%" placeholder="${esc(f.ph)}"></textarea>`).join("")}
  <button class="btn green" onclick="r12PostSubmit()">افحص وانشر</button><div id="r12PostRes"></div></div>`;
  $("#r12PostBox").scrollIntoView({ behavior: "smooth" });
}
async function r12PostSubmit() {
  const fields = {};
  R12_POST_FIELDS.forEach((f) => { fields[f.id] = ($("#r12Post_" + f.id)?.value || "").trim(); });
  const checks = r12PostCheck(fields);
  const got = checks.filter((c) => c.ok).length;
  $("#r12PostRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}</div>`;
  r12QuizDone("ea12_post", got, checks.length, 10, "postmortem");
  if (fields.summary) {
    await r12Post("postmortems", "ea12_posts_post", { title: r12PostM.p.title, body: R12_POST_FIELDS.map((f) => f.label + "\n" + fields[f.id]).join("\n\n") });
    toast("📨 نُشر تقريرك للأصدقاء");
    r12PostFeed();
  }
}
async function r12PostFeed() {
  const el = $("#r12PostFeed"); if (!el) return;
  const rows = await r12Feed("postmortems", "ea12_posts_post");
  el.innerHTML = `<h3>👥 تقارير الأصدقاء</h3>` + r12FeedHTML(rows, (r) => `<div class="word-card">
  <p class="muted">${esc(r.author_name || "صديق")} — ${esc(r.title || "")}</p>
  <pre dir="ltr" style="text-align:left;white-space:pre-wrap">${esc(r.body || "")}</pre></div>`) + r9SqlNote("part24");
}
r9Add(2, "🧯", "r12-post", "تقرير ما بعد الحادث بلا لوم", "ملخص، خط زمني، سبب جذري، مهام");
EA_ROUTES["r12-post"] = renderR12Post;

/* ============================================================
   274 — «نكتبها سوا»: كتابة ثنائية بأدوار وسجل قرارات
   ============================================================ */
const R12_COWRITE = [
  { title: "إيميل لعميل عن تأخير", goal: "اكتبا إيميلاً من 5 جمل: اعتذار، سبب، موعد جديد، تعويض بسيط، شكر." },
  { title: "وصف مشروع في سيرة ذاتية", goal: "اكتبا وصف مشروع من 5 جمل: المشكلة، دوركما، الأدوات، النتيجة برقم، الدرس." },
  { title: "إعلان ميزة جديدة", goal: "اكتبا إعلاناً من 5 جمل: الميزة، فائدتها، مثال، كيف تُستخدم، دعوة للتجربة." }
];
let r12Co = null;
function renderR12Co() {
  view.innerHTML = `<div class="card">${r12Head("✍️", "نكتبها سوا", "صديقان يكتبان نصاً واحداً بالتناوب: واحد يكتب جملة والثاني يراجعها، وكل خلاف لغوي يُسجل في سجل قرارات بسبب الاختيار. التعلم في النقاش أثناء الكتابة، لا في تصحيح بعدها.", "ea12_co")}
  <p class="muted">على جهاز واحد بالتناوب مع صديق بجانبك، أو اكتب دورك وانشر النص ليكمله صديق من جهازه.</p>
  ${R12_COWRITE.map((c, i) => `<div class="word-card"><b>${esc(c.title)}</b><p class="muted">${esc(c.goal)}</p>
  <button class="btn green" onclick="r12CoStart(${i})">ابدأ الكتابة الثنائية</button></div>`).join("")}
  <div id="r12CoBox"></div><div id="r12CoFeed"></div></div>`;
  r12CoFeed();
}
function r12CoStart(i) {
  r12Co = { c: R12_COWRITE[i], sentences: [], decisions: [], turn: "writer", saved: false };
  r12CoShow(); $("#r12CoBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12CoShow(msg) {
  const box = $("#r12CoBox"); if (!box || !r12Co) return;
  const co = r12Co, done = co.sentences.length >= 5;
  box.innerHTML = `<div class="word-card"><h3>${esc(co.c.title)}</h3><p class="muted">${esc(co.c.goal)}</p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  <div dir="ltr" style="text-align:left;background:var(--inner);border:1px solid var(--border);border-radius:12px;padding:12px;line-height:1.8">
  ${co.sentences.length ? co.sentences.map((s, j) => `<p>${j + 1}. ${esc(s)}</p>`).join("") : "<p class='muted'>النص فارغ — الكاتب يبدأ بالجملة الأولى.</p>"}</div>
  ${!done ? (co.turn === "writer"
    ? `<p><span class="pill">✍️ دور الكاتب</span> <span class="muted">جملة ${co.sentences.length + 1}/5</span></p>
       <textarea id="r12CoIn" dir="ltr" rows="2" style="width:100%" placeholder="Write the next sentence…"></textarea>
       <button class="btn green" onclick="r12CoWrite()">أضف الجملة وسلّم للمراجع</button>`
    : `<p><span class="pill">🔍 دور المراجع</span> <span class="muted">راجع الجملة الأخيرة: زمن؟ كلمة؟ ترتيب؟</span></p>
       <p dir="ltr" style="text-align:left"><b>${esc(co.sentences[co.sentences.length - 1])}</b> ${r12SayBtn(co.sentences[co.sentences.length - 1], "🔊")}</p>
       <textarea id="r12CoFix" dir="ltr" rows="2" style="width:100%">${esc(co.sentences[co.sentences.length - 1])}</textarea>
       <p class="muted">إن غيّرت شيئاً، سجّل القرار وسببه (هذا هو التعلم الحقيقي):</p>
       <input id="r12CoWhy" style="width:100%" placeholder="مثال: غيّرت will إلى would لأنها طلب مهذب…">
       <button class="btn green" onclick="r12CoReview()">اعتمد وبدّل الأدوار</button>`)
  : `<div class="accent-box"><p>🎉 اكتمل النص من 5 جمل.</p>
     <p dir="ltr" style="text-align:left">${esc(co.sentences.join(" "))} ${r12SayBtn(co.sentences.join(" "), "🔊 اسمعه كاملاً")}</p></div>
     <button class="btn green" onclick="r12CoPublish()">انشر النص وسجل القرارات</button>`}
  ${co.decisions.length ? `<h4>📒 سجل القرارات اللغوية</h4>${co.decisions.map((d) => `<p class="muted">• ${esc(d)}</p>`).join("")}` : ""}
  </div>`;
}
function r12CoWrite() {
  const v = ($("#r12CoIn")?.value || "").trim();
  if (r12Words(v).length < 3) return toast("✏️ اكتب جملة كاملة أولاً");
  r12Co.sentences.push(v);
  r12Co.turn = "reviewer";
  r12CoShow("سلّم الجهاز للمراجع 🔍");
}
function r12CoReview() {
  const fix = ($("#r12CoFix")?.value || "").trim();
  const why = ($("#r12CoWhy")?.value || "").trim();
  const orig = r12Co.sentences[r12Co.sentences.length - 1];
  if (fix && fix !== orig) {
    r12Co.sentences[r12Co.sentences.length - 1] = fix;
    r12Co.decisions.push("«" + orig + "» ← «" + fix + "»" + (why ? " — السبب: " + why : " — بلا سبب مسجل"));
  } else if (why) r12Co.decisions.push("أبقينا الجملة كما هي — السبب: " + why);
  r12Co.turn = "writer";
  r12CoShow(r12Co.sentences.length >= 5 ? "" : "بدّلا الأدوار ✍️ الكاتب الآن هو من كان مراجعاً.");
}
async function r12CoPublish() {
  const co = r12Co;
  await r12Post("cowrite_posts", "ea12_co_posts", { title: co.c.title, body: co.sentences.join(" "), decisions: co.decisions.join("\n") });
  toast("📨 نُشر النص المشترك");
  if (!co.saved) { co.saved = true; r12QuizDone("ea12_co", co.decisions.length ? 1 : 0, 1, 15, "cowrite"); }
  r12CoFeed();
}
async function r12CoFeed() {
  const el = $("#r12CoFeed"); if (!el) return;
  const rows = await r12Feed("cowrite_posts", "ea12_co_posts");
  el.innerHTML = `<h3>👥 نصوص ثنائية من الأصدقاء</h3>` + r12FeedHTML(rows, (r) => `<div class="word-card">
  <p class="muted">${esc(r.author_name || "صديق")} — ${esc(r.title || "")}</p>
  <p dir="ltr" style="text-align:left">${esc(r.body || "")}</p>
  ${r.decisions ? `<p class="muted">📒 قراراتهم اللغوية:</p><pre style="white-space:pre-wrap">${esc(r.decisions)}</pre>` : ""}</div>`) + r9SqlNote("part24");
}
r9Add(4, "✍️", "r12-co", "نكتبها سوا", "كتابة ثنائية وسجل قرارات لغوية");
EA_ROUTES["r12-co"] = renderR12Co;

/* ============================================================
   275 — «القاعدة مظللة داخل القصة ثم تختفي»
   ============================================================ */
const R12_FLOOD = [
  { title: "Present Perfect — تجارب ونتائج", ar: "الشكل: have/has + التصريف الثالث. يظهر مظللاً في كل جملة.", parts: [
      ["I ", "have visited", " three countries this year. "], ["She ", "has just finished", " her first app. "],
      ["We ", "have never seen", " snow in Khartoum. "], ["He ", "has already sent", " the report. "],
      ["They ", "have worked", " here since 2022. "], ["I ", "have lost", " my keys again!"] ],
    meaning: { q: "ما الفكرة العامة للنص؟", opts: ["أحداث انتهت في زمن محدد ماضٍ", "تجارب ونتائج مرتبطة بالحاضر", "خطط مستقبلية"], a: 1 },
    blanks: [
      { s: "She ___ just finished her first app.", opts: ["has", "have", "is"], a: 0 },
      { s: "We have never ___ snow.", opts: ["see", "seen", "saw"], a: 1 },
      { s: "They ___ worked here since 2022.", opts: ["has", "have", "are"], a: 1 } ] },
  { title: "Passive — المبني للمجهول في الشغل", ar: "الشكل: is/was + التصريف الثالث. الفاعل غير مهم أو غير معروف.", parts: [
      ["The report ", "was sent", " yesterday. "], ["The bug ", "has been fixed", ". "],
      ["English ", "is spoken", " in many countries. "], ["The meeting ", "was cancelled", " because of rain. "],
      ["New users ", "are added", " every day. "], ["The file ", "was deleted", " by mistake."] ],
    meaning: { q: "لماذا استُخدم المبني للمجهول هنا؟", opts: ["لأن الفاعل مجهول أو غير مهم", "لأن الجمل قصيرة", "لأنه أسرع"], a: 0 },
    blanks: [
      { s: "The report ___ sent yesterday.", opts: ["was", "is", "has"], a: 0 },
      { s: "English is ___ in many countries.", opts: ["speak", "spoken", "speaking"], a: 1 },
      { s: "New users ___ added every day.", opts: ["is", "are", "was"], a: 1 } ] }
];
function r12FloodHTML(parts, stage) {
  return parts.map((p) => {
    const target = stage === 1 ? `<b style="background:#fef08a;border-radius:4px;padding:0 3px">${esc(p[1])}</b>`
      : stage === 2 ? `<b style="opacity:.45">${esc(p[1])}</b>` : `<b>______</b>`;
    return esc(p[0]) + target + esc(p[2]);
  }).join("");
}
let r12Flood = null;
function renderR12Flood() {
  view.innerHTML = `<div class="card">${r12Head("🖍️", "القاعدة مظللة داخل القصة ثم تختفي", "نص مشبع بشكل واحد مظلل كل مرة يظهر: اقرأ للمعنى أولاً، ثم لاحظ النمط، ثم يبهت التظليل ويختفي وتكمل الفراغات بنفسك.", "ea12_flood")}
  ${R12_FLOOD.map((f, i) => `<div class="word-card"><b dir="ltr">${esc(f.title)}</b><p class="muted">${esc(f.ar)}</p>
  <button class="btn green" onclick="r12FloodStart(${i})">ابدأ القراءة</button></div>`).join("")}
  <div id="r12FloodBox"></div></div>`;
}
function r12FloodStart(i) { r12Flood = { f: R12_FLOOD[i], stage: 1, answered: -1, bi: 0, got: 0, border: null }; r12FloodShow(); $("#r12FloodBox")?.scrollIntoView({ behavior: "smooth" }); }
function r12FloodShow() {
  const box = $("#r12FloodBox"); if (!box || !r12Flood) return;
  const f = r12Flood.f;
  const plain = f.parts.map((p) => p.join("")).join("");
  let body = `<div dir="ltr" style="text-align:left;font-size:17px;line-height:1.9">${r12FloodHTML(f.parts, r12Flood.stage)}</div>
  <p>${r12SayBtn(plain, "🔊 اسمع النص")}</p>`;
  if (r12Flood.stage === 1) {
    const q = f.meaning;
    if (!r12Flood.order) r12Flood.order = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
    body += `<p class="muted">القراءة ١ — للمعنى أولاً، والتظليل يلفت عينك للشكل:</p><p class="quiz-q">${esc(q.q)}</p>
    ${r12Flood.order.map((x) => `<button class="opt" ${r12Flood.answered >= 0 ? "disabled" : ""} style="${r12Flood.answered >= 0 && x.j === q.a ? "border-color:#22c55e;background:#dcfce7" : r12Flood.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12FloodAnswer(${x.j})">${esc(x.o)}</button>`).join("")}
    ${r12Flood.answered >= 0 ? `<button class="btn green" onclick="r12Flood.stage=2;r12FloodShow()">القراءة ٢: التظليل يبهت ←</button>` : ""}`;
  } else if (r12Flood.stage === 2) {
    body += `<p class="muted">القراءة ٢ — التظليل باهت. اقرأ بصوتك ولاحظ الشكل بنفسك:</p>
    <button class="btn green" onclick="r12Flood.stage=3;r12FloodShow()">القراءة ٣: أكمل الفراغات ←</button>`;
  } else if (r12Flood.bi < f.blanks.length) {
    const q = f.blanks[r12Flood.bi];
    if (!r12Flood.border) r12Flood.border = r9Shuffle(q.opts.map((o, j) => ({ o: o, j: j })));
    body += `<p class="muted">فراغ ${r12Flood.bi + 1}/${f.blanks.length}:</p>
    <p class="quiz-q" dir="ltr" style="text-align:left">${esc(q.s)}</p>
    ${r12Flood.border.map((x) => `<button class="opt" onclick="r12FloodBlank(${x.j})"><span dir="ltr">${esc(x.o)}</span></button>`).join("")}`;
  } else {
    body += `<div class="accent-box"><b>🖍️ ${r12Flood.got}/${f.blanks.length}</b> فراغات صحيحة — عينك التقطت الشكل داخل معنى حقيقي قبل إنتاجه.</div>
    <button class="btn green" onclick="renderR12Flood()">نص آخر</button>`;
    if (!r12Flood.saved) { r12Flood.saved = true; r12QuizDone("ea12_flood", r12Flood.got, f.blanks.length, 10, "textual-enhancement"); }
  }
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(f.title)}</h3>${body}</div>`;
}
function r12FloodAnswer(j) { r12Flood.answered = j; r12FloodShow(); }
function r12FloodBlank(j) {
  const q = r12Flood.f.blanks[r12Flood.bi];
  if (j === q.a) r12Flood.got++;
  r12Flood.bi++; r12Flood.border = null;
  r12FloodShow();
}
r9Add(2, "🖍️", "r12-flood", "القاعدة مظللة ثم تختفي", "شكل واحد مشبع داخل قصة");
EA_ROUTES["r12-flood"] = renderR12Flood;

/* ============================================================
   276 — «ثبّت أولاً، بعدين خلّط»
   ============================================================ */
function r12BlockPlan(words) {
  const plan = [];
  words.forEach((w) => { for (let r = 0; r < 3; r++) plan.push({ w: w, phase: "ثبّت" }); });
  for (let r = 0; r < 3; r++) r9Shuffle(words).forEach((w) => plan.push({ w: w, phase: "خلّط" }));
  return plan;
}
let r12Block = null;
function renderR12Block() {
  view.innerHTML = `<div class="card">${r12Head("🧱", "ثبّت أولاً، بعدين خلّط", "الكلمات الجديدة تُدرّب أولاً واحدة واحدة حتى تستقر (AAA ثم BBB)، وبعدها فقط تُخلط للتمييز بينها. المبتدئ الذي يخلط مبكراً يظن أنه ضعيف، والمشكلة في الترتيب.", "ea12_block")}
  <button class="btn green" onclick="r12BlockStart()">ابدأ بـ6 كلمات جديدة</button>
  <div id="r12BlockBox"></div></div>`;
}
function r12BlockStart() {
  const words = r9Shuffle(r9AllWords()).slice(0, 6);
  r12Block = { words: words, plan: r12BlockPlan(words), i: 0, answered: -1, order: null, score: { "ثبّت": { got: 0, total: 0 }, "خلّط": { got: 0, total: 0 } } };
  r12BlockShow();
}
function r12BlockShow() {
  const box = $("#r12BlockBox"); if (!box || !r12Block) return;
  const b = r12Block;
  if (b.i >= b.plan.length) {
    const s1 = b.score["ثبّت"], s2 = b.score["خلّط"];
    box.innerHTML = `<div class="word-card"><div class="big">🧱</div>
    <p><span class="pill">مرحلة التثبيت: ${s1.got}/${s1.total}</span> <span class="pill">مرحلة الخلط: ${s2.got}/${s2.total}</span></p>
    <p class="muted">الكلمات: ${b.words.map((w) => `<b dir="ltr">${esc(w.en)}</b> = ${esc(w.ar)}`).join(" • ")}</p>
    <p class="muted">لو خلطتها من أول دقيقة لاختلطت عليك — التثبيت أولاً يجعل الخلط تمييزاً لا تشويشاً.</p>
    <button class="btn green" onclick="r12BlockStart()">6 كلمات أخرى</button></div>`;
    if (!b.saved) { b.saved = true; r12QuizDone("ea12_block", s1.got + s2.got, s1.total + s2.total, 15, "block-then-mix"); }
    return;
  }
  const step = b.plan[b.i], w = step.w;
  if (!b.order) {
    const others = r9Shuffle(b.words.filter((x) => x.en !== w.en)).slice(0, 3);
    b.order = r9Shuffle([w].concat(others)).map((x) => x.ar);
  }
  box.innerHTML = `<div class="word-card"><p><span class="pill">${b.i + 1}/${b.plan.length}</span>
  <span class="pill">${step.phase === "ثبّت" ? "🧱 ثبّت: نفس الكلمة تتكرر" : "🔀 خلّط: ميّز بين الكلمات"}</span></p>
  <p class="quiz-q" dir="ltr" style="text-align:left">${esc(w.en)} ${r12SayBtn(w.en, "🔊")}</p>
  <p class="muted">ما معناها؟</p>
  ${r12OptBtns(b.order, b.answered, b.order.indexOf(w.ar), "r12BlockAnswer")}
  ${b.answered >= 0 ? `<div class="accent-box">${b.order[b.answered] === w.ar ? "✅" : "❌"} <b dir="ltr">${esc(w.en)}</b> = ${esc(w.ar)}${w.ex ? `<br><span dir="ltr">${esc(w.ex)}</span>` : ""}</div>
  <button class="btn green" onclick="r12Block.i++;r12Block.answered=-1;r12Block.order=null;r12BlockShow()">التالي ←</button>` : ""}</div>`;
}
function r12BlockAnswer(j) {
  const b = r12Block, step = b.plan[b.i];
  b.answered = j;
  b.score[step.phase].total++;
  if (b.order[j] === step.w.ar) b.score[step.phase].got++;
  r12BlockShow();
}
r9Add(3, "🧱", "r12-block", "ثبّت أولاً، بعدين خلّط", "ترتيب تدريب الكلمات الجديدة");
EA_ROUTES["r12-block"] = renderR12Block;

/* ============================================================
   277 — «درّب الصوت، وارجع له بعد أسبوع لا بكرة»
   ============================================================ */
const R12_LAG = [
  { id: "ship-sheep", pair: ["ship", "sheep"], ar: ["سفينة", "خروف"], note: "ship قصيرة خفيفة، sheep طويلة ممدودة." },
  { id: "bean-bin", pair: ["bean", "bin"], ar: ["فاصوليا", "سلة مهملات"], note: "bean ممدودة، bin قصيرة." },
  { id: "full-fool", pair: ["full", "fool"], ar: ["ممتلئ", "أحمق"], note: "full قصيرة، fool ممدودة." },
  { id: "live-leave", pair: ["live", "leave"], ar: ["يعيش/يسكن", "يغادر"], note: "live قصيرة، leave ممدودة." }
];
function r12LagState(id) { return r9Get("ea12_lag_" + id, null); }
function r12LagDue(st, today) {
  if (!st || !st.date) return { phase: "new", daysLeft: 0 };
  const days = Math.floor((new Date(today) - new Date(st.date)) / 86400000);
  if (st.retest) return { phase: "done", daysLeft: 0, days: days };
  if (days >= 7) return { phase: "retest", daysLeft: 0, days: days };
  return { phase: "wait", daysLeft: 7 - days, days: days };
}
let r12Lag = null;
function renderR12Lag() {
  const today = r9Today();
  view.innerHTML = `<div class="card">${r12Head("👂", "درّب الصوت، وارجع له بعد أسبوع لا بكرة", "جلسة أزواج صوتية واحدة، ثم فاصل مقصود 7 أيام قبل إعادة الاختبار. الأذن تحتاج فاصلاً أطول من المفردات، والحشو اليومي يعطي إحساس تقدم يختفي بعد أسبوع.", "ea12_lag")}
  ${R12_LAG.map((p, i) => {
    const st = r12LagState(p.id), due = r12LagDue(st, today);
    const badge = due.phase === "new" ? "🆕 لم تبدأ"
      : due.phase === "wait" ? "⏳ فاصل مقصود: إعادة الاختبار بعد " + due.daysLeft + " يوم"
      : due.phase === "retest" ? "🔔 حان وقت إعادة الاختبار!"
      : "✅ اكتملت: فوري " + st.score + "/8 ← بعد أسبوع " + st.retest + "/8";
    return `<div class="word-card"><p dir="ltr" style="text-align:left"><b>${esc(p.pair[0])}</b> (${esc(p.ar[0])}) × <b>${esc(p.pair[1])}</b> (${esc(p.ar[1])})</p>
    <p class="muted">${esc(p.note)}</p><p><span class="pill">${esc(badge)}</span></p>
    ${due.phase === "wait" ? `<p class="muted">لا تدرّب هذا الصوت حتى يحين الموعد — درّب زوجاً آخر في هذه الأثناء.</p>`
      : `<button class="btn green" onclick="r12LagStart(${i},'${due.phase}')">${due.phase === "retest" ? "أعد الاختبار الآن" : due.phase === "done" ? "جولة جديدة من الصفر" : "ابدأ جلسة التدريب"}</button>`}
    </div>`;
  }).join("")}
  <div id="r12LagBox"></div></div>`;
}
function r12LagStart(i, phase) {
  const p = R12_LAG[i];
  const items = [];
  for (let r = 0; r < 4; r++) { items.push(0); items.push(1); }
  r12Lag = { p: p, phase: phase === "retest" ? "retest" : "train", items: r9Shuffle(items), i: 0, got: 0, answered: -1, taught: phase !== "train" };
  r12LagShow(); $("#r12LagBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12LagShow() {
  const box = $("#r12LagBox"); if (!box || !r12Lag) return;
  const L = r12Lag, p = L.p;
  if (!L.taught) {
    box.innerHTML = `<div class="word-card"><h3>تعلّم الفرق أولاً</h3>
    ${p.pair.map((w, j) => `<p dir="ltr" style="text-align:left"><b>${esc(w)}</b> = ${esc(p.ar[j])} ${r12SayBtn(w, "🔊")} ${r12SayBtn("The word is " + w + ".", "🔊 في جملة")}</p>`).join("")}
    <p class="muted">${esc(p.note)} اسمع كل واحدة مرتين وكررها بصوتك، ثم ابدأ الاختبار.</p>
    <button class="btn green" onclick="r12Lag.taught=true;r12LagShow()">ابدأ اختبار الأذن (8)</button></div>`;
    return;
  }
  if (L.i >= L.items.length) {
    const st = r12LagState(p.id);
    let msg = "";
    if (L.phase === "train") {
      r9Set("ea12_lag_" + p.id, { date: r9Today(), score: L.got, retest: null });
      msg = `نتيجتك الفورية: <b>${L.got}/8</b>. الآن فاصل مقصود 7 أيام بلا تدريب لهذا الصوت — ارجع بعد أسبوع لإعادة الاختبار وقارن.`;
    } else {
      r9Set("ea12_lag_" + p.id, { date: st ? st.date : r9Today(), score: st ? st.score : 0, retest: L.got, retestDate: r9Today() });
      msg = `فورياً قبل أسبوع: <b>${st ? st.score : "؟"}/8</b> ← بعد الفاصل: <b>${L.got}/8</b>. ${st && L.got >= st.score ? "الفرق ثبت في أذنك رغم الفاصل — هذا هو الاحتفاظ الحقيقي." : "تراجعت قليلاً — طبيعي، والجولة القادمة بفاصل جديد تثبّته أكثر."}`;
    }
    box.innerHTML = `<div class="word-card"><div class="big">👂 ${L.got}/8</div><p>${msg}</p>
    <button class="btn green" onclick="renderR12Lag()">كل الأزواج الصوتية</button></div>`;
    if (!L.saved) { L.saved = true; r12QuizDone("ea12_lag", L.got, 8, 10, "sound-lag"); }
    return;
  }
  const target = L.items[L.i];
  box.innerHTML = `<div class="word-card"><p><span class="pill">${L.i + 1}/8</span> <span class="pill">${L.phase === "retest" ? "إعادة اختبار بعد أسبوع" : "اختبار فوري"}</span></p>
  <p class="muted">اسمع الكلمة واختر ما سمعته:</p>
  <p>${r12SayBtn(p.pair[target], "🔊 اسمع")} ${r12SayBtn(p.pair[target], "🔁 مرة ثانية")}</p>
  ${p.pair.map((w, j) => `<button class="opt" ${L.answered >= 0 ? "disabled" : ""} style="${L.answered >= 0 && j === target ? "border-color:#22c55e;background:#dcfce7" : L.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12LagAnswer(${j})"><span dir="ltr">${esc(w)}</span> — ${esc(p.ar[j])}</button>`).join("")}
  ${L.answered >= 0 ? `<div class="accent-box">${L.answered === target ? "✅" : "❌"} كانت: <b dir="ltr">${esc(p.pair[target])}</b>. ${esc(p.note)}</div>
  <button class="btn green" onclick="r12Lag.i++;r12Lag.answered=-1;r12LagShow()">التالي ←</button>` : ""}</div>`;
}
function r12LagAnswer(j) { r12Lag.answered = j; if (j === r12Lag.items[r12Lag.i]) r12Lag.got++; r12LagShow(); }
r9Add(1, "👂", "r12-lag", "درّب الصوت وارجع بعد أسبوع", "فاصل 7 أيام يثبّت الفرق");
EA_ROUTES["r12-lag"] = renderR12Lag;

/* ============================================================
   278 — «أعد صياغة التعريف بكلماتك قبل ما تمشي»
   ============================================================ */
const R12_DEF = [
  { w: "reliable", ar: "موثوق، يعتمد عليه", def: "Someone or something you can trust to work well every time.", opts: ["سريع جداً", "موثوق يعتمد عليه", "رخيص الثمن"], a: 1 },
  { w: "deadline", ar: "الموعد النهائي", def: "The last time or date when something must be finished.", opts: ["بداية العمل", "الموعد النهائي للتسليم", "وقت الاستراحة"], a: 1 },
  { w: "efficient", ar: "فعّال بلا هدر", def: "Working well without wasting time, money or energy.", opts: ["فعّال بلا هدر", "بطيء وحذر", "غالي جداً"], a: 0 },
  { w: "postpone", ar: "يؤجل", def: "To move something to a later time or date.", opts: ["يلغي نهائياً", "يؤجل لوقت لاحق", "يبدأ فوراً"], a: 1 },
  { w: "approximately", ar: "تقريباً", def: "Close to a number or amount, but not exactly.", opts: ["بالضبط تماماً", "تقريباً", "أبداً"], a: 1 },
  { w: "essential", ar: "ضروري أساسي", def: "Very important and necessary; you cannot do without it.", opts: ["اختياري", "ضروري أساسي", "نادر"], a: 1 }
];
function r12DefCheck(def, own, example, word) {
  const copy = r11WordOverlap(def, own).pct;
  return [
    { ok: r12Words(own).length >= 4, label: "تعريفك 4 كلمات فأكثر" },
    { ok: copy <= 70, label: copy > 70 ? "هذا نسخ للتعريف الجاهز (" + copy + "%) — اكتبه بكلماتك أنت" : "صياغتك أنت، لا نسخ (" + copy + "% تشابه)" },
    { ok: r12Words(example).length >= 4 && r11Norm(example).includes(r11Norm(word)), label: "مثال من عندك فيه الكلمة نفسها" }
  ];
}
let r12Def = null;
function renderR12Def() {
  const mine = r9Get("ea12_own_defs", []);
  view.innerHTML = `<div class="card">${r12Head("✏️", "أعد صياغة التعريف بكلماتك", "بعد التخمين أو الخطأ، لا يكفي أن ترى التعريف الصحيح: أعد صياغته بإنجليزيك ومثال من عندك. تعريفك الشخصي سيظهر في مراجعتك بدل التعريف الجاهز.", "ea12_def")}
  <button class="btn green" onclick="r12DefStart()">ابدأ بكلمة جديدة</button>
  <div id="r12DefBox"></div>
  ${mine.length ? `<h3>📒 تعريفاتك الشخصية (${mine.length})</h3>${mine.slice(-10).reverse().map((d) => `<div class="word-card">
    <p dir="ltr" style="text-align:left"><b>${esc(d.w)}</b> — ${esc(d.own)} ${r12SayBtn(d.w + ". " + d.own, "🔊")}</p>
    <p dir="ltr" style="text-align:left" class="muted">${esc(d.example)}</p>
    <p class="muted">${esc(d.date)}</p></div>`).join("")}` : ""}
  </div>`;
}
function r12DefStart() {
  const done = r9Get("ea12_own_defs", []).map((d) => d.w);
  const pool = R12_DEF.filter((d) => !done.includes(d.w));
  const item = (pool.length ? pool : R12_DEF)[Math.floor(Math.random() * (pool.length ? pool.length : R12_DEF.length))];
  r12Def = { item: item, stage: "guess", answered: -1, order: null };
  r12DefShow(); $("#r12DefBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12DefShow() {
  const box = $("#r12DefBox"); if (!box || !r12Def) return;
  const d = r12Def.item;
  if (r12Def.stage === "guess") {
    if (!r12Def.order) r12Def.order = r9Shuffle(d.opts.map((o, j) => ({ o: o, j: j })));
    box.innerHTML = `<div class="word-card"><p class="quiz-q" dir="ltr" style="text-align:left">${esc(d.w)} ${r12SayBtn(d.w, "🔊")}</p>
    <p class="muted">خمّن معناها أولاً (بلا عقاب):</p>
    ${r12Def.order.map((x) => `<button class="opt" ${r12Def.answered >= 0 ? "disabled" : ""} style="${r12Def.answered >= 0 && x.j === d.a ? "border-color:#22c55e;background:#dcfce7" : r12Def.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12DefGuess(${x.j})">${esc(x.o)}</button>`).join("")}
    ${r12Def.answered >= 0 ? `<div class="accent-box"><p>${r12Def.answered === d.a ? "✅ خمّنت صح" : "❌ التخمين الخاطئ مفيد أيضاً"} — المعنى: <b>${esc(d.ar)}</b></p>
    <p dir="ltr" style="text-align:left" class="muted">Definition: ${esc(d.def)}</p></div>
    <button class="btn green" onclick="r12Def.stage='own';r12DefShow()">الآن أعد صياغته بكلماتك ←</button>` : ""}</div>`;
    return;
  }
  box.innerHTML = `<div class="word-card"><p dir="ltr" style="text-align:left"><b>${esc(d.w)}</b> = ${esc(d.ar)}</p>
  <p dir="ltr" style="text-align:left" class="muted">Definition: ${esc(d.def)}</p>
  <p class="muted">تعريفك أنت بالإنجليزي (لا تنسخه):</p>
  <textarea id="r12DefOwn" dir="ltr" rows="2" style="width:100%" placeholder="In my words, ${esc(d.w)} means …"></textarea>
  <p class="muted">مثال من حياتك أو شغلك فيه الكلمة:</p>
  <textarea id="r12DefEx" dir="ltr" rows="2" style="width:100%" placeholder="For example, …"></textarea>
  <button class="btn green" onclick="r12DefSave()">احفظ تعريفي الشخصي</button>
  <div id="r12DefRes"></div></div>`;
}
function r12DefGuess(j) { r12Def.answered = j; r12DefShow(); }
function r12DefSave() {
  const d = r12Def.item;
  const own = ($("#r12DefOwn")?.value || "").trim();
  const example = ($("#r12DefEx")?.value || "").trim();
  const checks = r12DefCheck(d.def, own, example, d.w);
  const got = checks.filter((c) => c.ok).length;
  $("#r12DefRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  ${got === checks.length ? "<p>🎉 تعريف صنعته بنفسك — سيظهر في مراجعتك بدل الجاهز.</p>" : "<p class='muted'>عدّل الناقص ثم احفظ من جديد.</p>"}</div>`;
  if (got === checks.length) {
    const mine = r9Get("ea12_own_defs", []).filter((x) => x.w !== d.w);
    mine.push({ w: d.w, own: own, example: example, date: r9Today() });
    r9Set("ea12_own_defs", mine.slice(-100));
    r12QuizDone("ea12_def", got, checks.length, 10, "own-definition");
  }
}
r9Add(3, "✏️", "r12-def", "أعد صياغة التعريف بكلماتك", "معنى صنعته يثبت أكثر");
EA_ROUTES["r12-def"] = renderR12Def;

/* ============================================================
   279 — «المخطط بلا أسماء: سمّ الأجزاء واشرح التدفق»
   ============================================================ */
const R12_DIAG = [
  { title: "نظام تطبيق ويب", parts: [
      { name: "client", ar: "جهاز المستخدم والمتصفح" }, { name: "server", ar: "يستقبل الطلبات ويعالجها" },
      { name: "cache", ar: "ذاكرة سريعة للنتائج الشائعة" }, { name: "database", ar: "يحفظ البيانات" } ],
    flow: "First, the client sends a request. Then the server checks the cache. If the answer is not there, the server asks the database. Finally, the response goes back to the client." },
  { title: "نظام إشعارات", parts: [
      { name: "app", ar: "التطبيق على الهاتف" }, { name: "queue", ar: "طابور الرسائل المنتظرة" },
      { name: "worker", ar: "يعالج الرسائل واحدة واحدة" }, { name: "push service", ar: "يوصل الإشعار للهاتف" } ],
    flow: "First, the app creates a message. Then the message waits in the queue. Next, a worker takes it and sends it to the push service. Finally, the phone receives the notification." },
  { title: "نظام دفع", parts: [
      { name: "checkout page", ar: "صفحة إتمام الشراء" }, { name: "payment gateway", ar: "بوابة الدفع البنكية" },
      { name: "bank", ar: "يؤكد البطاقة والرصيد" }, { name: "order system", ar: "يسجل الطلب بعد نجاح الدفع" } ],
    flow: "First, the user pays on the checkout page. Then the payment gateway talks to the bank. If the bank accepts, the order system saves the order. Finally, the user sees a success message." }
];
function r12DiagFlowCheck(parts, text) {
  const n = r11Norm(text);
  const idx = parts.map((p) => n.indexOf(r11Norm(p.name)));
  const mentioned = idx.filter((i) => i >= 0).length;
  const seen = idx.filter((v) => v >= 0);
  const ordered = seen.every((v, i) => i === 0 || v > seen[i - 1]);
  return { mentioned: mentioned, ordered: ordered, total: parts.length };
}
let r12Diag = null;
function renderR12Diag() {
  view.innerHTML = `<div class="card">${r12Head("🗺️", "المخطط بلا أسماء", "مخطط نظام أسماؤه مخفية: سمّ كل جزء من الذاكرة، ثم اشرح رحلة طلب واحد من البداية للنهاية. ربط المصطلح بمكانه في النظام يثبّته أكثر من قائمة كلمات.", "ea12_diag")}
  ${R12_DIAG.map((d, i) => {
    const last = r9Get("ea12_diag_" + i, null);
    return `<div class="word-card"><b>${esc(d.title)}</b> <span class="pill">${d.parts.length} أجزاء</span>
    ${last ? `<span class="pill">آخر مرة: ${esc(last)}</span>` : ""}
    <button class="btn green" onclick="r12DiagStart(${i})">ابدأ التسمية</button></div>`;
  }).join("")}
  <div id="r12DiagBox"></div></div>`;
}
function r12DiagStart(i) {
  r12Diag = { d: R12_DIAG[i], idx: i, stage: "name", answers: {}, said: null };
  r12DiagShow(); $("#r12DiagBox")?.scrollIntoView({ behavior: "smooth" });
}
function r12DiagShow(msg) {
  const box = $("#r12DiagBox"); if (!box || !r12Diag) return;
  const d = r12Diag.d;
  const boxes = d.parts.map((p, j) => {
    const known = r12Diag.answers[j];
    return `<div style="flex:1;min-width:64px;text-align:center;border:2px ${known ? "solid #22c55e" : "dashed var(--border)"};border-radius:12px;padding:10px 4px">
      <div class="big">${known ? "✅" : "❓"}</div>
      <div dir="ltr"><b>${known ? esc(p.name) : "____"}</b></div>
      <div class="muted" style="font-size:12px">${esc(p.ar)}</div></div>${j < d.parts.length - 1 ? '<div style="align-self:center" class="big">←</div>' : ""}`;
  }).join("");
  let body = `<div style="display:flex;gap:4px;flex-wrap:wrap" dir="ltr">${boxes}</div>`;
  if (r12Diag.stage === "name") {
    const j = d.parts.findIndex((p, k) => !r12Diag.answers[k]);
    if (j < 0) { r12Diag.stage = "flow"; r12DiagShow("✅ سمّيت كل الأجزاء! الآن اشرح التدفق."); return; }
    const opts = r9Shuffle(d.parts.map((p) => p.name));
    body += `<p class="muted">الجزء المظلل بالتلميح: <b>${esc(d.parts[j].ar)}</b> — ما اسمه بالإنجليزي؟</p>
    ${opts.map((o) => `<button class="opt" onclick="r12DiagName(${j},'${esc(o.replace(/'/g, ""))}')"><span dir="ltr">${esc(o)}</span></button>`).join("")}`;
  } else {
    body += `<p class="muted">اشرح بصوتك أو كتابة رحلة طلب واحد: First… Then… Finally… (اذكر الأجزاء بترتيبها)</p>
    <textarea id="r12DiagFlow" dir="ltr" rows="3" style="width:100%" placeholder="First, the … sends … Then … Finally …">${esc(r12Diag.flowText || "")}</textarea>
    <p><button class="btn" onclick="r12DiagSay()">🎤 اشرح بصوتك</button> <span class="muted">${esc(r12Diag.said || "")}</span></p>
    <button class="btn green" onclick="r12DiagGrade()">قيّم شرحي</button>
    <div id="r12DiagRes"></div>`;
  }
  box.innerHTML = `<div class="word-card"><h3>${esc(d.title)}</h3>${msg ? `<div class="accent-box">${msg}</div>` : ""}${body}</div>`;
}
function r12DiagName(j, name) {
  if (name === r12Diag.d.parts[j].name) { r12Diag.answers[j] = true; speak(name); r12DiagShow(); }
  else r12DiagShow(`❌ ليس هذا الجزء — فكّر في وظيفته: ${esc(r12Diag.d.parts[j].ar)}`);
}
function r12DiagSay() {
  r9Listen((t) => { r12Diag.said = t; r12Diag.flowText = t; r12DiagShow(); },
    () => toast("🎤 التعرف على الصوت غير متاح — اكتب الشرح"));
}
function r12DiagGrade() {
  const text = ($("#r12DiagFlow")?.value || r12Diag.said || "").trim();
  if (!text) return toast("✏️ اكتب شرحك أو سجّله أولاً");
  const chk = r12DiagFlowCheck(r12Diag.d.parts, text);
  $("#r12DiagRes").innerHTML = `<div class="accent-box">
  <p>${chk.mentioned === chk.total ? "✅" : "❌"} ذكرت ${chk.mentioned}/${chk.total} أجزاء</p>
  <p>${chk.ordered ? "✅" : "❌"} بترتيب التدفق الصحيح</p>
  <p class="muted">نموذج:</p><p dir="ltr" style="text-align:left">${esc(r12Diag.d.flow)} ${r12SayBtn(r12Diag.d.flow, "🔊")}</p>
  <p class="muted">ارجع بعد أسبوع وأعد التسمية من الصفر — التكرار المتباعد يثبّت المصطلحات.</p></div>`;
  r9Set("ea12_diag_" + r12Diag.idx, r9Today());
  r12QuizDone("ea12_diag", chk.mentioned + (chk.ordered ? 1 : 0), chk.total + 1, 10, "diagram-labels");
}
r9Add(2, "🗺️", "r12-diag", "المخطط بلا أسماء", "سمّ الأجزاء واشرح التدفق");
EA_ROUTES["r12-diag"] = renderR12Diag;

/* ============================================================
   280 — «اكتب طلبك للذكاء الاصطناعي، ثم اصطاد غلطه»
   ============================================================ */
const R12_PROMPT = [
  { task: "اطلب دالة تتحقق من صحة رقم هاتف سوداني.", flawAnswer: "Here is your function: use validatePhoneSD(number) from the 'sd-phone-tools' library. It returns true for every number starting with 0. Just import it and you are done!",
    flawOpts: ["الدالة والمكتبة مختلقة — لا وجود لهما", "الكود طويل جداً", "لا توجد أخطاء"], a: 0,
    why: "الذكاء الاصطناعي يختلق دوال ومكتبات بثقة. طلبك الجيد يمنع ذلك: «استخدم فقط دوال موجودة في الكود الذي أرسله»." },
  { task: "اطلب إيميلاً مهذباً لعميل تأخر طلبه.", flawAnswer: "Subject: Your late order. Dear customer, your order is late because you gave us a wrong address. Wait more. We are busy. Bye.",
    flawOpts: ["الإيميل قصير", "النبرة فظة وتلوم العميل", "لا يوجد عنوان"], a: 1,
    why: "النبرة جزء من الطلب: حدد «مهذب، اعتذار، بلا لوم، وموعد جديد واضح»." },
  { task: "اطلب دالة تقسم مبلغاً على عدد أشخاص بالتساوي.", flawAnswer: "function split(amount, people) { return amount / people; } // Works for all inputs!",
    flawOpts: ["الحالة الطرفية ناقصة: ماذا لو people = 0؟", "اسم الدالة قصير", "لا توجد تعليقات كافية"], a: 0,
    why: "الحالات الطرفية (صفر، فارغ، سالب) يجب أن تُطلب وتُختبر صراحة." },
  { task: "اطلب ملخصاً لتقرير مبيعات من 10 صفحات.", flawAnswer: "The report is about sales. Sales went up and down. Many products were sold. The team worked hard. In conclusion, sales are important.",
    flawOpts: ["الملخص بلا أرقام ولا بنية محددة", "الملخص بالإنجليزي", "الملخص فيه خاتمة"], a: 0,
    why: "شكل الناتج جزء من الطلب: «5 نقاط، كل نقطة برقم، ثم توصية واحدة»." }
];
function r12PromptCheck(s) {
  return [
    { ok: r12Words(s).length >= 15, label: "طلب كامل لا سطر واحد (15 كلمة فأكثر)" },
    { ok: /\b(context|i am|we are|for a|in my|our)\b/i.test(s), label: "سياق: من أنت ولمن الناتج" },
    { ok: /\b(write|create|generate|give me|produce|build)\b/i.test(s), label: "مهمة واضحة بفعل أمر" },
    { ok: /\b(only|must|do not|don't|without|limit|max|exactly)\b/i.test(s), label: "قيود صريحة (only / must / do not…)" },
    { ok: /\b(format|list|table|points|paragraph|json|steps|headings)\b/i.test(s), label: "شكل الناتج محدد" },
    { ok: /\b(test|check|verify|example|edge case|if .*zero|empty)\b/i.test(s), label: "كيف نتحقق: مثال أو اختبار أو حالة طرفية" }
  ];
}
let r12Prompt = null;
function renderR12Prompt() {
  view.innerHTML = `<div class="card">${r12Head("🤖", "اكتب طلبك للذكاء الاصطناعي، ثم اصطاد غلطه", "تمرينان في واحد: prompt إنجليزي كامل (سياق، مهمة، قيود، شكل الناتج، كيف نتحقق)، ثم إجابة جاهزة فيها غلط خفي تصطاده وتعيد كتابة الطلب ليمنعه. بلا أي ذكاء اصطناعي مدفوع — سيناريوهات مكتوبة خصيصاً.", "ea12_prompt")}
  ${R12_PROMPT.map((p, i) => `<div class="word-card"><p><b>${esc(p.task)}</b></p>
  <button class="btn green" onclick="r12PromptStart(${i})">ابدأ</button></div>`).join("")}
  <div id="r12PromptBox"></div></div>`;
}
function r12PromptStart(i) { r12Prompt = { p: R12_PROMPT[i], stage: "write", answered: -1, order: null }; r12PromptShow(); $("#r12PromptBox")?.scrollIntoView({ behavior: "smooth" }); }
function r12PromptShow() {
  const box = $("#r12PromptBox"); if (!box || !r12Prompt) return;
  const p = r12Prompt.p;
  if (r12Prompt.stage === "write") {
    box.innerHTML = `<div class="word-card"><p><b>${esc(p.task)}</b></p>
    <p class="muted">اكتب طلبك بالإنجليزي كاملاً:</p>
    <textarea id="r12PromptIn" dir="ltr" rows="4" style="width:100%" placeholder="Context: I am … Task: write … Constraints: only …, do not … Format: … Verify with an example …"></textarea>
    <button class="btn green" onclick="r12PromptSubmit()">افحص طلبي ثم أرني الإجابة</button>
    <div id="r12PromptRes"></div></div>`;
    return;
  }
  if (!r12Prompt.order) r12Prompt.order = r9Shuffle(p.flawOpts.map((o, j) => ({ o: o, j: j })));
  box.innerHTML = `<div class="word-card"><p class="muted">وصلتك هذه الإجابة من «الذكاء الاصطناعي» — فيها غلط خفي:</p>
  <div dir="ltr" style="text-align:left;background:var(--inner);border:1px solid var(--border);border-radius:12px;padding:12px;line-height:1.7">${esc(p.flawAnswer)}</div>
  <p class="quiz-q">ما الغلط؟</p>
  ${r12Prompt.order.map((x) => `<button class="opt" ${r12Prompt.answered >= 0 ? "disabled" : ""} style="${r12Prompt.answered >= 0 && x.j === p.a ? "border-color:#22c55e;background:#dcfce7" : r12Prompt.answered === x.j ? "border-color:#ef4444;background:#fee2e2" : ""}" onclick="r12PromptFlaw(${x.j})">${esc(x.o)}</button>`).join("")}
  ${r12Prompt.answered >= 0 ? `<div class="accent-box"><p>${r12Prompt.answered === p.a ? "✅ اصطدته" : "❌ فاتك"} — ${esc(p.why)}</p>
  <p class="muted">أعد كتابة سطر واحد تضيفه لطلبك ليمنع هذا الغلط:</p>
  <textarea id="r12PromptFix" dir="ltr" rows="2" style="width:100%" placeholder="Add to my prompt: …"></textarea>
  <button class="btn green" onclick="r12PromptFix()">احفظ الإصلاح</button><div id="r12PromptFixRes"></div></div>` : ""}
  </div>`;
}
function r12PromptSubmit() {
  const v = ($("#r12PromptIn")?.value || "").trim();
  if (!v) return toast("✏️ اكتب طلبك أولاً");
  const checks = r12PromptCheck(v);
  const got = checks.filter((c) => c.ok).length;
  r12Prompt.writeGot = got; r12Prompt.writeTotal = checks.length;
  $("#r12PromptRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <button class="btn green" onclick="r12Prompt.stage='flaw';r12PromptShow()">الآن اصطاد غلط الإجابة ←</button></div>`;
}
function r12PromptFlaw(j) { r12Prompt.answered = j; r12PromptShow(); }
function r12PromptFix() {
  const v = ($("#r12PromptFix")?.value || "").trim();
  if (r12Words(v).length < 4) return toast("✏️ اكتب سطر إصلاح كاملاً");
  const flawOk = r12Prompt.answered === r12Prompt.p.a ? 1 : 0;
  $("#r12PromptFixRes").innerHTML = `<div class="accent-box">✅ أضفت قيداً يمنع الغلط — هكذا تتحسن الطلبات: كل غلط يصبح سطراً في طلبك القادم.</div>`;
  r12QuizDone("ea12_prompt", (r12Prompt.writeGot || 0) + flawOk + 1, (r12Prompt.writeTotal || 6) + 2, 10, "prompt-and-catch");
}
r9Add(2, "🤖", "r12-prompt", "اكتب طلبك واصطاد غلطه", "إنجليزي توجيه الذكاء الاصطناعي");
EA_ROUTES["r12-prompt"] = renderR12Prompt;

/* ============================================================
   281 — «تسليم نهاية اليوم»: رسالة لفريق صاحي بعدك بـ8 ساعات
   ============================================================ */
const R12_HAND = [
  { id: "done", label: "✅ تم اليوم (Done today)", ph: "Finished the login page and merged it." },
  { id: "progress", label: "🔄 قيد العمل (In progress)", ph: "Payment page: form done, testing remains." },
  { id: "blocked", label: "⛔ عالق عند من (Blocked on)", ph: "Blocked on Sara for the new logo files." },
  { id: "ask", label: "🙋 مطلوب منك بالاسم (Ask)", ph: "Omar: please review pull request 42 before 10:00 UTC." },
  { id: "watch", label: "⚠️ تنبيه للمفاجآت (Watch out)", ph: "The client demo is at 16:00 Cairo time (UTC+2); server may be slow." }
];
function r12HandCheck(f) {
  const all = Object.values(f).join("\n");
  return [
    { ok: R12_HAND.every((h) => r12Words(f[h.id] || "").length >= 3), label: "العناوين الخمسة كلها مكتوبة" },
    { ok: /\b(UTC|GMT|Cairo|Khartoum|Riyadh|Dubai|London)\b/i.test(all), label: "كل موعد بمنطقته الزمنية (UTC / Cairo…)" },
    { ok: /\b\d{1,2}:\d{2}\b/.test(all), label: "موعد محدد بساعة، لا «غداً» فقط" },
    { ok: /[A-Z][a-z]+:/.test(f.ask || ""), label: "المطلوب موجه لشخص بالاسم (Omar: …)" },
    { ok: !/\b(asap|soon|later|someone|anyone)\b/i.test(all), label: "لا كلمات مطاطة (ASAP / soon / someone)" }
  ];
}
let r12Hand = null;
function renderR12Hand() {
  view.innerHTML = `<div class="card">${r12Head("🌙", "تسليم نهاية اليوم", "رسالة يفهمها فريق صاحي بعدك بـ8 ساعات ويتصرف منها بلا سؤال متابعة — سؤال واحد هنا قد يكلف يوماً كاملاً. المهارة: كتابة مكتملة السياق لا تحتاج رداً.", "ea12_hand")}
  <div class="word-card"><p class="muted">اكتب تسليم يومك الحقيقي أو يوماً متخيلاً، بالعناوين الخمسة الثابتة:</p>
  ${R12_HAND.map((h) => `<p class="muted">${esc(h.label)}</p>
  <textarea id="r12Hand_${h.id}" dir="ltr" rows="2" style="width:100%" placeholder="${esc(h.ph)}"></textarea>`).join("")}
  <button class="btn green" onclick="r12HandSubmit()">افحص وانشر للفريق</button>
  <div id="r12HandRes"></div></div>
  <div id="r12HandFeed"></div></div>`;
  r12HandFeed();
}
async function r12HandSubmit() {
  const f = {};
  R12_HAND.forEach((h) => { f[h.id] = ($("#r12Hand_" + h.id)?.value || "").trim(); });
  const checks = r12HandCheck(f);
  const got = checks.filter((c) => c.ok).length;
  $("#r12HandRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">اختبار القارئ النائم: لو صحي زميلك الآن، هل يتصرف من رسالتك وحدها بلا أي سؤال؟ إن احتاج سؤالاً، أعد الكتابة.</p></div>`;
  r12QuizDone("ea12_hand", got, checks.length, 10, "handover");
  if (f.done) {
    await r12Post("handover_notes", "ea12_hand_posts", { body: R12_HAND.map((h) => h.label + "\n" + f[h.id]).join("\n\n") });
    toast("📨 نُشر تسليمك — الأصدقاء يختبرون: هل يتصرفون بلا سؤال؟");
    r12HandFeed();
  }
}
async function r12HandFeed() {
  const el = $("#r12HandFeed"); if (!el) return;
  const rows = await r12Feed("handover_notes", "ea12_hand_posts");
  const votes = r9Get("ea12_hand_votes", {});
  el.innerHTML = `<h3>👥 تسليمات الأصدقاء — هل تتصرف منها بلا سؤال؟</h3>` + r12FeedHTML(rows, (r, i) => {
    const key = (r.id || i) + "";
    return `<div class="word-card"><p class="muted">${esc(r.author_name || "صديق")}</p>
    <pre dir="ltr" style="text-align:left;white-space:pre-wrap">${esc(r.body || "")}</pre>
    <button class="btn small ${votes[key] === 1 ? "green" : ""}" onclick="r12HandVote('${esc(key)}',1)">✅ أتصرف بلا سؤال</button>
    <button class="btn small ${votes[key] === 0 ? "green" : ""}" onclick="r12HandVote('${esc(key)}',0)">❓ أحتاج سؤالاً</button></div>`;
  }) + r9SqlNote("part24");
}
function r12HandVote(key, v) { const votes = r9Get("ea12_hand_votes", {}); votes[key] = v; r9Set("ea12_hand_votes", votes); r12HandFeed(); }
r9Add(2, "🌙", "r12-hand", "تسليم نهاية اليوم", "رسالة لفريق صاحي بعدك بـ8 ساعات");
EA_ROUTES["r12-hand"] = renderR12Hand;
