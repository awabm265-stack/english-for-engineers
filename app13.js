"use strict";
/* ============================================================
   app13.js — «ENGLISH PRIME» | الاقتراحات 282–296 (المجموعة الأخيرة)
   (وافق أواب على بناء الكل 17 ديسمبر 2026؛ النشر مرة واحدة في النهاية)
   - طرق العرض: window.EA_ROUTES (معرّفات r13-*)، الدرج عبر r9Add
   - يعيد استخدام مساعدات app9–app12 لأنه يُحمَّل بعدها.
   - كل Supabase local-first مع بديل localStorage (part25 غير مشغَّل بعد).
   - لا درجات نطق آلية مزيّفة، لا أرقام مختلقة، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];

function r13Quiz(key, items, renderItem, xp, reason) {
  return { key: key, items: items, i: 0, got: 0, answered: -1, renderItem: renderItem, xp: xp || 10, reason: reason || "r13" };
}
function r13QuizHTML(st, headHTML) {
  if (st.i >= st.items.length) {
    if (!st.saved) { st.saved = true; r12QuizDone(st.key, st.got, st.items.length, st.xp, st.reason); }
    return `<div class="accent-box" style="text-align:center"><div class="big">🎉</div>
    <p>نتيجتك: <b>${st.got}/${st.items.length}</b></p>
    <button class="btn green" onclick="${st.restartFn}()">🔁 جولة أخرى</button></div>`;
  }
  const it = st.items[st.i];
  return `${headHTML || ""}<p><span class="pill">${st.i + 1}/${st.items.length}</span> <span class="pill">✅ ${st.got}</span></p>
  ${st.renderItem(it, st)}
  ${st.answered >= 0 ? `<div class="accent-box">${st.answered === it.a ? "✅ أحسنت!" : "❌ الصواب: <b dir=\"ltr\">" + esc(it.opts[it.a]) + "</b>"}<p class="muted">${esc(it.why || "")}</p>
  <button class="btn green" onclick="${st.nextFn}()">${st.i + 1 >= st.items.length ? "النتيجة 🏁" : "التالي ⬅️"}</button></div>` : ""}`;
}
function r13Answer(st, j, redraw) {
  if (st.answered >= 0) return;
  st.answered = j;
  if (j === st.items[st.i].a) st.got++;
  redraw();
}
function r13Next(st, redraw) { st.i++; st.answered = -1; redraw(); }
function r13WordCount(t) { const w = String(t || "").trim().split(/\s+/).filter(Boolean); return t && t.trim() ? w.length : 0; }
function r13SaveText(topic, text, source) {
  const arr = r9Get("ea13_texts", []);
  arr.push({ id: Date.now() + "", date: r9Today(), topic: topic, text: text, source: source || "", revisited: null });
  r9Set("ea13_texts", arr.slice(-60));
}
function r13DaysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

/* ============================================================
   282 — «اكتب 10 دقائق بلا توقف»: طلاقة كتابة بعدد الكلمات
   ============================================================ */
const R13_FW_TOPICS = ["My perfect workday", "A city I want to visit", "The best app on my phone", "My childhood street", "A skill I want to learn", "My dream job", "A person who helped me", "Life without the internet", "My favourite food and how to make it", "A problem in my town and my solution"];
let r13Fw = null;
function renderR13Freewrite() {
  const hist = r9Get("ea13_fw", []);
  const max = Math.max(50, ...hist.map((h) => h.words));
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>✍️ اكتب 10 دقائق بلا توقف</h2>
  <p class="muted">اختر موضوعاً يعجبك واكتب بلا قاموس وبلا تصحيح وبلا توقف. هنا <b>الكمية والانسياب أولاً</b> — من يتوقف عند كل كلمة يبحث عن الكمال لا يكتب أبداً. التصحيح يأتي لاحقاً منفصلاً (جرّب «نصك بيرجع ليك بعد أسبوع»).</p>
  ${hist.length ? `<h3>📈 نموّك (كلمات كل جلسة)</h3>${hist.slice(-8).map((h) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span class="muted" style="min-width:78px">${esc(h.date)}</span><div style="background:#22c55e;height:14px;border-radius:4px;width:${Math.round((h.words / max) * 55)}%"></div><b>${h.words}</b><span class="muted">(${h.mins}د)</span></div>`).join("")}` : ""}
  <h3>اختر موضوعاً:</h3>
  ${R13_FW_TOPICS.map((t, i) => `<button class="opt" onclick="r13FwPick(${i})"><span dir="ltr">${esc(t)}</span></button>`).join("")}
  <div id="r13FwBox"></div></div>`;
}
function r13FwPick(i) {
  r13Fw = { topic: R13_FW_TOPICS[i], mins: 10, started: false };
  r13FwShow();
  const b = $("#r13FwBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r13FwShow() {
  const box = $("#r13FwBox"); if (!box || !r13Fw) return;
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(r13Fw.topic)}</h3>
  <p>المدة:
  <button class="btn small ${r13Fw.mins === 5 ? "green" : ""}" onclick="r13Fw.mins=5;r13FwShow()">5 دقائق (مبتدئ)</button>
  <button class="btn small ${r13Fw.mins === 10 ? "green" : ""}" onclick="r13Fw.mins=10;r13FwShow()">10 دقائق</button>
  <span id="r13FwTimer" class="pill">⏱️ ${r13Fw.mins}:00</span>
  <span class="pill">كلمات: <b id="r13FwCount">0</b></span></p>
  <textarea id="r13FwText" dir="ltr" rows="9" style="width:100%;text-align:left" placeholder="Start writing... do not stop, do not correct." oninput="r13FwCount()"></textarea>
  <p><button class="btn green" id="r13FwStart" onclick="r13FwStart()">▶️ ابدأ المؤقت واكتب</button>
  <button class="btn" onclick="r13FwFinish()">🏁 أنهيت — احسب كلماتي</button></p>
  <div id="r13FwRes"></div></div>`;
}
function r13FwCount() { const el = $("#r13FwCount"); if (el) el.textContent = r13WordCount($("#r13FwText")?.value); }
function r13FwStart() {
  if (!r13Fw || r13Fw.started) return;
  r13Fw.started = true;
  const b = $("#r13FwStart"); if (b) b.disabled = true;
  const t = $("#r13FwText"); if (t) t.focus();
  r11Timer("r13FwTimer", r13Fw.mins * 60, () => { toast("⏰ انتهى الوقت! اضغط «أنهيت» لحساب كلماتك"); });
}
function r13FwFinish() {
  const text = ($("#r13FwText")?.value || "").trim();
  const words = r13WordCount(text);
  if (words < 10) return toast("اكتب أكثر أولاً — الهدف الانسياب لا الكمال ✍️");
  const hist = r9Get("ea13_fw", []);
  const prev = hist.length ? hist[hist.length - 1].words : 0;
  hist.push({ date: r9Today(), topic: r13Fw.topic, words: words, mins: r13Fw.mins });
  r9Set("ea13_fw", hist.slice(-60));
  r13SaveText(r13Fw.topic, text, "freewrite");
  r9XpOnce("ea13_fw_xp_" + r9Today(), words >= 150 ? 20 : words >= 80 ? 15 : 10, "freewrite");
  $("#r13FwRes").innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">✍️ ${words}</div>
  <p>كلمة في جلسة واحدة${prev ? ` — جلستك السابقة: ${prev} (${words >= prev ? "تقدّم 📈" : "لا بأس، الاستمرار هو السر"})` : ""}</p>
  <p class="muted">حُفظ نصك، وسيرجع إليك بعد أسبوع في «نصك بيرجع ليك» لتراجع أخطاءك بنفسك.</p></div>`;
}
r9Add(2, "✍️", "r13-freewrite", "اكتب 10 دقائق بلا توقف", "طلاقة كتابة تُقاس بعدد الكلمات");
EA_ROUTES["r13-freewrite"] = renderR13Freewrite;

/* ============================================================
   283 — «عائلة الكلمة الواحدة»: حوّلها حسب مكانها في الجملة
   ============================================================ */
