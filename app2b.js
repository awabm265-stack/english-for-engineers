"use strict";
/* ============================================================
   app2b.js — «ENGLISH PRIME» | الجولة الثانية (B2)
   الاقتراحات 80–106 من SUGGESTIONS-ROUND2.md
   - طرق العرض: window.EA_ROUTES (معرّفات r2-*)
   - القائمة الجانبية: window.EA_DRAWER_FNS
   - بانرات الرئيسية: window.EA_HOME_HTML (localStorage فقط)
   - كل Supabase محاط بـ try/catch مع بديل localStorage.
   - لا درجات نطق آلية مزيّفة، لا مكالمات حية، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_HOME_HTML = window.EA_HOME_HTML || [];

/* ---------- أدوات عامة (بادئة r2b / مفاتيح ea2b_) ---------- */
function r2bGet(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function r2bSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function r2bBack() { return `<button class="btn ghost small" onclick="setNav('home')">← رجوع</button>`; }
function r2bSqlNote() { return `<p class="banner warn">⚠️ يحتاج ملف SQL (part10) — يعمل الآن على جهازك فقط، ويُحفظ محلياً حتى يُشغَّل الملف في Supabase.</p>`; }
function r2bFriendsNote() { return `<p class="muted">🔒 للأصدقاء المقبولين فقط — لا يرى أحد غير أصدقائك هذا المحتوى.</p>`; }
function r2bUid() { return "loc-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 9999); }

/* قراءة قائمة من Supabase مع بديل محلي (لا تكسر العرض أبداً) */
async function r2bLoadList(table, lsKey, orderCol) {
  if (!DEMO && sb) {
    try {
      const res = await sb.from(table).select("*").order(orderCol || "created_at", { ascending: false }).limit(50);
      if (!res.error && res.data) return { rows: res.data, server: true };
    } catch (e) {}
  }
  return { rows: r2bGet(lsKey, []), server: false };
}
/* إدخال صف في Supabase مع بديل محلي */
async function r2bInsert(table, lsKey, row) {
  if (!DEMO && sb) {
    try {
      const res = await sb.from(table).insert(row).select().single();
      if (!res.error && res.data) return { saved: res.data, server: true };
    } catch (e) {}
  }
  const list = r2bGet(lsKey, []);
  const saved = Object.assign({ id: r2bUid(), created_at: new Date().toISOString() }, row);
  list.unshift(saved);
  r2bSet(lsKey, list.slice(0, 100));
  return { saved: saved, server: false };
}
/* تحديث صف محلي (للتقييمات والتصحيحات) */
function r2bLocalUpdate(lsKey, id, patch) {
  const list = r2bGet(lsKey, []);
  const i = list.findIndex((x) => String(x.id) === String(id));
  if (i >= 0) { list[i] = Object.assign({}, list[i], patch); r2bSet(lsKey, list); return list[i]; }
  return null;
}
async function r2bFriendIds() {
  try { const f = await loadFriends(); return new Set((f.accepted || []).map((u) => u.id)); }
  catch (e) { return new Set(); }
}
async function r2bSpendXp(n) {
  if (!me || (me.xp || 0) < n) { toast("⚠️ نقاطك لا تكفي"); return false; }
  me.xp = (me.xp || 0) - n;
  try { await persistMe(); } catch (e) {}
  try { renderHeader(); } catch (e) {}
  return true;
}
function r2bStatInc(key, n) {
  try {
    const k = "ea2b_stats_" + key;
    localStorage.setItem(k, String((parseInt(localStorage.getItem(k) || "0", 10) || 0) + (n || 1)));
  } catch (e) {}
}
function r2bStatGet(key) { try { return parseInt(localStorage.getItem("ea2b_stats_" + key) || "0", 10) || 0; } catch (e) { return 0; } }

/* ---------- بيانات المحتوى (من content.js إن وُجدت، وإلا بدائل مدمجة) ---------- */
const r2bGrammarExplain = (typeof GRAMMAR_EXPLAIN !== "undefined" && GRAMMAR_EXPLAIN) ? GRAMMAR_EXPLAIN : {
  grammar: "القاعدة: راجع زمن الفعل وترتيب الكلمات في الجملة — الفاعل ثم الفعل ثم المفعول.",
  vocab: "المفردات: الكلمة الصحيحة لها معنى مختلف — احفظها مع مثال لا وحدها.",
  pron: "النطق: اسمع الكلمة ببطء (🐢) وقلّدها مقطعاً مقطعاً.",
  spelling: "الإملاء: انتبه للحروف الصامتة والنهايات (مثل -e الصامتة و-ed)."
};
const r2bRoleplays = (typeof ROLEPLAYS !== "undefined" && Array.isArray(ROLEPLAYS)) ? ROLEPLAYS : [];
const r2bCefr = (typeof CEFR_MAP !== "undefined" && Array.isArray(CEFR_MAP)) ? CEFR_MAP : [
  { code: "A1", nameAr: "مبتدئ", minXp: 0 }, { code: "A2", nameAr: "أساسي", minXp: 200 },
  { code: "B1", nameAr: "متوسط", minXp: 600 }, { code: "B2", nameAr: "فوق المتوسط", minXp: 1200 },
  { code: "C1", nameAr: "متقدم", minXp: 2200 }, { code: "C2", nameAr: "إتقان", minXp: 3500 }
];
const r2bLiteral = (typeof LITERAL_TRANSLATIONS !== "undefined" && Array.isArray(LITERAL_TRANSLATIONS)) ? LITERAL_TRANSLATIONS : [
  { en: "How are you?", literal: "كيف حال أنت؟", natural: "كيف حالك؟" },
  { en: "I am hungry.", literal: "أنا أكون جائع.", natural: "أنا جائع." },
  { en: "It is raining cats and dogs.", literal: "إنها تمطر قططاً وكلاباً.", natural: "إنها تمطر بغزارة." },
  { en: "Break a leg!", literal: "اكسر رجلاً!", natural: "بالتوفيق!" },
  { en: "I miss you.", literal: "أنا أفتقدك.", natural: "اشتقت إليك." },
  { en: "What is your name?", literal: "ما يكون اسمك؟", natural: "ما اسمك؟" },
  { en: "I am twenty years old.", literal: "أنا أكون عشرين سنة قديم.", natural: "عمري عشرون سنة." },
  { en: "The book is on the table.", literal: "الكتاب يكون على الطاولة.", natural: "الكتاب على الطاولة." }
];
/* أخطاء شائعة جاهزة للعرض المستقل (80) — شرح قصير لكل نوع */
const r2bCommonMistakes = [
  { type: "grammar", en: "I am go to school.", fix: "I go to school.", why: "مع المضارع البسيط لا نضع am قبل الفعل الرئيسي — الفعل وحده يكفي: I go." },
  { type: "grammar", en: "He don't like coffee.", fix: "He doesn't like coffee.", why: "مع he/she/it نستخدم doesn't لا don't — الفعل يأخذ s في النفي مع الضمير الثالث." },
  { type: "grammar", en: "I have 20 years.", fix: "I am 20 years old.", why: "العمر في الإنجليزية مع am + old، لا مع have — الترجمة الحرفية من العربية تخدع هنا." },
  { type: "vocab", en: "I am boring. (تقصد: أشعر بالملل)", fix: "I am bored.", why: "bored = تشعر بالملل، boring = أنت مملّ للآخرين — الفرق بين -ed (الشعور) و-ing (الوصف)." },
  { type: "vocab", en: "I did a mistake.", fix: "I made a mistake.", why: "مع mistake نقول make لا do — تراكيب ثابتة تُحفظ كما هي (collocations)." },
  { type: "spelling", en: "Recieve the email.", fix: "Receive the email.", why: "القاعدة: i قبل e إلا بعد c — receive فيها ei بعد c." },
  { type: "spelling", en: "Their going to the office.", fix: "They're going to the office.", why: "their = ملكية (their car)، they're = they are — اسمعها نفسها لكن الكتابة مختلفة." },
  { type: "pron", en: "Comfortable تُنطق com-for-ta-ble", fix: "تُنطق: COMF-tuh-bul (مقطعان تقريباً).", why: "كلمات كثيرة تُختصر في النطق عن كتابتها — اسمعها ببطء وقلّدها لا كما تُكتب." }
];
function r2bExplainHTML(type) {
  const txt = r2bGrammarExplain[type] || r2bGrammarExplain.grammar;
  const label = { grammar: "📖 القاعدة", vocab: "📚 المفردات", pron: "🗣️ النطق", spelling: "✍️ الإملاء" }[type] || "💡 شرح";
  return `<div class="accent-box"><b>${label} — لماذا أخطأت؟</b><p class="muted">${esc(txt)}</p></div>`;
}

/* ============================================================
   80 — «اشرح خطئي»: قائمة الأخطاء الشائعة + شرح القاعدة
   (يُستخدم r2bExplainHTML أيضاً داخل اختباري 96 و99 عند الخطأ)
   ============================================================ */
function renderR2bExplain() {
  const typeName = { grammar: "قواعد", vocab: "مفردات", pron: "نطق", spelling: "إملاء" };
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>💡 اشرح خطئي</h2>
  <p class="muted">أخطاء شائعة يقع فيها المتعلمون — مع شرح قصير للقاعدة في كل مرة. وفي اختبارات «الاختبار التكيّفي» و«الامتحان التجريبي» يظهر لك الشرح نفسه مباشرة بعد أي إجابة خاطئة.</p>
  ${r2bCommonMistakes.map((m) => `<div class="word-card"><span class="tag">${typeName[m.type] || m.type}</span>
    <p><b class="en-word" style="color:#dc2626">❌ ${esc(m.en)}</b></p>
    <p><b class="en-word" style="color:#15803d">✅ ${esc(m.fix)}</b></p>
    <p class="muted">${esc(m.why)}</p></div>`).join("")}
  <div class="accent-box"><b>القواعد المختصرة</b>
    ${Object.keys(r2bGrammarExplain).map((k) => `<p class="muted"><b>${typeName[k] || k}:</b> ${esc(r2bGrammarExplain[k])}</p>`).join("")}</div>
  </div>`;
}

/* ============================================================
   81 — «لحظات» (Moments): جملة إنجليزية قصيرة يصححها الأصدقاء
   ============================================================ */
let r2bMomentsCache = [];
async function renderR2bMoments() {
  const ids = await r2bFriendIds();
  ids.add(me.id);
  const res = await r2bLoadList("moments", "ea2b_moments", "created_at");
  const corr = await r2bLoadList("moment_corrections", "ea2b_moment_corrections", "created_at");
  const all = (res.rows || []).filter((m) => ids.has(m.author_id));
  r2bMomentsCache = all;
  const corrBy = {};
  (corr.rows || []).forEach((c) => { (corrBy[c.moment_id] = corrBy[c.moment_id] || []).push(c); });
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📸 لحظات</h2><p class="muted">اكتب جملة إنجليزية قصيرة، وأصدقاؤك يصححونها داخل المنشور. الجمل الإنجليزية فقط.</p>
  ${r2bFriendsNote()}${res.server ? "" : r2bSqlNote()}
  <div class="input-row"><input id="r2bMomentInput" placeholder="Write a short English sentence…" dir="ltr">
  <button class="btn" onclick="r2bPostMoment()">انشر 📸</button></div>
  ${all.length ? all.map((m, i) => {
    const cs = corrBy[m.id] || [];
    return `<div class="word-card"><p><b>${esc(m.author_name || m.username || "صديق")}</b> <small class="muted">${timeAgo(m.created_at)}</small></p>
    <p class="en-sentence" dir="ltr">${esc(m.text_en)}</p>
    ${cs.map((c) => `<div class="accent-box"><b>✏️ تصحيح من ${esc(c.author_name || c.username || "صديق")}:</b><p class="en-sentence" dir="ltr">${esc(c.correction)}</p></div>`).join("")}
    <div class="input-row"><input id="r2bMomentCorr-${i}" placeholder="اقترح تصحيحاً بالإنجليزية…" dir="ltr">
    <button class="btn small ghost" onclick="r2bCorrectMoment(${i})">صحّح ✏️</button></div></div>`;
  }).join("") : `<p class="muted">لا لحظات بعد — كن أول من ينشر جملة! 🇬🇧</p>`}</div>`;
}
async function r2bPostMoment() {
  const inp = $("#r2bMomentInput");
  const text = (inp?.value || "").trim();
  if (!text) return toast("✏️ اكتب جملة أولاً");
  if (/[\u0600-\u06FF]/.test(text)) return toast("🇬🇧 اكتب بالإنجليزية فقط في «لحظات»");
  await r2bInsert("moments", "ea2b_moments", { author_id: me.id, author_name: me.username, text_en: text });
  toast("✅ نُشرت لحظتك — أصدقاؤك يصححونها الآن");
  renderR2bMoments();
}
async function r2bCorrectMoment(i) {
  const m = r2bMomentsCache[i];
  if (!m) return;
  const inp = $("#r2bMomentCorr-" + i);
  const text = (inp?.value || "").trim();
  if (!text) return toast("✏️ اكتب التصحيح أولاً");
  await r2bInsert("moment_corrections", "ea2b_moment_corrections", { moment_id: m.id, author_id: me.id, author_name: me.username, correction: text });
  toast("✅ تم إرسال تصحيحك");
  renderR2bMoments();
}

/* ============================================================
   82 — الغرفة الصوتية الأسبوعية: رسائل صوتية فقط، ليست مكالمة حية
   النافذة: كل جمعة 19:00–20:00 بتوقيت القاهرة
   ============================================================ */
let r2bVrRec = null;
function r2bVoiceWindow() {
  const now = new Date();
  const day = now.getDay(); // 5 = الجمعة
  const mins = now.getHours() * 60 + now.getMinutes();
  const open = day === 5 && mins >= 19 * 60 && mins < 20 * 60;
  let label;
  if (open) label = "🟢 الغرفة مفتوحة الآن — حتى 20:00";
  else {
    const next = new Date(now);
    let add = (5 - day + 7) % 7;
    if (add === 0 && mins >= 20 * 60) add = 7;
    next.setDate(now.getDate() + add);
    next.setHours(19, 0, 0, 0);
    label = "🔴 الغرفة مغلقة الآن — تفتح الجمعة القادمة " + next.toLocaleDateString("ar-EG", { day: "numeric", month: "long" }) + " الساعة 19:00 بتوقيت القاهرة";
  }
  return { open: open, label: label };
}
async function renderR2bVoiceRoom() {
  const w = r2bVoiceWindow();
  const ids = await r2bFriendIds();
  ids.add(me.id);
  const msgs = r2bGet("ea2b_voiceroom", []).filter((m) => ids.has(m.author_id)).slice(0, 30);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎙️ الغرفة الصوتية الأسبوعية</h2>
  <p class="banner">🎙️ <b>رسائل صوتية — ليست مكالمة حية.</b> سجّل رسالتك الصوتية بالإنجليزية وانشرها، واسمع رسائل أصدقائك وردّ عليها برسالة صوتية.</p>
  <p class="muted">${esc(w.label)}</p>
  ${r2bFriendsNote()}
  <p class="muted">⚠️ الرسائل الصوتية تُحفظ على جهازك فقط حالياً (لا يوجد جدول سيرفر لهذه الميزة بعد) — أصدقاؤك يسمعون رسائلك بعد المزامنة.</p>
  ${w.open
    ? `<button class="btn" id="r2bVrBtn" onclick="r2bVrToggle()">🎙️ سجّل رسالتك الصوتية</button>`
    : `<button class="btn ghost" onclick="r2bVrPlayDemo()">🔊 اسمع مثالاً (جملة ترحيب)</button>`}
  <div id="r2bVrList">${msgs.length ? msgs.map((m, i) => `<div class="task-row"><div><b>${esc(m.author_name || "صديق")}</b><span class="muted">${timeAgo(m.created_at)} • ${m.seconds || "?"} ثانية</span></div><button class="btn small" onclick="r2bVrPlay(${i})">▶️ اسمع</button></div>`).join("") : `<p class="muted">لا رسائل صوتية بعد هذا الأسبوع — كن أول من يتحدث! 🇬🇧</p>`}</div>
  </div>`;
}
function r2bVrPlayDemo() { speak("Hello everyone! This is our weekly voice room. How was your week?"); r2bStatInc("listen", 1); }
async function r2bVrToggle() {
  const btn = $("#r2bVrBtn");
  if (r2bVrRec) { try { r2bVrRec.recorder.stop(); } catch (e) {} return; }
  if (!navigator.mediaDevices?.getUserMedia) { toast("🎙️ المتصفح لا يدعم التسجيل — جرّب كروم على أندرويد"); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { toast("🎙️ لم يُسمح بالميكروفون — فعّله من إعدادات المتصفح"); return; }
  try {
    const chunks = [];
    const rec = new MediaRecorder(stream);
    const started = Date.now();
    r2bVrRec = { recorder: rec, stream: stream };
    if (btn) { btn.textContent = "⏹️ إيقاف ونشر"; }
    toast("🎙️ يُسجَّل الآن… تحدث بالإنجليزية (حتى 60 ثانية)");
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      const id = r2bUid();
      await idbPut("r2b-vr::" + id, blob);
      const list = r2bGet("ea2b_voiceroom", []);
      list.unshift({ id: id, author_id: me.id, author_name: me.username, created_at: new Date().toISOString(), seconds: Math.round((Date.now() - started) / 1000) });
      r2bSet("ea2b_voiceroom", list.slice(0, 50));
      r2bVrRec = null;
      r2bStatInc("rec", 1);
      toast("✅ نُشرت رسالتك الصوتية");
      renderR2bVoiceRoom();
    };
    rec.start();
    setTimeout(() => { if (r2bVrRec && r2bVrRec.recorder === rec) { try { rec.stop(); } catch (e) {} } }, 60000);
  } catch (e) { stream.getTracks().forEach((x) => x.stop()); r2bVrRec = null; toast("🎙️ تعذّر التسجيل في هذا المتصفح"); }
}
async function r2bVrPlay(i) {
  const msgs = r2bGet("ea2b_voiceroom", []);
  const m = msgs[i];
  if (!m) return;
  const blob = await idbGet("r2b-vr::" + m.id);
  if (!blob) { toast("⚠️ التسجيل غير موجود على هذا الجهاز"); return; }
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  a.onended = () => URL.revokeObjectURL(url);
  a.play().catch(() => toast("تعذّر تشغيل التسجيل"));
  r2bStatInc("listen", 1);
}

/* ============================================================
   83 — تصحيح داخل الدردشة: اقترح تصحيحاً فوق أي رسالة
   ============================================================ */
let r2bChatCache = [];
async function r2bLoadChatMsgs() {
  let msgs = [];
  if (DEMO) { try { msgs = JSON.parse(localStorage.getItem("ea_chat") || "[]"); } catch (e) { msgs = []; } }
  else {
    try { const res = await sb.from("group_messages").select("*").order("created_at", { ascending: false }).limit(30); msgs = (res.data || []).reverse(); }
    catch (e) { try { msgs = JSON.parse(localStorage.getItem("ea_chat") || "[]"); } catch (e2) { msgs = []; } }
  }
  return msgs;
}
function r2bMsgKey(m) { return m.id || ((m.created_at || "") + "|" + (m.user_id || "")); }
async function renderR2bChatFix() {
  const msgs = await r2bLoadChatMsgs();
  r2bChatCache = msgs;
  const res = await r2bLoadList("chat_corrections", "ea2b_chatcorr", "created_at");
  const byMsg = {};
  (res.rows || []).forEach((c) => { (byMsg[c.message_id] = byMsg[c.message_id] || []).push(c); });
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>✏️ تصحيح داخل الدردشة</h2>
  <p class="muted">أحدث رسائل دردشة الأصدقاء — اضغط «اقترح تصحيحاً» على أي رسالة واكتب الصيغة الصحيحة، فيظهر التصحيح فوق الرسالة مباشرة.</p>
  ${res.server ? "" : r2bSqlNote()}
  ${msgs.length ? msgs.map((m, i) => {
    const cs = byMsg[r2bMsgKey(m)] || [];
    return `<div class="chat-msg ${m.user_id === me.id ? "me" : ""}">
    <b>${esc(m.username)}</b> ${esc(m.body)}<small>${timeAgo(m.created_at)}</small>
    ${cs.map((c) => `<div class="accent-box" style="margin-top:6px"><b>✏️ ${esc(c.author_name || c.username || "صديق")}:</b> <span dir="ltr">${esc(c.correction)}</span></div>`).join("")}
    <div class="input-row" style="margin-top:6px"><input id="r2bChatCorr-${i}" placeholder="Suggested correction…" dir="ltr">
    <button class="btn small ghost" onclick="r2bCorrectChat(${i})">اقترح تصحيحاً ✏️</button></div></div>`;
  }).join("") : `<p class="muted">لا رسائل بعد — ابدأ الدردشة من قسم «دردشة الأصدقاء» أولاً.</p>`}
  <button class="btn ghost" onclick="setNav('chat')">💬 فتح دردشة الأصدقاء</button></div>`;
}
async function r2bCorrectChat(i) {
  const m = r2bChatCache[i];
  if (!m) return;
  const inp = $("#r2bChatCorr-" + i);
  const text = (inp?.value || "").trim();
  if (!text) return toast("✏️ اكتب التصحيح أولاً");
  await r2bInsert("chat_corrections", "ea2b_chatcorr", { message_id: r2bMsgKey(m), author_id: me.id, author_name: me.username, correction: text });
  toast("✅ تم إرسال تصحيحك — يظهر فوق الرسالة");
  renderR2bChatFix();
}

/* ============================================================
   84 — تحويل الرسالة الصوتية إلى نص (webkitSpeechRecognition)
   ============================================================ */
function r2bSrSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function renderR2bVoiceText() {
  const ok = r2bSrSupported();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎤➡️📝 تحويل الصوت إلى نص</h2>
  <p class="muted">تحدث بالإنجليزية فيتحول كلامك إلى نص مكتوب — مفيد لمن يسمع بصعوبة، ولمن يريد مراجعة ما قاله مكتوباً.</p>
  ${ok
    ? `<p class="banner">✅ التعرّف على الصوت متاح في هذا المتصفح.</p>
       <button class="btn" id="r2bSrBtn" onclick="r2bSrStart()">🎤 ابدأ التحدث بالإنجليزية</button>
       <p class="muted" id="r2bSrStatus">اضغط الزر وتحدث بوضوح…</p>`
    : `<p class="banner warn">⚠️ تحويل الصوت إلى نص غير متاح في هذا المتصفح (يحتاج Chrome على أندرويد أو جهاز يدعم التعرّف على الصوت). البديل: اكتب رسالتك بنفسك أو سجّل رسالة صوتية من قسم «تدريب النطق».</p>`}
  <label>النص المحوّل</label>
  <textarea id="r2bSrText" rows="4" dir="ltr" placeholder="Your speech will appear here…"></textarea>
  <div class="input-row"><button class="btn green" onclick="r2bSrSend()">إرسال للدردشة ➤</button>
  <button class="btn ghost" onclick="r2bSrCopy()">📋 نسخ النص</button></div>
  <p class="muted">النص يُرسل إلى دردشة الأصدقاء (إنجليزي فقط) — أو انسخه لأي مكان آخر.</p></div>`;
}
let r2bSrRec = null;
function r2bSrStart() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast("⚠️ التعرّف على الصوت غير متاح في هذا المتصفح"); return; }
  const btn = $("#r2bSrBtn"), status = $("#r2bSrStatus");
  try {
    const rec = new SR();
    rec.lang = getAccent();
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    r2bSrRec = rec;
    if (btn) btn.textContent = "⏹️ إيقاف";
    if (status) status.textContent = "🎤 أستمع الآن… تحدث بالإنجليزية";
    rec.onresult = (e) => {
      let final = "", interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      const ta = $("#r2bSrText");
      if (ta && final) ta.value = (ta.value + " " + final).trim(); // النهائي فقط يُضاف — المؤقت يُعرض في الحالة لا في النص
      if (status && interim) status.textContent = "🎤 أستمع… «" + interim + "»";
    };
    rec.onend = () => { r2bSrRec = null; if (btn) btn.textContent = "🎤 ابدأ التحدث بالإنجليزية"; if (status) status.textContent = "انتهى الاستماع — راجع النص ثم أرسله."; };
    rec.onerror = (e) => { r2bSrRec = null; if (status) status.textContent = "⚠️ تعذّر الاستماع (" + (e.error || "خطأ") + ") — جرّب مرة أخرى أو اكتب النص بنفسك."; if (btn) btn.textContent = "🎤 ابدأ التحدث بالإنجليزية"; };
    rec.start();
  } catch (e) { toast("⚠️ تعذّر بدء التعرّف على الصوت في هذا المتصفح"); }
}
function r2bSrCopy() {
  const ta = $("#r2bSrText");
  const t = (ta?.value || "").trim();
  if (!t) return toast("✏️ لا يوجد نص بعد");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(() => toast("📋 تم نسخ النص"), () => toast(t));
  else toast(t);
}
async function r2bSrSend() {
  const ta = $("#r2bSrText");
  const body = (ta?.value || "").trim();
  if (!body) return toast("✏️ لا يوجد نص لإرساله");
  if (/[\u0600-\u06FF]/.test(body)) return toast("🇬🇧 اكتب بالإنجليزي فقط في الدردشة");
  if (DEMO) {
    const list = JSON.parse(localStorage.getItem("ea_chat") || "[]");
    list.push({ user_id: me.id, username: me.username, body: body, created_at: new Date().toISOString() });
    localStorage.setItem("ea_chat", JSON.stringify(list.slice(-50)));
  } else {
    try {
      const res = await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body: body });
      if (res.error) { toast("⚠️ لم تُرسل — تأكد أن part9-social.sql شُغِّل في Supabase"); return; }
    } catch (e) { toast("⚠️ لم تُرسل — تحقق من الاتصال"); return; }
  }
  toast("✅ أُرسل نصك إلى دردشة الأصدقاء");
  setNav("chat");
}

/* ============================================================
   85 — شريك محادثة الأسبوع (تحديدي: يتغير كل أسبوع حسب المستوى)
   ============================================================ */
async function renderR2bPartner() {
  const f = await loadFriends();
  const friends = f.accepted || [];
  const myLevel = levelOf(me.level);
  let partner = null, note = "";
  if (!friends.length) {
    note = "لا أصدقاء مقبولين بعد — أضف صديقاً من الإعدادات (بمعرّفه) ليظهر شريكك هنا.";
  } else {
    const ranked = [...friends].sort((a, b) => {
      const da = Math.abs((XP_LEVELS.findIndex((l) => l.xp <= (a.xp || 0)) - XP_LEVELS.findIndex((l) => l.xp <= (me.xp || 0))));
      const db = Math.abs((XP_LEVELS.findIndex((l) => l.xp <= (b.xp || 0)) - XP_LEVELS.findIndex((l) => l.xp <= (me.xp || 0))));
      return da - db;
    });
    const idx = hashStr(weekStartStr() + ":" + me.id) % ranked.length;
    partner = ranked[idx];
    note = "شريك هذا الأسبوع يُختار تلقائياً من أصدقائك الأقرب إلى مستواك، ويتغير كل يوم اثنين.";
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤝 شريك محادثة الأسبوع</h2>
  <p class="muted">أسبوع ${weekStartStr()} — مستواك: <b>${esc(myLevel.nameAr)} (${esc(myLevel.code)})</b>. ${esc(note)}</p>
  ${partner ? `<div class="word-card center">
    <div class="avatar-big">${esc((partner.username || "?")[0] || "?")}</div>
    <h3>${esc(partner.username)}</h3>
    <p class="muted">المستوى: ${esc(levelOf(partner.level).nameAr)} • النقاط: ${partner.xp || 0} XP • السلسلة: ${partner.streak || 0} يوم 🔥</p>
    <p class="en-sentence" dir="ltr">“Hi ${esc(partner.username)}! You are my conversation partner this week. Let's talk in English every day!”</p>
    <button class="btn" onclick="setNav('chat')">💬 ابدأ المحادثة في الدردشة</button>
    <button class="btn ghost" onclick="speak('Hi! You are my conversation partner this week. Let us talk in English every day!')">🔊 اسمع جملة البداية</button>
  </div>
  <div class="accent-box"><b>💡 اقتراحات للمحادثة هذا الأسبوع:</b>
  <p class="muted">• عرّف بنفسك وبعملك بالإنجليزية • احكِ عن يومك في 5 جمل • اسأل شريكك عن هوايته المفضلة • صحّحا أخطاء بعضكما بلطف</p></div>`
  : `<p class="muted">أضف أصدقاء أولاً من الإعدادات ← أصدقائي.</p><button class="btn" onclick="setNav('settings')">⚙️ فتح الإعدادات</button>`}
  </div>`;
}

/* ============================================================
   86 — محادثة روبوت بسيناريوهات جاهزة (قواعد نصية، بلا ذكاء اصطناعي)
   ============================================================ */
let r2bBot = null;
function r2bBotFallbackScenarios() {
  return [
    { id: "job", title: "مقابلة عمل", place: "مكتب", lines: [
      { who: "A", en: "Hello! Please sit down. Tell me about yourself.", ar: "مرحباً! تفضل بالجلوس. حدثني عن نفسك." },
      { who: "you", en: "I am a software engineer. I build mobile apps.", ar: "أنا مهندس برمجيات. أبني تطبيقات الهاتف." },
      { who: "A", en: "Great! What programming languages do you use?", ar: "رائع! ما لغات البرمجة التي تستخدمها؟" },
      { who: "you", en: "I use JavaScript and Python every day.", ar: "أستخدم JavaScript وPython كل يوم." },
      { who: "A", en: "Why do you want this job?", ar: "لماذا تريد هذه الوظيفة؟" },
      { who: "you", en: "Because I love building things that help people.", ar: "لأنني أحب بناء أشياء تساعد الناس." }
    ]},
    { id: "coffee", title: "طلب قهوة", place: "مقهى", lines: [
      { who: "A", en: "Good morning! What would you like to order?", ar: "صباح الخير! ماذا تريد أن تطلب؟" },
      { who: "you", en: "A cup of coffee, please. With milk, no sugar.", ar: "فنجان قهوة من فضلك. بالحليب، بدون سكر." },
      { who: "A", en: "For here or to take away?", ar: "هنا أم سفري؟" },
      { who: "you", en: "To take away, please.", ar: "سفري من فضلك." },
      { who: "A", en: "That is 50 pounds. Here is your coffee!", ar: "الحساب 50 جنيهاً. تفضل قهوتك!" },
      { who: "you", en: "Thank you very much!", ar: "شكراً جزيلاً!" }
    ]}
  ];
}
function r2bBotScenarios() {
  const fromContent = r2bRoleplays.length ? r2bRoleplays : [];
  return fromContent.length ? fromContent : r2bBotFallbackScenarios();
}
function r2bBotReply(text) {
  const t = (text || "").toLowerCase();
  if (/(hello|hi|hey|good morning|good afternoon)\b/.test(t)) return "Hello! Nice to meet you. How are you today?";
  if (/how are you/.test(t)) return "I am doing great, thank you! And you?";
  if (/thank/.test(t)) return "You are welcome! Anything else you want to practise?";
  if (/bye|goodbye|see you/.test(t)) return "Goodbye! Great talking with you. Come back tomorrow!";
  if (/help/.test(t)) return "Of course! Try: 'Tell me about yourself' or ask me about computers.";
  if (/(computer|code|program|software|app)/.test(t)) return "Computers are amazing! A program is a list of instructions. What do you want to build?";
  if (/(name|who are you)/.test(t)) return "I am your English practice bot. I help you talk in English every day!";
  if (/(yes|sure|ok|okay)/.test(t)) return "Great! Tell me more about it in English.";
  if (/(no|not)/.test(t)) return "No problem! Let's try another topic. What is your favourite food?";
  return "Interesting! Can you say that again with more details? For example: 'I think ... because ...'";
}
function renderR2bChatbot() {
  const scenarios = r2bBotScenarios();
  if (!r2bBot) r2bBot = { scenario: null, lineIdx: 0, log: [] };
  const sc = r2bBot.scenario;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤖 محادثة روبوت</h2>
  <p class="muted">روبوت نصي بسيناريوهات جاهزة — تدرّب على الحوار بالإنجليزية. ليس ذكاءً اصطناعياً، بل ردود مكتوبة مسبقاً حسب كلماتك.</p>
  ${!sc ? `<p class="muted">اختر سيناريو:</p>
  <div class="grid2">${scenarios.map((s, i) => `<button class="btn" onclick="r2bBotStart(${i})">🎭 ${esc(s.title)}<br><small class="muted">${esc(s.place || "")}</small></button>`).join("")}</div>
  <div class="accent-box"><b>أو تحدث بحرية:</b><p class="muted">اكتب أي جملة إنجليزية في الأسفل وسيرد عليك الروبوت حسب كلماتك (تحية، شكر، كمبيوتر…).</p></div>`
  : `<p><b>🎭 ${esc(sc.title)}</b> <span class="muted">— ${esc(sc.place || "")}</span> <button class="btn small ghost" onclick="r2bBotEnd()">تغيير السيناريو</button></p>`}
  <div class="chat-box" id="r2bBotBox">${r2bBot.log.length ? r2bBot.log.map((m) => `<div class="chat-msg ${m.me ? "me" : ""}"><b>${m.me ? esc(me.username) : "🤖 روبوت"}</b> <span dir="ltr">${esc(m.text)}</span>${m.ar ? `<br><small class="muted">${esc(m.ar)}</small>` : ""}</div>`).join("") : `<p class="muted">ابدأ بكتابة جملة إنجليزية… 🇬🇧</p>`}</div>
  ${sc ? `<div id="r2bBotNext"></div>` : ""}
  <div class="chat-input-row"><input id="r2bBotInput" placeholder="Type in English…" dir="ltr"><button class="btn" onclick="r2bBotSend()">إرسال ➤</button></div>
  </div>`;
  if (sc) r2bBotShowNext();
}
function r2bBotStart(i) {
  const sc = r2bBotScenarios()[i];
  if (!sc) return;
  r2bBot = { scenario: sc, lineIdx: 0, log: [] };
  r2bBotAdvance();
  renderR2bChatbot();
}
function r2bBotEnd() { r2bBot = { scenario: null, lineIdx: 0, log: [] }; renderR2bChatbot(); }
function r2bBotAdvance() {
  const sc = r2bBot.scenario;
  if (!sc) return;
  while (r2bBot.lineIdx < sc.lines.length && sc.lines[r2bBot.lineIdx].who !== "you") {
    const l = sc.lines[r2bBot.lineIdx];
    r2bBot.log.push({ me: false, text: l.en, ar: l.ar });
    r2bBot.lineIdx++;
  }
  r2bBotShowNext();
}
function r2bBotShowNext() {
  const box = $("#r2bBotNext");
  const sc = r2bBot.scenario;
  if (!box || !sc) return;
  const next = sc.lines[r2bBot.lineIdx];
  if (!next) {
    box.innerHTML = `<p class="banner">🎉 انتهى السيناريو — أحسنت! جرّب سيناريو آخر أو تحدث بحرية.</p>`;
    return;
  }
  const youLines = sc.lines.map((l, idx) => ({ l: l, idx: idx })).filter((x) => x.l.who === "you" && x.idx >= r2bBot.lineIdx).slice(0, 3);
  const lastEn = ((sc.lines[r2bBot.lineIdx - 1] || {}).en || "").replace(/'/g, "");
  box.innerHTML = `<p class="muted">💬 ردّك:</p>${youLines.map((x) => `<button class="btn small" style="margin:2px" onclick="r2bBotPickIdx(${x.idx})">${esc(x.l.en)}</button>`).join("")}<button class="btn small ghost" onclick="speak('${esc(lastEn)}')">🔊 اسمع آخر جملة</button>`;
}
function r2bBotPickIdx(idx) {
  const line = (r2bBot.scenario?.lines || [])[idx];
  if (!line) return;
  r2bBot.log.push({ me: true, text: line.en });
  r2bBot.lineIdx = idx + 1;
  const done = r2bBot.scenario && r2bBot.lineIdx >= r2bBot.scenario.lines.length;
  if (!done) r2bBotAdvance();
  if (done) { awardXp(10, "chatbot-scenario"); toast("🎉 أكملت السيناريو! +10 نقاط"); }
  renderR2bChatbot();
}
function r2bBotSend() {
  const inp = $("#r2bBotInput");
  const text = (inp?.value || "").trim();
  if (!text) return;
  r2bBot.log.push({ me: true, text: text });
  const reply = r2bBotReply(text);
  r2bBot.log.push({ me: false, text: reply });
  if (inp) inp.value = "";
  r2bStatInc("chat", 1);
  renderR2bChatbot();
  const box = $("#r2bBotBox");
  if (box) box.scrollTop = box.scrollHeight;
}

/* ============================================================
   87 / 88 / 89 / 93 — متجر النقاط: تجميد سلسلة، إصلاحها،
   سلسلة صداقة، وشراء قلب إضافي أو لون بروفايل
   ============================================================ */
function r2bShopGet() { return Object.assign({ freezes: 0, colour: "amber", friendStreak: null, repairUsedFor: null, hadStreak: 0 }, r2bGet("ea2b_shop", {})); }
function r2bShopSave(s) { r2bSet("ea2b_shop", s); }
function renderR2bShop() {
  const shop = r2bShopGet();
  if ((me.streak || 0) > 0) { shop.hadStreak = me.streak; r2bShopSave(shop); }
  const broken = (me.streak || 0) === 0 && (shop.hadStreak || 0) > 0;
  const colourName = { amber: "ذهبي", navy: "كحلي", white: "أبيض" }[shop.colour] || "ذهبي";
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🛒 متجر النقاط</h2>
  <p class="muted">نقاطك الآن: <b>${me.xp || 0} XP</b> • سلسلتك: <b>${me.streak || 0} يوم 🔥</b> • تجميداتك: <b>${shop.freezes}</b> • لون بروفايلك: <b>${colourName}</b> <span class="pill" style="background:${shop.colour === "amber" ? "#f59e0b" : shop.colour === "navy" ? "#0f172a" : "#ffffff"};color:${shop.colour === "navy" ? "#fff" : "#111"}">لونك</span></p>

  <h3>🧊 تجميد السلسلة (87) — 100 نقطة</h3>
  <p class="muted">تجميد واحد يحمي سلسلتك لو غبت يوماً: اشترِه الآن، واستخدمه من هنا إذا انقطعت سلسلتك.</p>
  <div class="input-row"><button class="btn" onclick="r2bShopBuyFreeze()">اشترِ تجميداً 🧊 — 100 XP</button>
  ${broken && shop.freezes > 0 ? `<button class="btn green" onclick="r2bShopUseFreeze()">استخدم تجميداً — أعد سلسلة ${shop.hadStreak} يوم</button>` : ""}</div>
  ${broken && shop.freezes === 0 ? `<p class="banner warn">⚠️ سلسلتك انقطعت بعد ${shop.hadStreak} يوم! اشترِ تجميداً أو جرّب «إصلاح السلسلة» بالأسفل.</p>` : ""}

  <h3>🛠️ إصلاح السلسلة (88) — مهمة واحدة بعد الكسر</h3>
  <p class="muted">بعد كسر السلسلة، فرصة واحدة لإعادتها: أجب عن 5 أسئلة صحيحة من كلماتك.</p>
  ${broken && shop.repairUsedFor !== ("break-" + todayStr()) ? `<button class="btn navy" onclick="r2bRepairStart()">ابدأ مهمة الإصلاح 🛠️</button>` : broken ? `<p class="muted">استخدمت فرصة الإصلاح لهذا الكسر بالفعل.</p>` : `<p class="muted">سلسلتك سليمة الآن — لا حاجة للإصلاح. 🔥</p>`}
  <div id="r2bRepairBox"></div>

  <h3>👥 سلسلة صداقة (89)</h3>
  <p class="muted">سلسلة مشتركة مع صديق واحد — سجّل نشاطك كل يوم، ويُحسب اليوم فقط إذا سجّل صديقك أيضاً في نفس اليوم على هاتفه.</p>
  <div id="r2bFriendStreakBox"></div>

  <h3>❤️ قلب إضافي — 50 نقطة</h3>
  <p class="muted">قلوبك: ${heartsLeft()}/${HEART_MAX} — اشترِ قلباً يعيد أقدم قلب فقدته فوراً.</p>
  <button class="btn" onclick="r2bShopBuyHeart()">اشترِ قلباً ❤️ — 50 XP</button>

  <h3>🎨 لون البروفايل — 80 نقطة</h3>
  <p class="muted">اختر لوناً يظهر في بطاقة بروفايلك هنا وفي المتجر (كحلي / ذهبي / أبيض فقط — ألوان التطبيق).</p>
  <div class="input-row">
  <button class="btn small" onclick="r2bShopBuyColour('amber')">ذهبي — 80 XP</button>
  <button class="btn small navy" onclick="r2bShopBuyColour('navy')">كحلي — 80 XP</button>
  <button class="btn small ghost" onclick="r2bShopBuyColour('white')">أبيض — 80 XP</button></div>
  </div>`;
  r2bRenderFriendStreakBox();
}
async function r2bShopBuyFreeze() {
  if (!(await r2bSpendXp(100))) return;
  const shop = r2bShopGet();
  shop.freezes = (shop.freezes || 0) + 1;
  r2bShopSave(shop);
  toast("🧊 اشتريت تجميداً! عندك الآن " + shop.freezes + " — يحمي سلسلتك لو غبت يوماً");
  renderR2bShop();
}
async function r2bShopUseFreeze() {
  const shop = r2bShopGet();
  if (!shop.freezes) return toast("⚠️ لا تملك تجميداً — اشترِ واحداً أولاً");
  shop.freezes -= 1;
  me.streak = shop.hadStreak || 1;
  me.last_active_date = todayStr();
  shop.hadStreak = me.streak;
  r2bShopSave(shop);
  try { await persistMe(); } catch (e) {}
  toast("🧊 استخدمت التجميد — عادت سلسلتك إلى " + me.streak + " يوم! 🔥");
  renderR2bShop();
}
async function r2bShopBuyHeart() {
  if (heartsLeft() >= HEART_MAX) return toast("❤️ قلوبك كاملة أصلاً!");
  if (!(await r2bSpendXp(50))) return;
  const s = heartsState();
  if (s.lostAt.length) { s.lostAt.sort(); s.lostAt.shift(); }
  saveHearts(s);
  toast("❤️ أُعيد قلب! قلوبك الآن " + heartsLeft() + "/" + HEART_MAX);
  renderR2bShop();
}
async function r2bShopBuyColour(c) {
  const shop = r2bShopGet();
  if (shop.colour === c) return toast("🎨 هذا لونك الحالي أصلاً");
  if (!(await r2bSpendXp(80))) return;
  shop.colour = c;
  r2bShopSave(shop);
  toast("🎨 لون بروفايلك الجديد: " + ({ amber: "ذهبي", navy: "كحلي", white: "أبيض" })[c]);
  renderR2bShop();
}
/* --- إصلاح السلسلة (88): 5 أسئلة --- */
let r2bRepair = null;
function r2bRepairStart() {
  const pool = shuffle(poolVocab(), rng(Date.now() % 100000)).slice(0, 5);
  if (pool.length < 5) return toast("⚠️ أكمل بعض الدروس أولاً لتتوفر كلمات للمهمة");
  r2bRepair = { qs: pool.map((w) => ({ w: w, opts: shuffle([w.ar].concat(shuffle(pool.filter((x) => x.en !== w.en), rng(Date.now() % 99999)).slice(0, 3).map((x) => x.ar)), rng(Date.now() % 77777)) })), qi: 0, correct: 0 };
  r2bRepairRender();
}
function r2bRepairRender() {
  const s = r2bRepair;
  const box = $("#r2bRepairBox");
  if (!box || !s) return;
  if (s.qi >= s.qs.length) { r2bRepairFinish(); return; }
  const q = s.qs[s.qi];
  box.innerHTML = `<div class="word-card"><p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct} (تحتاج 5/5)</p>
  <p class="en-word">ما معنى <b>${esc(q.w.en)}</b>؟</p>
  <div class="grid2">${q.opts.map((o, i) => `<button class="opt" onclick="r2bRepairAnswer(${i})">${esc(o)}</button>`).join("")}</div></div>`;
}
function r2bRepairAnswer(i) {
  const s = r2bRepair, q = s.qs[s.qi];
  const ok = q.opts[i] === q.w.ar;
  if (ok) { s.correct++; playSound("correct"); } else playSound("wrong");
  s.qi++;
  r2bRepairRender();
}
async function r2bRepairFinish() {
  const s = r2bRepair;
  const box = $("#r2bRepairBox");
  const shop = r2bShopGet();
  shop.repairUsedFor = "break-" + todayStr();
  r2bShopSave(shop);
  if (s.correct >= 5) {
    me.streak = shop.hadStreak || 1;
    me.last_active_date = todayStr();
    try { await persistMe(); } catch (e) {}
    if (box) box.innerHTML = `<p class="banner">🎉 ممتاز! أجبت عن 5/5 — عادت سلسلتك إلى ${me.streak} يوم! 🔥</p>`;
    toast("🛠️ أُصلحت سلسلتك!");
  } else {
    if (box) box.innerHTML = `<p class="banner warn">أجبت عن ${s.correct}/5 — تحتاج 5/5 لإصلاح السلسلة. حاول غداً بفرصة جديدة.</p>`;
  }
  r2bRepair = null;
  setTimeout(() => renderR2bShop(), 2500);
}
/* --- سلسلة الصداقة (89) --- */
async function r2bRenderFriendStreakBox() {
  const box = $("#r2bFriendStreakBox");
  if (!box) return;
  const shop = r2bShopGet();
  const f = await loadFriends();
  const friends = f.accepted || [];
  if (!friends.length) { box.innerHTML = `<p class="muted">لا أصدقاء مقبولين بعد — أضف صديقاً من الإعدادات أولاً.</p>`; return; }
  const fs = shop.friendStreak || { friendId: friends[0].id, count: 0, lastDate: null, myToday: null };
  const friend = friends.find((x) => x.id === fs.friendId) || friends[0];
  const checkedToday = fs.myToday === todayStr();
  box.innerHTML = `<div class="input-row"><select id="r2bFsFriend">${friends.map((x) => `<option value="${x.id}" ${x.id === friend.id ? "selected" : ""}>${esc(x.username)}</option>`).join("")}</select>
  <button class="btn small" onclick="r2bFsSetFriend()">اختيار الصديق</button></div>
  <p class="muted">مع <b>${esc(friend.username)}</b>: <b>${fs.count || 0} يوم</b> سجّلت فيها نشاطك معه.
  ${checkedToday ? "✅ سجّلت نشاط اليوم — بانتظار تسجيل صديقك على هاتفه ليُحسب اليوم للاثنين." : "لم تسجّل نشاط اليوم بعد."}</p>
  <button class="btn green" ${checkedToday ? "disabled" : ""} onclick="r2bFsCheckin()">✅ سجّل نشاطي اليوم مع ${esc(friend.username)}</button>
  <p class="muted">للتسجيل تحتاج نقاطاً اليوم (أكمل درساً أو تحدياً أولاً) — التسجيل يزيد العدّاد هنا، والعدد النهائي المشترك يظهر بعد مزامنة السيرفر.</p>`;
}
function r2bFsSetFriend() {
  const sel = $("#r2bFsFriend");
  if (!sel) return;
  const shop = r2bShopGet();
  shop.friendStreak = { friendId: sel.value, count: 0, lastDate: null, myToday: null };
  r2bShopSave(shop);
  toast("👥 اخترت شريك سلسلة الصداقة");
  renderR2bShop();
}
function r2bFsCheckin() {
  if (xpToday() <= 0) return toast("⚠️ أكمل نشاطاً اليوم أولاً (درس أو تحدي) ثم سجّل");
  const shop = r2bShopGet();
  const fs = shop.friendStreak || { friendId: null, count: 0, lastDate: null, myToday: null };
  if (fs.myToday === todayStr()) return toast("✅ سجّلت نشاط اليوم بالفعل");
  fs.myToday = todayStr();
  if (fs.lastDate !== todayStr()) { fs.count = (fs.count || 0) + 1; fs.lastDate = todayStr(); }
  shop.friendStreak = fs;
  r2bShopSave(shop);
  toast("👥 سجّلت نشاطك مع صديقك اليوم! (" + fs.count + " يوم)");
  renderR2bShop();
}

/* ============================================================
   90 — الدوريات بمستويات: برونزي ← فضي ← ذهبي ← ماسي (حسب نقاط الأسبوع)
   ============================================================ */
function r2bLeagueTier(weeklyXp) {
  if (weeklyXp >= 600) return { name: "💎 ماسي", code: "diamond", next: null, min: 600 };
  if (weeklyXp >= 300) return { name: "🥇 ذهبي", code: "gold", next: 600, min: 300 };
  if (weeklyXp >= 100) return { name: "🥈 فضي", code: "silver", next: 300, min: 100 };
  return { name: "🥉 برونزي", code: "bronze", next: 100, min: 0 };
}
function renderR2bLeagues() {
  const weekly = xpThisWeek();
  const tier = r2bLeagueTier(weekly);
  const tiers = [
    { name: "🥉 برونزي", min: 0, max: 99, desc: "البداية — اجمع 100 نقطة أسبوعياً لتصعد" },
    { name: "🥈 فضي", min: 100, max: 299, desc: "ثابت — 300 نقطة أسبوعياً للذهبي" },
    { name: "🥇 ذهبي", min: 300, max: 599, desc: "قوي — 600 نقطة أسبوعياً للماسي" },
    { name: "💎 ماسي", min: 600, max: null, desc: "القمة — حافظ على 600+ كل أسبوع" }
  ];
  const pct = tier.next ? Math.round(((weekly - tier.min) / (tier.next - tier.min)) * 100) : 100;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🏆 الدوريات</h2>
  <p class="muted">مستواك هذا الأسبوع يُحسب من نقاط الأسبوع فقط (الاثنين → الأحد)، ويتغير صعوداً وهبوطاً كل أسبوع.</p>
  <div class="stat-box"><div class="big">${tier.name}</div><p class="muted">نقاطك هذا الأسبوع: <b>${weekly} XP</b></p>
  ${tier.next ? `<div class="progress"><i style="width:${pct}%"></i></div><p class="muted">${pct}% نحو المستوى التالي — تحتاج ${tier.next - weekly} نقطة أخرى هذا الأسبوع</p>` : `<p class="muted">🎉 أنت في القمة! حافظ على 600+ نقطة أسبوعياً.</p>`}</div>
  ${tiers.map((t) => `<div class="task-row ${weekly >= t.min && (t.max === null || weekly <= t.max) ? "done" : ""}"><div><b>${t.name}</b><span class="muted">${t.min}${t.max === null ? "+" : "–" + t.max} نقطة أسبوعياً • ${t.desc}</span></div><b>${weekly >= t.min ? "✅" : "🔒"}</b></div>`).join("")}
  <p class="muted">💡 اجمع نقاط الأسبوع من الدروس وتحدي اليوم والاختبارات — لو هبطت نقاطك الأسبوع القادم تهبط درجتك، فحافظ على نشاطك.</p>
  <button class="btn" onclick="setNav('daily')">🎯 اجمع نقاطاً من تحدي اليوم</button></div>`;
}

/* ============================================================
   91 / 92 — مهام يومية (3) + صندوق يومي عند العودة بعد ساعات
   ============================================================ */
function r2bQuestKey() { return "ea2b_quests_" + todayStr(); }
function r2bQuestsToday() {
  const q = r2bGet(r2bQuestKey(), {});
  if (typeof q.base !== "number") { q.base = doneLessons().length; q.reviewN = 0; q.lesson = false; q.review = false; q.voice = false; r2bSet(r2bQuestKey(), q); }
  return q;
}
async function r2bQuestAward(q, key) {
  if (q[key + "Awarded"]) return;
  q[key + "Awarded"] = true;
  r2bSet(r2bQuestKey(), q);
  await awardXp(10, "quest-" + key);
  toast("🎉 مهمة مكتملة! +10 نقاط");
}
let r2bQuestDue = [];
function renderR2bQuests() {
  const q = r2bQuestsToday();
  if (!q.lesson && doneLessons().length > q.base) { q.lesson = true; r2bSet(r2bQuestKey(), q); r2bQuestAward(q, "lesson"); }
  const chestReady = r2bGet("ea2b_chest_ready", false);
  const due = srsDueList();
  r2bQuestDue = due.slice(0, 10);
  const voiceWord = "I am a software engineer.";
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎯 مهام اليوم</h2>
  <p class="muted">3 مهام صغيرة كل يوم — كل مهمة +10 نقاط. تُصفَّر مع منتصف الليل.</p>

  <div class="task-row ${q.lesson ? "done" : ""}"><div><b>${q.lesson ? "✅" : "⬜"} أكمل درساً</b><span class="muted">أكمل أي درس اليوم (${doneLessons().length - q.base} منجز اليوم)</span></div><button class="btn small" onclick="setNav('stages')">ابدأ درساً 🪜</button></div>

  <div class="task-row ${q.review ? "done" : ""}"><div><b>${q.review ? "✅" : "⬜"} راجع 10 كلمات</b><span class="muted">راجعت ${q.reviewN || 0}/10 كلمات صعبة اليوم</span></div></div>
  ${q.review ? "" : `<div class="grid2">${r2bQuestDue.map((w, i) => `<div class="word-card"><b class="en-word">${esc(w.en)}</b><span class="ar">${esc(w.ar)}</span><div class="input-row"><button class="btn small green" onclick="r2bQuestReview(${i},true)">أعرفها ✓</button><button class="btn small ghost" onclick="r2bQuestReview(${i},false)">لا أعرف ✗</button></div></div>`).join("") || `<p class="muted">لا كلمات مستحقة للمراجعة الآن — أضف كلمات صعبة من أخطائك في الدروس أولاً.</p>`}</div>`}

  <div class="task-row ${q.voice ? "done" : ""}"><div><b>${q.voice ? "✅" : "⬜"} سجّل صوتك</b><span class="muted">سجّل هذه الجملة بصوتك: <span class="en-sentence" dir="ltr">${voiceWord}</span></span></div>
  <button class="speak-btn" onclick="speak('${voiceWord}')">🔊</button>
  <button class="rec-btn" onclick="toggleRecord('${voiceWord}',this)">🎙️ سجّل</button>
  <button class="btn small" onclick="r2bQuestVoiceCheck()">تحقق من التسجيل ✓</button></div>

  <h3>🎁 الصندوق اليومي</h3>
  ${chestReady
    ? `<p class="muted">عدت بعد غياب ساعات — صندوقك جاهز! 🎁</p><button class="btn green" onclick="r2bClaimChest()">افتح الصندوق 🎁 (+15 نقطة)</button>`
    : `<p class="muted">الصندوق يظهر عندما تعود بعد 6 ساعات أو أكثر من آخر زيارة للرئيسية. آخر صندوق: ${r2bGet("ea2b_chest_last", "لم تفتح صندوقاً بعد")}.</p>`}
  </div>`;
}
function r2bQuestReview(i, ok) {
  const w = r2bQuestDue[i];
  if (!w) return;
  srsMark(w.en, ok);
  const q = r2bQuestsToday();
  q.reviewN = (q.reviewN || 0) + 1;
  if (q.reviewN >= 10 && !q.review) { q.review = true; r2bSet(r2bQuestKey(), q); r2bQuestAward(q, "review"); }
  else r2bSet(r2bQuestKey(), q);
  renderR2bQuests();
}
async function r2bQuestVoiceCheck() {
  const key = recKey("I am a software engineer.");
  const has = await idbHas(key);
  if (!has) return toast("🎙️ لا يوجد تسجيل بعد — اضغط 🎙️ وسجّل الجملة أولاً");
  const q = r2bQuestsToday();
  if (!q.voice) { q.voice = true; r2bSet(r2bQuestKey(), q); r2bQuestAward(q, "voice"); }
  r2bStatInc("rec", 1);
  renderR2bQuests();
}
async function r2bClaimChest() {
  if (!r2bGet("ea2b_chest_ready", false)) return toast("🎁 لا يوجد صندوق جاهز الآن");
  r2bSet("ea2b_chest_ready", false);
  r2bSet("ea2b_chest_last", new Date().toLocaleString("ar-EG"));
  await awardXp(15, "daily-chest");
  toast("🎁 فتحت الصندوق! +15 نقطة");
  renderR2bQuests();
}

/* ============================================================
   94 — المستوى الأسطوري: درس قديم بنسخة أصعب ومؤقتة، نقاط مضاعفة
   ============================================================ */
let r2bLegend = null, r2bLegendTimer = null;
function renderR2bLegendary() {
  const done = doneLessons();
  const lessons = ALL_LESSONS.filter((l) => done.includes(l.id));
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👑 المستوى الأسطوري</h2>
  <p class="muted">أعد درساً قديماً أكملته بنسخة أصعب: 10 أسئلة، 10 ثوانٍ لكل سؤال، بلا ترجمة عربية في الخيارات. النجاح 70%+ يعطي <b>+40 نقطة (ضعف الدرس العادي)</b>.</p>
  ${lessons.length ? `<div class="grid2">${lessons.map((l) => `<button class="btn" onclick="r2bLegendStart('${l.id}')">👑 ${esc(l.titleAr)}<br><small class="muted">${esc(l.titleEn)}</small></button>`).join("")}</div>` : `<p class="muted">أكمل درساً واحداً على الأقل أولاً ليظهر هنا.</p>`}
  <div id="r2bLegendBox"></div></div>`;
}
function r2bLegendStart(id) {
  const lesson = ALL_LESSONS.find((l) => l.id === id);
  if (!lesson || !lesson.vocab.length) return;
  const pool = shuffle(lesson.vocab, rng(Date.now() % 100000)).slice(0, 10);
  const qs = pool.map((w) => {
    const wrong = shuffle(pool.filter((x) => x.en !== w.en), rng(Date.now() % 99991)).slice(0, 3).map((x) => x.en);
    return { w: w, opts: shuffle([w.en].concat(wrong), rng(Date.now() % 77777)) };
  });
  r2bLegend = { lesson: lesson, qs: qs, qi: 0, correct: 0, time: 10 };
  r2bLegendRender();
}
function r2bLegendRender() {
  const s = r2bLegend;
  const box = $("#r2bLegendBox");
  if (!box || !s) return;
  if (s.qi >= s.qs.length) { r2bLegendFinish(); return; }
  const q = s.qs[s.qi];
  s.time = 10;
  box.innerHTML = `<div class="word-card"><p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct} • الدرس: ${esc(s.lesson.titleAr)}</p>
  <div class="timer-big" id="r2bLegendTimer">⏱️ 10</div>
  <p>ما الكلمة الإنجليزية لـ <b>«${esc(q.w.ar)}»</b>؟</p>
  <div class="grid2">${q.opts.map((o, i) => `<button class="opt" onclick="r2bLegendAnswer(${i})">${esc(o)}</button>`).join("")}</div></div>`;
  clearInterval(r2bLegendTimer);
  r2bLegendTimer = setInterval(() => {
    if (nav !== "r2-legendary" || !r2bLegend) { clearInterval(r2bLegendTimer); return; }
    s.time--;
    const el = $("#r2bLegendTimer");
    if (el) el.textContent = "⏱️ " + s.time;
    if (s.time <= 0) { clearInterval(r2bLegendTimer); playSound("wrong"); s.qi++; r2bLegendRender(); }
  }, 1000);
}
function r2bLegendAnswer(i) {
  const s = r2bLegend;
  if (!s) return;
  clearInterval(r2bLegendTimer);
  const q = s.qs[s.qi];
  const ok = q.opts[i] === q.w.en;
  if (ok) { s.correct++; playSound("correct"); } else playSound("wrong");
  document.querySelectorAll("#r2bLegendBox .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.w.en) b.classList.add("correct"); });
  setTimeout(() => { s.qi++; r2bLegendRender(); }, 800);
}
async function r2bLegendFinish() {
  const s = r2bLegend;
  const box = $("#r2bLegendBox");
  clearInterval(r2bLegendTimer);
  const pct = Math.round((s.correct / s.qs.length) * 100);
  const passed = pct >= 70;
  if (passed) await awardXp(40, "legendary-" + s.lesson.id);
  else await awardXp(10, "legendary-try");
  r2bLegend = null;
  if (box) box.innerHTML = `<div class="center"><div class="big">${passed ? "👑🎉" : "💪"}</div>
  <h3>النتيجة: ${s.correct}/${s.qs.length} (${pct}%)</h3>
  <p>${passed ? "أسطوري! أتقنت الدرس بنسخته الصعبة — +40 نقطة." : "حاول مرة أخرى — تحتاج 70% للنقاط المضاعفة (أخذت +10 للمحاولة)."}</p>
  <button class="btn" onclick="renderR2bLegendary()">اختر درساً آخر 👑</button></div>`;
}

/* ============================================================
   95 — مسار الإتقان: لا تنتقل للدرس التالي في هذا المسار حتى ≥90%
   (مسار خاص بهذا العرض فقط — لا يغيّر منطق فتح الدروس في app.js)
   ============================================================ */
function r2bMasteryGet() { return r2bGet("ea2b_mastery", {}); }
function r2bMasteryPct(id) {
  const m = r2bMasteryGet()[id];
  if (!m || !m.t) return 0;
  return Math.round((m.c / m.t) * 100);
}
function renderR2bMastery() {
  const list = ALL_LESSONS;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎯 مسار الإتقان</h2>
  <p class="muted">مسارك الخاص: اختبر إتقان كل درس (5 أسئلة) — الدرس التالي في هذا المسار يبقى مقفلاً حتى تتقن الحالي بنسبة 90% فأكثر. هذا قفل داخل هذا العرض فقط، ولا يغيّر فتح الدروس العادي في التطبيق.</p>
  ${list.map((l, i) => {
    const pct = r2bMasteryPct(l.id);
    const prevPct = i === 0 ? 100 : r2bMasteryPct(list[i - 1].id);
    const locked = prevPct < 90;
    return `<div class="lesson-row ${pct >= 90 ? "done" : ""} ${locked ? "locked" : ""}">
    <div class="lesson-num">${pct >= 90 ? "✓" : i + 1}</div>
    <div style="flex:1"><b>${esc(l.titleAr)}</b><span>${esc(l.titleEn)} • إتقانك: ${pct}%</span>
    <div class="progress"><i style="width:${pct}%"></i></div></div>
    ${locked ? `<span class="muted">🔒 أتقن الدرس السابق أولاً (≥90%)</span>` : `<button class="btn small" onclick="r2bMasteryQuiz('${l.id}')">اختبر إتقانك ✍️</button>`}</div>`;
  }).join("")}
  <div id="r2bMasteryBox"></div></div>`;
}
let r2bMasteryQuizState = null;
function r2bMasteryQuiz(id) {
  const lesson = ALL_LESSONS.find((l) => l.id === id);
  if (!lesson) return;
  const pool = shuffle(lesson.vocab, rng(Date.now() % 100000)).slice(0, 5);
  if (pool.length < 3) return toast("⚠️ كلمات هذا الدرس قليلة للاختبار");
  r2bMasteryQuizState = { lesson: lesson, qs: pool.map((w) => ({ w: w, opts: shuffle([w.ar].concat(shuffle(pool.filter((x) => x.en !== w.en), rng(Date.now() % 99991)).slice(0, 3).map((x) => x.ar)), rng(Date.now() % 77777)) })), qi: 0, correct: 0 };
  r2bMasteryQuizRender();
}
function r2bMasteryQuizRender() {
  const s = r2bMasteryQuizState;
  const box = $("#r2bMasteryBox");
  if (!box || !s) return;
  if (s.qi >= s.qs.length) { r2bMasteryQuizFinish(); return; }
  const q = s.qs[s.qi];
  box.innerHTML = `<div class="word-card"><p class="muted">اختبار إتقان: ${esc(s.lesson.titleAr)} — سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <p class="en-word">ما معنى <b>${esc(q.w.en)}</b>؟</p>
  <div class="grid2">${q.opts.map((o, i) => `<button class="opt" onclick="r2bMasteryAnswer(${i})">${esc(o)}</button>`).join("")}</div></div>`;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
function r2bMasteryAnswer(i) {
  const s = r2bMasteryQuizState, q = s.qs[s.qi];
  const ok = q.opts[i] === q.w.ar;
  if (ok) { s.correct++; playSound("correct"); } else { playSound("wrong"); addHardWord(q.w); }
  s.qi++;
  r2bMasteryQuizRender();
}
async function r2bMasteryQuizFinish() {
  const s = r2bMasteryQuizState;
  const box = $("#r2bMasteryBox");
  const m = r2bMasteryGet();
  m[s.lesson.id] = { c: s.correct, t: s.qs.length };
  r2bSet("ea2b_mastery", m);
  const pct = Math.round((s.correct / s.qs.length) * 100);
  if (pct >= 90) await awardXp(20, "mastery-" + s.lesson.id);
  r2bMasteryQuizState = null;
  if (box) box.innerHTML = `<p class="banner ${pct >= 90 ? "" : "warn"}">${pct >= 90 ? "🎉 إتقان " + pct + "% — فتحت الدرس التالي في المسار! +20 نقطة" : "إتقانك " + pct + "% — تحتاج 90% لفتح الدرس التالي. راجع الدرس وحاول مجدداً."}</p>`;
  setTimeout(() => renderR2bMastery(), 2500);
}

/* ============================================================
   96 — الاختبار التكيّفي: الأسئلة تصعب أو تسهل حسب إجاباتك
   ============================================================ */
let r2bAdaptive = null;
function r2bAdaptiveState() {
  const s = r2bGet("ea2b_adaptive", {});
  return Object.assign({ level: 1, streak: 0, c: 0, t: 0 }, s);
}
function r2bAdaptiveSave(s) { r2bSet("ea2b_adaptive", { level: s.level, streak: s.streak, c: s.c, t: s.t }); }
function renderR2bAdaptive() {
  const st = r2bAdaptiveState();
  const acc = st.t ? Math.round((st.c / st.t) * 100) : 0;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧠 الاختبار التكيّفي</h2>
  <p class="muted">الأسئلة تصعب تلقائياً إذا أجبت صح 3 مرات متتالية، وتسهل إذا أخطأت مرتين متتاليتين. مستواك الآن: <b>${["", "سهل", "متوسط", "صعب"][st.level]}</b> • دقتك الكلية: ${acc}% (${st.c}/${st.t})</p>
  <button class="btn" onclick="r2bAdaptiveStart()">ابدأ جولة تكيّفية 🧠</button>
  <div id="r2bAdaptiveBox"></div></div>`;
}
function r2bAdaptiveStart() {
  const st = r2bAdaptiveState();
  const pool = shuffle(poolVocab(), rng(Date.now() % 100000));
  const w = pool[0];
  const wrongs = shuffle(pool.filter((x) => x.en !== w.en), rng(Date.now() % 99991)).slice(0, 3);
  let q;
  if (st.level === 1) q = { type: "vocab", prompt: `ما معنى <b>${esc(w.en)}</b>؟`, opts: shuffle([w.ar].concat(wrongs.map((x) => x.ar)), rng(Date.now() % 77777)), answer: w.ar, w: w };
  else if (st.level === 2) q = { type: "vocab", prompt: `ما الكلمة الإنجليزية لـ <b>«${esc(w.ar)}»</b>؟`, opts: shuffle([w.en].concat(wrongs.map((x) => x.en)), rng(Date.now() % 77777)), answer: w.en, w: w };
  else {
    const sent = (w.ex || ("I use " + w.en + " every day.")).replace(new RegExp(w.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "_____");
    q = { type: "grammar", prompt: `أكمل الجملة: <span class="en-sentence" dir="ltr">${esc(sent)}</span>`, opts: shuffle([w.en].concat(wrongs.map((x) => x.en)), rng(Date.now() % 77777)), answer: w.en, w: w };
  }
  r2bAdaptive = { st: st, q: q };
  const box = $("#r2bAdaptiveBox");
  if (!box) return;
  box.innerHTML = `<div class="word-card"><p class="muted">المستوى: ${["", "سهل", "متوسط", "صعب"][st.level]} • دقتك: ${st.t ? Math.round((st.c / st.t) * 100) : 0}%</p>
  <p>${q.prompt}</p>
  <div class="grid2">${q.opts.map((o, i) => `<button class="opt" onclick="r2bAdaptiveAnswer(${i})">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="r2bAdaptiveFeed"></p></div>`;
}
function r2bAdaptiveAnswer(i) {
  const s = r2bAdaptive;
  if (!s) return;
  const ok = s.q.opts[i] === s.q.answer;
  const st = s.st;
  st.t++;
  if (ok) {
    st.c++; st.streak = (st.streak || 0) + 1;
    playSound("correct");
    if (st.streak >= 3 && st.level < 3) { st.level++; st.streak = 0; toast("⬆️ مستواك صعُب الآن — أحسنت!"); }
  } else {
    st.streak = (st.streak || 0) - 1;
    playSound("wrong");
    addHardWord(s.q.w);
    if (st.streak <= -2 && st.level > 1) { st.level--; st.streak = 0; toast("⬇️ الأسئلة سهلت قليلاً — لا بأس، واصل!"); }
  }
  r2bAdaptiveSave(st);
  document.querySelectorAll("#r2bAdaptiveBox .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === s.q.answer) b.classList.add("correct"); });
  const feed = $("#r2bAdaptiveFeed");
  if (feed) feed.innerHTML = ok ? "✅ صحيح!" : ("❌ الإجابة الصحيحة: <b>" + esc(s.q.answer) + "</b>" + r2bExplainHTML(s.q.type));
  if (ok && st.c % 5 === 0) awardXp(5, "adaptive");
  setTimeout(() => { if (nav === "r2-adaptive") { renderR2bAdaptive(); r2bAdaptiveStart(); } }, ok ? 900 : 2600);
}

/* ============================================================
   97 / 98 — خطة دراسة شخصية + مستوى CEFR (A1 → C2 حسب نقاطك)
   ============================================================ */
function r2bCefrOf(xp) {
  let cur = r2bCefr[0];
  for (const l of r2bCefr) if (xp >= l.minXp) cur = l;
  const idx = r2bCefr.indexOf(cur);
  return { cur: cur, next: r2bCefr[idx + 1] || null };
}
function renderR2bPlan() {
  const cefr = r2bCefrOf(me.xp || 0);
  const remaining = totalLessons() - doneLessons().length;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🗓️ خطتي الدراسية + مستواي CEFR</h2>
  <div class="stat-box"><div class="big">${cefr.cur.code} — ${esc(cefr.cur.nameAr)}</div>
  <p class="muted">مستواك حسب نقاطك (${me.xp || 0} XP) على مقياس CEFR العالمي (A1 مبتدئ → C2 إتقان).
  ${cefr.next ? `تحتاج ${cefr.next.minXp - (me.xp || 0)} نقطة أخرى للوصول إلى ${cefr.next.code} (${esc(cefr.next.nameAr)}).` : "وصلت إلى أعلى مستوى! 🎉"}</p>
  <div class="grid3">${r2bCefr.map((l) => `<div class="pill" style="${(me.xp || 0) >= l.minXp ? "background:#f59e0b;color:#111" : ""}">${l.code} — ${esc(l.nameAr)}<br><small>${l.minXp} XP</small></div>`).join("")}</div></div>
  <h3>📅 خطتي</h3>
  <p class="muted">باقي لك ${remaining} درساً من ${totalLessons()} — الدرس الواحد يحتاج نحو 20 دقيقة.</p>
  <label>هدفك (مستوى CEFR)</label>
  <select id="r2bPlanTarget">${r2bCefr.map((l) => `<option value="${l.code}" ${l.code === (cefr.next ? cefr.next.code : cefr.cur.code) ? "selected" : ""}>${l.code} — ${esc(l.nameAr)} (${l.minXp} XP)</option>`).join("")}</select>
  <label>كم يوماً في الأسبوع تدرس؟</label>
  <input id="r2bPlanDays" type="number" min="1" max="7" value="5">
  <label>كم دقيقة في اليوم؟</label>
  <input id="r2bPlanMins" type="number" min="10" max="180" value="30">
  <button class="btn" onclick="r2bPlanCalc()">احسب تاريخ الإنهاء المتوقع 📅</button>
  <div id="r2bPlanOut"></div></div>`;
}
function r2bPlanCalc() {
  const targetCode = ($("#r2bPlanTarget")?.value || "B1");
  const daysPerWeek = Math.max(1, Math.min(7, parseInt($("#r2bPlanDays")?.value || "5", 10) || 5));
  const mins = Math.max(10, parseInt($("#r2bPlanMins")?.value || "30", 10) || 30);
  const target = r2bCefr.find((l) => l.code === targetCode) || r2bCefr[2];
  const needXp = Math.max(0, target.minXp - (me.xp || 0));
  const lessonsLeft = Math.max(0, totalLessons() - doneLessons().length);
  const minsForLessons = lessonsLeft * 20;
  const xpPerMin = 0.5; // تقدير: ~30 نقطة في ساعة دراسة نشطة
  const minsForXp = Math.ceil(needXp / xpPerMin);
  const totalMins = Math.max(minsForLessons, minsForXp);
  const studyDays = Math.ceil(totalMins / mins);
  const weeks = Math.ceil(studyDays / daysPerWeek);
  const finish = new Date();
  finish.setDate(finish.getDate() + Math.ceil((studyDays / daysPerWeek) * 7));
  const out = $("#r2bPlanOut");
  if (!out) return;
  r2bSet("ea2b_plan", { target: targetCode, daysPerWeek: daysPerWeek, mins: mins, finish: finish.toISOString().slice(0, 10) });
  out.innerHTML = `<div class="accent-box"><b>📅 تاريخ الإنهاء المتوقع للوصول إلى ${target.code} (${esc(target.nameAr)}): ${finish.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</b>
  <p class="muted">تحتاج نحو ${totalMins} دقيقة دراسة (${studyDays} يوم دراسة × ${mins} دقيقة، ${daysPerWeek} أيام أسبوعياً ≈ ${weeks} أسبوعاً).<br>
  • دروس باقية: ${lessonsLeft} درساً (${minsForLessons} دقيقة) • نقاط باقية للهدف: ${needXp} XP.<br>
  💡 الخطة تقدير تقريبي — التزم بالجدول وستصل. كل درس تكمله يقرّب التاريخ!</p></div>`;
}

/* ============================================================
   99 — امتحان تجريبي بنمط IELTS/TOEFL (قراءة + استماع TTS + أسئلة)
   ============================================================ */
let r2bMock = null;
const r2bMockReading = "Computers are machines that follow instructions. A program is a list of instructions written in a programming language, like Python or JavaScript. When you open an app on your phone, the computer reads the program and does what it says, step by step. If there is a mistake in the program, we call it a bug. Programmers test their code again and again to find bugs and fix them. Good software is fast, safe, and easy to use.";
const r2bMockListen = "Hello, and welcome to our computer class. Today we will learn about the internet. The internet connects computers all over the world. When you send a message, it travels in small pieces called packets. Please listen carefully and take notes.";
function renderR2bMock() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎓 امتحان تجريبي (IELTS/TOEFL)</h2>
  <p class="muted">نموذج قصير بنمط الامتحانات الرسمية: قراءة (3 أسئلة) + استماع (سؤالان، يُقرأ عليك صوتياً) — مع الإجابات والنصائح في النهاية. ليس امتحاناً رسمياً، بل تدريب بنفس النمط.</p>
  <button class="btn" onclick="r2bMockStart()">ابدأ الامتحان التجريبي 🎓</button>
  <div id="r2bMockBox"></div></div>`;
}
function r2bMockStart() {
  r2bMock = { qi: 0, correct: 0, wrongTypes: [], qs: [
    { sec: "📖 القراءة", type: "vocab", q: "What is a program?", opts: ["A list of instructions for a computer", "A kind of phone", "A computer screen", "A mistake in code"], a: 0 },
    { sec: "📖 القراءة", type: "vocab", q: "What do we call a mistake in a program?", opts: ["A virus", "A bug", "A packet", "A language"], a: 1 },
    { sec: "📖 القراءة", type: "grammar", q: "According to the text, good software is…", opts: ["slow and expensive", "fast, safe, and easy to use", "written only in Python", "never tested"], a: 1 },
    { sec: "🎧 الاستماع", type: "vocab", q: "What connects computers all over the world?", opts: ["The screen", "The internet", "The keyboard", "The battery"], a: 1 },
    { sec: "🎧 الاستماع", type: "grammar", q: "When you send a message, it travels in…", opts: ["big boxes", "small pieces called packets", "paper letters", "one second only"], a: 1 }
  ]};
  r2bMockRender();
}
function r2bMockRender() {
  const s = r2bMock;
  const box = $("#r2bMockBox");
  if (!box || !s) return;
  if (s.qi >= s.qs.length) { r2bMockFinish(); return; }
  const q = s.qs[s.qi];
  const isListen = q.sec.indexOf("استماع") >= 0;
  box.innerHTML = `<div class="word-card"><p class="muted">${q.sec} • سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  ${isListen ? `<button class="btn" onclick="speak('${r2bMockListen.replace(/'/g, "")}');r2bStatInc('listen',1)">🔊 اسمع المقطع الصوتي</button><p class="muted">اسمع المقطع ثم أجب — يمكنك إعادته.</p>`
    : `<p class="en-sentence" dir="ltr" style="font-size:15px">${r2bMockReading}</p><button class="btn small ghost" onclick="speak('${r2bMockReading.replace(/'/g, "")}')">🔊 اسمع النص</button>`}
  <p><b>${esc(q.q)}</b></p>
  <div class="grid2">${q.opts.map((o, i) => `<button class="opt" onclick="r2bMockAnswer(${i})">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="r2bMockFeed"></p></div>`;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
function r2bMockAnswer(i) {
  const s = r2bMock, q = s.qs[s.qi];
  const ok = i === q.a;
  if (ok) { s.correct++; playSound("correct"); }
  else { playSound("wrong"); s.wrongTypes.push(q.type); }
  document.querySelectorAll("#r2bMockBox .opt").forEach((b, bi) => { b.disabled = true; if (bi === q.a) b.classList.add("correct"); else if (bi === i) b.classList.add("wrong"); });
  const feed = $("#r2bMockFeed");
  if (feed) feed.innerHTML = ok ? "✅ صحيح!" : ("❌ الإجابة الصحيحة: <b>" + esc(q.opts[q.a]) + "</b>" + r2bExplainHTML(q.type));
  setTimeout(() => { s.qi++; r2bMockRender(); }, ok ? 1000 : 3200);
}
async function r2bMockFinish() {
  const s = r2bMock;
  const box = $("#r2bMockBox");
  const pct = Math.round((s.correct / s.qs.length) * 100);
  if (pct >= 60) await awardXp(30, "mock-test");
  r2bMock = null;
  if (box) box.innerHTML = `<div class="center"><div class="big">${pct >= 60 ? "🎓🎉" : "💪"}</div>
  <h3>نتيجتك: ${s.correct}/${s.qs.length} (${pct}%)</h3>
  <p>${pct >= 60 ? "ممتاز! مستواك يقترب من نمط الامتحانات الرسمية — +30 نقطة." : "لا بأس — راجع الأخطاء بالأسفل وحاول مجدداً."}</p></div>
  <div class="accent-box"><b>💡 نصائح IELTS/TOEFL:</b>
  <p class="muted">• في القراءة: اقرأ السؤال أولاً ثم ابحث عن الإجابة في النص، لا تقرأ كل كلمة.<br>
  • في الاستماع: دوّن كلمات مفتاحية أثناء الاستماع ولا تنتظر فهم كل كلمة.<br>
  • إجاباتك الخاطئة كانت في: ${s.wrongTypes.length ? [...new Set(s.wrongTypes)].map((t) => t === "vocab" ? "المفردات" : "القواعد").join("، ") : "لا أخطاء — ممتاز!"} — راجع قسم «اشرح خطئي» لشرح القاعدة.<br>
  • الإجابات الصحيحة: 1) A list of instructions 2) A bug 3) fast, safe, and easy to use 4) The internet 5) small pieces called packets.</p></div>
  <button class="btn" onclick="r2bMockStart()">أعد الامتحان 🔄</button>`;
}

/* ============================================================
   100 — تقرير المهارات برسم بياني (CSS فقط)
   ============================================================ */
async function r2bRecCount() {
  try {
    const db = await idbOpen();
    const keys = await new Promise((res, rej) => { const q = db.transaction("recs").objectStore("recs").getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); });
    return keys.filter((k) => String(k).indexOf("::") >= 0).length;
  } catch (e) { return r2bStatGet("rec"); }
}
async function renderR2bSkills() {
  const favs = getFavs().length;
  const srs = Object.keys(getSrs()).length;
  const mastery = r2bMasteryGet();
  const mVals = Object.values(mastery);
  const grammarPct = mVals.length ? Math.round(mVals.reduce((a, m) => a + (m.t ? (m.c / m.t) * 100 : 0), 0) / mVals.length) : 0;
  const vocabPct = Math.min(100, favs + srs);
  const listenPct = Math.min(100, r2bStatGet("listen") * 10);
  const recs = await r2bRecCount();
  const speakPct = Math.min(100, recs * 10);
  const bar = (label, pct, note) => `<div style="margin:10px 0"><b>${label}</b> — ${pct}%<div class="bar"><i style="width:${pct}%"></i></div><small class="muted">${note}</small></div>`;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📊 تقرير مهاراتي</h2>
  <p class="muted">قوتك في كل مهارة — محسوبة من بيانات جهازك فقط (لا درجات آلية مزيّفة):</p>
  ${bar("📚 المفردات", vocabPct, favs + " كلمة محفوظة + " + srs + " كلمة في المراجعة المتباعدة")}
  ${bar("📖 القواعد", grammarPct, mVals.length ? "متوسط دقتك في اختبارات الإتقان (" + mVals.length + " درساً)" : "لم تختبر إتقان أي درس بعد — ابدأ من «مسار الإتقان»")}
  ${bar("🎧 الاستماع", listenPct, r2bStatGet("listen") + " جلسة استماع سُجّلت في أقسام التطبيق (إملاء، امتحان تجريبي، غرفة صوتية)")}
  ${bar("🗣️ التحدث", speakPct, recs + " تسجيلاً صوتياً محفوظاً على جهازك")}
  <div class="accent-box"><b>💡 نصيحة:</b><p class="muted">${Math.min(vocabPct, grammarPct, listenPct, speakPct) === speakPct ? "أضعف مهارة لديك التحدث — سجّل صوتك كل يوم من «تدريب النطق» أو الغرفة الصوتية." : Math.min(vocabPct, grammarPct, listenPct, speakPct) === listenPct ? "أضعف مهارة لديك الاستماع — جرّب «الإملاء الصوتي» وقسم «استماع فقط»." : Math.min(vocabPct, grammarPct, listenPct, speakPct) === grammarPct ? "أضعف مهارة لديك القواعد — راجع قسم «القواعد» و«اشرح خطئي»." : "أضعف مهارة لديك المفردات — أكمل تحدي اليوم واحفظ كلمات جديدة."}</p></div>
  <button class="btn" onclick="setNav('r2-mastery')">🎯 حسّن أضعف مهارة من مسار الإتقان</button></div>`;
}

/* ============================================================
   101 — لوحة الأدمن للمهارات (للأدمن فقط)
   ============================================================ */
async function renderR2bAdminSkills() {
  if (!me?.is_admin) {
    view.innerHTML = `<div class="card">${r2bBack()}<h2>👑 لوحة الأدمن للمهارات</h2><p class="muted">هذا القسم للأدمن فقط.</p></div>`;
    return;
  }
  const board = await loadBoard(true);
  const acts = await loadActivity(60, true);
  const actCount = {};
  (acts || []).forEach((a) => { actCount[a.user_id] = (actCount[a.user_id] || 0) + 1; });
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👑 لوحة الأدمن للمهارات</h2>
  <p class="muted">إتقان كل عضو في كل مهارة (تقديرات من النقاط والدروس والنشاط — ليست درجات امتحان رسمية)، وليس نشاطه فقط.</p>
  ${board.length ? board.map((u) => {
    const lessons = (u.lessons_completed || []).length;
    const vocab = Math.min(100, Math.round((lessons / Math.max(1, totalLessons())) * 100));
    const grammar = Math.min(100, Math.round((u.xp || 0) / 35));
    const act = actCount[u.id] || 0;
    const listen = Math.min(100, act * 8);
    return `<div class="word-card"><b>${esc(u.username)}</b> <span class="level-tag">${esc(levelOf(u.level).nameAr)}</span> <small class="muted">${u.xp || 0} XP • ${lessons} درساً • ${u.streak || 0} يوم سلسلة • ${act} نشاطاً أخيراً</small>
    <div style="margin-top:6px">📚 مفردات ${vocab}%<div class="bar"><i style="width:${vocab}%"></i></div>
    📖 قواعد (تقدير) ${grammar}%<div class="bar"><i style="width:${grammar}%"></i></div>
    🎧 نشاط/استماع (تقدير) ${listen}%<div class="bar"><i style="width:${listen}%"></i></div></div></div>`;
  }).join("") : `<p class="muted">لا أعضاء معتمدين بعد.</p>`}</div>`;
}

/* ============================================================
   102 — مراجعة الأقران: صديق يصحح كتابتك/تسجيلك، وتقيّم تصحيحه
   ============================================================ */
let r2bPeerCache = [];
async function renderR2bPeer() {
  const ids = await r2bFriendIds();
  ids.add(me.id);
  const res = await r2bLoadList("peer_reviews", "ea2b_peer", "created_at");
  const all = (res.rows || []).filter((p) => ids.has(p.author_id) || (p.reviewer_id && ids.has(p.reviewer_id)));
  r2bPeerCache = all;
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤝 مراجعة الأقران</h2>
  <p class="muted">أرسل كتابة أو تسجيلاً، فيصححه صديق، ثم تقيّم تصحيحه من 1 إلى 5 نجوم.</p>
  ${r2bFriendsNote()}${res.server ? "" : r2bSqlNote()}
  <label>نوع العمل</label>
  <select id="r2bPeerKind"><option value="writing">✍️ كتابة إنجليزية</option><option value="recording">🎙️ تسجيل صوتي (اكتب ما قلته هنا)</option></select>
  <label>اكتب نصك بالإنجليزية</label>
  <textarea id="r2bPeerText" rows="3" dir="ltr" placeholder="Write your English text here…"></textarea>
  <button class="btn" onclick="r2bPeerSubmit()">أرسل للمراجعة 🤝</button>
  ${all.length ? all.map((p, i) => `<div class="word-card">
    <p><b>${esc(p.author_name || p.username || "صديق")}</b> <span class="tag">${p.kind === "recording" ? "🎙️ تسجيل" : "✍️ كتابة"}</span> <span class="pill">${p.status === "reviewed" ? "تمت المراجعة ✅" : "بانتظار مراجع ⏳"}</span> <small class="muted">${timeAgo(p.created_at)}</small></p>
    <p class="en-sentence" dir="ltr">${esc(p.content)}</p>
    ${p.feedback ? `<div class="accent-box"><b>✏️ تصحيح ${esc(p.reviewer_name || "صديق")}:</b><p dir="ltr">${esc(p.feedback)}</p>${p.rating ? `<p>تقييمك للتصحيح: ${"⭐".repeat(p.rating)} (${p.rating}/5)</p>` : ""}</div>` : ""}
    ${p.author_id !== me.id && !p.feedback ? `<div class="input-row"><input id="r2bPeerFb-${i}" placeholder="اكتب تصحيحك هنا…" dir="ltr"><button class="btn small" onclick="r2bPeerReview(${i})">صحّح ✏️</button></div>` : ""}
    ${p.author_id === me.id && p.feedback && !p.rating ? `<p class="muted">قيّم التصحيح:</p><div class="input-row">${[1, 2, 3, 4, 5].map((n) => `<button class="btn small" onclick="r2bPeerRate(${i},${n})">${"⭐".repeat(n)}</button>`).join("")}</div>` : ""}
  </div>`).join("") : `<p class="muted">لا أعمال للمراجعة بعد — كن أول من يرسل نصاً! 🇬🇧</p>`}</div>`;
}
async function r2bPeerSubmit() {
  const kind = $("#r2bPeerKind")?.value || "writing";
  const text = ($("#r2bPeerText")?.value || "").trim();
  if (!text) return toast("✏️ اكتب نصك أولاً");
  if (/[\u0600-\u06FF]/.test(text)) return toast("🇬🇧 اكتب بالإنجليزية فقط");
  await r2bInsert("peer_reviews", "ea2b_peer", { author_id: me.id, author_name: me.username, kind: kind, content: text, feedback: null, rating: null, status: "open" });
  toast("✅ أُرسل عملك — أصدقاؤك يراجعونه الآن");
  renderR2bPeer();
}
async function r2bPeerReview(i) {
  const p = r2bPeerCache[i];
  if (!p) return;
  const inp = $("#r2bPeerFb-" + i);
  const fb = (inp?.value || "").trim();
  if (!fb) return toast("✏️ اكتب تصحيحك أولاً");
  if (!DEMO && sb) {
    try { const res = await sb.from("peer_reviews").update({ reviewer_id: me.id, feedback: fb, status: "reviewed" }).eq("id", p.id); if (!res.error) { toast("✅ تم إرسال تصحيحك"); renderR2bPeer(); return; } } catch (e) {}
  }
  r2bLocalUpdate("ea2b_peer", p.id, { reviewer_id: me.id, reviewer_name: me.username, feedback: fb, status: "reviewed" });
  toast("✅ تم إرسال تصحيحك");
  renderR2bPeer();
}
async function r2bPeerRate(i, n) {
  const p = r2bPeerCache[i];
  if (!p) return;
  if (!DEMO && sb) {
    try { const res = await sb.from("peer_reviews").update({ rating: n }).eq("id", p.id); if (!res.error) { toast("⭐ شكراً لتقييمك!"); renderR2bPeer(); return; } } catch (e) {}
  }
  r2bLocalUpdate("ea2b_peer", p.id, { rating: n });
  toast("⭐ شكراً لتقييمك!");
  renderR2bPeer();
}

/* ============================================================
   103 — منتدى سؤال وجواب (بالإنجليزية، للأصدقاء)
   ============================================================ */
let r2bForumCache = [];
async function renderR2bForum() {
  const ids = await r2bFriendIds();
  ids.add(me.id);
  const posts = await r2bLoadList("forum_posts", "ea2b_forum_posts", "created_at");
  const answers = await r2bLoadList("forum_answers", "ea2b_forum_answers", "created_at");
  const list = (posts.rows || []).filter((p) => ids.has(p.author_id));
  r2bForumCache = list;
  const ansBy = {};
  (answers.rows || []).forEach((a) => { (ansBy[a.post_id] = ansBy[a.post_id] || []).push(a); });
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>❓ منتدى الأسئلة والأجوبة</h2>
  <p class="muted">اسأل سؤالاً بالإنجليزية، وأصدقاؤك يجيبون. أسئلة عن الإنجليزية أو الكمبيوتر أو الدراسة.</p>
  ${r2bFriendsNote()}${posts.server ? "" : r2bSqlNote()}
  <div class="input-row"><input id="r2bForumQ" placeholder="Ask a question in English…" dir="ltr">
  <button class="btn" onclick="r2bForumAsk()">اسأل ❓</button></div>
  ${list.length ? list.map((p, i) => {
    const ans = ansBy[p.id] || [];
    return `<div class="word-card"><p><b>${esc(p.author_name || p.username || "صديق")}</b> <small class="muted">${timeAgo(p.created_at)}</small></p>
    <p class="en-sentence" dir="ltr">❓ ${esc(p.question)}</p>
    ${ans.map((a) => `<div class="accent-box"><b>💬 ${esc(a.author_name || a.username || "صديق")}:</b><p dir="ltr">${esc(a.answer)}</p></div>`).join("")}
    <div class="input-row"><input id="r2bForumAns-${i}" placeholder="Answer in English…" dir="ltr">
    <button class="btn small ghost" onclick="r2bForumAnswer(${i})">أجب 💬</button></div></div>`;
  }).join("") : `<p class="muted">لا أسئلة بعد — كن أول من يسأل! 🇬🇧</p>`}</div>`;
}
async function r2bForumAsk() {
  const inp = $("#r2bForumQ");
  const q = (inp?.value || "").trim();
  if (!q) return toast("✏️ اكتب سؤالك أولاً");
  if (/[\u0600-\u06FF]/.test(q)) return toast("🇬🇧 اسأل بالإنجليزية فقط");
  await r2bInsert("forum_posts", "ea2b_forum_posts", { author_id: me.id, author_name: me.username, question: q });
  toast("✅ نُشر سؤالك في المنتدى");
  renderR2bForum();
}
async function r2bForumAnswer(i) {
  const p = r2bForumCache[i];
  if (!p) return;
  const inp = $("#r2bForumAns-" + i);
  const a = (inp?.value || "").trim();
  if (!a) return toast("✏️ اكتب إجابتك أولاً");
  await r2bInsert("forum_answers", "ea2b_forum_answers", { post_id: p.id, author_id: me.id, author_name: me.username, answer: a });
  toast("✅ أُرسلت إجابتك");
  renderR2bForum();
}

/* ============================================================
   104 — الإملاء الصوتي: اسمع الجملة واكتبها ثم قارن
   ============================================================ */
let r2bDict = null;
function r2bDictSentences() {
  const base = [
    "I am a software engineer.",
    "The computer is fast and easy to use.",
    "I learn English every day.",
    "Please open the application and click start.",
    "My friend writes code in Python.",
    "The internet connects people all over the world.",
    "I drink coffee in the morning.",
    "We test the program before we publish it.",
    "Knowledge is power, but practice makes it real.",
    "Please write your name and address here.",
    "The schedule changed because of the weather.",
    "I received your message yesterday evening.",
    "Learning a language needs patience and daily practice.",
    "The library opens at nine in the morning.",
    "She answered the question correctly.",
    "Our team will finish the project next week."
  ];
  const fromStories = (typeof STORIES !== "undefined" && Array.isArray(STORIES)) ? STORIES.flatMap((s) => s.lines || []).filter(Boolean) : [];
  return base.concat(fromStories).slice(0, 40);
}
function renderR2bDictation() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>✍️ الإملاء الصوتي</h2>
  <p class="muted">اسمع الجملة واكتبها كما سمعتها بالضبط، ثم قارن — كل كلمة صحيحة تُحسب. النجاح 80%+ يعطي +15 نقطة.</p>
  <button class="btn" onclick="r2bDictStart()">جملة جديدة 🎧</button>
  <div id="r2bDictBox"></div></div>`;
}
function r2bDictStart() {
  const list = r2bDictSentences();
  const s = list[Math.floor(Math.random() * list.length)];
  r2bDict = { sentence: s };
  const box = $("#r2bDictBox");
  if (!box) return;
  box.innerHTML = `<div class="word-card">
  <button class="btn" onclick="speak('${esc(s.replace(/'/g, ""))}');r2bStatInc('listen',1)">🔊 اسمع الجملة</button>
  <button class="btn ghost" onclick="speakSlow('${esc(s.replace(/'/g, ""))}')">🐢 اسمع ببطء</button>
  <label>اكتب ما سمعته بالضبط</label>
  <textarea id="r2bDictInput" rows="2" dir="ltr" placeholder="Type what you heard…"></textarea>
  <button class="btn green" onclick="r2bDictCheck()">قارن ✍️</button>
  <div id="r2bDictOut"></div></div>`;
}
function r2bDictNorm(t) { return (t || "").toLowerCase().replace(/[^a-z0-9\s']/g, "").replace(/\s+/g, " ").trim(); }
async function r2bDictCheck() {
  const s = r2bDict;
  if (!s) return;
  const typed = ($("#r2bDictInput")?.value || "").trim();
  if (!typed) return toast("✏️ اكتب الجملة أولاً");
  const orig = r2bDictNorm(s.sentence).split(" ");
  const got = r2bDictNorm(typed).split(" ");
  const max = Math.max(orig.length, got.length);
  let correct = 0;
  const html = orig.map((w, i) => {
    const ok = got[i] === w;
    if (ok) correct++;
    return `<span class="pill" style="${ok ? "background:#dcfce7;color:#15803d" : "background:#fee2e2;color:#b91c1c"}">${esc(w)}</span>`;
  }).join(" ");
  const pct = Math.round((correct / orig.length) * 100);
  if (pct >= 80) await awardXp(15, "dictation");
  /* مقارنة حرف حرف للكلمات الخاطئة — يوريك الحرف اللي جلى منك */
  const wrongHtml = orig.map((w, i) => got[i] === w ? "" :
    `<p class="muted" style="margin:4px 0"><span dir="ltr">${r2bLetterDiff(w, got[i] || "")}</span> ← كتبت: <span dir="ltr">${esc(got[i] || "—")}</span></p>`).join("");
  const out = $("#r2bDictOut");
  if (out) out.innerHTML = `<div class="accent-box"><b>نتيجتك: ${correct}/${orig.length} كلمة صحيحة (${pct}%)</b><p>${html}</p>
  ${wrongHtml ? `<p><b>الكلمات التي تحتاج تصحيحاً (حرف حرف):</b></p>${wrongHtml}` : ""}
  <p class="muted">الجملة الأصلية: <span dir="ltr">${esc(s.sentence)}</span><br>ما كتبته: <span dir="ltr">${esc(typed)}</span></p>
  ${pct >= 80 ? "<p>🎉 ممتاز! +15 نقطة.</p>" : "<p>💡 أعد الاستماع ببطء (🐢) ولاحظ الكلمات التي فاتتك.</p>"}</div>
  <button class="btn" onclick="r2bDictStart()">جملة جديدة 🎧</button>`;
}

/* ============================================================
   105 — الترجمة الحرفية: كلمة بكلمة بجانب الترجمة الطبيعية
   ============================================================ */
function renderR2bLiteral() {
  const items = r2bLiteral.length ? r2bLiteral : [{ en: "How are you?", literal: "كيف حال أنت؟", natural: "كيف حالك؟" }];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔤 الترجمة الحرفية</h2>
  <p class="muted">لماذا لا تترجم الإنجليزية كلمة بكلمة؟ لأن كل لغة ترتّب المعنى بطريقتها — قارن الترجمة الحرفية بالطبيعية لتفهم الفرق.</p>
  ${items.map((t) => `<div class="word-card">
    <p class="en-word" dir="ltr">${esc(t.en)}</p>
    <p><span class="tag">حرفياً (كلمة بكلمة)</span><br><b>${esc(t.literal)}</b></p>
    <p><span class="tag">الترجمة الطبيعية</span><br><b style="color:#15803d">${esc(t.natural)}</b></p>
    <button class="speak-btn" onclick="speak('${esc(t.en).replace(/'/g, "")}')">🔊</button></div>`).join("")}
  <div class="accent-box"><b>💡 القاعدة الذهبية:</b><p class="muted">افهم المعنى كاملاً ثم عبّر عنه بعربيتك الطبيعية — الترجمة الحرفية للتدريب فقط، لا للكلام اليومي.</p></div></div>`;
}

/* ============================================================
   106 — إعلانات الأدمن (للأدمن النشر، وللكل الظهور في الرئيسية)
   ============================================================ */
async function renderR2bAnnounce() {
  const res = await r2bLoadList("announcements", "ea2b_announcements", "created_at");
  const list = res.rows || [];
  if (list.length) r2bSet("ea2b_announce_latest", list[0]);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📢 إعلانات الأدمن</h2>
  ${me?.is_admin ? `<p class="muted">اكتب إعلاناً يظهر للجميع في أعلى الرئيسية.</p>
  <textarea id="r2bAnnText" rows="3" placeholder="اكتب الإعلان هنا…"></textarea>
  <button class="btn" onclick="r2bAnnPost()">انشر الإعلان 📢</button>` : `<p class="muted">هذا القسم يعرض إعلانات الأدمن — النشر للأدمن فقط.</p>`}
  ${list.length ? list.map((a) => `<div class="word-card"><p><b>📢 ${esc(a.author_name || a.username || "الأدمن")}</b> <small class="muted">${timeAgo(a.created_at)}</small></p><p>${esc(a.text)}</p></div>`).join("") : `<p class="muted">لا إعلانات بعد.</p>`}</div>`;
}
async function r2bAnnPost() {
  if (!me?.is_admin) return toast("⛔ النشر للأدمن فقط");
  const ta = $("#r2bAnnText");
  const text = (ta?.value || "").trim();
  if (!text) return toast("✏️ اكتب الإعلان أولاً");
  const res = await r2bInsert("announcements", "ea2b_announcements", { author_id: me.id, author_name: me.username, text: text });
  r2bSet("ea2b_announce_latest", res.saved);
  toast("📢 نُشر الإعلان — يظهر للجميع في الرئيسية");
  renderR2bAnnounce();
}

/* ============================================================
   تسجيل الطرق + القائمة الجانبية + بانر الرئيسية
   ============================================================ */
EA_ROUTES["r2-explain"] = renderR2bExplain;
EA_ROUTES["r2-moments"] = renderR2bMoments;
EA_ROUTES["r2-voice-room"] = renderR2bVoiceRoom;
EA_ROUTES["r2-chat-fix"] = renderR2bChatFix;
EA_ROUTES["r2-voice-text"] = renderR2bVoiceText;
EA_ROUTES["r2-partner"] = renderR2bPartner;
EA_ROUTES["r2-chatbot"] = renderR2bChatbot;
EA_ROUTES["r2-shop"] = renderR2bShop;
EA_ROUTES["r2-leagues"] = renderR2bLeagues;
EA_ROUTES["r2-quests"] = renderR2bQuests;
EA_ROUTES["r2-legendary"] = renderR2bLegendary;
EA_ROUTES["r2-mastery"] = renderR2bMastery;
EA_ROUTES["r2-adaptive"] = renderR2bAdaptive;
EA_ROUTES["r2-plan"] = renderR2bPlan;
EA_ROUTES["r2-mock"] = renderR2bMock;
EA_ROUTES["r2-skills"] = renderR2bSkills;
EA_ROUTES["r2-admin-skills"] = renderR2bAdminSkills;
EA_ROUTES["r2-peer"] = renderR2bPeer;
EA_ROUTES["r2-forum"] = renderR2bForum;
EA_ROUTES["r2-dictation"] = renderR2bDictation;
EA_ROUTES["r2-literal"] = renderR2bLiteral;
EA_ROUTES["r2-announce"] = renderR2bAnnounce;

window.EA_DRAWER_FNS.push(function () {
  const secs = [
    { title: "تواصل وتحدث", items: [
      { ico: "📸", nav: "r2-moments", name: "لحظات", desc: "جملة يصححها الأصدقاء" },
      { ico: "🎙️", nav: "r2-voice-room", name: "الغرفة الصوتية", desc: "رسائل صوتية كل جمعة" },
      { ico: "✏️", nav: "r2-chat-fix", name: "تصحيح الدردشة", desc: "صحّح أي رسالة" },
      { ico: "🎤", nav: "r2-voice-text", name: "الصوت إلى نص", desc: "حوّل كلامك لنص" },
      { ico: "🤝", nav: "r2-partner", name: "شريك الأسبوع", desc: "شريك محادثة حسب مستواك" },
      { ico: "🤖", nav: "r2-chatbot", name: "محادثة روبوت", desc: "تدرّب على الحوار" },
      { ico: "❓", nav: "r2-forum", name: "منتدى الأسئلة", desc: "اسأل وأجب بالإنجليزية" },
      { ico: "🤝", nav: "r2-peer", name: "مراجعة الأقران", desc: "صحّح وقيّم التصحيح" }
    ]},
    { title: "تحفيز وتقدّم", items: [
      { ico: "💡", nav: "r2-explain", name: "اشرح خطئي", desc: "شرح القاعدة بعد الخطأ" },
      { ico: "🛒", nav: "r2-shop", name: "متجر النقاط", desc: "تجميد، قلب، لون" },
      { ico: "🏆", nav: "r2-leagues", name: "الدوريات", desc: "برونزي ← ماسي" },
      { ico: "🎯", nav: "r2-quests", name: "مهام اليوم", desc: "3 مهام + صندوق يومي" },
      { ico: "👑", nav: "r2-legendary", name: "المستوى الأسطوري", desc: "درس قديم أصعب، نقاط مضاعفة" },
      { ico: "🎯", nav: "r2-mastery", name: "مسار الإتقان", desc: "لا تقدّم قبل 90%" },
      { ico: "🧠", nav: "r2-adaptive", name: "الاختبار التكيّفي", desc: "يصعب ويسهل معك" },
      { ico: "🗓️", nav: "r2-plan", name: "خطتي + CEFR", desc: "تاريخ الإنهاء ومستواك" },
      { ico: "🎓", nav: "r2-mock", name: "امتحان تجريبي", desc: "نمط IELTS/TOEFL" },
      { ico: "📊", nav: "r2-skills", name: "تقرير مهاراتي", desc: "قوتك في كل مهارة" },
      { ico: "✍️", nav: "r2-dictation", name: "الإملاء الصوتي", desc: "اسمع واكتب وقارن" },
      { ico: "⌨️", nav: "r2-spelling", name: "مدرب التهجئة", desc: "الحروف الصامتة والمزدوجة" },
      { ico: "🔤", nav: "r2-literal", name: "الترجمة الحرفية", desc: "كلمة بكلمة" }
    ]}
  ];
  if (me?.is_admin) secs.push({ title: "الأدمن", items: [
    { ico: "👑", nav: "r2-admin-skills", name: "لوحة مهارات الأعضاء", desc: "إتقان كل عضو" },
    { ico: "📢", nav: "r2-announce", name: "إعلانات الأدمن", desc: "إعلان يظهر للكل" }
  ]});
  return secs;
});

/* بانر الرئيسية (متزامن — localStorage فقط): إعلان الأدمن + ملخص المهام + الصندوق */
window.EA_HOME_HTML.push(function () {
  try {
    const now = Date.now();
    const last = parseInt(localStorage.getItem("ea2b_last_seen") || "0", 10);
    if (last && now - last > 6 * 3600 * 1000 && !r2bGet("ea2b_chest_ready", false)) r2bSet("ea2b_chest_ready", true);
    localStorage.setItem("ea2b_last_seen", String(now));
    let h = "";
    const ann = r2bGet("ea2b_announce_latest", null);
    if (ann && ann.text) h += `<div class="banner">📢 <b>إعلان الأدمن:</b> ${esc(ann.text)} <small class="muted">${ann.created_at ? timeAgo(ann.created_at) : ""}</small></div>`;
    const q = r2bQuestsToday();
    const done = ["lesson", "review", "voice"].filter((k) => q[k]).length;
    const chest = r2bGet("ea2b_chest_ready", false);
    if (done < 3 || chest) {
      h += `<div class="card" style="border-color:var(--amber)"><h3>🎯 مهام اليوم — ${done}/3 ${chest ? "• 🎁 صندوقك جاهز!" : ""}</h3>
      <p class="muted">${done === 3 ? "أكملت مهام اليوم الثلاث! 🎉" : "أكمل درساً، راجع 10 كلمات، سجّل صوتك — كل مهمة +10 نقاط."}${chest ? " عدت بعد غياب ساعات — افتح صندوقك!" : ""}</p>
      <button class="btn small" onclick="setNav('r2-quests')">فتح مهام اليوم 🎯</button></div>`;
    }
    return h;
  } catch (e) { return ""; }
});

/* ============================================================
   107 — مدرب التهجئة (spelling): اسمع الكلمة واكتبها حرفاً حرفاً
   التركيز على الحروف الصامتة والمزدوجة — الحرف اللي «يجلى» بالغلط
   (طلب أواب 11 ديسمبر 2026)
   ============================================================ */
const R2B_TRICKY = [
  { en: "know", ar: "يعرف", silent: [0], note: "حرف k صامت — لا يُنطق" },
  { en: "write", ar: "يكتب", silent: [0, 4], note: "حرفا w و e الأخير صامتان" },
  { en: "wrong", ar: "خطأ", silent: [0], note: "حرف w صامت" },
  { en: "island", ar: "جزيرة", silent: [1], note: "حرف s صامت" },
  { en: "doubt", ar: "شك", silent: [3], note: "حرف b صامت" },
  { en: "psychology", ar: "علم النفس", silent: [0], note: "حرف p صامت" },
  { en: "science", ar: "عِلم", silent: [1], note: "حرف c الأول صامت" },
  { en: "listen", ar: "يستمع", silent: [3], note: "حرف t صامت" },
  { en: "castle", ar: "قلعة", silent: [3], note: "حرف t صامت" },
  { en: "receipt", ar: "إيصال", silent: [5], note: "حرف p صامت" },
  { en: "debt", ar: "دَين", silent: [2], note: "حرف b صامت" },
  { en: "hour", ar: "ساعة", silent: [0], note: "حرف h صامت" },
  { en: "honest", ar: "صادق", silent: [0], note: "حرف h صامت" },
  { en: "knight", ar: "فارس", silent: [0, 3, 4], note: "k و gh صامتة" },
  { en: "thumb", ar: "إبهام", silent: [4], note: "حرف b الأخير صامت" },
  { en: "climb", ar: "يتسلق", silent: [4], note: "حرف b الأخير صامت" },
  { en: "comb", ar: "مشط", silent: [3], note: "حرف b الأخير صامت" },
  { en: "lamb", ar: "خروف صغير", silent: [3], note: "حرف b الأخير صامت" },
  { en: "autumn", ar: "خريف", silent: [5], note: "حرف n الأخير صامت" },
  { en: "column", ar: "عمود", silent: [5], note: "حرف n الأخير صامت" },
  { en: "Wednesday", ar: "الأربعاء", silent: [2], note: "حرف d الأول صامت" },
  { en: "answer", ar: "إجابة", silent: [3], note: "حرف w صامت" },
  { en: "sword", ar: "سيف", silent: [1], note: "حرف w صامت" },
  { en: "gnome", ar: "قزم", silent: [0], note: "حرف g صامت" },
  { en: "pneumonia", ar: "التهاب رئوي", silent: [0], note: "حرف p صامت" },
  { en: "rhythm", ar: "إيقاع", silent: [], note: "بلا حرف متحرك مكتوب — y يقوم مقامه" },
  { en: "necessary", ar: "ضروري", silent: [], note: "c واحدة ثم ss مزدوجة" },
  { en: "receive", ar: "يستلم", silent: [], note: "ei بعد c — عكس القاعدة المعتادة" },
  { en: "separate", ar: "منفصل", silent: [], note: "في الوسط a لا e: sep-a-rate" },
  { en: "definitely", ar: "بالتأكيد", silent: [], note: "فيها finite — لا حرف a فيها" },
  { en: "occurred", ar: "حدث", silent: [], note: "cc و rr مزدوجتان" },
  { en: "beginning", ar: "بداية", silent: [], note: "n مزدوجة قبل ing" },
  { en: "friend", ar: "صديق", silent: [], note: "ie لا ei: fri-end" },
  { en: "business", ar: "عمل / تجارة", silent: [3], note: "حرف i لا يُنطق تقريباً: biz-ness" },
  { en: "calendar", ar: "تقويم", silent: [], note: "ينتهي بـ ar لا er" },
  { en: "embarrass", ar: "يُحرج", silent: [], note: "rr و ss مزدوجتان" },
  { en: "environment", ar: "بيئة", silent: [6], note: "حرف n في الوسط خفيف: environ-ment" },
  { en: "government", ar: "حكومة", silent: [5], note: "حرف n خفيف: govern-ment" },
  { en: "library", ar: "مكتبة", silent: [], note: "ثلاثة مقاطع: li-bra-ry" },
  { en: "beautiful", ar: "جميل", silent: [], note: "eau في البداية: beau-ti-ful" },
  { en: "people", ar: "ناس", silent: [2], note: "حرف o لا يُنطق: pee-ple" },
  { en: "through", ar: "عبر / خلال", silent: [5, 6], note: "gh صامتة" },
  { en: "thought", ar: "فكرة / فكّر", silent: [4, 5], note: "gh صامتة" },
  { en: "enough", ar: "كافٍ", silent: [], note: "gh تُنطق f" },
  { en: "language", ar: "لغة", silent: [], note: "gua في الوسط: lan-guage" },
  { en: "schedule", ar: "جدول", silent: [], note: "sch في البداية" },
  { en: "question", ar: "سؤال", silent: [], note: "tion في النهاية" },
  { en: "February", ar: "فبراير", silent: [3], note: "حرف r الأول خفيف جداً" },
];
/* مقارنة حرف حرف بمحاذاة LCS: الصح أخضر والغلط أحمر، والصامت منقّط تحته
   (حرف ناقص أو زائد لا يُفسد بقية الحروف) */
function r2bLetterDiff(word, typed, silent) {
  const w = String(word || ""), wl = w.toLowerCase(), t = String(typed || "").toLowerCase().trim();
  const n = wl.length, m = t.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = wl[i] === t[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const matched = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (wl[i] === t[j]) { matched[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return w.split("").map((ch, k) => {
    const ok = matched[k];
    const sil = (silent || []).includes(k);
    return `<span style="display:inline-block;min-width:1.35em;text-align:center;margin:1px;padding:2px 0;border-radius:6px;font-weight:700;${ok ? "background:#dcfce7;color:#15803d" : "background:#fee2e2;color:#b91c1c"}${sil ? ";text-decoration:underline dotted 2px #f59e0b" : ""}">${esc(ch)}</span>`;
  }).join("");
}
let r2bSpell = null;
function r2bSpellPool(mode) {
  if (mode === "lessons") {
    const words = [], seen = new Set();
    (typeof ALL_LESSONS !== "undefined" ? ALL_LESSONS : []).forEach((l) => (l.vocab || []).forEach((v) => {
      const en = String(v.en || "").trim();
      if (/^[A-Za-z][A-Za-z'-]*$/.test(en) && !seen.has(en.toLowerCase())) {
        seen.add(en.toLowerCase());
        words.push({ en, ar: v.ar, silent: [], note: "" });
      }
    }));
    return words;
  }
  return R2B_TRICKY.slice();
}
function renderR2bSpelling() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⌨️ مدرب التهجئة</h2>
  <p class="muted">اسمع الكلمة واكتب تهجئتها حرفاً حرفاً — المشكلة غالباً حرف صامت لا يُنطق أو حرف مزدوج يفلت منك وانت عارف الكلمة في راسك. جلسة 10 كلمات، عندك محاولتين لكل كلمة، و80%+ يعطي +15 نقطة.</p>
  <button class="btn" onclick="r2bSpellStart('tricky')">🔥 كلمات خادعة (حروف صامتة)</button>
  <button class="btn ghost" onclick="r2bSpellStart('lessons')">📚 كلمات دروسي</button>
  <div id="r2bSpellBox"></div></div>`;
}
function r2bSpellStart(mode) {
  const pool = r2bSpellPool(mode).sort(() => Math.random() - 0.5);
  r2bSpell = { mode, list: pool.slice(0, 10), i: 0, correct: 0, tried: false };
  r2bSpellShow();
}
function r2bSpellShow() {
  const s = r2bSpell; if (!s) return;
  const box = $("#r2bSpellBox"); if (!box) return;
  const w = s.list[s.i];
  s.tried = false;
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمة ${s.i + 1} من ${s.list.length} — المعنى: <b>${esc(w.ar)}</b></p>
  <button class="btn" onclick="speak('${esc(w.en.replace(/'/g, ""))}');r2bStatInc('listen',1)">🔊 اسمع الكلمة</button>
  <button class="btn ghost" onclick="speakSlow('${esc(w.en.replace(/'/g, ""))}')">🐢 ببطء</button>
  <label>اكتب تهجئة الكلمة</label>
  <input id="r2bSpellInput" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the spelling…" onkeydown="if(event.key==='Enter')r2bSpellCheck()">
  <button class="btn green" onclick="r2bSpellCheck()">تحقق ⌨️</button>
  <div id="r2bSpellOut"></div></div>`;
  speak(w.en);
  const inp = $("#r2bSpellInput"); if (inp) inp.focus();
}
function r2bSpellNextBtn() {
  const last = r2bSpell.i >= r2bSpell.list.length - 1;
  return `<button class="btn" onclick="r2bSpellNext()">${last ? "النتيجة 🏁" : "الكلمة التالية ←"}</button>`;
}
function r2bSpellCheck() {
  const s = r2bSpell; if (!s) return;
  const w = s.list[s.i];
  const inp = $("#r2bSpellInput");
  const typed = (inp?.value || "").trim();
  if (!typed) return toast("⌨️ اكتب الكلمة أولاً");
  const out = $("#r2bSpellOut"); if (!out) return;
  const silNote = (w.silent || []).length ? " — والحرف المنقّط تحته صامت لا يُنطق" : "";
  const lenNote = typed.length > w.en.length ? " عندك حرف زيادة." : typed.length < w.en.length ? " ناقصك حرف." : "";
  if (typed.toLowerCase() === w.en.toLowerCase()) {
    if (!s.tried) s.correct++;
    out.innerHTML = `<div class="accent-box"><b>✅ صح! <span dir="ltr">${esc(w.en)}</span></b>${w.note ? `<p class="muted">💡 ${esc(w.note)}</p>` : ""}</div>` + r2bSpellNextBtn();
  } else if (!s.tried) {
    s.tried = true;
    out.innerHTML = `<div class="accent-box"><b>قريب! شوف الحروف:</b><p dir="ltr">${r2bLetterDiff(w.en, typed, w.silent)}</p>
    <p class="muted">الأخضر صح والأحمر يحتاج تصحيح${silNote}.${lenNote} جرّب مرة تانية.</p></div>`;
    if (inp) { inp.focus(); inp.select(); }
  } else {
    out.innerHTML = `<div class="accent-box"><b>التهجئة الصحيحة:</b><p dir="ltr">${r2bLetterDiff(w.en, typed, w.silent)}</p>
    <p class="muted">كتبت: <span dir="ltr">${esc(typed)}</span>${lenNote}${w.note ? `<br>💡 ${esc(w.note)}` : ""}</p></div>` + r2bSpellNextBtn();
  }
}
async function r2bSpellNext() {
  const s = r2bSpell; if (!s) return;
  if (s.i < s.list.length - 1) { s.i++; r2bSpellShow(); return; }
  const pct = Math.round((s.correct / s.list.length) * 100);
  if (pct >= 80) await awardXp(15, "spelling"); else if (pct >= 50) await awardXp(5, "spelling");
  const box = $("#r2bSpellBox"); if (!box) return;
  box.innerHTML = `<div class="accent-box"><b>🏁 نتيجتك: ${s.correct}/${s.list.length} (${pct}%)</b>
  <p>${pct >= 80 ? "🎉 ممتاز! +15 نقطة — الحروف الصامتة ما بتفوتك." : pct >= 50 ? "👍 كويس! +5 نقاط — ركّز على الحروف الصامتة والمزدوجة." : "💡 لا بأس — أعد الجلسة وركّز على الحروف المنقّطة (الصامتة)."}</p></div>
  <button class="btn" onclick="r2bSpellStart('${s.mode}')">جلسة جديدة ⌨️</button>`;
}
EA_ROUTES["r2-spelling"] = renderR2bSpelling;