const R13_FAMILIES = [
  { base: "decide", forms: ["decide", "decision", "decisive", "decisively"], gaps: [
    { q: "We need to ___ today, not tomorrow.", a: 0, why: "بعد to يأتي الفعل في صورته الأساسية." },
    { q: "It was a hard ___, but we made it together.", a: 1, why: "بعد a hard نحتاج اسماً: decision. لا تقل make a decide." },
    { q: "A good leader is calm and ___.", a: 2, why: "بعد is نحتاج صفة تصف القائد." },
    { q: "She answered ___ and closed the discussion.", a: 3, why: "تصف طريقة الفعل answered → حال ينتهي بـ ly." } ] },
  { base: "develop", forms: ["develop", "development", "developer", "developed"], gaps: [
    { q: "We ___ a new app for students.", a: 0, why: "فاعل + فعل مضارع." },
    { q: "The ___ of the project took six months.", a: 1, why: "بعد The وقبل of نحتاج اسماً." },
    { q: "She works as a software ___.", a: 2, why: "الشخص الذي يطوّر = developer." },
    { q: "This is a well-___ system, tested for years.", a: 3, why: "صفة قبل system: نظام مطوَّر جيداً." } ] },
  { base: "analyse", forms: ["analyse", "analysis", "analyst", "analytical"], gaps: [
    { q: "First, ___ the problem before you fix it.", a: 0, why: "أمر يبدأ بالفعل الأساسي." },
    { q: "The ___ shows that users leave on day two.", a: 1, why: "فاعل الجملة اسم: التحليل يُظهر." },
    { q: "Our data ___ found the pattern quickly.", a: 2, why: "الشخص = analyst." },
    { q: "He has strong ___ skills.", a: 3, why: "صفة قبل skills." } ] },
  { base: "succeed", forms: ["succeed", "success", "successful", "successfully"], gaps: [
    { q: "If you practise daily, you will ___.", a: 0, why: "بعد will فعل أساسي." },
    { q: "The launch was a big ___.", a: 1, why: "بعد a big اسم." },
    { q: "She is a ___ engineer.", a: 2, why: "صفة قبل engineer." },
    { q: "We finished the task ___ before noon.", a: 3, why: "حال يصف finished." } ] },
  { base: "differ", forms: ["differ", "difference", "different", "differently"], gaps: [
    { q: "Opinions ___ from person to person.", a: 0, why: "فعل بعد فاعل جمع." },
    { q: "What is the ___ between the two plans?", a: 1, why: "بعد the وقبل between اسم." },
    { q: "This version is ___ from the old one.", a: 2, why: "صفة بعد is، وتأخذ from." },
    { q: "Each team works ___ , but all reach the goal.", a: 3, why: "حال يصف works." } ] },
  { base: "manage", forms: ["manage", "management", "manager", "manageable"], gaps: [
    { q: "Can you ___ this project alone?", a: 0, why: "بعد can فعل أساسي." },
    { q: "Time ___ is a key skill.", a: 1, why: "اسم مركّب: إدارة الوقت." },
    { q: "Ask your ___ before you change the plan.", a: 2, why: "الشخص = manager." },
    { q: "The work is hard but ___ in two days.", a: 3, why: "صفة: يمكن إدارته/إنجازه." } ] },
  { base: "inform", forms: ["inform", "information", "informative", "informed"], gaps: [
    { q: "Please ___ the team about the delay.", a: 0, why: "فعل أمر." },
    { q: "We need more ___ before we decide.", a: 1, why: "اسم لا يُعدّ: information (بلا s وبلا a)." },
    { q: "It was a short but ___ meeting.", a: 2, why: "صفة قبل meeting: غني بالمعلومات." },
    { q: "Keep me ___ about any changes.", a: 3, why: "keep me informed = أبقني على اطلاع." } ] },
  { base: "create", forms: ["create", "creation", "creative", "creator"], gaps: [
    { q: "You can ___ a free account in one minute.", a: 0, why: "بعد can فعل أساسي." },
    { q: "This app is her own ___.", a: 1, why: "اسم: إبداعها/صنعها." },
    { q: "We need a ___ solution, not more money.", a: 2, why: "صفة قبل solution." },
    { q: "He is a content ___ with many followers.", a: 3, why: "الشخص = creator." } ] }
];
let r13Fam = null;
function renderR13Family() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👨‍👩‍👧 عائلة الكلمة الواحدة</h2>
  <p class="muted">تعرف الكلمة، لكن صورتها تتغير حسب مكانها في الجملة: <span dir="ltr">decide / decision / decisive / decisively</span>. اختر الصورة الصحيحة في 4 جمل، ثم ابنِ جملة من عندك بصورة أخرى.</p>
  ${r12Pills("ea13_family")}
  ${R13_FAMILIES.map((f, i) => `<button class="opt" onclick="r13FamStart(${i})"><span dir="ltr"><b>${esc(f.base)}</b> — ${esc(f.forms.join(" · "))}</span></button>`).join("")}
  <div id="r13FamBox"></div></div>`;
}
function r13FamStart(i) {
  const f = R13_FAMILIES[i];
  r13Fam = r13Quiz("ea13_family", f.gaps.map((g) => ({ q: g.q, opts: f.forms, a: g.a, why: g.why })),
    (it, st) => `<div class="word-card"><p dir="ltr" style="text-align:left;font-size:1.1em">${esc(it.q)}</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13FamAnswer")}</div>`, 10, "word-family");
  r13Fam.fam = f; r13Fam.restartFn = "renderR13Family"; r13Fam.nextFn = "r13FamNext";
  r13FamShow();
  const b = $("#r13FamBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r13FamShow() {
  const box = $("#r13FamBox"); if (!box || !r13Fam) return;
  let html = r13QuizHTML(r13Fam, `<h3 dir="ltr" style="text-align:left">${esc(r13Fam.fam.base)}</h3>`);
  if (r13Fam.i >= r13Fam.items.length) {
    html += `<div class="word-card"><p>✍️ دورك: اكتب جملة من عندك تستعمل فيها صورة من العائلة:</p>
    <input id="r13FamOwn" dir="ltr" style="width:100%;text-align:left" placeholder="Your sentence with ${esc(r13Fam.fam.base)}...">
    <button class="btn green" onclick="r13FamOwnCheck()">تحقق</button><div id="r13FamOwnRes"></div></div>`;
  }
  box.innerHTML = html;
}
function r13FamAnswer(j) { r13Answer(r13Fam, j, r13FamShow); }
function r13FamNext() { r13Next(r13Fam, r13FamShow); }
function r13FamOwnCheck() {
  const v = ($("#r13FamOwn")?.value || "").toLowerCase();
  const used = r13Fam.fam.forms.find((f) => new RegExp("\\b" + f + "\\b").test(v));
  $("#r13FamOwnRes").innerHTML = used
    ? `<div class="accent-box">✅ استعملت <b dir="ltr">${esc(used)}</b> في جملة من عندك — هكذا تثبت العائلة كلها.</div>`
    : `<div class="accent-box">❌ لم أجد صورة من العائلة (${esc(r13Fam.fam.forms.join(" / "))}) في جملتك — جرّب مرة أخرى.</div>`;
}
r9Add(3, "👨‍👩‍👧", "r13-family", "عائلة الكلمة الواحدة", "حوّل الكلمة حسب مكانها في الجملة");
EA_ROUTES["r13-family"] = renderR13Family;

/* ============================================================
   284 — «إشارات الطريق»: اربط أفكارك بـ however وtherefore
   ============================================================ */
const R13_MARKERS = [
  { q: "The app is fast. ___, it uses too much battery.", opts: ["However", "Therefore", "For example", "Finally"], a: 0, why: "تناقض بين ميزة وعيب → However." },
  { q: "Users could not log in. ___, we fixed the password page first.", opts: ["However", "Therefore", "In addition", "For example"], a: 1, why: "نتيجة لما قبلها → Therefore." },
  { q: "Many tools help you learn. ___, this app gives you daily words.", opts: ["However", "As a result", "For example", "Finally"], a: 2, why: "مثال يوضح الفكرة → For example." },
  { q: "First, open the settings. ___, choose your language.", opts: ["However", "Then", "Therefore", "On the other hand"], a: 1, why: "ترتيب خطوات → Then." },
  { q: "The course is free. ___, it works without internet.", opts: ["However", "In addition", "Finally", "Therefore"], a: 1, why: "إضافة ميزة فوق ميزة → In addition." },
  { q: "We tested with real users. ___, the design became much simpler.", opts: ["For example", "However", "As a result", "First"], a: 2, why: "نتيجة مباشرة للاختبار → As a result." },
  { q: "Working from home saves time. ___, some people miss the team.", opts: ["Therefore", "On the other hand", "For example", "Then"], a: 1, why: "وجه آخر مقابل → On the other hand." },
  { q: "We planned, we built, we tested. ___, we published the app.", opts: ["However", "For example", "Finally", "In addition"], a: 2, why: "آخر خطوة في سلسلة → Finally." },
  { q: "The report was long. ___, the manager read only the first page.", opts: ["In addition", "Therefore", "For example", "First"], a: 1, why: "طول التقرير سبب، وقراءة صفحة واحدة نتيجة." },
  { q: "He speaks slowly. ___, everyone understands him easily.", opts: ["However", "As a result", "On the other hand", "Finally"], a: 1, why: "نتيجة الكلام البطيء الواضح." }
];
let r13Mark = null;
function renderR13Markers() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🚦 إشارات الطريق</h2>
  <p class="muted">كلام كثيرين صحيح جملةً جملة لكنه مفكك: المستمع لا يعرف هل جملتك التالية تناقض أم نتيجة أم مثال. اختر الرابط الصحيح لكل علاقة. ⚠️ تحذير: رابط واحد واضح يكفي — الإفراط في الروابط يثقّل الكلام.</p>
  ${r12Pills("ea13_markers")}<div id="r13MarkBox"></div></div>`;
  r13Mark = r13Quiz("ea13_markers", r9Shuffle(R13_MARKERS),
    (it, st) => `<div class="word-card"><p dir="ltr" style="text-align:left;font-size:1.1em">${esc(it.q)}</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13MarkAnswer")}</div>`, 10, "markers");
  r13Mark.restartFn = "renderR13Markers"; r13Mark.nextFn = "r13MarkNext";
  r13MarkShow();
}
function r13MarkShow() {
  const box = $("#r13MarkBox"); if (!box || !r13Mark) return;
  let html = r13QuizHTML(r13Mark, "");
  if (r13Mark.i >= r13Mark.items.length) {
    const para = "Our app is free. However, it needs internet the first time. Therefore, we made it work offline after that. For example, you can review words on the bus. Finally, your progress syncs when you are back online.";
    html += `<div class="word-card"><p>🎙️ اقرأ الفقرة كاملة بصوت عالٍ ولاحظ الإشارات:</p>
    <p dir="ltr" style="text-align:left">${esc(para)}</p>
    <button class="btn" onclick="speak('${esc(para.replace(/'/g, ""))}')">🔊 اسمعها</button>
    <button class="btn green" onclick="r13MarkRec()">🎙️ سجّل قراءتك وقارن</button>
    <div id="r13MarkRecBox"></div></div>`;
  }
  box.innerHTML = html;
}
function r13MarkAnswer(j) { r13Answer(r13Mark, j, r13MarkShow); }
function r13MarkNext() { r13Next(r13Mark, r13MarkShow); }
async function r13MarkRec() {
  const box = $("#r13MarkRecBox"); if (!box) return;
  box.innerHTML = `<p class="muted">🎙️ يسجّل الآن… اقرأ الفقرة ثم اضغط إيقاف.</p><button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button>`;
  try {
    const r = await r11Record(45);
    box.innerHTML = `<audio controls src="${URL.createObjectURL(r.blob)}" style="width:100%"></audio>
    <p class="muted">اسمع نفسك: هل وقفت وقفة قصيرة بعد كل إشارة (However / Therefore)؟ الوقفة تجعل العلاقة واضحة.</p>`;
  } catch (e) { box.innerHTML = `<p class="muted">🎙️ التسجيل غير متاح هنا — اقرأ بصوت عالٍ بدون تسجيل، الفائدة في القراءة نفسها.</p>`; }
}
r9Add(2, "🚦", "r13-markers", "إشارات الطريق", "اربط أفكارك بـ however وtherefore");
EA_ROUTES["r13-markers"] = renderR13Markers;

/* ============================================================
   285 — «اشرح مشروعك لزول ما تقني في 60 ثانية»
   ============================================================ */
const R13_SIMPLE = [
  { concept: "Cache", ar: "ذاكرة مؤقتة تحفظ نسخة قريبة من البيانات", jargon: ["cache", "latency", "invalidation", "ttl", "redis"] },
  { concept: "API", ar: "طريقة منظمة لطلب خدمة من برنامج آخر", jargon: ["api", "endpoint", "payload", "json", "rest"] },
  { concept: "Database", ar: "مكان منظم لحفظ المعلومات واسترجاعها", jargon: ["database", "query", "schema", "sql", "index"] },
  { concept: "Backup", ar: "نسخة إضافية من ملفاتك لو ضاع الأصل", jargon: ["backup", "snapshot", "replication", "restore point"] },
  { concept: "Password hashing", ar: "تحويل كلمة السر لرمز لا يرجع لأصله", jargon: ["hash", "hashing", "bcrypt", "salt", "encryption"] },
  { concept: "Offline mode", ar: "التطبيق يعمل بلا إنترنت ويزامن لاحقاً", jargon: ["offline", "sync", "local storage", "service worker"] }
];
const R13_SIMPLE_FIELDS = [
  { id: "problem", label: "1️⃣ المشكلة بلغة الحياة (بلا مصطلحات)", ph: "People waited a long time for the page to open..." },
  { id: "did", label: "2️⃣ ماذا فعلت — بجملة يفهمها ابن 12 سنة", ph: "I kept a copy of the page close to the user, like a notebook on the desk..." },
  { id: "impact", label: "3️⃣ الأثر برقم", ph: "The page now opens in 1 second instead of 6." },
  { id: "role", label: "4️⃣ دورك أنت بالضبط", ph: "I built this part myself and tested it with 20 users." }
];
let r13Simple = null;
function r13JargonHits(text, jargon) {
  const t = " " + String(text || "").toLowerCase() + " ";
  return jargon.filter((j) => t.includes(j));
}
function renderR13Simple() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧑‍🤝‍🧑 اشرح مشروعك لزول ما تقني في 60 ثانية</h2>
  <p class="muted">أصعب لحظة: أن تشرح المصطلح بمصطلحين آخرين. الصيغة: المشكلة بلغة الحياة ← ماذا فعلت بجملة بسيطة ← الأثر برقم ← دورك أنت. كلمات المفهوم نفسه <b>ممنوعة</b> في شرحك.</p>
  ${r12Pills("ea13_simple")}
  ${R13_SIMPLE.map((c, i) => `<button class="opt" onclick="r13SimpleStart(${i})"><span dir="ltr"><b>${esc(c.concept)}</b></span> — ${esc(c.ar)}</button>`).join("")}
  <div id="r13SimpleBox"></div><div id="r13SimpleFeed"></div></div>`;
  r13SimpleFeed();
}
function r13SimpleStart(i) {
  r13Simple = R13_SIMPLE[i];
  const box = $("#r13SimpleBox"); if (!box) return;
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(r13Simple.concept)}</h3>
  <p class="muted">🚫 كلمات ممنوعة في شرحك: <span dir="ltr">${esc(r13Simple.jargon.join(" · "))}</span></p>
  <p><span id="r13SimpleTimer" class="pill">⏱️ 1:00</span>
  <button class="btn small" onclick="r11Timer('r13SimpleTimer',60,()=>toast('⏰ انتهت الـ60 ثانية'))">▶️ مؤقت 60 ثانية</button></p>
  ${R13_SIMPLE_FIELDS.map((f) => `<p><b>${esc(f.label)}</b><br>
  <textarea id="r13Simple_${f.id}" dir="ltr" rows="2" style="width:100%;text-align:left" placeholder="${esc(f.ph)}"></textarea></p>`).join("")}
  <button class="btn green" onclick="r13SimpleCheck()">✔️ افحص شرحي</button>
  <button class="btn" onclick="r13SimpleRec()">🎙️ سجّله بصوتك</button>
  <div id="r13SimpleRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}
function r13SimpleText() {
  return R13_SIMPLE_FIELDS.map((f) => ($("#r13Simple_" + f.id)?.value || "").trim());
}
async function r13SimpleCheck() {
  const parts = r13SimpleText();
  const full = parts.join(" ");
  const hits = r13JargonHits(full, r13Simple.jargon);
  const hasNumber = /\d/.test(parts[2]);
  const filled = parts.filter((p) => r13WordCount(p) >= 4).length;
  const checks = [
    { ok: filled === 4, label: "الأجزاء الأربعة مكتوبة (مشكلة، حل، أثر، دورك)" },
    { ok: hits.length === 0, label: hits.length ? "بلا مصطلحات ممنوعة — وجدت: " + hits.join(", ") : "بلا مصطلحات ممنوعة 👏" },
    { ok: hasNumber, label: "الأثر فيه رقم واضح" },
    { ok: r13WordCount(full) <= 110, label: "قصير يكفي 60 ثانية (حتى ~110 كلمات) — كلماتك: " + r13WordCount(full) }
  ];
  const got = checks.filter((c) => c.ok).length;
  $("#r13SimpleRes").innerHTML = `<div class="accent-box">${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.label)}</p>`).join("")}
  <p class="muted">اختبار الفهم الحقيقي: اقرأ شرحك على شخص غير تقني واسأله سؤالين: ما المشكلة؟ وما الذي تغيّر؟ إن أجاب، شرحك نجح.</p></div>`;
  r12QuizDone("ea13_simple", got, checks.length, 15, "explain-simple");
  if (filled === 4) {
    await r12Post("simple_explains", "ea13_simple_posts", { concept: r13Simple.concept, body: parts.join("\n") });
    toast("🧑‍🤝‍🧑 نُشر شرحك — الأصدقاء يجيبون سؤالي الفهم");
    r13SimpleFeed();
  }
}
async function r13SimpleRec() {
  const box = $("#r13SimpleRes"); if (!box) return;
  box.innerHTML = `<p class="muted">🎙️ يسجّل… اشرح في 60 ثانية ثم أوقف.</p><button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button>`;
  try {
    const r = await r11Record(65);
    box.innerHTML = `<audio controls src="${URL.createObjectURL(r.blob)}" style="width:100%"></audio>
    <p class="muted">مدتك: ${r.seconds} ثانية. اسمع نفسك كأنك شخص غير تقني: أين توقفت أو استعملت مصطلحاً؟</p>`;
  } catch (e) { box.innerHTML = `<p class="muted">🎙️ التسجيل غير متاح هنا — اشرح بصوت عالٍ والمؤقت يعمل.</p>`; }
}
async function r13SimpleFeed() {
  const el = $("#r13SimpleFeed"); if (!el) return;
  const rows = await r12Feed("simple_explains", "ea13_simple_posts");
  const votes = r9Get("ea13_simple_votes", {});
  el.innerHTML = `<h3>👥 شروحات الأصدقاء — هل فهمت المشكلة والتغيير؟</h3>` + r12FeedHTML(rows, (r, i) => {
    const key = (r.id || i) + "";
    return `<div class="word-card"><p class="muted">${esc(r.author_name || "صديق")} — <b dir="ltr">${esc(r.concept || "")}</b></p>
    <pre dir="ltr" style="text-align:left;white-space:pre-wrap">${esc(r.body || "")}</pre>
    <button class="btn small ${votes[key] === 1 ? "green" : ""}" onclick="r13SimpleVote('${esc(key)}',1)">✅ فهمت المشكلة والتغيير</button>
    <button class="btn small ${votes[key] === 0 ? "green" : ""}" onclick="r13SimpleVote('${esc(key)}',0)">❓ لم أفهم</button></div>`;
  }) + r9SqlNote("part25");
}
function r13SimpleVote(key, v) { const votes = r9Get("ea13_simple_votes", {}); votes[key] = v; r9Set("ea13_simple_votes", votes); r13SimpleFeed(); }
r9Add(1, "🧑‍🤝‍🧑", "r13-simple", "اشرح مشروعك لغير تقني", "في 60 ثانية وبلا مصطلحات");
EA_ROUTES["r13-simple"] = renderR13Simple;

/* ============================================================
   286 — «نصك بيرجع ليك بعد أسبوع»: مراجعة ذاتية مؤجلة
   ============================================================ */
let r13Rev = null;
function renderR13Revisit() {
  const texts = r9Get("ea13_texts", []);
  const today = r9Today();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📬 نصك بيرجع ليك بعد أسبوع</h2>
  <p class="muted">عينك بعد أسبوع ترى أخطاء لم ترها يوم الكتابة، لأن دماغك كان يكمّل المعنى. اقرأ نصك بصوت عالٍ، علّم أخطاءك بنفسك، ثم أعد كتابة نفس الموضوع من الصفر وقارن.</p>
  ${r12Pills("ea13_revisit")}
  <div class="word-card"><p><b>أضف نصاً كتبته</b> (يومية، إيميل، وصف مشروع) ليرجع إليك بعد 7 أيام:</p>
  <input id="r13RevTopic" dir="ltr" style="width:100%;text-align:left" placeholder="Topic, e.g. Email to my manager">
  <textarea id="r13RevText" dir="ltr" rows="5" style="width:100%;text-align:left" placeholder="Paste or write your text..."></textarea>
  <button class="btn green" onclick="r13RevAdd()">📬 احفظه ليرجع بعد أسبوع</button></div>
  <h3>نصوصك المحفوظة (${texts.length})</h3>
  ${texts.length ? texts.slice().reverse().map((t) => {
    const age = r13DaysBetween(t.date, today);
    const due = age >= 7 && !t.revisited;
    return `<div class="word-card"><p><b dir="ltr">${esc(t.topic)}</b> <span class="muted">${esc(t.date)} · قبل ${age} يوم · ${r13WordCount(t.text)} كلمة</span>
    ${due ? `<span class="pill">📬 حان وقت مراجعته!</span>` : t.revisited ? `<span class="pill">✅ راجعته: أخطاء ${t.revisited.errorsBefore} ← ${t.revisited.errorsAfter}</span>` : `<span class="pill">يرجع بعد ${7 - age} يوم</span>`}</p>
    <button class="btn ${due ? "green" : ""}" onclick="r13RevStart('${esc(t.id)}')">${due ? "راجعه الآن" : "تدرّب عليه الآن (قبل موعده)"}</button></div>`;
  }).join("") : `<p class="muted">لا نصوص بعد — اكتب في «اكتب 10 دقائق بلا توقف» وسيُحفظ نصك هنا تلقائياً، أو أضف نصاً أعلاه.</p>`}
  <div id="r13RevBox"></div></div>`;
}
function r13RevAdd() {
  const topic = ($("#r13RevTopic")?.value || "").trim();
  const text = ($("#r13RevText")?.value || "").trim();
  if (!topic || r13WordCount(text) < 15) return toast("اكتب عنواناً ونصاً من 15 كلمة على الأقل");
  r13SaveText(topic, text, "manual");
  toast("📬 حُفظ — سيرجع إليك بعد 7 أيام");
  renderR13Revisit();
}
function r13RevStart(id) {
  const t = r9Get("ea13_texts", []).find((x) => x.id === id);
  if (!t) return;
  r13Rev = { t: t, errors: [] };
  const box = $("#r13RevBox"); if (!box) return;
  box.innerHTML = `<div class="word-card"><h3 dir="ltr" style="text-align:left">${esc(t.topic)}</h3>
  <p class="muted">1️⃣ اقرأه بصوت عالٍ <button class="btn small" onclick="speak('${esc(t.text.replace(/'/g, "").slice(0, 400))}')">🔊 أو اسمعه</button>
  2️⃣ اضغط كل كلمة أو عبارة تراها خطأ الآن:</p>
  <p dir="ltr" style="text-align:left;line-height:2">${t.text.split(/\s+/).map((w, i) => `<button class="btn small" id="r13RevW${i}" onclick="r13RevMark(${i},'${esc(w.replace(/'/g, ""))}')">${esc(w)}</button>`).join(" ")}</p>
  <p>أخطاء علّمتها: <b id="r13RevErrCount">0</b></p>
  <p class="muted">3️⃣ الآن أعد كتابة نفس الموضوع من الصفر، دون النظر للنص القديم:</p>
  <textarea id="r13RevNew" dir="ltr" rows="6" style="width:100%;text-align:left" placeholder="Write the same topic again, from zero..."></textarea>
  <p>4️⃣ بعد الكتابة، كم خطأ تراه في نسختك الجديدة؟ <input id="r13RevErrAfter" type="number" min="0" style="width:70px" value="0"></p>
  <button class="btn green" onclick="r13RevFinish()">🏁 قارن النسختين</button>
  <div id="r13RevRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}
function r13RevMark(i, w) {
  const idx = r13Rev.errors.indexOf(i);
  const btn = $("#r13RevW" + i);
  if (idx >= 0) { r13Rev.errors.splice(idx, 1); if (btn) btn.style.background = ""; }
  else { r13Rev.errors.push(i); if (btn) btn.style.background = "#fee2e2"; }
  const c = $("#r13RevErrCount"); if (c) c.textContent = r13Rev.errors.length;
}
function r13RevFinish() {
  const newText = ($("#r13RevNew")?.value || "").trim();
  if (r13WordCount(newText) < 15) return toast("أعد كتابة الموضوع أولاً (15 كلمة على الأقل)");
  const errAfter = Math.max(0, parseInt($("#r13RevErrAfter")?.value || "0", 10) || 0);
  const errBefore = r13Rev.errors.length;
  const texts = r9Get("ea13_texts", []);
  const t = texts.find((x) => x.id === r13Rev.t.id);
  if (t) { t.revisited = { date: r9Today(), errorsBefore: errBefore, errorsAfter: errAfter }; r9Set("ea13_texts", texts); }
  r12QuizDone("ea13_revisit", errAfter < errBefore ? 2 : 1, 2, 15, "delayed-self-edit");
  $("#r13RevRes").innerHTML = `<div class="accent-box">
  <p>النسخة القديمة: <b>${r13WordCount(r13Rev.t.text)} كلمة</b>، أخطاء اكتشفتها بنفسك: <b>${errBefore}</b></p>
  <p>النسخة الجديدة: <b>${r13WordCount(newText)} كلمة</b>، أخطاء تراها فيها: <b>${errAfter}</b></p>
  <p class="muted">${errAfter < errBefore ? "📈 أخطاء أقل — اكتشافك خطأك بنفسك يثبّته أكثر من تصحيح يصلك جاهزاً." : "لا بأس — المهم أن عينك صارت ترى. كرر بعد أسبوع آخر وستلاحظ الفرق."}</p></div>`;
}
r9Add(2, "📬", "r13-revisit", "نصك بيرجع ليك بعد أسبوع", "مراجعة ذاتية مؤجلة بلا تصحيح جاهز");
EA_ROUTES["r13-revisit"] = renderR13Revisit;

/* ============================================================
   287 — «ادمج الجمل القصيرة»: جملة واحدة ناضجة
   ============================================================ */
const R13_COMBINE = [
  { short: ["The server crashed.", "It happened at night.", "We lost no data."],
    models: ["Although the server crashed at night, we lost no data.", "The server crashed at night, but we lost no data."],
    focus: "الأولى تبدأ بالتنازل (رغم العطل) فتُبرز النجاة؛ الثانية خبر مباشر بلا تركيز خاص.",
    q: { q: "أي نسخة تُبرز أن النتيجة الجيدة هي الخبر الأهم؟", opts: ["Although the server crashed at night, we lost no data.", "The server crashed at night, but we lost no data."], a: 0, why: "Although تدفع العطل للخلفية وتقدّم «لم نفقد بيانات»." } },
  { short: ["The app is free.", "It works offline.", "Students love it."],
    models: ["Students love the app because it is free and works offline.", "The app, which is free and works offline, is loved by students."],
    focus: "الأولى تجيب «لماذا يحبونه؟»؛ الثانية تعرّف بالتطبيق أولاً.",
    q: { q: "أي نسخة تجيب عن سؤال «لماذا يحبه الطلاب؟»", opts: ["The app, which is free and works offline, is loved by students.", "Students love the app because it is free and works offline."], a: 1, why: "because تعطي السبب مباشرة." } },
  { short: ["We tested the update.", "We found two bugs.", "We delayed the release."],
    models: ["After testing the update and finding two bugs, we delayed the release.", "We delayed the release because testing revealed two bugs."],
    focus: "الأولى ترتيب زمني؛ الثانية سبب ونتيجة.",
    q: { q: "أي نسخة تشرح سبب التأجيل لمديرك؟", opts: ["We delayed the release because testing revealed two bugs.", "After testing the update and finding two bugs, we delayed the release."], a: 0, why: "because تربط القرار بسببه صراحة." } },
  { short: ["She studied English daily.", "She improved quickly.", "She got the job."],
    models: ["By studying English daily, she improved quickly and got the job.", "She got the job because daily study improved her English quickly."],
    focus: "الأولى رحلة زمنية؛ الثانية النتيجة أولاً ثم السبب.",
    q: { q: "أي نسخة تبدأ بالنتيجة الأهم؟", opts: ["By studying English daily, she improved quickly and got the job.", "She got the job because daily study improved her English quickly."], a: 1, why: "«حصلت على الوظيفة» في المقدمة." } },
  { short: ["The meeting was long.", "No decision was made.", "Everyone was tired."],
    models: ["The long meeting ended with no decision, leaving everyone tired.", "Although the meeting was long, no decision was made."],
    focus: "الأولى تصف الأثر على الناس؛ الثانية تبرز المفارقة: طويل وبلا قرار.",
    q: { q: "أي نسخة تُبرز المفارقة؟", opts: ["Although the meeting was long, no decision was made.", "The long meeting ended with no decision, leaving everyone tired."], a: 0, why: "Although = رغم طوله، لا قرار." } },
  { short: ["The file is large.", "It uploads slowly.", "Users complain."],
    models: ["Users complain because the large file uploads slowly.", "The large file, uploading slowly, makes users complain."],
    focus: "الأولى شكوى وسببها؛ الثانية الملف نفسه بطل الجملة.",
    q: { q: "أي نسخة تبدأ بشكوى المستخدمين؟", opts: ["The large file, uploading slowly, makes users complain.", "Users complain because the large file uploads slowly."], a: 1, why: "Users complain في المقدمة." } }
];
let r13Comb = null;
function renderR13Combine() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧵 ادمج الجمل القصيرة</h2>
  <p class="muted">ثلاث جمل مقطعة تدمجها أنت بجملة واحدة ناضجة (<span dir="ltr">because / although / which / -ing</span>)، ثم تقارن بنسختين نموذجيتين وتفهم فرق التركيز. هكذا تخرج كتابتك من أسلوب «جملة قصيرة. جملة قصيرة.»</p>
  ${r12Pills("ea13_combine")}
  ${R13_COMBINE.map((c, i) => `<button class="opt" onclick="r13CombStart(${i})"><span dir="ltr">${esc(c.short.join(" "))}</span></button>`).join("")}
  <div id="r13CombBox"></div></div>`;
}
function r13CombHasConnector(t) {
  return /\b(because|although|which|while|after|before|but|so|and|leaving|making|using|working|testing|studying|uploading)\b/i.test(t);
}
function r13CombStart(i) {
  r13Comb = { c: R13_COMBINE[i], answered: -1 };
  const box = $("#r13CombBox"); if (!box) return;
  box.innerHTML = `<div class="word-card">
  <p dir="ltr" style="text-align:left;font-size:1.05em">${r13Comb.c.short.map(esc).join("<br>")}</p>
  <p class="muted">ادمجها في جملة واحدة بأداة ربط:</p>
  <textarea id="r13CombText" dir="ltr" rows="3" style="width:100%;text-align:left" placeholder="Your combined sentence..."></textarea>
  <button class="btn green" onclick="r13CombCheck()">✔️ قارن بالنموذجين</button>
  <div id="r13CombRes"></div></div>`;
  box.scrollIntoView({ behavior: "smooth" });
}
function r13CombCheck() {
  const v = ($("#r13CombText")?.value || "").trim();
  if (r13WordCount(v) < 6) return toast("اكتب جملتك المدمجة أولاً");
  const has = r13CombHasConnector(v);
  const c = r13Comb.c;
  $("#r13CombRes").innerHTML = `<div class="accent-box">
  <p>${has ? "✅ استعملت أداة ربط — جملة واحدة بدل ثلاث." : "⚠️ لا أرى أداة ربط (because / although / which / -ing) — الدمج يحتاج رابطاً يوضح العلاقة."}</p>
  <p class="muted">نسختان نموذجيتان (ليستا الوحيدتين الصحيحتين):</p>
  ${c.models.map((m) => `<p dir="ltr" style="text-align:left">• ${esc(m)} <button class="btn small" onclick="speak('${esc(m.replace(/'/g, ""))}')">🔊</button></p>`).join("")}
  <p>${esc(c.focus)}</p>
  <p><b>${esc(c.q.q)}</b></p>
  ${c.q.opts.map((o, j) => `<button class="opt" onclick="r13CombQuiz(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}
  <div id="r13CombQuizRes"></div></div>`;
  r13Comb.has = has;
}
function r13CombQuiz(j) {
  if (r13Comb.answered >= 0) return;
  r13Comb.answered = j;
  const ok = j === r13Comb.c.q.a;
  $("#r13CombQuizRes").innerHTML = `<div class="accent-box">${ok ? "✅" : "❌"} ${esc(r13Comb.c.q.why)}</div>`;
  r12QuizDone("ea13_combine", (r13Comb.has ? 1 : 0) + (ok ? 1 : 0), 2, 10, "combine");
}
r9Add(2, "🧵", "r13-combine", "ادمج الجمل القصيرة", "من ثلاث جمل مقطعة إلى جملة ناضجة");
EA_ROUTES["r13-combine"] = renderR13Combine;

/* ============================================================
   288 — «ردود المستمع»: mm-hm وright وreally? في وقتها
   ============================================================ */
const R13_LISTENER = [
  { line: "So I moved to a new city last month, and the first week was really hard.", intent: "أكمل، أنا سامعك", opts: ["Mm-hm.", "Really? Why?", "I see, thanks. Bye.", "No."], a: 0, why: "Mm-hm تعني: أكمل، أنا معك — بلا مقاطعة." },
  { line: "Then my laptop broke on the first day of the new job!", intent: "متفاجئ", opts: ["Right.", "Oh no! Really?", "Mm-hm.", "I agree."], a: 1, why: "المفاجأة والتعاطف: Oh no! Really?" },
  { line: "The meeting moved to Thursday at ten, in room B.", intent: "فهمت وسجّلت المعلومة", opts: ["Really?", "Mm-hm?", "Right, Thursday at ten, room B.", "Wow!"], a: 2, why: "Right + إعادة المعلومة تؤكد الفهم والتسجيل." },
  { line: "I think we should test with real users before we launch.", intent: "موافق", opts: ["Exactly. I agree.", "Mm-hm.", "Sorry?", "Really?"], a: 0, why: "الموافقة الصريحة: Exactly / I agree." },
  { line: "We need to refactor the auth middleware before the migration.", intent: "ما فهمت — بصراحة", opts: ["I see, I see.", "Right, right.", "Sorry, I didn't follow that. Could you explain it more simply?", "Mm-hm, great."], a: 2, why: "لا تقل I see وأنت ما فهمت — اطلب توضيحاً بصراحة، هذا احتراف لا ضعف." },
  { line: "And guess what? We won the contract!", intent: "متفاجئ وسعيد له", opts: ["Mm-hm.", "That's amazing! Congratulations!", "Right.", "I see."], a: 1, why: "الخبر السعيد يحتاج تفاعلاً حقيقياً لا Mm-hm باردة." },
  { line: "First you open the file, then you press the green button...", intent: "أكمل، أنا سامعك", opts: ["Really?", "Okay, mm-hm.", "Exactly!", "Oh no!"], a: 1, why: "أثناء الشرح: Okay / Mm-hm تعني واصل." },
  { line: "The problem is not the code. The problem is we have no time.", intent: "موافق بقوة", opts: ["Mm-hm.", "Sorry?", "That's exactly right.", "Really?"], a: 2, why: "That's exactly right = هذا بالضبط ما أراه." }
];
let r13List = null;
function renderR13Listener() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👂 ردود المستمع</h2>
  <p class="muted">السكوت التام أثناء كلام الطرف الآخر يجعلك تبدو غير مهتم أو غير فاهم في مكالمات الشغل. هذه الكلمات الصغيرة نصف المحادثة. اسمع الجملة واختر الرد المناسب لنيتك.</p>
  ${r12Pills("ea13_listener")}<div id="r13ListBox"></div></div>`;
  r13List = r13Quiz("ea13_listener", r9Shuffle(R13_LISTENER),
    (it, st) => `<div class="word-card"><p class="muted">قال لك: <button class="btn small" onclick="speak('${esc(it.line.replace(/'/g, ""))}')">🔊 اسمع</button></p>
    <p dir="ltr" style="text-align:left">“${esc(it.line)}”</p>
    <p>نيتك: <b>${esc(it.intent)}</b> — ماذا تقول؟</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13ListAnswer")}</div>`, 10, "backchannel");
  r13List.restartFn = "renderR13Listener"; r13List.nextFn = "r13ListNext";
  r13ListShow();
}
function r13ListShow() { const box = $("#r13ListBox"); if (box && r13List) box.innerHTML = r13QuizHTML(r13List, ""); }
function r13ListAnswer(j) {
  r13Answer(r13List, j, r13ListShow);
  speak(r13List.items[r13List.i].opts[r13List.items[r13List.i].a]);
}
function r13ListNext() { r13Next(r13List, r13ListShow); }
r9Add(1, "👂", "r13-listener", "ردود المستمع", "mm-hm وright وreally? في وقتها");
EA_ROUTES["r13-listener"] = renderR13Listener;

/* ============================================================
   289 — «سمِّ الكود بالإنجليزي»: أسماء متغيرات ودوال
   ============================================================ */
const R13_NAMING = [
  { ar: "عدد المستخدمين النشطين", kind: "متغير (اسم)", accept: ["activeusercount", "activeuserscount", "numberofactiveusers", "activeusers"], model: "activeUserCount", why: "المتغير اسم، وترتيب الإنجليزي: صفة + اسم + count." },
  { ar: "تحقق هل انتهت الجلسة", kind: "دالة سؤال (نعم/لا)", accept: ["issessionexpired", "hassessionexpired", "checksessionexpired"], model: "isSessionExpired", why: "دالة السؤال تبدأ بـ is/has/can." },
  { ar: "قائمة القنوات", kind: "متغير (اسم)", accept: ["channellist", "channels"], model: "channelList", why: "ترتيب الإنجليزي لا العربي: channelList لا listChannel." },
  { ar: "احسب السعر الكلي", kind: "دالة (فعل)", accept: ["calculatetotalprice", "gettotalprice", "computetotalprice"], model: "calculateTotalPrice", why: "الدالة فعل في أولها: calculate/get/compute." },
  { ar: "هل المستخدم مسجّل دخوله؟", kind: "دالة سؤال (نعم/لا)", accept: ["isuserloggedin", "isloggedin", "hasuserloggedin"], model: "isUserLoggedIn", why: "سؤال نعم/لا يبدأ بـ is." },
  { ar: "تاريخ آخر تسجيل دخول", kind: "متغير (اسم)", accept: ["lastlogindate", "lastloginat", "lastlogintime"], model: "lastLoginDate", why: "last + login + date — من العام للخاص." },
  { ar: "أرسل بريد الترحيب", kind: "دالة (فعل)", accept: ["sendwelcomeemail", "sendwelcomemail"], model: "sendWelcomeEmail", why: "فعل + مفعول: send + welcomeEmail." },
  { ar: "الحد الأقصى لعدد المحاولات", kind: "ثابت (اسم)", accept: ["maxattempts", "maxretries", "maxnumberofattempts", "maximumattempts"], model: "maxAttempts", why: "max اختصار مفهوم عالمياً للحد الأقصى." },
  { ar: "هل يمكن للمستخدم الحذف؟", kind: "دالة سؤال (نعم/لا)", accept: ["canuserdelete", "candelete", "usercandelete"], model: "canUserDelete", why: "القدرة/الإذن تبدأ بـ can." },
  { ar: "اسم المنتج المختار", kind: "متغير (اسم)", accept: ["selectedproductname", "chosenproductname"], model: "selectedProductName", why: "صفة + اسم + name." }
];
let r13Name = null;
function r13NameNorm(s) { return String(s || "").replace(/[^a-zA-Z]/g, "").toLowerCase(); }
function r13NameCheck(input, item) {
  const n = r13NameNorm(input);
  const ok = item.accept.includes(n);
  const issues = [];
  if (/[\s_-]/.test(String(input || "").trim())) issues.push("في JavaScript الاسم camelCase بلا مسافات أو شرطات");
  if (/^[A-Z]/.test(String(input || "").trim())) issues.push("يبدأ بحرف صغير (الحرف الكبير للكلاسات)");
  return { ok: ok, issues: issues };
}
function renderR13Naming() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🏷️ سمِّ الكود بالإنجليزي</h2>
  <p class="muted">التسمية هي الإنجليزي الذي يكتبه المهندس كل ساعة. القواعد: الدالة <b>فعل</b>، المتغير <b>اسم</b>، سؤال نعم/لا يبدأ بـ <span dir="ltr">is/has/can</span>، وترتيب الكلمات إنجليزي لا عربي (<span dir="ltr">channelList</span> لا <span dir="ltr">listChannel</span>).</p>
  ${r12Pills("ea13_naming")}<div id="r13NameBox"></div></div>`;
  r13Name = { items: r9Shuffle(R13_NAMING), i: 0, got: 0, done: false };
  r13NameShow();
}
function r13NameShow(msg) {
  const box = $("#r13NameBox"); if (!box || !r13Name) return;
  if (r13Name.i >= r13Name.items.length) {
    if (!r13Name.saved) { r13Name.saved = true; r12QuizDone("ea13_naming", r13Name.got, r13Name.items.length, 15, "naming"); }
    box.innerHTML = `<div class="accent-box" style="text-align:center"><div class="big">🏷️🎉</div>
    <p>سمّيت <b>${r13Name.got}/${r13Name.items.length}</b> أسماء يفهمها أي مهندس.</p>
    <button class="btn green" onclick="renderR13Naming()">🔁 جولة أخرى</button></div>`;
    return;
  }
  const it = r13Name.items[r13Name.i];
  box.innerHTML = `<p><span class="pill">${r13Name.i + 1}/${r13Name.items.length}</span> <span class="pill">✅ ${r13Name.got}</span></p>
  ${msg ? `<div class="accent-box">${msg}</div>` : ""}
  <div class="word-card"><p>سمِّ: <b>${esc(it.ar)}</b> <span class="pill">${esc(it.kind)}</span></p>
  <input id="r13NameIn" dir="ltr" style="width:100%;text-align:left" placeholder="camelCaseName" autocomplete="off">
  <button class="btn green" onclick="r13NameSubmit()">✔️ تحقق</button></div>`;
  const inp = $("#r13NameIn"); if (inp) inp.focus();
}
function r13NameSubmit() {
  const it = r13Name.items[r13Name.i];
  const v = ($("#r13NameIn")?.value || "").trim();
  if (!v) return toast("اكتب الاسم أولاً");
  const r = r13NameCheck(v, it);
  if (r.ok) r13Name.got++;
  r13Name.i++;
  r13NameShow(`${r.ok ? "✅ اسم يفهمه أي مهندس!" : "❌ النموذج: <b dir=\"ltr\">" + esc(it.model) + "</b>"}<p class="muted">${esc(it.why)}${r.issues.length ? "<br>⚠️ " + esc(r.issues.join("؛ ")) : ""}</p>`);
}
r9Add(2, "🏷️", "r13-naming", "سمِّ الكود بالإنجليزي", "أسماء متغيرات ودوال واضحة");
EA_ROUTES["r13-naming"] = renderR13Naming;

/* ============================================================
   290 — «هجّيها بصوتك»: اسمك وإيميلك حرفاً حرفاً
   ============================================================ */
const R13_NATO = { A: "Alfa", B: "Bravo", C: "Charlie", D: "Delta", E: "Echo", F: "Foxtrot", G: "Golf", H: "Hotel", I: "India", J: "Juliett", K: "Kilo", L: "Lima", M: "Mike", N: "November", O: "Oscar", P: "Papa", Q: "Quebec", R: "Romeo", S: "Sierra", T: "Tango", U: "Uniform", V: "Victor", W: "Whiskey", X: "X-ray", Y: "Yankee", Z: "Zulu" };
const R13_SYMBOLS = { "@": "at", ".": "dot", "_": "underscore", "-": "dash", "/": "slash" };
function r13SpellOut(s) {
  return String(s || "").split("").map((ch) => {
    if (/[a-zA-Z]/.test(ch)) return ch.toUpperCase() + " as in " + R13_NATO[ch.toUpperCase()];
    if (R13_SYMBOLS[ch]) return R13_SYMBOLS[ch];
    if (/[0-9]/.test(ch)) return ch;
    return "";
  }).filter(Boolean).join(", ");
}
const R13_SPELL_WORDS = ["awab", "khartoum", "bravo", "delta", "mike", "papa", "hotel", "sudan", "prime", "engineer"];
let r13Spell = null;
function renderR13Spell() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔤 هجّيها بصوتك</h2>
  <p class="muted">في مكالمة دعم أو مقابلة، حرف واحد غلط في إيميلك يعني الرسالة ما تصلك أصلاً. حروف <span dir="ltr">B/D/P</span> و<span dir="ltr">M/N</span> تتلخبط بالسمع — نظام التهجئة الصوتية يحلها: <span dir="ltr">A as in Alfa, B as in Bravo…</span></p>
  ${r12Pills("ea13_spell")}
  <div class="word-card"><h3>🗣️ هجِّ اسمك أو إيميلك</h3>
  <input id="r13SpellIn" dir="ltr" style="width:100%;text-align:left" placeholder="awab.m265@gmail.com">
  <button class="btn green" onclick="r13SpellMine()">أرني التهجئة</button>
  <div id="r13SpellMineRes"></div></div>
  <div class="word-card"><h3>👂 تمرين عكسي: اسمع التهجئة واكتب الكلمة</h3>
  <div id="r13SpellBox"></div></div>
  <div class="word-card"><h3>📋 جدول التهجئة</h3>
  <p dir="ltr" style="text-align:left;line-height:1.9">${Object.keys(R13_NATO).map((k) => `<b>${k}</b> ${esc(R13_NATO[k])}`).join(" · ")}</p>
  <p class="muted">رموز الإيميل: <span dir="ltr">@ at · . dot · _ underscore · - dash</span> — والأرقام تُقال رقماً رقماً: <span dir="ltr">265 = two six five</span>.</p></div></div>`;
  r13Spell = { items: r9Shuffle(R13_SPELL_WORDS).slice(0, 6), i: 0, got: 0 };
  r13SpellShow();
}
function r13SpellMine() {
  const v = ($("#r13SpellIn")?.value || "").trim();
  if (!v) return toast("اكتب اسمك أو إيميلك أولاً");
  const out = r13SpellOut(v);
  $("#r13SpellMineRes").innerHTML = `<div class="accent-box"><p dir="ltr" style="text-align:left">${esc(out)}</p>
  <button class="btn" onclick="speak('${esc(out.replace(/'/g, ""))}')">🔊 اسمعها</button>
  <p class="muted">وفي نهاية المكالمة اطلب التأكد: <span dir="ltr">“Could you read it back to me, please?”</span></p></div>`;
}
function r13SpellShow(msg) {
  const box = $("#r13SpellBox"); if (!box || !r13Spell) return;
  if (r13Spell.i >= r13Spell.items.length) {
    if (!r13Spell.saved) { r13Spell.saved = true; r12QuizDone("ea13_spell", r13Spell.got, r13Spell.items.length, 10, "spelling-aloud"); }
    box.innerHTML = `<div class="accent-box" style="text-align:center">🎉 كتبت <b>${r13Spell.got}/${r13Spell.items.length}</b> كلمات صحيحة من التهجئة.
    <br><button class="btn green" onclick="renderR13Spell()">🔁 جولة أخرى</button></div>`;
    return;
  }
  box.innerHTML = `${msg ? `<div class="accent-box">${msg}</div>` : ""}
  <p><span class="pill">${r13Spell.i + 1}/${r13Spell.items.length}</span> <span class="pill">✅ ${r13Spell.got}</span></p>
  <button class="btn green" onclick="speak(r13SpellOut(r13Spell.items[r13Spell.i]))">🔊 اسمع التهجئة</button>
  <input id="r13SpellAns" dir="ltr" style="width:100%;text-align:left;margin-top:8px" placeholder="Write the word..." autocomplete="off">
  <button class="btn" onclick="r13SpellSubmit()">✔️ تحقق</button>`;
}
function r13SpellSubmit() {
  const v = ($("#r13SpellAns")?.value || "").trim().toLowerCase();
  const target = r13Spell.items[r13Spell.i];
  const ok = v === target;
  if (ok) r13Spell.got++;
  r13Spell.i++;
  r13SpellShow(ok ? `✅ <b dir="ltr">${esc(target)}</b> — سمعتها صح!` : `❌ الكلمة: <b dir="ltr">${esc(target)}</b> (${esc(r13SpellOut(target))})`);
}
r9Add(1, "🔤", "r13-spell", "هجّيها بصوتك", "اسمك وإيميلك حرفاً حرفاً بلا لخبطة");
EA_ROUTES["r13-spell"] = renderR13Spell;

/* ============================================================
   291 — «a ولا the ولا ولا شيء؟»: شجرة قرار أدوات التعريف
   ============================================================ */
const R13_ARTICLES = [
  { q: "I am ___ engineer.", opts: ["a", "an", "the", "— (لا شيء)"], a: 1, why: "مهنة مفردة معدودة تبدأ بصوت متحرك → an. لا تقل I am engineer." },
  { q: "___ life is hard sometimes.", opts: ["A", "The", "— (لا شيء)", "An"], a: 2, why: "الحياة عموماً بلا أداة. The life is hard خطأ عربي شهير." },
  { q: "Please close ___ door.", opts: ["a", "the", "— (لا شيء)", "an"], a: 1, why: "باب معروف للطرفين في الغرفة → the." },
  { q: "I need ___ new laptop for work.", opts: ["the", "an", "a", "— (لا شيء)"], a: 2, why: "أي لابتوب جديد، أول ذكر → a." },
  { q: "She plays ___ football every Friday.", opts: ["the", "a", "— (لا شيء)", "an"], a: 2, why: "الرياضات بلا أداة: play football." },
  { q: "___ sun rises in the east.", opts: ["A", "The", "— (لا شيء)", "An"], a: 1, why: "شيء وحيد في الكون → the sun." },
  { q: "He gave me ___ useful advice.", opts: ["a", "an", "the", "— (لا شيء)"], a: 3, why: "advice اسم لا يُعدّ — بلا a. قل some advice." },
  { q: "We stayed at ___ hotel near the airport. The hotel was quiet.", opts: ["the", "a", "— (لا شيء)", "an"], a: 1, why: "أول ذكر للفندق → a، ثم the في الجملة الثانية." },
  { q: "I usually go to ___ work by bus.", opts: ["the", "a", "— (لا شيء)", "an"], a: 2, why: "go to work تعبير ثابت بلا أداة." },
  { q: "___ information you sent was very helpful.", opts: ["A", "An", "The", "— (لا شيء)"], a: 2, why: "معلومة محددة أرسلتها أنت → the." },
  { q: "It takes ___ hour to reach the office.", opts: ["a", "an", "the", "— (لا شيء)"], a: 1, why: "hour تبدأ بصوت متحرك (الـh صامتة) → an." },
  { q: "___ engineers solve problems every day.", opts: ["The", "A", "— (لا شيء)", "An"], a: 2, why: "المهندسون عموماً (جمع عام) بلا أداة." }
];
let r13Art = null;
function renderR13Articles() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌳 a ولا the ولا ولا شيء؟</h2>
  <p class="muted">العربي عنده «ال» فقط وبلا أداة نكرة، فهذه نقطة ضعف في كل جملة تقريباً. شجرة القرار سؤالان: <b>1)</b> هل الاسم مفرد معدود؟ <b>2)</b> هل الطرفان يعرفان أي واحد بالضبط؟</p>
  <div class="accent-box">مفرد معدود + غير معروف → <b dir="ltr">a/an</b> · معروف للطرفين أو وحيد → <b dir="ltr">the</b> · عام/جمع/لا يُعدّ → <b>بلا أداة</b></div>
  ${r12Pills("ea13_articles")}<div id="r13ArtBox"></div></div>`;
  r13Art = r13Quiz("ea13_articles", r9Shuffle(R13_ARTICLES),
    (it, st) => `<div class="word-card"><p dir="ltr" style="text-align:left;font-size:1.15em">${esc(it.q)}</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13ArtAnswer")}</div>`, 10, "articles");
  r13Art.restartFn = "renderR13Articles"; r13Art.nextFn = "r13ArtNext";
  r13ArtShow();
}
function r13ArtShow() { const box = $("#r13ArtBox"); if (box && r13Art) box.innerHTML = r13QuizHTML(r13Art, ""); }
function r13ArtAnswer(j) { r13Answer(r13Art, j, r13ArtShow); }
function r13ArtNext() { r13Next(r13Art, r13ArtShow); }
r9Add(3, "🌳", "r13-articles", "a ولا the ولا ولا شيء؟", "شجرة قرار أدوات التعريف للعربي");
EA_ROUTES["r13-articles"] = renderR13Articles;

/* ============================================================
   292 — «في» العربية ما هي in دايماً: حزم حروف الجر
   ============================================================ */
const R13_PREPS = [
  { q: "The meeting is ___ Monday.", opts: ["in", "on", "at", "from"], a: 1, why: "الأيام تأخذ on: on Monday. لا تقل in Monday." },
  { q: "We start work ___ 7 o'clock.", opts: ["on", "in", "at", "to"], a: 2, why: "الساعة المحددة تأخذ at: at 7." },
  { q: "The course begins ___ March.", opts: ["at", "on", "in", "by"], a: 2, why: "الشهور والسنوات تأخذ in: in March." },
  { q: "Success depends ___ daily practice.", opts: ["from", "on", "in", "at"], a: 1, why: "حزمة ثابتة: depend on. لا تقل depend from." },
  { q: "She is responsible ___ the design team.", opts: ["about", "for", "from", "with"], a: 1, why: "حزمة: responsible for." },
  { q: "We arrived ___ Khartoum at night.", opts: ["to", "at", "in", "on"], a: 2, why: "مدينة كبيرة → arrive in. لا تقل arrive to." },
  { q: "He arrived ___ the office early.", opts: ["in", "to", "at", "on"], a: 2, why: "مكان محدد صغير → arrive at." },
  { q: "I am good ___ solving problems.", opts: ["in", "at", "on", "for"], a: 1, why: "حزمة: good at + فعل ing." },
  { q: "This app is different ___ the others.", opts: ["than", "from", "with", "about"], a: 1, why: "حزمة: different from." },
  { q: "Please send the file ___ Friday.", opts: ["until", "by", "in", "on"], a: 1, why: "by Friday = قبل/بحلول الجمعة (موعد أخير)." },
  { q: "She has worked here ___ 2020.", opts: ["for", "from", "since", "at"], a: 2, why: "نقطة بداية → since 2020." },
  { q: "I am interested ___ cloud computing.", opts: ["about", "in", "on", "for"], a: 1, why: "حزمة: interested in." }
];
let r13Prep = null;
function renderR13Preps() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 «في» العربية ما هي in دايماً</h2>
  <p class="muted">«في» الواحدة عندنا تقابل <span dir="ltr">in / on / at</span> عندهم، فتحدث الاستبدالات الخاطئة. الحل: احفظ <b>الحزمة</b> كوحدة واحدة: <span dir="ltr">at 7 · on Monday · in March · depend on · responsible for</span>.</p>
  ${r12Pills("ea13_preps")}<div id="r13PrepBox"></div></div>`;
  r13Prep = r13Quiz("ea13_preps", r9Shuffle(R13_PREPS),
    (it, st) => `<div class="word-card"><p dir="ltr" style="text-align:left;font-size:1.15em">${esc(it.q)}</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13PrepAnswer")}</div>`, 10, "prepositions");
  r13Prep.restartFn = "renderR13Preps"; r13Prep.nextFn = "r13PrepNext";
  r13PrepShow();
}
function r13PrepShow() { const box = $("#r13PrepBox"); if (box && r13Prep) box.innerHTML = r13QuizHTML(r13Prep, ""); }
function r13PrepAnswer(j) { r13Answer(r13Prep, j, r13PrepShow); }
function r13PrepNext() { r13Next(r13Prep, r13PrepShow); }
r9Add(3, "🧩", "r13-preps", "حزم حروف الجر", "«في» ما هي in دايماً");
EA_ROUTES["r13-preps"] = renderR13Preps;

/* ============================================================
   293 — «ماكينة السؤال»: اقلب المساعد قبل ما تتكلم
   ============================================================ */
const R13_QUESTIONS = [
  { stmt: "You work in Khartoum.", q: "Where do you work?", opts: ["Where you work?", "Where do you work?", "Where does you work?", "Where are you work?"], a: 1, why: "كلمة سؤال + do + فاعل + فعل أساسي." },
  { stmt: "She speaks English well.", q: "How well does she speak English?", opts: ["How well she speaks English?", "How well does she speak English?", "How well does she speaks English?", "How well is she speak English?"], a: 1, why: "مع does يفقد الفعل s: speak لا speaks." },
  { stmt: "They finished the project yesterday.", q: "When did they finish the project?", opts: ["When they finished the project?", "When did they finished the project?", "When did they finish the project?", "When do they finished the project?"], a: 2, why: "did تحمل الماضي، والفعل يرجع أساسياً: finish." },
  { stmt: "He is a manager.", q: "What is his job?", opts: ["What his job is?", "What is his job?", "What does his job?", "What is he job?"], a: 1, why: "مع is نقلبها قبل الفاعل، بلا do." },
  { stmt: "You need help with the report.", q: "Do you need help with the report?", opts: ["Need you help with the report?", "Do you need help with the report?", "Are you need help with the report?", "You need help with the report?"], a: 1, why: "سؤال نعم/لا يبدأ بالمساعد do." },
  { stmt: "She bought a new phone.", q: "What did she buy?", opts: ["What she bought?", "What did she bought?", "What did she buy?", "What does she bought?"], a: 2, why: "did + فعل أساسي buy، لا bought." },
  { stmt: "They can start on Sunday.", q: "When can they start?", opts: ["When they can start?", "When can they start?", "When do they can start?", "When can they starts?"], a: 1, why: "can مساعد ينقلب قبل الفاعل، بلا do إضافية." },
  { stmt: "He works from home.", q: "Where does he work from?", opts: ["Where he works from?", "Where does he works from?", "Where does he work from?", "Where is he work from?"], a: 2, why: "does + work بلا s." },
  { stmt: "You were late yesterday.", q: "Why were you late yesterday?", opts: ["Why you were late yesterday?", "Why were you late yesterday?", "Why did you were late yesterday?", "Why are you late yesterday?"], a: 1, why: "were تنقلب قبل you، والماضي يبقى في were." },
  { stmt: "She will send the email tonight.", q: "When will she send the email?", opts: ["When she will send the email?", "When will she send the email?", "When does she will send the email?", "When will she sends the email?"], a: 1, why: "will قبل الفاعل، والفعل أساسي." }
];
let r13Q = null;
function renderR13Questions() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>❓ ماكينة السؤال</h2>
  <p class="muted">السؤال الصحيح نصف أي محادثة شغل، وخطأه يبان من أول ثانية. ثلاث خطوات ظاهرة: <b>كلمة سؤال + مساعد + فاعل</b>، والفعل يرجع أساسياً (<span dir="ltr">does she speak</span> لا <span dir="ltr">speaks</span>). حوّل كل جملة خبرية إلى سؤال.</p>
  ${r12Pills("ea13_questions")}<div id="r13QBox"></div></div>`;
  r13Q = r13Quiz("ea13_questions", r9Shuffle(R13_QUESTIONS),
    (it, st) => `<div class="word-card"><p class="muted">الجملة: <b dir="ltr">${esc(it.stmt)}</b></p>
    <p>ما السؤال الصحيح عنها؟</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13QAnswer")}
    ${st.answered >= 0 ? `<button class="btn" onclick="speak('${esc(it.q.replace(/'/g, ""))}')">🔊 اسمع السؤال</button>
    <button class="btn green" onclick="r13QRec()">🎙️ قله بصوتك</button><div id="r13QRecBox"></div>` : ""}</div>`, 10, "questions");
  r13Q.restartFn = "renderR13Questions"; r13Q.nextFn = "r13QNext";
  r13QShow();
}
function r13QShow() { const box = $("#r13QBox"); if (box && r13Q) box.innerHTML = r13QuizHTML(r13Q, ""); }
function r13QAnswer(j) { r13Answer(r13Q, j, r13QShow); }
function r13QNext() { r13Next(r13Q, r13QShow); }
async function r13QRec() {
  const box = $("#r13QRecBox"); if (!box) return;
  box.innerHTML = `<p class="muted">🎙️ يسجّل… قل السؤال ثم أوقف.</p><button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button>`;
  try {
    const r = await r11Record(15);
    box.innerHTML = `<audio controls src="${URL.createObjectURL(r.blob)}" style="width:100%"></audio>
    <p class="muted">قارن صوتك بالنموذج 🔊 — هل سمعت المساعد قبل الفاعل؟</p>`;
  } catch (e) { box.innerHTML = `<p class="muted">🎙️ التسجيل غير متاح هنا — قل السؤال بصوت عالٍ ثلاث مرات.</p>`; }
}
r9Add(1, "❓", "r13-questions", "ماكينة السؤال", "اقلب المساعد قبل ما تتكلم");
EA_ROUTES["r13-questions"] = renderR13Questions;

/* ============================================================
   294 — «API ما هي آبي»: نطق اختصارات المهندس
   ============================================================ */
const R13_ACRONYMS = [
  { term: "API", say: "A-P-I", ar: "تُهجّى حرفاً حرفاً", sentence: "The API is ready for testing.", opts: ["آبي (كلمة واحدة)", "A-P-I (حرفاً حرفاً)", "أبي"], a: 1, why: "API تُهجّى: A-P-I. لا تقل «آبي» في اجتماع." },
  { term: "URL", say: "U-R-L", ar: "تُهجّى حرفاً حرفاً", sentence: "Please send me the URL of the page.", opts: ["أورل", "U-R-L (حرفاً حرفاً)", "يورل"], a: 1, why: "URL تُهجّى حرفاً حرفاً." },
  { term: "JSON", say: "JAY-son", ar: "تُنطق كلمة: جايسن", sentence: "The server returns JSON data.", opts: ["J-S-O-N حرفاً حرفاً", "جايسن (كلمة)", "جسون"], a: 1, why: "JSON كلمة واحدة: JAY-son." },
  { term: "cache", say: "cash", ar: "تُنطق مثل cash (نقود)", sentence: "Clear the cache and try again.", opts: ["كاتشي", "كاش (مثل cash)", "كاكي"], a: 1, why: "cache = cash في النطق تماماً." },
  { term: "nginx", say: "engine-X", ar: "تُنطق: إنجن-إكس", sentence: "We run the site on nginx.", opts: ["نجينكس", "engine-X", "نغينكس"], a: 1, why: "nginx تُنطق engine-X." },
  { term: "SQL", say: "S-Q-L or sequel", ar: "نطقان مقبولان: S-Q-L أو سيكويل", sentence: "Write an SQL query for this report.", opts: ["سكول فقط، والباقي خطأ", "S-Q-L أو sequel — كلاهما مقبول", "إسكل"], a: 1, why: "SQL لها نطقان مقبولان عالمياً." },
  { term: "HTML", say: "H-T-M-L", ar: "تُهجّى حرفاً حرفاً", sentence: "This page is pure HTML.", opts: ["هتمل", "H-T-M-L (حرفاً حرفاً)", "هيتمل"], a: 1, why: "HTML تُهجّى حرفاً حرفاً." },
  { term: "Wi-Fi", say: "WHY-fy", ar: "تُنطق: واي-فاي", sentence: "The Wi-Fi in the office is slow today.", opts: ["ويفي", "WHY-fy (واي-فاي)", "وافي"], a: 1, why: "Wi-Fi = WHY-fy." },
  { term: "data", say: "DAY-ta or DAH-ta", ar: "نطقان مقبولان: دايتا أو داتا", sentence: "The data shows a clear pattern.", opts: ["دايتا أو داتا — كلاهما مقبول", "داتا فقط", "ديتا فقط"], a: 0, why: "data بنطقين مقبولين في الإنجليزية العالمية." },
  { term: "GIF", say: "gif (hard g) or jif", ar: "نطقان شائعان، والأشهر بقاف صلبة", sentence: "Send me that GIF again.", opts: ["جيف فقط وبلا نقاش", "gif بقاف صلبة أو jif — كلاهما شائع", "غيف"], a: 1, why: "GIF نطقها محل جدل عالمي — كلاهما مفهوم." }
];
let r13Acr = null;
function renderR13Acronyms() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🗣️ API ما هي آبي</h2>
  <p class="muted">ممكن تعرف المصطلح كتابةً وتتردد تقوله في اجتماع. بعض الاختصارات تُهجّى حرفاً حرفاً، وبعضها كلمة واحدة، وبعضها له نطقان مقبولان. اختر النطق، اسمعه في جملة اجتماع، وسجّله.</p>
  ${r12Pills("ea13_acronyms")}<div id="r13AcrBox"></div></div>`;
  r13Acr = r13Quiz("ea13_acronyms", r9Shuffle(R13_ACRONYMS),
    (it, st) => `<div class="word-card"><p style="font-size:1.4em"><b dir="ltr">${esc(it.term)}</b></p>
    <p>كيف تنطقها في اجتماع؟</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13AcrAnswer")}
    ${st.answered >= 0 ? `<div class="accent-box"><p dir="ltr" style="text-align:left">“${esc(it.sentence)}”</p>
    <button class="btn" onclick="speak('${esc(it.sentence.replace(/'/g, ""))}')">🔊 اسمع الجملة</button>
    <button class="btn green" onclick="r13AcrRec()">🎙️ سجّلها بصوتك</button><div id="r13AcrRecBox"></div></div>` : ""}</div>`, 10, "acronyms");
  r13Acr.restartFn = "renderR13Acronyms"; r13Acr.nextFn = "r13AcrNext";
  r13AcrShow();
}
function r13AcrShow() { const box = $("#r13AcrBox"); if (box && r13Acr) box.innerHTML = r13QuizHTML(r13Acr, ""); }
function r13AcrAnswer(j) { r13Answer(r13Acr, j, r13AcrShow); }
function r13AcrNext() { r13Next(r13Acr, r13AcrShow); }
async function r13AcrRec() {
  const box = $("#r13AcrRecBox"); if (!box) return;
  box.innerHTML = `<p class="muted">🎙️ يسجّل… قل الجملة ثم أوقف.</p><button class="btn" onclick="r11StopRec()">⏹️ إيقاف</button>`;
  try {
    const r = await r11Record(15);
    box.innerHTML = `<audio controls src="${URL.createObjectURL(r.blob)}" style="width:100%"></audio>
    <p class="muted">قارن بصوت النموذج 🔊 — النطق الواثق يفرق في المقابلة.</p>`;
  } catch (e) { box.innerHTML = `<p class="muted">🎙️ التسجيل غير متاح هنا — قل الجملة بصوت عالٍ.</p>`; }
}
r9Add(1, "🗣️", "r13-acronyms", "API ما هي آبي", "نطق اختصارات المهندس بثقة");
EA_ROUTES["r13-acronyms"] = renderR13Acronyms;

/* ============================================================
   295 — «لو وقع، أعمل شنو؟»: if لتشخيص الأعطال
   ============================================================ */
const R13_CONDITIONALS = [
  { sit: "الخادم قد يقع الليلة، وأنت تعطي تعليمات للفريق المناوب.", kind: "حقيقي محتمل", opts: ["If it fails, check the logs first.", "If it failed, we would check the logs.", "If it had failed, we would have checked the logs.", "If it will fail, check the logs."], a: 0, why: "شرط حقيقي: if + حاضر، والنتيجة أمر. لا will بعد if." },
  { sit: "تتخيل: لو كان عندنا وقت أكثر، لأضفنا ميزات.", kind: "متخيَّل الآن", opts: ["If we have more time, we add features.", "If we had more time, we would add features.", "If we had had more time, we would have added features.", "If we will have more time, we would add features."], a: 1, why: "تخيّل غير واقع الآن: if + ماضٍ، وwould + فعل أساسي." },
  { sit: "العطل حدث أمس، وتقول: لو اختبرنا مبكراً لاكتشفناه.", kind: "فات وانتهى", opts: ["If we test earlier, we catch it.", "If we tested earlier, we would catch it.", "If we had tested earlier, we would have caught it.", "If we will test earlier, we would catch it."], a: 2, why: "ماضٍ فات: if + had + تصريف ثالث، وwould have + تصريف ثالث." },
  { sit: "تعليمات دعم: إذا لم يعمل الزر، حدّث الصفحة.", kind: "حقيقي محتمل", opts: ["If the button doesn't work, refresh the page.", "If the button didn't work, you would refresh the page.", "If the button hadn't worked, you would have refreshed.", "If the button won't work, refresh the page."], a: 0, why: "تعليمات حقيقية: if + حاضر منفي، ثم أمر." },
  { sit: "تتخيل نفسك مديراً: لو كنت مديراً لقللت الاجتماعات.", kind: "متخيَّل الآن", opts: ["If I am the manager, I reduce meetings.", "If I were the manager, I would reduce meetings.", "If I had been the manager, I would have reduced meetings.", "If I will be the manager, I would reduce meetings."], a: 1, why: "تخيّل: were مع كل الضمائر + would." },
  { sit: "أرسلت الإيميل للشخص الخطأ أمس: لو راجعت العنوان لما حدث.", kind: "فات وانتهى", opts: ["If I check the address, it doesn't happen.", "If I checked the address, it wouldn't happen.", "If I had checked the address, it wouldn't have happened.", "If I will check the address, it wouldn't happen."], a: 2, why: "ندم على ماضٍ فات: had + تصريف ثالث." },
  { sit: "خطة الغد: إذا نجح الاختبار، ننشر التحديث.", kind: "حقيقي محتمل", opts: ["If the test passes, we will publish the update.", "If the test passed, we would publish the update.", "If the test had passed, we would have published.", "If the test will pass, we publish the update."], a: 0, why: "مستقبل حقيقي: if + حاضر، والنتيجة will — بلا will بعد if نفسها." },
  { sit: "تتخيل فريقاً أكبر: لو كان فريقنا أكبر، لأنهينا أسرع.", kind: "متخيَّل الآن", opts: ["If our team is bigger, we finish faster.", "If our team were bigger, we would finish faster.", "If our team had been bigger, we would have finished faster.", "If our team will be bigger, we would finish faster."], a: 1, why: "واقع الفريق الآن أصغر — تخيّل: were + would." }
];
let r13Cond = null;
function renderR13Conditionals() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🛠️ لو وقع، أعمل شنو؟</h2>
  <p class="muted">لغة التفكير بصوت عالٍ أثناء المشكلة. أولاً قرّر: الشرط <b>حقيقي محتمل</b>، أم <b>متخيَّل</b>، أم <b>فات وانتهى</b>؟ ثم ابنِ الجملة — وتذكّر: لا <span dir="ltr">will</span> بعد <span dir="ltr">if</span>.</p>
  <div class="accent-box" dir="ltr" style="text-align:left">Real: If it <b>fails</b>, check the logs.<br>Imagined: If we <b>had</b> time, we <b>would</b> add it.<br>Past: If we <b>had tested</b>, we <b>would have caught</b> it.</div>
  ${r12Pills("ea13_conditionals")}<div id="r13CondBox"></div></div>`;
  r13Cond = r13Quiz("ea13_conditionals", r9Shuffle(R13_CONDITIONALS),
    (it, st) => `<div class="word-card"><p>${esc(it.sit)}</p>
    <p class="muted">نوع الشرط: <b>${esc(it.kind)}</b> — أي جملة تبنيه صح؟</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13CondAnswer")}
    ${st.answered >= 0 ? `<button class="btn" onclick="speak('${esc(it.opts[it.a].replace(/'/g, ""))}')">🔊 اسمعها وكررها</button>` : ""}</div>`, 10, "conditionals");
  r13Cond.restartFn = "renderR13Conditionals"; r13Cond.nextFn = "r13CondNext";
  r13CondShow();
}
function r13CondShow() { const box = $("#r13CondBox"); if (box && r13Cond) box.innerHTML = r13QuizHTML(r13Cond, ""); }
function r13CondAnswer(j) { r13Answer(r13Cond, j, r13CondShow); }
function r13CondNext() { r13Next(r13Cond, r13CondShow); }
r9Add(2, "🛠️", "r13-conditionals", "لو وقع، أعمل شنو؟", "if لتشخيص الأعطال");
EA_ROUTES["r13-conditionals"] = renderR13Conditionals;

/* ============================================================
   296 — «أسرع، لكن بكم؟»: قارن الخيارات برقم
   ============================================================ */
const R13_COMPARE = [
  { q: "This server is ___ than the old one: 2 seconds instead of 5.", opts: ["more faster", "faster", "fastest", "more fast"], a: 1, why: "لا ازدواج: faster وحدها تكفي، more faster خطأ." },
  { q: "Plan B is ___ more reliable, but it costs twice as much.", opts: ["much", "more", "very", "most"], a: 0, why: "much + مقارنة للمقدار الكبير: much more reliable." },
  { q: "The new design is ___ as accurate as the old one, and cheaper.", opts: ["more", "as", "than", "most"], a: 1, why: "مساواة: as accurate as." },
  { q: "___ the batch, ___ it gets. (كلما كبرت الدفعة بطؤت)", opts: ["The larger / the slower", "Larger / slower", "The largest / the slowest", "More large / more slow"], a: 0, why: "صيغة كلما…: the larger, the slower." },
  { q: "Our app is ___ than theirs by 30%.", opts: ["more cheap", "cheaper", "cheapest", "more cheaper"], a: 1, why: "cheaper + by 30% مقدار واضح يقنع المدير." },
  { q: "This fix is ___ safer: it changes one line only.", opts: ["slightly", "much", "more", "very"], a: 0, why: "فرق صغير → slightly. طابق كلمة المقدار مع حجم الفرق." },
  { q: "Option A is the ___ of the three options.", opts: ["more simple", "simpler", "simplest", "most simpler"], a: 2, why: "الأفضل بين ثلاثة فأكثر → simplest." },
  { q: "Response time dropped ___ 900ms ___ 300ms.", opts: ["by / to", "from / to", "to / from", "by / by"], a: 1, why: "from 900 to 300 = من كذا إلى كذا. أما by فلمقدار التغير." },
  { q: "The second version is ___ better than the first.", opts: ["more", "much", "very", "most"], a: 1, why: "much better — لا تقل more better." },
  { q: "This tool is ___ useful for small teams, but weak for large ones.", opts: ["more", "most", "very", "than"], a: 0, why: "more useful: صفة طويلة تأخذ more." }
];
let r13Cmp = null;
function r13CompareCheck(t) {
  const hasNumber = /\d/.test(t);
  const hasForm = /\b(than|as .+ as|the \w+er|more \w+|much|slightly)\b/i.test(t);
  const doubleErr = /\bmore \w+er\b/i.test(t);
  return { hasNumber: hasNumber, hasForm: hasForm, doubleErr: doubleErr };
}
function renderR13Compare() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⚖️ أسرع، لكن بكم؟</h2>
  <p class="muted">اختيار الحل في الشغل مقارنة، والمقارنة بلا مقدار كلام فاضي ما يقنع مديراً. اختر الصيغة الدقيقة، واربط كل مقارنة برقم أو دليل.</p>
  ${r12Pills("ea13_compare")}<div id="r13CmpBox"></div></div>`;
  r13Cmp = r13Quiz("ea13_compare", r9Shuffle(R13_COMPARE),
    (it, st) => `<div class="word-card"><p dir="ltr" style="text-align:left;font-size:1.1em">${esc(it.q)}</p>
    ${r12OptBtns(it.opts, st.answered, it.a, "r13CmpAnswer")}</div>`, 10, "compare");
  r13Cmp.restartFn = "renderR13Compare"; r13Cmp.nextFn = "r13CmpNext";
  r13CmpShow();
}
function r13CmpShow() {
  const box = $("#r13CmpBox"); if (!box || !r13Cmp) return;
  let html = r13QuizHTML(r13Cmp, "");
  if (r13Cmp.i >= r13Cmp.items.length) {
    html += `<div class="word-card"><p>✍️ دورك: قارن خيارين من شغلك أو دراستك، برقم:</p>
    <input id="r13CmpOwn" dir="ltr" style="width:100%;text-align:left" placeholder="This phone is much faster than my old one: it opens apps in 1 second instead of 4.">
    <button class="btn green" onclick="r13CmpOwnCheck()">تحقق</button><div id="r13CmpOwnRes"></div></div>`;
  }
  box.innerHTML = html;
}
function r13CmpAnswer(j) { r13Answer(r13Cmp, j, r13CmpShow); }
function r13CmpNext() { r13Next(r13Cmp, r13CmpShow); }
function r13CmpOwnCheck() {
  const v = ($("#r13CmpOwn")?.value || "").trim();
  const r = r13CompareCheck(v);
  const msgs = [];
  msgs.push(r.hasForm ? "✅ صيغة مقارنة واضحة" : "❌ لا أرى صيغة مقارنة (than / as…as / more…)");
  msgs.push(r.hasNumber ? "✅ فيها رقم — مقدار يقنع" : "⚠️ بلا رقم: أضف مقداراً (by 30% / 2 seconds instead of 5)");
  if (r.doubleErr) msgs.push("❌ ازدواج مقارنة (more + صفة بـer) — احذف more");
  $("#r13CmpOwnRes").innerHTML = `<div class="accent-box">${msgs.map((m) => `<p>${esc(m)}</p>`).join("")}</div>`;
}
r9Add(2, "⚖️", "r13-compare", "أسرع، لكن بكم؟", "قارن الخيارات برقم");
EA_ROUTES["r13-compare"] = renderR13Compare;
