"use strict";
/* ============================================================
   app9.js — «ENGLISH PRIME» | الاقتراحات 157–246 (وافق أواب على الكل، 13 ديسمبر 2026)
   - طرق العرض: window.EA_ROUTES (معرّفات r9-*)
   - القائمة الجانبية: أقسام موضوعية في R9_SECTIONS تُملأ مع كل دفعة
   - كل Supabase محاط بـ try/catch مع بديل localStorage (local-first).
   - لا درجات نطق آلية مزيّفة، لا أرقام مختلقة، لا ذكاء اصطناعي مدفوع.
   ============================================================ */
window.EA_ROUTES = window.EA_ROUTES || {};
window.EA_DRAWER_FNS = window.EA_DRAWER_FNS || [];
window.EA_HOME_HTML = window.EA_HOME_HTML || [];

/* ---------- أدوات عامة (بادئة r9 / مفاتيح ea9_) ---------- */
function r9Get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function r9Set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function r9Today() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function r9Shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
function r9SqlNote(part) { return `<p class="banner warn">⚠️ يحتاج ملف SQL (${esc(part)}) — يعمل الآن على جهازك فقط، ويُحفظ محلياً حتى يُشغَّل الملف في Supabase.</p>`; }

/* ---------- أقسام القائمة الجانبية (موضوعية، تُملأ مع الدفعات) ---------- */
const R9_SECTIONS = [
  { title: "🎯 تقدمي وإنجازي", items: [] },
  { title: "🗣️ تحدث واستمع", items: [] },
  { title: "📖 اقرأ واكتب", items: [] },
  { title: "🧠 ذاكرة ومراجعة", items: [] },
  { title: "👥 أصدقاء وتحدي", items: [] }
];
function r9Add(sec, ico, nav, name, desc) { R9_SECTIONS[sec].items.push({ ico: ico, nav: nav, name: name, desc: desc }); }
window.EA_DRAWER_FNS.push(function () { return R9_SECTIONS.filter((s) => s.items.length); });

/* ============================================================
   157 — رقم إتقان واحد «English Score» من 0 إلى 100 + بطاقة مشاركة
   رقم تقديري محسوب من نشاطك الحقيقي داخل التطبيق (لا رقم مختلق)
   ============================================================ */
function r9ScoreCalc(u) {
  u = u || me || {};
  const total = (typeof TOTAL_LESSONS !== "undefined" && TOTAL_LESSONS) ? TOTAL_LESSONS : 24;
  const done = (u.lessons_completed || []).length;
  const words = Math.max(u.words_learned || 0, done * 8);
  const parts = [
    { key: "lessons", label: "الدروس المكتملة", val: done + "/" + total, pts: 35 * Math.min(1, done / total), max: 35 },
    { key: "words", label: "الكلمات المتعلمة", val: String(words), pts: 20 * Math.min(1, words / 400), max: 20 },
    { key: "xp", label: "نقاط الخبرة XP", val: String(u.xp || 0), pts: 15 * Math.min(1, Math.log10((u.xp || 0) + 1) / Math.log10(5001)), max: 15 },
    { key: "streak", label: "سلسلة الأيام 🔥", val: String(u.streak || 0), pts: 10 * Math.min(1, (u.streak || 0) / 30), max: 10 },
    { key: "daily", label: "التحديات اليومية", val: String(u.daily_done_count || 0), pts: 10 * Math.min(1, (u.daily_done_count || 0) / 30), max: 10 },
    { key: "badges", label: "الأوسمة", val: String((u.badges || []).length), pts: 10 * Math.min(1, (u.badges || []).length / 20), max: 10 }
  ];
  const score = Math.round(parts.reduce((a, p) => a + p.pts, 0));
  return { score: Math.max(0, Math.min(100, score)), parts: parts };
}
function r9ScoreLabel(s) {
  return s >= 80 ? "ممتاز 🏆" : s >= 60 ? "قوي 💪" : s >= 40 ? "متوسط 📈" : s >= 20 ? "في الطريق 🌱" : "بداية الرحلة 🚀";
}
function r9ScoreHistory(score) {
  const k = "ea9_score_" + (me ? me.id : "anon");
  const h = r9Get(k, []);
  const today = r9Today();
  const i = h.findIndex((x) => x.d === today);
  if (i >= 0) h[i].s = score; else h.push({ d: today, s: score });
  r9Set(k, h.slice(-30));
  return h.slice(-30);
}
function renderR9Score() {
  const r = r9ScoreCalc(me);
  const hist = r9ScoreHistory(r.score);
  const maxH = Math.max(10, ...hist.map((x) => x.s));
  const bars = hist.map((x) => `<div title="${esc(x.d)}: ${x.s}" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;max-width:22px;height:${Math.max(4, Math.round((x.s / maxH) * 70))}px;background:#0ea5e9;border-radius:4px 4px 0 0"></div><small class="muted">${x.s}</small></div>`).join("");
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎯 رقم إتقاني — English Score</h2>
  <div class="center" style="padding:10px 0">
    <div style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:150px;height:150px;border-radius:50%;border:8px solid #d4af37;background:#0b3d2e;color:#fff">
      <span style="font-size:52px;font-weight:800;line-height:1">${r.score}</span>
      <small>من 100</small>
    </div>
    <p><b>${r9ScoreLabel(r.score)}</b></p>
    <p class="muted">رقم تقديري من نشاطك الحقيقي داخل التطبيق — يتحرك مع كل درس ومراجعة وتحدٍّ.</p>
  </div>
  ${r.parts.map((p) => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>${esc(p.label)}: <b>${esc(p.val)}</b></span><span class="muted">${Math.round(p.pts)}/${p.max}</span></div>
  <div class="progress"><i style="width:${Math.round((p.pts / p.max) * 100)}%"></i></div></div>`).join("")}
  ${hist.length > 1 ? `<h3 style="margin-top:14px">📈 تطور رقمك</h3><div style="display:flex;align-items:flex-end;gap:3px;min-height:90px">${bars}</div>` : ""}
  <h3 style="margin-top:14px">📤 شارك رقمك</h3>
  <button class="btn green" onclick="r9ScoreCard()">🖼️ نزّل بطاقة الرقم (صورة)</button>
  <button class="btn" onclick="r9ScoreCopy()">📋 انسخ نص المشاركة</button>
  <a class="btn ghost" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r9ScoreText(r.score))}">💬 شارك على واتساب</a>
  </div>`;
}
function r9ScoreText(score) {
  return "🎯 رقمي في ENGLISH PRIME: " + score + "/100 (" + r9ScoreLabel(score).replace(/[^؀-ۿ ]/g, "").trim() + ") — أتعلم الإنجليزي كل يوم، جرّب التطبيق: https://awabm265-stack.github.io/english-for-engineers/";
}
function r9ScoreCopy() {
  const t = r9ScoreText(r9ScoreCalc(me).score);
  const done = () => toast("📋 تم نسخ نص المشاركة");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, () => toast(t));
  else toast(t);
}
function r9ScoreCard() {
  const r = r9ScoreCalc(me);
  const c = document.createElement("canvas");
  c.width = 800; c.height = 500;
  const g = c.getContext("2d");
  g.fillStyle = "#0b3d2e"; g.fillRect(0, 0, 800, 500);
  g.strokeStyle = "#d4af37"; g.lineWidth = 6; g.strokeRect(18, 18, 764, 464);
  g.fillStyle = "#d4af37"; g.textAlign = "center";
  g.font = "bold 40px Arial"; g.fillText("ENGLISH PRIME", 400, 85);
  g.font = "24px Arial"; g.fillStyle = "#cfe8dc"; g.fillText("GLOBAL MASTERY", 400, 122);
  g.beginPath(); g.arc(400, 275, 105, 0, Math.PI * 2);
  g.strokeStyle = "#d4af37"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#ffffff"; g.font = "bold 110px Arial";
  g.fillText(String(r.score), 400, 310);
  g.font = "26px Arial"; g.fillStyle = "#cfe8dc";
  g.fillText("/ 100", 400, 352);
  g.fillStyle = "#ffffff"; g.font = "bold 34px Arial";
  g.fillText((me && me.username) || "English Learner", 400, 435);
  g.font = "22px Arial"; g.fillStyle = "#cfe8dc";
  g.fillText(r9Today(), 400, 468);
  const a = document.createElement("a");
  a.download = "english-score-" + r.score + ".png";
  a.href = c.toDataURL("image/png");
  a.click();
  toast("🖼️ نُزّلت بطاقة رقمك — شاركها أين تحب");
}
r9Add(0, "🎯", "r9-score", "رقم إتقاني", "English Score من 0 إلى 100");
EA_ROUTES["r9-score"] = renderR9Score;

/* ============================================================
   158 — مغامرات تفاعلية داخل مشهد: مقهى، مطار، مقابلة عمل
   تتجول في المشهد، تضغط العناصر، وتختار ماذا تقول لإكمال المهمة
   ============================================================ */
const R9_SCENES = [
  {
    id: "cafe", ico: "☕", titleAr: "في المقهى", titleEn: "At the Café",
    intro: "دخلت مقهى في مدينة جديدة. اطلب قهوتك وادفع واجلس — بالإنجليزي فقط!",
    spots: [
      { ico: "🧑‍🍳", label: "barista" }, { ico: "📋", label: "menu" },
      { ico: "☕", label: "coffee" }, { ico: "💳", label: "card" }, { ico: "🪑", label: "table" }
    ],
    steps: [
      { t: "tap", spot: 1, prompt: "أولاً، اضغط على قائمة الطعام لترى الخيارات.", fb: "أحسنت! menu = قائمة الطعام" },
      { t: "say", npc: "Hello! What can I get you?", npcAr: "مرحباً! ماذا أطلب لك؟", options: [
        { en: "I'd like a coffee, please.", ar: "أريد قهوة من فضلك", ok: true, fb: "ممتاز — I'd like ألطف من I want" },
        { en: "Give me coffee now.", ar: "أعطني قهوة الآن", ok: false, fb: "مفهومة لكنها حادة — جرّب I'd like … please" },
        { en: "Coffee is a drink.", ar: "القهوة مشروب", ok: false, fb: "صحيحة لغوياً لكنها لا تطلب شيئاً!" } ] },
      { t: "listen", say: "Would you like sugar with that?", q: "ماذا سألك الموظف؟", options: ["هل تريد سكراً معها؟", "هل تريد حليباً؟", "كم عمرك؟"], answer: 0, fb: "Would you like…? = هل تريد…؟" },
      { t: "say", npc: "Anything else?", npcAr: "أي شيء آخر؟", options: [
        { en: "No, that's all. Thank you.", ar: "لا، هذا كل شيء. شكراً", ok: true, fb: "That's all = هذا كل شيء" },
        { en: "Yes, no.", ar: "نعم، لا", ok: false, fb: "متناقضة! اختر إجابة واضحة" },
        { en: "I am from Sudan.", ar: "أنا من السودان", ok: false, fb: "معلومة جميلة لكنها لا تجيب عن السؤال" } ] },
      { t: "tap", spot: 3, prompt: "حان الدفع — اضغط على بطاقة الدفع.", fb: "card = بطاقة" },
      { t: "listen", say: "That will be five dollars.", q: "كم الحساب؟", options: ["خمسة دولارات", "خمسة عشر دولاراً", "خمسون دولاراً"], answer: 0, fb: "five = خمسة، fifteen = خمسة عشر" },
      { t: "tap", spot: 4, prompt: "أخيراً، اضغط على الطاولة لتجلس وتستمتع بقهوتك.", fb: "table = طاولة — أكملت المهمة!" }
    ]
  },
  {
    id: "airport", ico: "✈️", titleAr: "في المطار", titleEn: "At the Airport",
    intro: "وصلت المطار ورحلتك بعد ساعتين. أنهِ إجراءاتك واعثر على بوابتك.",
    spots: [
      { ico: "🛂", label: "passport" }, { ico: "🧳", label: "bag" },
      { ico: "🎫", label: "ticket" }, { ico: "🪧", label: "gate" }, { ico: "🛫", label: "plane" }
    ],
    steps: [
      { t: "tap", spot: 2, prompt: "أخرج تذكرتك — اضغط على التذكرة.", fb: "ticket = تذكرة" },
      { t: "say", npc: "Can I see your passport, please?", npcAr: "هل أرى جواز سفرك من فضلك؟", options: [
        { en: "Sure, here it is.", ar: "بالتأكيد، تفضل", ok: true, fb: "Here it is = ها هو / تفضل" },
        { en: "I don't have a car.", ar: "ليس عندي سيارة", ok: false, fb: "لا علاقة لها بالجواز!" },
        { en: "Passport is blue.", ar: "الجواز أزرق", ok: false, fb: "الموظف يريد أن يراه، لا أن يعرف لونه" } ] },
      { t: "listen", say: "Do you have any bags to check in?", q: "ماذا سألك الموظف؟", options: ["هل عندك حقائب للشحن؟", "هل تريد مقعداً قرب النافذة؟", "أين تسكن؟"], answer: 0, fb: "check in = إنهاء إجراءات السفر" },
      { t: "say", npc: "Window or aisle seat?", npcAr: "مقعد قرب النافذة أم الممر؟", options: [
        { en: "A window seat, please.", ar: "مقعد قرب النافذة من فضلك", ok: true, fb: "window = نافذة، aisle = ممر" },
        { en: "I like windows in my house.", ar: "أحب نوافذ بيتي", ok: false, fb: "اختر مقعداً: window أو aisle" },
        { en: "The plane is big.", ar: "الطائرة كبيرة", ok: false, fb: "صحيحة لكنها لا تجيب" } ] },
      { t: "tap", spot: 3, prompt: "ابحث عن بوابة الصعود — اضغط على لافتة البوابة.", fb: "gate = بوابة الصعود" },
      { t: "listen", say: "Your flight leaves at nine thirty from gate twelve.", q: "متى تقلع رحلتك ومن أي بوابة؟", options: ["9:30 من البوابة 12", "9:13 من البوابة 20", "12:30 من البوابة 9"], answer: 0, fb: "nine thirty = التاسعة والنصف، gate twelve = البوابة 12" },
      { t: "tap", spot: 4, prompt: "نُودي على رحلتك — اضغط على الطائرة للصعود.", fb: "plane = طائرة — رحلة سعيدة!" }
    ]
  },
  {
    id: "interview", ico: "💼", titleAr: "مقابلة عمل", titleEn: "Job Interview",
    intro: "عندك مقابلة لوظيفة مهندس برمجيات. ادخل، عرّف بنفسك، وأجب بثقة.",
    spots: [
      { ico: "🚪", label: "door" }, { ico: "🤝", label: "handshake" },
      { ico: "💻", label: "laptop" }, { ico: "📄", label: "CV" }, { ico: "🪑", label: "chair" }
    ],
    steps: [
      { t: "tap", spot: 0, prompt: "وصلت مكتب الشركة — اضغط على الباب للدخول.", fb: "door = باب" },
      { t: "say", npc: "Good morning! Please, have a seat.", npcAr: "صباح الخير! تفضل، اجلس.", options: [
        { en: "Thank you. Nice to meet you.", ar: "شكراً. سعيد بلقائك", ok: true, fb: "بداية مهذبة وواثقة" },
        { en: "I am hungry.", ar: "أنا جائع", ok: false, fb: "ليست بداية مقابلة!" },
        { en: "Where is the bathroom?", ar: "أين الحمام؟", ok: false, fb: "سؤال مشروع لكن ليس الآن" } ] },
      { t: "listen", say: "Tell me about yourself.", q: "ماذا طلب منك المقابِل؟", options: ["حدّثني عن نفسك", "أين درست؟", "كم راتبك الحالي؟"], answer: 0, fb: "Tell me about yourself = حدّثني عن نفسك" },
      { t: "say", npc: "What are your strengths?", npcAr: "ما نقاط قوتك؟", options: [
        { en: "I'm good at solving problems and I learn fast.", ar: "أجيد حل المشكلات وأتعلم بسرعة", ok: true, fb: "I'm good at + فعل ing = أجيد…" },
        { en: "I have no strengths.", ar: "ليس عندي نقاط قوة", ok: false, fb: "لا تقل هذا في مقابلة أبداً!" },
        { en: "My strength is sleeping.", ar: "قوتي هي النوم", ok: false, fb: "مضحكة، لكنها لن توظفك" } ] },
      { t: "tap", spot: 2, prompt: "أرِهم مشروعك — اضغط على اللابتوب.", fb: "laptop = حاسوب محمول" },
      { t: "listen", say: "We will contact you next week.", q: "ماذا قال المقابِل في النهاية؟", options: ["سنتواصل معك الأسبوع القادم", "بدأت العمل غداً", "أرسل بريدك اليوم"], answer: 0, fb: "We will contact you = سنتواصل معك" },
      { t: "say", npc: "Thank you for coming today.", npcAr: "شكراً لحضورك اليوم.", options: [
        { en: "Thank you for your time. I look forward to hearing from you.", ar: "شكراً لوقتك. أتطلع لسماع ردكم", ok: true, fb: "I look forward to… = أتطلع إلى…" },
        { en: "OK, bye forever.", ar: "حسناً، وداعاً للأبد", ok: false, fb: "وداعاً للأبد؟ لا!" },
        { en: "Give me the job now.", ar: "أعطني الوظيفة الآن", ok: false, fb: "الثقة جميلة، والأمر المباشر لا" } ] }
    ]
  }
];
let r9Adv = null;
function r9AdvBest() { return r9Get("ea9_adv_best_" + (me ? me.id : "anon"), {}); }
function renderR9Adv() {
  const best = r9AdvBest();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎭 مغامرات المشاهد</h2>
  <p class="muted">ادخل مشهداً حقيقياً: اضغط العناصر، اسمع، واختر ماذا تقول — حتى تكمل المهمة.</p>
  ${R9_SCENES.map((s, i) => `<div class="word-card"><p style="font-size:34px;margin:4px 0">${s.ico}</p>
    <p><b>${esc(s.titleAr)}</b> <span class="muted" dir="ltr">${esc(s.titleEn)}</span> ${best[s.id] ? `<span class="tag">${"⭐".repeat(best[s.id])}</span>` : ""}</p>
    <p class="muted">${esc(s.intro)}</p>
    <button class="btn green" onclick="r9AdvStart(${i})">ابدأ المغامرة ▶️</button></div>`).join("")}
  </div>`;
}
function r9AdvStart(i) {
  r9Adv = { scene: R9_SCENES[i], step: 0, mistakes: 0 };
  r9AdvShow();
}
function r9AdvSceneHTML(activeSpot) {
  const s = r9Adv.scene;
  return `<div style="display:flex;justify-content:space-around;flex-wrap:wrap;gap:6px;background:var(--surface-muted,#f1f5f9);border-radius:14px;padding:14px 6px;margin:10px 0">
  ${s.spots.map((sp, i) => `<button onclick="r9AdvTap(${i})" style="background:${i === activeSpot ? "#fef3c7" : "transparent"};border:2px solid ${i === activeSpot ? "#f59e0b" : "transparent"};border-radius:12px;padding:8px 10px;cursor:pointer;text-align:center">
    <span style="font-size:34px;display:block">${sp.ico}</span><small dir="ltr">${esc(sp.label)}</small></button>`).join("")}</div>`;
}
function r9AdvShow(feedback) {
  const s = r9Adv.scene, st = s.steps[r9Adv.step];
  let body = "";
  if (!st) { r9AdvFinish(); return; }
  if (st.t === "tap") {
    body = `<p><b>🎯 ${esc(st.prompt)}</b></p>`;
  } else if (st.t === "say") {
    body = `<div class="accent-box"><p dir="ltr" style="font-size:18px">🗣️ “${esc(st.npc)}”</p>
      <p class="muted">${esc(st.npcAr)}</p>
      <button class="speak-btn" onclick="speak('${esc(st.npc.replace(/'/g, ""))}')">🔊 اسمعها</button></div>
      <p><b>ماذا ترد؟</b></p>
      ${st.options.map((o, i) => `<button class="opt" onclick="r9AdvSay(${i})"><span dir="ltr">${esc(o.en)}</span><br><small class="muted">${esc(o.ar)}</small></button>`).join("")}`;
  } else if (st.t === "listen") {
    body = `<div class="accent-box"><p><b>🎧 اسمع الجملة ثم أجب</b></p>
      <button class="btn" onclick="speak('${esc(st.say.replace(/'/g, ""))}')">🔊 اسمع</button>
      <button class="btn ghost" onclick="speakSlow('${esc(st.say.replace(/'/g, ""))}')">🐢 ببطء</button></div>
      <p><b>${esc(st.q)}</b></p>
      ${st.options.map((o, i) => `<button class="opt" onclick="r9AdvListen(${i})">${esc(o)}</button>`).join("")}`;
  }
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>${s.ico} ${esc(s.titleAr)}</h2>
  <p class="muted">خطوة ${r9Adv.step + 1} من ${s.steps.length} • أخطاء: ${r9Adv.mistakes}</p>
  <div class="progress"><i style="width:${Math.round((r9Adv.step / s.steps.length) * 100)}%"></i></div>
  ${r9AdvSceneHTML(st.t === "tap" ? -1 : -1)}
  ${feedback ? `<div class="banner">${feedback}</div>` : ""}
  ${body}
  </div>`;
}
function r9AdvNext(fb) {
  r9Adv.step++;
  if (r9Adv.step >= r9Adv.scene.steps.length) { r9AdvFinish(fb); return; }
  r9AdvShow(fb);
}
function r9AdvTap(i) {
  const st = r9Adv.scene.steps[r9Adv.step];
  if (!st || st.t !== "tap") { const sp = r9Adv.scene.spots[i]; speak(sp.label); toast(sp.ico + " " + sp.label); return; }
  if (i === st.spot) { speak(r9Adv.scene.spots[i].label); r9AdvNext("✅ " + esc(st.fb)); }
  else { r9Adv.mistakes++; toast("❌ ليس هذا العنصر — جرّب غيره"); r9AdvShow(); }
}
function r9AdvSay(i) {
  const st = r9Adv.scene.steps[r9Adv.step];
  const o = st.options[i];
  speak(o.en);
  if (o.ok) r9AdvNext("✅ " + esc(o.fb));
  else { r9Adv.mistakes++; r9AdvShow("❌ " + esc(o.fb) + " — جرّب رداً آخر."); }
}
function r9AdvListen(i) {
  const st = r9Adv.scene.steps[r9Adv.step];
  if (i === st.answer) r9AdvNext("✅ " + esc(st.fb));
  else { r9Adv.mistakes++; r9AdvShow("❌ ليست الإجابة — اسمع مرة أخرى ببطء 🐢 ثم اختر."); }
}
async function r9AdvFinish(lastFb) {
  const s = r9Adv.scene;
  const stars = r9Adv.mistakes === 0 ? 3 : r9Adv.mistakes <= 2 ? 2 : 1;
  const best = r9AdvBest();
  if (!best[s.id] || stars > best[s.id]) { best[s.id] = stars; r9Set("ea9_adv_best_" + (me ? me.id : "anon"), best); }
  const flag = "ea9_adv_xp_" + s.id + "_" + r9Today();
  let xpNote = "";
  if (!r9Get(flag, false)) { r9Set(flag, true); await awardXp(15, "adventure"); xpNote = "<p>🎉 +15 نقطة XP</p>"; }
  view.innerHTML = `<div class="card center">${r2bBack()}
  <div class="big">${s.ico}</div>
  <h2>أكملت مغامرة «${esc(s.titleAr)}»!</h2>
  <p style="font-size:30px">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</p>
  ${lastFb ? `<div class="banner">${lastFb}</div>` : ""}
  <p class="muted">أخطاء: ${r9Adv.mistakes} — ${stars === 3 ? "أداء مثالي!" : "أعدها لتحصل على 3 نجوم"}</p>
  ${xpNote}
  <button class="btn green" onclick="renderR9Adv()">🎭 مغامرة أخرى</button>
  <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}
r9Add(1, "🎭", "r9-adv", "مغامرات المشاهد", "مقهى، مطار، مقابلة عمل");
EA_ROUTES["r9-adv"] = renderR9Adv;

/* ============================================================
   159 — «صِف صورة»: صِف مشهداً بالإنجليزي والأصدقاء يصححون
   (جدولا pic_descriptions / pic_corrections — part18، local-first)
   ============================================================ */
const R9_PIC_SCENES = [
  { ico: "🖥️", titleAr: "مكتبي", emojis: "🖥️ ⌨️ 🪑 ☕ 📚 🪟",
    model: "This is my desk. There is a computer and a cup of coffee on it. My chair is next to the window, and there are books behind the screen.",
    starters: ["This is…", "There is / There are…", "Next to…", "Behind…", "I use it to…"] },
  { ico: "🌆", titleAr: "شارعي", emojis: "🏠 🚗 🌳 🛵 🏪 🚶",
    model: "This is my street in the evening. There are small shops and many cars. People are walking, and a man is riding a motorbike.",
    starters: ["This is my street.", "There are…", "People are…ing", "On the left / right…"] },
  { ico: "🛒", titleAr: "السوق", emojis: "🍎 🍞 🧀 🥦 👩‍🌾 🧺",
    model: "This is a market. A woman is selling fruit and vegetables. There is fresh bread and cheese on the table. I buy apples here every week.",
    starters: ["This is a market.", "A man/woman is selling…", "There is fresh…", "I buy… here."] },
  { ico: "🍳", titleAr: "مطبخي", emojis: "🍳 🥘 🍽️ 🧂 🪟 🔥",
    model: "This is my kitchen. I am cooking rice and chicken. There are plates on the table, and the window is open because it is hot.",
    starters: ["This is my kitchen.", "I am cooking…", "There are… on the table.", "It smells…"] },
  { ico: "🌳", titleAr: "الحديقة", emojis: "🌳 🌸 🦋 🧒 ⚽ 🪁",
    model: "This is a park near my house. Children are playing football under the trees. There are flowers everywhere and a butterfly is flying.",
    starters: ["This is a park.", "Children are playing…", "Under the trees…", "The weather is…"] },
  { ico: "🚉", titleAr: "محطة القطار", emojis: "🚆 🧳 👥 🕐 🎫 🪧",
    model: "This is a train station. Many people are waiting with their bags. The train arrives at ten, and my platform is number three.",
    starters: ["This is a station.", "People are waiting…", "The train arrives at…", "My platform is…"] }
];
let r9PicCache = [];
let r9PicScene = 0;
async function renderR9Pic() {
  const ids = await r2bFriendIds();
  if (me) ids.add(me.id);
  const res = await r2bLoadList("pic_descriptions", "ea9_pic_desc", "created_at");
  const corr = await r2bLoadList("pic_corrections", "ea9_pic_corr", "created_at");
  const all = (res.rows || []).filter((m) => ids.has(m.author_id));
  r9PicCache = all;
  const corrBy = {};
  (corr.rows || []).forEach((c) => { (corrBy[c.desc_id] = corrBy[c.desc_id] || []).push(c); });
  const sc = R9_PIC_SCENES[r9PicScene];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🖼️ صِف صورة</h2>
  <p class="muted">اختر مشهداً وصِفه بالإنجليزي بصوتك أو كتابة — أصدقاؤك يصححون وصفك. أو صوّر شيئاً حولك وصِفه من رأسك.</p>
  ${r2bFriendsNote()}${res.server ? "" : r9SqlNote("part18")}
  <div style="display:flex;gap:6px;flex-wrap:wrap">${R9_PIC_SCENES.map((s, i) => `<button class="btn small ${i === r9PicScene ? "green" : "ghost"}" onclick="r9PicScene=${i};renderR9Pic()">${s.ico} ${esc(s.titleAr)}</button>`).join("")}</div>
  <div class="word-card center">
    <p style="font-size:44px;margin:8px 0;letter-spacing:6px">${sc.emojis}</p>
    <p><b>${esc(sc.titleAr)}</b></p>
    <p class="muted">ابدأ بجمل مثل: <span dir="ltr">${sc.starters.map(esc).join(" • ")}</span></p>
    <button class="btn ghost small" onclick="speak('${esc(sc.model.replace(/'/g, ""))}')">🔊 اسمع وصفاً نموذجياً</button>
    <label style="text-align:right">📷 أو صوّر شيئاً حولك وصِفه (الصورة تبقى على هاتفك، الوصف فقط يُنشر)</label>
    <input type="file" accept="image/*" onchange="r9PicPhoto(this)">
    <div id="r9PicPhotoBox"></div>
  </div>
  <label>وصفك بالإنجليزي (3 جمل على الأقل)</label>
  <textarea id="r9PicInput" rows="3" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="This is… There is… People are…"></textarea>
  <button class="btn green" onclick="r9PicPost()">انشر وصفي 🖼️</button>
  <h3 style="margin-top:16px">أوصاف الأصدقاء</h3>
  ${all.length ? all.map((m, i) => {
    const cs = corrBy[m.id] || [];
    return `<div class="word-card"><p><b>${esc(m.author_name || "صديق")}</b> <span class="tag">${esc(m.scene || "مشهد")}</span> <small class="muted">${timeAgo(m.created_at)}</small></p>
    <p class="en-sentence" dir="ltr">${esc(m.text_en)}</p>
    <button class="speak-btn" onclick="speak('${esc(String(m.text_en).replace(/'/g, ""))}')">🔊</button>
    ${cs.map((c) => `<div class="accent-box"><b>✏️ تصحيح من ${esc(c.author_name || "صديق")}:</b><p class="en-sentence" dir="ltr">${esc(c.correction)}</p></div>`).join("")}
    <div class="input-row"><input id="r9PicCorr-${i}" placeholder="اقترح تصحيحاً بالإنجليزية…" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false">
    <button class="btn small ghost" onclick="r9PicCorrect(${i})">صحّح ✏️</button></div></div>`;
  }).join("") : `<p class="muted">لا أوصاف بعد — كن أول من يصف مشهداً! 🖼️</p>`}
  </div>`;
}
function r9PicPhoto(input) {
  const f = input && input.files && input.files[0];
  const box = $("#r9PicPhotoBox");
  if (!f || !box) return;
  try {
    const url = URL.createObjectURL(f);
    box.innerHTML = `<img src="${url}" alt="صورتك" style="max-width:100%;border-radius:12px;margin-top:8px"><p class="muted">صِف صورتك الآن في المربع تحت 👇</p>`;
  } catch (e) { toast("تعذر عرض الصورة"); }
}
async function r9PicPost() {
  const inp = $("#r9PicInput");
  const text = (inp?.value || "").trim();
  if (!text) return toast("✏️ اكتب وصفك أولاً");
  if (/[؀-ۿ]/.test(text)) return toast("🇬🇧 اكتب الوصف بالإنجليزية");
  const sentences = text.split(/[.!?]+/).filter((x) => x.trim().length > 2).length;
  if (sentences < 2) return toast("✏️ اكتب جملتين على الأقل — صِف أكثر!");
  const sc = R9_PIC_SCENES[r9PicScene];
  await r2bInsert("pic_descriptions", "ea9_pic_desc", { author_id: me.id, author_name: me.username, scene: sc.ico + " " + sc.titleAr, text_en: text });
  const flag = "ea9_pic_xp_" + r9Today();
  if (!r9Get(flag, false)) { r9Set(flag, true); await awardXp(10, "describe-picture"); }
  toast("✅ نُشر وصفك — أصدقاؤك يصححونه الآن");
  renderR9Pic();
}
async function r9PicCorrect(i) {
  const m = r9PicCache[i];
  if (!m) return;
  const inp = $("#r9PicCorr-" + i);
  const text = (inp?.value || "").trim();
  if (!text) return toast("✏️ اكتب التصحيح أولاً");
  await r2bInsert("pic_corrections", "ea9_pic_corr", { desc_id: m.id, author_id: me.id, author_name: me.username, correction: text });
  toast("✅ تم إرسال تصحيحك");
  renderR9Pic();
}
r9Add(1, "🖼️", "r9-pic", "صِف صورة", "صِف مشهداً والأصدقاء يصححون");
EA_ROUTES["r9-pic"] = renderR9Pic;

/* ============================================================
   160 — مدرب الذاكرة: كلمات معرّضة للنسيان قبل أن تنساها
   من بيانات SRS الحقيقية: مستحقة خلال 24 ساعة أو ضعيفة التثبيت
   ============================================================ */
function r9AtRiskWords(now) {
  now = now || Date.now();
  const srs = (typeof getSrs === "function") ? getSrs() : {};
  const hard = (typeof getHard === "function") ? getHard() : [];
  return hard.map((w) => {
    const r = srs[w.en] || { box: 1, due: 0 };
    const dueInH = ((r.due || 0) - now) / 3600000;
    let risk = 0, why = "";
    if (dueInH <= 0) { risk = 3; why = "حان وقت مراجعتها"; }
    else if (dueInH <= 24) { risk = 2; why = "ستُنسى قريباً — راجعها اليوم"; }
    else if ((r.box || 1) === 1 && (w.fails || 1) >= 2) { risk = 1; why = "أخطأت فيها " + (w.fails || 1) + " مرات ولم تثبت بعد"; }
    return { w: w, box: r.box || 1, due: r.due || 0, risk: risk, why: why };
  }).filter((x) => x.risk > 0)
    .sort((a, b) => (b.risk - a.risk) || (a.due - b.due) || ((b.w.fails || 1) - (a.w.fails || 1)));
}
let r9Mem = null;
function renderR9Memory() {
  const risk = r9AtRiskWords();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧠 مدرب الذاكرة</h2>
  <p class="muted">كلماتك المعرّضة للنسيان قريباً — من تاريخ أخطائك ومراجعاتك الحقيقي. راجعها الآن قبل أن تنساها فعلاً.</p>
  ${risk.length ? `<div class="banner warn">⚠️ <b>${risk.length} كلمة</b> في خطر النسيان</div>
  <button class="btn green" onclick="r9MemStart()">🔁 ابدأ جلسة الإنقاذ (${Math.min(10, risk.length)})</button>
  <div class="vocab">${risk.slice(0, 15).map((x) => `<div class="vocab-item"><div><b dir="ltr">${esc(x.w.en)}</b> <span class="ar">${esc(x.w.ar)}</span><small>${esc(x.why)}</small></div>
  <button class="speak-btn" onclick="speak('${esc(x.w.en.replace(/'/g, ""))}')">🔊</button></div>`).join("")}</div>`
  : `<div class="banner">✅ لا كلمات في خطر النسيان الآن — ذاكرتك بأمان!</div>
  <p class="muted">عندما تخطئ في كلمات أو تقترب مراجعتها، ستظهر هنا قبل أن تنساها.</p>
  <button class="btn" onclick="setNav('hard')">📕 كلماتي الصعبة</button>`}
  </div>`;
}
function r9MemStart() {
  const risk = r9AtRiskWords().slice(0, 10);
  if (!risk.length) return toast("لا كلمات في خطر الآن ✅");
  r9Mem = { list: risk, i: 0, saved: 0, revealed: false };
  r9MemShow();
}
function r9MemShow() {
  const x = r9Mem.list[r9Mem.i];
  if (!x) { r9MemFinish(); return; }
  view.innerHTML = `<div class="card center">${r2bBack()}
  <p class="muted">كلمة ${r9Mem.i + 1} من ${r9Mem.list.length} • أنقذت: ${r9Mem.saved}</p>
  <div class="progress"><i style="width:${Math.round((r9Mem.i / r9Mem.list.length) * 100)}%"></i></div>
  <p class="muted">${esc(x.why)}</p>
  <p class="en-word" dir="ltr" style="font-size:34px">${esc(x.w.en)}</p>
  <button class="speak-btn" onclick="speak('${esc(x.w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
  ${r9Mem.revealed
    ? `<div class="accent-box"><p><b>${esc(x.w.ar)}</b> <span class="muted">${esc(x.w.pron || "")}</span></p>
       ${x.w.ex ? `<p dir="ltr">${esc(x.w.ex)}</p><p class="muted">${esc(x.w.exAr || "")}</p>` : ""}</div>
       <p><b>هل تذكّرتها قبل أن ترى المعنى؟</b></p>
       <button class="btn green" onclick="r9MemAnswer(true)">✅ تذكّرتها</button>
       <button class="btn ghost" onclick="r9MemAnswer(false)">❌ نسيتها</button>`
    : `<p class="muted">تذكّر معناها في رأسك أولاً…</p>
       <button class="btn" onclick="r9Mem.revealed=true;r9MemShow()">👁️ أرِني المعنى</button>`}
  </div>`;
}
function r9MemAnswer(ok) {
  const x = r9Mem.list[r9Mem.i];
  if (typeof srsMark === "function") srsMark(x.w.en, ok);
  if (ok) {
    r9Mem.saved++;
    const srs = (typeof getSrs === "function") ? getSrs() : {};
    if (srs[x.w.en] && srs[x.w.en].box >= 3 && typeof removeHard === "function") removeHard(x.w.en);
  }
  r9Mem.i++; r9Mem.revealed = false;
  r9MemShow();
}
async function r9MemFinish() {
  const total = r9Mem.list.length, saved = r9Mem.saved;
  const pct = total ? Math.round((saved / total) * 100) : 0;
  const flag = "ea9_mem_xp_" + r9Today();
  let xpNote = "";
  if (pct >= 70 && !r9Get(flag, false)) { r9Set(flag, true); await awardXp(10, "memory-trainer"); xpNote = "<p>🎉 +10 نقاط XP</p>"; }
  view.innerHTML = `<div class="card center">${r2bBack()}
  <div class="big">🧠</div>
  <h2>انتهت جلسة الإنقاذ!</h2>
  <p>أنقذت <b>${saved}/${total}</b> كلمة من النسيان (${pct}%)</p>
  ${xpNote}
  <p class="muted">${pct >= 70 ? "ذاكرة قوية! الكلمات المنقذة ستعود بعد أيام أطول." : "الكلمات المنسية سترجع غداً — لا بأس، هكذا تثبت الذاكرة."}</p>
  <button class="btn green" onclick="renderR9Memory()">🧠 مدرب الذاكرة</button>
  <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}
r9Add(3, "🧠", "r9-memory", "مدرب الذاكرة", "أنقذ كلماتك قبل النسيان");
EA_ROUTES["r9-memory"] = renderR9Memory;
/* بانر الرئيسية: تنبيه صباحي بالكلمات المعرّضة للنسيان */
window.EA_HOME_HTML.push(function () {
  try {
    if (!me || typeof getHard !== "function") return "";
    const risk = r9AtRiskWords();
    if (!risk.length) return "";
    return `<div class="card" style="border:2px solid #f59e0b"><h3>🧠 مدرب الذاكرة</h3>
    <p class="muted"><b>${risk.length} كلمة</b> معرّضة للنسيان — أنقذها قبل أن تختفي من ذاكرتك.</p>
    <button class="btn small green" onclick="setNav('r9-memory')">ابدأ الإنقاذ 🔁</button></div>`;
  } catch (e) { return ""; }
});

/* ============================================================
   161 — قوائم كلمات الأصدقاء: أنشئ قائمتك وشاركها واشترك في قوائمهم
   (جدول word_lists — part18، local-first)
   ============================================================ */
let r9ListsCache = [];
function r9ParseWordLines(text) {
  return String(text || "").split("\n").map((line) => {
    const m = line.split(/[=\-–:]/);
    if (m.length < 2) return null;
    const en = m[0].trim(), ar = m.slice(1).join("-").trim();
    if (!en || !ar || /[؀-ۿ]/.test(en)) return null;
    return { en: en, ar: ar };
  }).filter(Boolean).slice(0, 50);
}
async function renderR9Lists() {
  const ids = await r2bFriendIds();
  if (me) ids.add(me.id);
  const res = await r2bLoadList("word_lists", "ea9_word_lists", "created_at");
  const all = (res.rows || []).filter((l) => ids.has(l.author_id));
  r9ListsCache = all;
  const favs = (typeof getFavs === "function") ? getFavs() : [];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📚 قوائم كلمات الأصدقاء</h2>
  <p class="muted">أنشئ قائمة كلماتك (مثل «كلمات مقابلتي» أو «كلمات الشغل») وشاركها، واشترك في قوائم أصدقائك فتدخل كلماتها محفوظاتك.</p>
  ${r2bFriendsNote()}${res.server ? "" : r9SqlNote("part18")}
  <h3>➕ قائمة جديدة</h3>
  <label>اسم القائمة</label>
  <input id="r9ListTitle" placeholder="مثال: كلمات مقابلتي" maxlength="60">
  <label>الكلمات — كل سطر: الكلمة = معناها</label>
  <textarea id="r9ListWords" rows="5" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="interview = مقابلة&#10;deadline = موعد نهائي"></textarea>
  ${favs.length ? `<button class="btn ghost small" onclick="r9ListFromFavs()">⭐ املأ من كلماتي المحفوظة (${Math.min(20, favs.length)})</button>` : ""}
  <button class="btn green" onclick="r9ListCreate()">انشر القائمة 📚</button>
  <h3 style="margin-top:16px">قوائم المجموعة</h3>
  ${all.length ? all.map((l, i) => {
    const words = Array.isArray(l.words) ? l.words : [];
    const mine = me && l.author_id === me.id;
    return `<div class="word-card"><p><b>${esc(l.title)}</b> <span class="tag">${words.length} كلمة</span></p>
    <p class="muted">من ${esc(l.author_name || "صديق")} • ${timeAgo(l.created_at)}${mine ? " • قائمتك" : ""}</p>
    <p dir="ltr">${words.slice(0, 8).map((w) => `<span class="pill">${esc(w.en)}</span>`).join(" ")}${words.length > 8 ? " …" : ""}</p>
    <div id="r9ListWords-${i}"></div>
    <button class="btn small" onclick="r9ListView(${i})">👁️ اعرض الكلمات</button>
    ${mine ? `<button class="btn small ghost" onclick="r9ListDelete(${i})">🗑️ احذف قائمتي</button>`
           : `<button class="btn small green" onclick="r9ListSubscribe(${i})">⭐ اشترك — أضفها لمحفوظاتي</button>`}
    </div>`;
  }).join("") : `<p class="muted">لا قوائم بعد — أنشئ أول قائمة وشاركها مع أصدقائك! 📚</p>`}
  </div>`;
}
function r9ListFromFavs() {
  const favs = (typeof getFavs === "function") ? getFavs().slice(0, 20) : [];
  const ta = $("#r9ListWords");
  if (ta) ta.value = favs.map((w) => w.en + " = " + w.ar).join("\n");
  toast("⭐ مُلئت من محفوظاتك — عدّلها كما تحب");
}
async function r9ListCreate() {
  const title = ($("#r9ListTitle")?.value || "").trim();
  const words = r9ParseWordLines($("#r9ListWords")?.value || "");
  if (!title) return toast("✏️ اكتب اسم القائمة");
  if (words.length < 3) return toast("✏️ أضف 3 كلمات على الأقل بصيغة: word = معنى");
  await r2bInsert("word_lists", "ea9_word_lists", { author_id: me.id, author_name: me.username, title: title, words: words });
  const flag = "ea9_list_xp_" + r9Today();
  if (!r9Get(flag, false)) { r9Set(flag, true); await awardXp(5, "word-list"); }
  toast("✅ نُشرت قائمتك «" + title + "»");
  renderR9Lists();
}
function r9ListView(i) {
  const l = r9ListsCache[i];
  const box = $("#r9ListWords-" + i);
  if (!l || !box) return;
  const words = Array.isArray(l.words) ? l.words : [];
  box.innerHTML = `<div class="vocab">${words.map((w) => `<div class="vocab-item"><div><b dir="ltr">${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span></div>
  <button class="speak-btn" onclick="speak('${esc(String(w.en).replace(/'/g, ""))}')">🔊</button></div>`).join("")}</div>`;
}
async function r9ListSubscribe(i) {
  const l = r9ListsCache[i];
  if (!l) return;
  const words = Array.isArray(l.words) ? l.words : [];
  const favs = (typeof getFavs === "function") ? getFavs() : [];
  let added = 0;
  words.forEach((w) => {
    if (!favs.some((x) => x.en.toLowerCase() === String(w.en).toLowerCase())) {
      favs.push({ en: w.en, ar: w.ar, pron: "", ex: "", exAr: "" });
      added++;
    }
  });
  if (typeof saveFavs === "function") saveFavs(favs);
  const flag = "ea9_sub_xp_" + r9Today();
  if (added && !r9Get(flag, false)) { r9Set(flag, true); await awardXp(5, "word-list-subscribe"); }
  toast(added ? "⭐ أُضيفت " + added + " كلمة إلى محفوظاتك" : "كل كلمات القائمة عندك أصلاً ⭐");
}
async function r9ListDelete(i) {
  const l = r9ListsCache[i];
  if (!l || !confirm("حذف قائمتك «" + l.title + "»؟")) return;
  if (!DEMO && sb) { try { await sb.from("word_lists").delete().eq("id", l.id); } catch (e) {} }
  const local = r9Get("ea9_word_lists", []).filter((x) => String(x.id) !== String(l.id));
  r9Set("ea9_word_lists", local);
  toast("🗑️ حُذفت القائمة");
  renderR9Lists();
}
r9Add(4, "📚", "r9-lists", "قوائم كلمات الأصدقاء", "شارك واشترك في القوائم");
EA_ROUTES["r9-lists"] = renderR9Lists;

/* ============================================================
   أدوات مشتركة للدفعة 162–181
   ============================================================ */
function r9AllWords() {
  let w = [];
  try { w = w.concat(ALL_LESSONS.flatMap((l) => l.vocab || [])); } catch (e) {}
  try { w = w.concat(DAILY_WORDS || []); } catch (e) {}
  const seen = new Set();
  return w.filter((x) => x && x.en && x.ar && !seen.has(x.en.toLowerCase()) && seen.add(x.en.toLowerCase()));
}
function r9Dict() {
  const d = {};
  r9AllWords().forEach((w) => { d[w.en.toLowerCase()] = w; });
  try { (getFavs() || []).forEach((w) => { if (w.en) d[w.en.toLowerCase()] = w; }); } catch (e) {}
  return d;
}
function r9SaveWord(w) {
  try {
    const favs = getFavs() || [];
    if (!favs.some((x) => x.en.toLowerCase() === w.en.toLowerCase())) {
      favs.push({ en: w.en, ar: w.ar, pron: w.pron || "", ex: w.ex || "", exAr: w.exAr || "" });
      saveFavs(favs); toast("⭐ حُفظت «" + w.en + "» في محفوظاتك"); return true;
    }
    toast("⭐ «" + w.en + "» محفوظة عندك أصلاً");
  } catch (e) {}
  return false;
}
async function r9XpOnce(flag, n, reason) {
  const k = flag + "_" + r9Today();
  if (!r9Get(k, false)) { r9Set(k, true); await awardXp(n, reason); return true; }
  return false;
}
function r9SR() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
function r9Listen(onText, onFail) {
  const SR = r9SR();
  if (!SR) { if (onFail) onFail("unsupported"); return null; }
  try {
    const rec = new SR();
    rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => { const t = e.results[0][0].transcript || ""; onText(t); };
    rec.onerror = () => { if (onFail) onFail("error"); };
    rec.start();
    return rec;
  } catch (e) { if (onFail) onFail("error"); return null; }
}
function r9Norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
function r9WordHTML(text, dict) {
  return String(text || "").split(/(\s+)/).map((tok) => {
    const clean = tok.replace(/[^A-Za-z'-]/g, "");
    if (!clean) return esc(tok);
    const hit = dict && dict[clean.toLowerCase()];
    return `<button type="button" onclick="r9TapWord('${esc(clean.replace(/'/g, ""))}')" style="background:none;border:none;padding:0;font:inherit;color:inherit;cursor:pointer;text-decoration:underline dotted ${hit ? "#0ea5e9" : "#cbd5e1"}">${esc(tok)}</button>`;
  }).join("");
}
let r9TapDict = null;
function r9TapWord(w) {
  if (!r9TapDict) r9TapDict = r9Dict();
  const hit = r9TapDict[w.toLowerCase()];
  const box = $("#r9WordBox");
  speak(w);
  if (box) box.innerHTML = hit
    ? `<div class="accent-box"><p><b dir="ltr">${esc(hit.en)}</b> <span class="muted">${esc(hit.pron || "")}</span> = <b>${esc(hit.ar)}</b></p>${hit.ex ? `<p dir="ltr">${esc(hit.ex)}</p><p class="muted">${esc(hit.exAr || "")}</p>` : ""}<button class="btn small green" onclick="r9SaveTapped('${esc(hit.en.replace(/'/g, ""))}')">⭐ احفظها</button></div>`
    : `<div class="accent-box"><p><b dir="ltr">${esc(w)}</b> — ليست في قاموس التطبيق بعد. اسمع نطقها 🔊 واحفظها بمعناها إن عرفته:</p><div class="input-row"><input id="r9TapAr" placeholder="معناها بالعربي…"><button class="btn small green" onclick="r9SaveTappedNew('${esc(w.replace(/'/g, ""))}')">⭐ احفظ</button></div></div>`;
}
function r9SaveTapped(en) { const d = r9TapDict || r9Dict(); const w = d[en.toLowerCase()]; if (w) r9SaveWord(w); }
function r9SaveTappedNew(en) { const ar = ($("#r9TapAr")?.value || "").trim(); if (!ar) return toast("✏️ اكتب معناها أولاً"); r9SaveWord({ en: en, ar: ar }); r9TapDict = null; }

/* ============================================================
   162 — بطاقات صور ناطقة: شوف الصورة وقول الكلمة من الذاكرة
   ============================================================ */
const R9_PICWORDS = [
  ["🍎","apple","تفاحة"],["🚗","car","سيارة"],["🏠","house","بيت"],["📱","phone","هاتف"],["💻","computer","حاسوب"],
  ["☕","coffee","قهوة"],["📚","book","كتاب"],["✈️","plane","طائرة"],["🚆","train","قطار"],["🌳","tree","شجرة"],
  ["🐕","dog","كلب"],["🐈","cat","قطة"],["☀️","sun","شمس"],["🌙","moon","قمر"],["💧","water","ماء"],
  ["🍞","bread","خبز"],["🪑","chair","كرسي"],["🚪","door","باب"],["🔑","key","مفتاح"],["⏰","clock","ساعة"],
  ["🎒","bag","حقيبة"],["👟","shoe","حذاء"],["🖊️","pen","قلم"],["🪟","window","نافذة"],["🌉","bridge","جسر"],
  ["🏥","hospital","مستشفى"],["🏫","school","مدرسة"],["🌧️","rain","مطر"],["🔥","fire","نار"],["❄️","snow","ثلج"]
].map((x) => ({ ico: x[0], en: x[1], ar: x[2] }));
let r9PicW = null;
function renderR9PicWords() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🃏 بطاقات الصور الناطقة</h2>
  <p class="muted">الصورة تظهر وحدها — قُل الكلمة بالإنجليزي بصوتك من ذاكرتك، بلا اختيارات. ثم اكشفها واسمع النطق الصحيح وقيّم نفسك بصدق.</p>
  <button class="btn green" onclick="r9PicWStart()">ابدأ 10 بطاقات ▶️</button>
  <div id="r9PicWBox"></div></div>`;
}
function r9PicWStart() { r9PicW = { list: r9Shuffle(R9_PICWORDS).slice(0, 10), i: 0, got: 0, shown: false }; r9PicWShow(); }
function r9PicWShow() {
  const box = $("#r9PicWBox"); if (!box || !r9PicW) return;
  const w = r9PicW.list[r9PicW.i];
  if (!w) { r9PicWFinish(); return; }
  box.innerHTML = `<div class="word-card center">
  <p class="muted">بطاقة ${r9PicW.i + 1} من ${r9PicW.list.length} • عرفت: ${r9PicW.got}</p>
  <div class="progress"><i style="width:${Math.round((r9PicW.i / r9PicW.list.length) * 100)}%"></i></div>
  <p style="font-size:90px;margin:14px 0">${w.ico}</p>
  ${r9PicW.shown
    ? `<p class="en-word" dir="ltr" style="font-size:32px">${esc(w.en)}</p><p><b>${esc(w.ar)}</b></p>
       <button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊 اسمع النطق الصحيح</button>
       <p><b>هل قلتها صح قبل الكشف؟</b></p>
       <button class="btn green" onclick="r9PicWAnswer(true)">✅ قلتها صح</button>
       <button class="btn ghost" onclick="r9PicWAnswer(false)">❌ ما عرفتها</button>`
    : `<p><b>قُل الكلمة بصوت عالٍ الآن…</b></p>
       ${r9SR() ? `<button class="btn" onclick="r9PicWSay()">🎤 قُلها والتطبيق يسمعك</button><p class="muted" id="r9PicWHeard"></p>` : ""}
       <button class="btn green" onclick="r9PicW.shown=true;speak('${esc(w.en)}');r9PicWShow()">👁️ اكشف الكلمة</button>`}
  </div>`;
}
function r9PicWSay() {
  const heard = $("#r9PicWHeard");
  if (heard) heard.textContent = "🎤 أسمعك… تكلّم الآن";
  r9Listen((t) => {
    const w = r9PicW.list[r9PicW.i];
    const ok = r9Norm(t) === r9Norm(w.en);
    if (heard) heard.innerHTML = "سمعتك تقول: <b dir=\"ltr\">" + esc(t) + "</b> " + (ok ? "✅" : "— اكشف الكلمة وقارن");
    if (ok) { r9PicW.shown = true; setTimeout(r9PicWShow, 700); }
  }, () => { if (heard) heard.textContent = "⚠️ تعرّف الكلام غير متاح هنا — قُلها بصوتك وقيّم نفسك بعد الكشف."; });
}
function r9PicWAnswer(ok) {
  const w = r9PicW.list[r9PicW.i];
  if (ok) r9PicW.got++; else if (typeof addHardWord === "function") addHardWord({ en: w.en, ar: w.ar, pron: "", ex: "", exAr: "" });
  r9PicW.i++; r9PicW.shown = false; r9PicWShow();
}
async function r9PicWFinish() {
  const box = $("#r9PicWBox"); if (!box) return;
  const pct = Math.round((r9PicW.got / r9PicW.list.length) * 100);
  let xp = "";
  if (pct >= 70 && await r9XpOnce("ea9_picw_xp", 10, "picture-cards")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">🃏</div>
  <h3>عرفت ${r9PicW.got}/${r9PicW.list.length} من الصورة وحدها (${pct}%)</h3>${xp}
  <p class="muted">الكلمات التي فاتتك دخلت «كلماتي الصعبة» لتراجعها.</p>
  <button class="btn green" onclick="r9PicWStart()">🔁 جولة جديدة</button></div>`;
}
r9Add(3, "🃏", "r9-picwords", "بطاقات الصور الناطقة", "شوف الصورة وقول الكلمة");
EA_ROUTES["r9-picwords"] = renderR9PicWords;

/* ============================================================
   163 — «اشرح لي إجابتي»: شرح عربي بعد كل سؤال، صحاً كان أو خطأ
   ============================================================ */
const R9_EXPLAIN_QS = [
  { q: "She ___ to work every day.", opts: ["go", "goes", "going"], a: 1, why: "مع he/she/it في المضارع البسيط نضيف s للفعل: She goes. أما go فتأتي مع I/you/we/they." },
  { q: "I ___ my keys yesterday.", opts: ["lose", "loses", "lost"], a: 2, why: "yesterday = أمس، حدث انتهى، فنستخدم الماضي: lose تصبح lost (فعل شاذ)." },
  { q: "___ you speak English?", opts: ["Does", "Do", "Is"], a: 1, why: "سؤال المضارع مع you يبدأ بـ Do، ومع he/she/it يبدأ بـ Does." },
  { q: "The report was ___ by the team.", opts: ["write", "wrote", "written"], a: 2, why: "بعد was في المبني للمجهول نستخدم التصريف الثالث: written، لا wrote (الماضي البسيط)." },
  { q: "I have lived here ___ 2020.", opts: ["for", "since", "from"], a: 1, why: "since + نقطة بداية (2020)، وfor + مدة (for five years)." },
  { q: "He is interested ___ computers.", opts: ["on", "at", "in"], a: 2, why: "interested in تركيب ثابت — حرف الجر جزء من العبارة ويُحفظ معها." },
  { q: "If it rains, we ___ at home.", opts: ["will stay", "would stayed", "stays"], a: 0, why: "شرط حقيقي مستقبلي: If + مضارع، والنتيجة will + فعل: will stay. لا نضع will بعد if مباشرة." },
  { q: "This book is ___ than that one.", opts: ["more good", "better", "gooder"], a: 1, why: "مقارنة good شاذة: better، وthan تأتي بعد صيغة المقارنة." },
  { q: "I need ___ information.", opts: ["an", "some", "many"], a: 1, why: "information اسم لا يُعدّ، فلا يأخذ a/an ولا many — نقول some information." },
  { q: "They ___ playing football now.", opts: ["is", "are", "be"], a: 1, why: "المضارع المستمر مع they يأخذ are + فعل ing: They are playing." }
];
let r9Exp = null;
function renderR9Explain() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>💡 اشرح لي إجابتي</h2>
  <p class="muted">10 أسئلة، وبعد <b>كل</b> إجابة — صح أو خطأ — شرح عربي قصير يقول لك لماذا، والقاعدة وراءها. علامة ✓ وحدها لا تعلّم؛ فهم «لماذا» يمنع تكرار الخطأ.</p>
  <button class="btn green" onclick="r9ExpStart()">ابدأ الأسئلة ▶️</button>
  <div id="r9ExpBox"></div></div>`;
}
function r9ExpStart() { r9Exp = { list: r9Shuffle(R9_EXPLAIN_QS), i: 0, got: 0, answered: -1 }; r9ExpShow(); }
function r9ExpShow() {
  const box = $("#r9ExpBox"); if (!box || !r9Exp) return;
  const q = r9Exp.list[r9Exp.i];
  if (!q) { r9ExpFinish(); return; }
  const done = r9Exp.answered >= 0;
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r9Exp.i + 1} من ${r9Exp.list.length} • صحيح: ${r9Exp.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Exp.i / r9Exp.list.length) * 100)}%"></i></div>
  <p class="en-sentence" dir="ltr" style="font-size:19px">${esc(q.q)}</p>
  ${q.opts.map((o, i) => `<button class="opt" ${done ? "disabled" : ""} style="${done && i === q.a ? "border-color:#16a34a;background:#dcfce7" : done && i === r9Exp.answered ? "border-color:#dc2626;background:#fee2e2" : ""}" onclick="r9ExpAnswer(${i})"><span dir="ltr">${esc(o)}</span></button>`).join("")}
  ${done ? `<div class="accent-box"><p>${r9Exp.answered === q.a ? "✅ <b>صح!</b>" : "❌ <b>الإجابة الصحيحة: <span dir=\"ltr\">" + esc(q.opts[q.a]) + "</span></b>"}</p>
  <p>💡 ${esc(q.why)}</p></div>
  <button class="btn green" onclick="r9Exp.i++;r9Exp.answered=-1;r9ExpShow()">${r9Exp.i + 1 >= r9Exp.list.length ? "النتيجة 🏁" : "السؤال التالي ←"}</button>` : ""}
  </div>`;
}
function r9ExpAnswer(i) {
  const q = r9Exp.list[r9Exp.i];
  r9Exp.answered = i;
  if (i === q.a) { r9Exp.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9ExpShow();
}
async function r9ExpFinish() {
  const box = $("#r9ExpBox"); if (!box) return;
  const pct = Math.round((r9Exp.got / r9Exp.list.length) * 100);
  let xp = "";
  if (pct >= 70 && await r9XpOnce("ea9_exp_xp", 10, "explain-answer")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">💡</div>
  <h3>${r9Exp.got}/${r9Exp.list.length} (${pct}%) — وفهمت لماذا في كل سؤال</h3>${xp}
  <button class="btn green" onclick="r9ExpStart()">🔁 جولة جديدة</button></div>`;
}
r9Add(2, "💡", "r9-explain", "اشرح لي إجابتي", "شرح عربي بعد كل سؤال");
EA_ROUTES["r9-explain"] = renderR9Explain;

/* ============================================================
   165 — «استورد نصك الخاص»: الصق أي نص فيصبح درس قراءة تفاعلياً
   ============================================================ */
function r9SplitSentences(text) {
  return String(text || "").replace(/\s+/g, " ").match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((s) => s.trim()).filter((s) => s.length > 2) || [];
}
function renderR9Import() {
  const saved = r9Get("ea9_imported", []);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📥 استورد نصك الخاص</h2>
  <p class="muted">الصق أي نص إنجليزي يهمك — مقال، رسالة شغل، منشور — فيتحول لدرس قراءة: اضغط أي كلمة لمعناها وحفظها، واسمع الجمل جملة جملة.</p>
  <label>عنوان النص (اختياري)</label>
  <input id="r9ImpTitle" placeholder="مثال: إيميل من مديري" maxlength="60">
  <label>النص الإنجليزي</label>
  <textarea id="r9ImpText" rows="6" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste your English text here…"></textarea>
  <button class="btn green" onclick="r9ImpOpen()">حوّله لدرس قراءة 📖</button>
  ${saved.length ? `<h3 style="margin-top:14px">نصوصي المستوردة</h3>${saved.map((t, i) => `<div class="word-card"><p><b>${esc(t.title || "نص بلا عنوان")}</b> <span class="tag">${r9SplitSentences(t.text).length} جملة</span></p>
  <p class="muted" dir="ltr">${esc(t.text.slice(0, 90))}…</p>
  <button class="btn small green" onclick="r9ImpRead(${i})">اقرأه 📖</button>
  <button class="btn small ghost" onclick="r9ImpDelete(${i})">🗑️ احذف</button></div>`).join("")}` : ""}
  <div id="r9ImpBox"></div></div>`;
}
function r9ImpOpen() {
  const text = ($("#r9ImpText")?.value || "").trim();
  const title = ($("#r9ImpTitle")?.value || "").trim();
  if (text.length < 30) return toast("✏️ الصق نصاً أطول قليلاً (30 حرفاً على الأقل)");
  if (!/[A-Za-z]{3}/.test(text)) return toast("🇬🇧 النص لازم يكون بالإنجليزية");
  const saved = r9Get("ea9_imported", []);
  saved.unshift({ title: title, text: text.slice(0, 6000), at: Date.now() });
  r9Set("ea9_imported", saved.slice(0, 10));
  r9ImpRead(0);
}
function r9ImpDelete(i) {
  const saved = r9Get("ea9_imported", []);
  saved.splice(i, 1); r9Set("ea9_imported", saved); renderR9Import();
}
function r9ImpRead(i) {
  const t = r9Get("ea9_imported", [])[i];
  const box = $("#r9ImpBox"); if (!t || !box) return;
  const dict = r9Dict(); r9TapDict = dict;
  const sents = r9SplitSentences(t.text);
  box.innerHTML = `<div class="word-card">
  <h3>📖 ${esc(t.title || "نصي المستورد")}</h3>
  <p class="muted">اضغط أي كلمة لمعناها وحفظها • الكلمات المظللة بالأزرق في قاموس التطبيق</p>
  <div id="r9WordBox"></div>
  ${sents.map((s, j) => `<p dir="ltr" style="font-size:17px;line-height:1.9">${r9WordHTML(s, dict)}
    <button class="speak-btn" onclick="r9ImpSpeak(${i},${j})">🔊</button></p>`).join("")}
  <button class="btn" onclick="r9ImpSpeakAll(${i})">🔊 اسمع النص كاملاً</button>
  </div>`;
  box.scrollIntoView({ behavior: "smooth" });
  r9XpOnce("ea9_import_xp", 5, "import-text");
}
function r9ImpSpeak(i, j) { const t = r9Get("ea9_imported", [])[i]; if (t) speak(r9SplitSentences(t.text)[j] || ""); }
function r9ImpSpeakAll(i) { const t = r9Get("ea9_imported", [])[i]; if (t) speak(t.text.slice(0, 900)); }
r9Add(2, "📥", "r9-import", "استورد نصك الخاص", "أي نص يصبح درس قراءة");
EA_ROUTES["r9-import"] = renderR9Import;

/* ============================================================
   166 — وضع «الصوت فقط»: درس بلا لمس شاشة للمشي والطريق
   ============================================================ */
const R9_AUDIO_QS = [
  { ask: "How do you say «شكراً جزيلاً» in English?", model: "Thank you very much.", ar: "شكراً جزيلاً" },
  { ask: "How do you say «أين المحطة؟» in English?", model: "Where is the station?", ar: "أين المحطة؟" },
  { ask: "Say this sentence: I work every day.", model: "I work every day.", ar: "أعمل كل يوم" },
  { ask: "How do you say «أحتاج مساعدة» in English?", model: "I need help.", ar: "أحتاج مساعدة" },
  { ask: "Say this sentence: The meeting is tomorrow.", model: "The meeting is tomorrow.", ar: "الاجتماع غداً" },
  { ask: "How do you say «كم السعر؟» in English?", model: "How much is it?", ar: "كم السعر؟" },
  { ask: "Say this sentence: I am learning English.", model: "I am learning English.", ar: "أتعلم الإنجليزية" },
  { ask: "How do you say «أنا من السودان» in English?", model: "I am from Sudan.", ar: "أنا من السودان" },
  { ask: "Say this sentence: Please speak slowly.", model: "Please speak slowly.", ar: "تكلم ببطء من فضلك" },
  { ask: "How do you say «أراك غداً» in English?", model: "See you tomorrow.", ar: "أراك غداً" }
];
let r9Aud = null;
function renderR9AudioOnly() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎧 الصوت فقط — بلا شاشة</h2>
  <p class="muted">درس صوتي للمشي والمواصلات: تسمع السؤال، تجيب بصوتك عالياً، ثم تسمع الإجابة النموذجية — بلا لمس للشاشة بين الأسئلة. ضع الهاتف في جيبك وامشِ.</p>
  <p class="muted">⏱️ بين كل سؤال وإجابته 5 ثوانٍ لتجيب فيها بصوتك.</p>
  <button class="btn green" onclick="r9AudStart()">ابدأ الدرس الصوتي 🎧</button>
  <div id="r9AudBox"></div></div>`;
}
function r9AudStart() {
  r9AudStop();
  r9Aud = { list: r9Shuffle(R9_AUDIO_QS), i: 0, timers: [] };
  r9AudStep();
}
function r9AudStop() {
  if (r9Aud) r9Aud.timers.forEach(clearTimeout);
  try { speechSynthesis.cancel(); } catch (e) {}
}
function r9AudLater(fn, ms) { if (r9Aud) r9Aud.timers.push(setTimeout(fn, ms)); }
function r9AudStep() {
  const box = $("#r9AudBox"); if (!box || !r9Aud) return;
  const q = r9Aud.list[r9Aud.i];
  if (!q) { r9AudFinish(); return; }
  box.innerHTML = `<div class="word-card center">
  <p class="muted">سؤال ${r9Aud.i + 1} من ${r9Aud.list.length}</p>
  <div class="progress"><i style="width:${Math.round((r9Aud.i / r9Aud.list.length) * 100)}%"></i></div>
  <p style="font-size:44px;margin:8px 0">🎧</p>
  <p id="r9AudStatus"><b>اسمع السؤال…</b></p>
  <button class="btn ghost" onclick="r9AudStop();renderR9AudioOnly()">⏹️ أوقف الدرس</button></div>`;
  speak(q.ask);
  r9AudLater(() => {
    const st = $("#r9AudStatus"); if (st) st.innerHTML = "🗣️ <b>أجب بصوت عالٍ الآن…</b>";
    r9AudLater(() => {
      const st2 = $("#r9AudStatus");
      if (st2) st2.innerHTML = "✅ الإجابة: <b dir=\"ltr\">" + esc(q.model) + "</b> (" + esc(q.ar) + ") — كررها بصوتك";
      speak(q.model);
      r9AudLater(() => { speak(q.model); r9Aud.i++; r9AudLater(r9AudStep, 2600); }, 3000);
    }, 5000);
  }, 3400);
}
async function r9AudFinish() {
  const box = $("#r9AudBox"); if (!box) return;
  let xp = "";
  if (await r9XpOnce("ea9_audio_xp", 10, "audio-only")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">🎧</div>
  <h3>انتهى الدرس الصوتي — 10 أسئلة بصوتك</h3>${xp}
  <button class="btn green" onclick="r9AudStart()">🔁 درس آخر</button></div>`;
  speak("Great job! Lesson complete.");
}
r9Add(1, "🎧", "r9-audio", "الصوت فقط", "درس بلا شاشة للمشي والطريق");
EA_ROUTES["r9-audio"] = renderR9AudioOnly;

/* ============================================================
   167 — «أجب بصوتك»: تمارين تُجاب بالكلام لا بالضغط
   ============================================================ */
let r9Voice = null;
function renderR9VoiceAnswer() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎤 أجب بصوتك</h2>
  <p class="muted">تمرين كلمات تُجاب بالكلام: يظهر المعنى بالعربي، فتقول الكلمة الإنجليزية بصوتك.${r9SR() ? " التطبيق يسمعك ويطابق إجابتك." : " تعرّف الكلام غير متاح في متصفحك، فستقيّم نفسك بصدق بعد الكشف — بلا نتيجة وهمية."}</p>
  <button class="btn green" onclick="r9VoiceStart()">ابدأ 10 كلمات 🎤</button>
  <div id="r9VoiceBox"></div></div>`;
}
function r9VoiceStart() {
  const pool = r9AllWords().filter((w) => /^[a-zA-Z][a-zA-Z -]*$/.test(w.en));
  r9Voice = { list: r9Shuffle(pool).slice(0, 10), i: 0, got: 0, shown: false, heard: "" };
  r9VoiceShow();
}
function r9VoiceShow() {
  const box = $("#r9VoiceBox"); if (!box || !r9Voice) return;
  const w = r9Voice.list[r9Voice.i];
  if (!w) { r9VoiceFinish(); return; }
  box.innerHTML = `<div class="word-card center">
  <p class="muted">كلمة ${r9Voice.i + 1} من ${r9Voice.list.length} • صحيح: ${r9Voice.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Voice.i / r9Voice.list.length) * 100)}%"></i></div>
  <p class="muted">قُل بالإنجليزي:</p>
  <p style="font-size:34px;margin:8px 0"><b>${esc(w.ar)}</b></p>
  ${r9Voice.heard ? `<p>سمعتك تقول: <b dir="ltr">${esc(r9Voice.heard)}</b></p>` : ""}
  ${r9Voice.shown
    ? `<p class="en-word" dir="ltr" style="font-size:30px">${esc(w.en)}</p>
       <button class="speak-btn" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊 اسمعها صح</button>
       <p><b>هل قلتها صح؟</b></p>
       <button class="btn green" onclick="r9VoiceAnswer(true)">✅ قلتها صح</button>
       <button class="btn ghost" onclick="r9VoiceAnswer(false)">❌ أخطأت</button>`
    : `${r9SR() ? `<button class="btn green" onclick="r9VoiceSay()">🎤 قُل الإجابة</button>` : ""}
       <button class="btn ghost" onclick="r9Voice.shown=true;r9VoiceShow()">👁️ اكشف وقيّم نفسك</button>`}
  </div>`;
}
function r9VoiceSay() {
  r9Listen((t) => {
    const w = r9Voice.list[r9Voice.i];
    r9Voice.heard = t;
    if (r9Norm(t) === r9Norm(w.en)) { r9Voice.got++; r9Voice.i++; r9Voice.heard = ""; toast("✅ سمعتك صح: " + w.en); speak(w.en); }
    else r9Voice.shown = true;
    r9VoiceShow();
  }, () => toast("⚠️ لم أسمعك — جرّب مجدداً أو اكشف وقيّم نفسك"));
}
function r9VoiceAnswer(ok) {
  const w = r9Voice.list[r9Voice.i];
  if (ok) r9Voice.got++; else if (typeof addHardWord === "function") addHardWord(w);
  r9Voice.i++; r9Voice.shown = false; r9Voice.heard = ""; r9VoiceShow();
}
async function r9VoiceFinish() {
  const box = $("#r9VoiceBox"); if (!box) return;
  const pct = Math.round((r9Voice.got / r9Voice.list.length) * 100);
  let xp = "";
  if (pct >= 70 && await r9XpOnce("ea9_voice_xp", 10, "voice-answer")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">🎤</div>
  <h3>أجبت بصوتك: ${r9Voice.got}/${r9Voice.list.length} (${pct}%)</h3>${xp}
  <button class="btn green" onclick="r9VoiceStart()">🔁 جولة جديدة</button></div>`;
}
r9Add(1, "🎤", "r9-voice", "أجب بصوتك", "تمارين تُجاب بالكلام");
EA_ROUTES["r9-voice"] = renderR9VoiceAnswer;

/* ============================================================
   168 — مقتنيات أفاتار تُفتح بالإنجاز (مجاناً، لا شراء) + موسمية
   ============================================================ */
const R9_GEAR = [
  { id: "helmet", ico: "⛑️", name: "خوذة مهندس", how: "أكمل 3 دروس", test: (u) => (u.lessons_completed || []).length >= 3 },
  { id: "glasses", ico: "👓", name: "نظارة المثقف", how: "اجمع 200 XP", test: (u) => (u.xp || 0) >= 200 },
  { id: "flame", ico: "🔥", name: "شارة اللهب", how: "سلسلة 7 أيام", test: (u) => (u.streak || 0) >= 7 },
  { id: "medal", ico: "🏅", name: "وسام الأوسمة", how: "افتح 5 أوسمة", test: (u) => (u.badges || []).length >= 5 },
  { id: "rocket", ico: "🚀", name: "صاروخ الطموح", how: "اجمع 1000 XP", test: (u) => (u.xp || 0) >= 1000 },
  { id: "crown", ico: "👑", name: "تاج الإتقان", how: "أكمل 12 درساً", test: (u) => (u.lessons_completed || []).length >= 12 },
  { id: "daily", ico: "🎯", name: "قناص التحدي", how: "أكمل 10 تحديات يومية", test: (u) => (u.daily_done_count || 0) >= 10 },
  { id: "words", ico: "📖", name: "حارس الكلمات", how: "تعلّم 200 كلمة", test: (u) => (u.words_learned || 0) >= 200 }
];
function r9Seasonal() {
  const m = new Date().getMonth() + 1;
  if (m === 12 || m === 1) return { id: "winter", ico: "🧣", name: "وشاح الشتاء الموسمي", how: "موسمي: ديسمبر ويناير فقط" };
  if (m >= 3 && m <= 5) return { id: "spring", ico: "🌸", name: "زهرة الربيع الموسمية", how: "موسمية: الربيع فقط" };
  if (m >= 6 && m <= 8) return { id: "summer", ico: "🕶️", name: "نظارة الصيف الموسمية", how: "موسمية: الصيف فقط" };
  return { id: "autumn", ico: "🍂", name: "ورقة الخريف الموسمية", how: "موسمية: الخريف فقط" };
}
function r9GearState() { return r9Get("ea9_gear_" + (me ? me.id : "anon"), { owned: [], equipped: null }); }
function renderR9Gear() {
  const u = me || {};
  const st = r9GearState();
  const season = r9Seasonal();
  const items = R9_GEAR.map((g) => ({ ...g, unlocked: g.test(u) }))
    .concat([{ ...season, unlocked: true }]);
  const equipped = items.find((x) => x.id === st.equipped) || R9_GEAR.find((x) => x.id === st.equipped);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎒 مقتنيات تُفتح بالإنجاز</h2>
  <p class="muted">قطع لصورتك الرمزية تُفتح <b>مجاناً</b> بإنجازك الحقيقي — ستريك وXP ودروس وأوسمة — وقطعة موسمية تتغير مع الفصول. تقدمك يظهر على صورتك.</p>
  <div class="center">
    <div style="position:relative;display:inline-block;font-size:84px;line-height:1.2">👤${equipped ? `<span style="position:absolute;top:-14px;inset-inline-end:-20px;font-size:46px">${equipped.ico}</span>` : ""}</div>
    <p class="muted">${equipped ? "ترتدي الآن: " + equipped.ico + " " + esc(equipped.name) : "بلا مقتنيات بعد — افتح واحدة وارتدها"}</p>
  </div>
  <div class="grid2">${items.map((g) => {
    const owned = st.owned.includes(g.id) || g.unlocked;
    const eq = st.equipped === g.id;
    return `<div class="stat-box"><div class="big">${g.ico}</div><h3>${esc(g.name)}</h3>
    <p class="muted">${esc(g.how)}</p>
    ${eq ? `<button class="btn small" onclick="r9GearEquip(null)">خلع ✕</button>`
      : owned ? `<button class="btn green small" onclick="r9GearEquip('${g.id}')">ارتداء ✅</button>`
      : `<p class="muted">🔒 لم تُفتح بعد</p>`}</div>`;
  }).join("")}</div></div>`;
}
function r9GearEquip(id) {
  const st = r9GearState();
  st.equipped = id;
  if (id && !st.owned.includes(id)) st.owned.push(id);
  r9Set("ea9_gear_" + (me ? me.id : "anon"), st);
  toast(id ? "✅ تم الارتداء" : "تم الخلع");
  renderR9Gear();
}
r9Add(0, "🎒", "r9-gear", "مقتنيات الإنجاز", "قطع أفاتار تُفتح مجاناً");
EA_ROUTES["r9-gear"] = renderR9Gear;

/* ============================================================
   169 — جدول تصريف الأفعال: اضغط أي فعل تشوف أزمنته
   ============================================================ */
const R9_VERBS = [
  ["go","went","gone","يذهب"],["come","came","come","يأتي"],["see","saw","seen","يرى"],["take","took","taken","يأخذ"],
  ["make","made","made","يصنع"],["get","got","got","يحصل"],["give","gave","given","يعطي"],["find","found","found","يجد"],
  ["think","thought","thought","يفكر"],["tell","told","told","يخبر"],["become","became","become","يصبح"],["leave","left","left","يغادر"],
  ["feel","felt","felt","يشعر"],["bring","brought","brought","يحضر"],["begin","began","begun","يبدأ"],["keep","kept","kept","يحتفظ"],
  ["hold","held","held","يمسك"],["write","wrote","written","يكتب"],["stand","stood","stood","يقف"],["hear","heard","heard","يسمع"],
  ["meet","met","met","يقابل"],["run","ran","run","يركض / يدير"],["pay","paid","paid","يدفع"],["sit","sat","sat","يجلس"],
  ["speak","spoke","spoken","يتحدث"],["read","read","read","يقرأ"],["grow","grew","grown","ينمو"],["lose","lost","lost","يخسر / يفقد"],
  ["send","sent","sent","يرسل"],["build","built","built","يبني"],["understand","understood","understood","يفهم"],["break","broke","broken","يكسر"],
  ["choose","chose","chosen","يختار"],["drive","drove","driven","يقود"],["buy","bought","bought","يشتري"],["teach","taught","taught","يعلّم"],
  ["catch","caught","caught","يمسك / يلحق"],["forget","forgot","forgotten","ينسى"],["win","won","won","يفوز"],["sleep","slept","slept","ينام"]
].map((x) => ({ base: x[0], past: x[1], pp: x[2], ar: x[3] }));
function r9VerbExample(v) {
  return {
    present: "I " + v.base + " every day.",
    past: "Yesterday, I " + v.past + ".",
    perfect: "I have " + v.pp + " before."
  };
}
function renderR9Verbs(filter) {
  const f = (filter || "").toLowerCase();
  const list = R9_VERBS.filter((v) => !f || v.base.includes(f) || v.ar.includes(filter));
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔤 جدول تصريف الأفعال</h2>
  <p class="muted">أهم الأفعال الشاذة في الشغل والحياة: الأساس / الماضي / التصريف الثالث. اضغط أي فعل لترى أمثلته وتسمعه.</p>
  <input id="r9VerbSearch" placeholder="ابحث عن فعل… مثال: write أو يكتب" value="${esc(filter || "")}" oninput="renderR9Verbs(this.value)">
  <div id="r9VerbBox"></div>
  <div class="vocab" style="margin-top:10px">${list.map((v) => `<div class="vocab-item">
    <div><button type="button" onclick="r9VerbShow('${v.base}')" style="background:none;border:none;padding:0;font:inherit;cursor:pointer;text-align:right">
    <b dir="ltr">${esc(v.base)}</b> ← <span dir="ltr">${esc(v.past)}</span> ← <span dir="ltr">${esc(v.pp)}</span>
    <span class="ar">${esc(v.ar)}</span></button></div>
    <button class="speak-btn" onclick="speak('${v.base}, ${v.past}, ${v.pp}')">🔊</button></div>`).join("") || `<p class="muted">لا فعل بهذا الاسم في الجدول.</p>`}</div>
  <div class="accent-box"><b>قاعدة سريعة:</b> الأفعال المنتظمة تنتهي بـ ed في الماضي والتصريف الثالث (work → worked → worked). الجدول هنا للشاذة التي تتغير كلياً — احفظها ثلاثيات كما هي.</div>
  </div>`;
  const inp = $("#r9VerbSearch");
  if (inp && filter) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
function r9VerbShow(base) {
  const v = R9_VERBS.find((x) => x.base === base);
  const box = $("#r9VerbBox"); if (!v || !box) return;
  const ex = r9VerbExample(v);
  box.innerHTML = `<div class="word-card">
  <p><b class="en-word" dir="ltr">${esc(v.base)}</b> <span class="ar">${esc(v.ar)}</span>
  <button class="speak-btn" onclick="speak('${v.base}, ${v.past}, ${v.pp}')">🔊 اسمع الثلاثية</button></p>
  <p>المضارع: <b dir="ltr">${esc(ex.present)}</b> <button class="speak-btn" onclick="speak('${esc(ex.present)}')">🔊</button></p>
  <p>الماضي: <b dir="ltr">${esc(ex.past)}</b> <button class="speak-btn" onclick="speak('${esc(ex.past)}')">🔊</button></p>
  <p>المضارع التام: <b dir="ltr">${esc(ex.perfect)}</b> <button class="speak-btn" onclick="speak('${esc(ex.perfect)}')">🔊</button></p>
  <button class="btn small green" onclick="r9SaveWord({en:'${v.base}',ar:'${esc(v.ar)}'})">⭐ احفظ الفعل</button>
  </div>`;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
r9Add(2, "🔤", "r9-verbs", "تصريف الأفعال", "اضغط أي فعل تشوف أزمنته");
EA_ROUTES["r9-verbs"] = () => renderR9Verbs("");

/* ============================================================
   170 — محلّل الكلام الحر: دقيقة كلام = سرعة وتوقفات وحشو
   قياس صادق من النص المسموع/المكتوب — لا درجة نطق مختلقة
   ============================================================ */
const R9_FILLERS = ["um", "uh", "er", "like", "you know", "actually", "basically", "so"];
function r9AnalyzeSpeech(text, seconds) {
  const words = r9Norm(text).split(" ").filter(Boolean);
  const n = words.length;
  const wpm = seconds > 0 ? Math.round((n / seconds) * 60) : 0;
  const fillers = {};
  let fillerTotal = 0;
  const joined = " " + words.join(" ") + " ";
  R9_FILLERS.forEach((f) => {
    const c = joined.split(" " + f + " ").length - 1;
    if (c > 0) { fillers[f] = c; fillerTotal += c; }
  });
  const unique = new Set(words).size;
  return { words: n, wpm: wpm, fillers: fillers, fillerTotal: fillerTotal, unique: unique,
           variety: n ? Math.round((unique / n) * 100) : 0 };
}
const R9_SPEAK_TOPICS = ["تحدث عن يومك أمس", "صِف مدينتك", "تحدث عن شغلك أو دراستك", "ما خطتك لهذا الأسبوع؟", "تحدث عن هواية تحبها"];
let r9Speak = null;
function renderR9Speech() {
  const topic = R9_SPEAK_TOPICS[Math.floor(Math.random() * R9_SPEAK_TOPICS.length)];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📊 محلّل الكلام الحر</h2>
  <p class="muted">تحدث دقيقة كاملة عن الموضوع، وسيعرض لك تقريراً صادقاً: كلمات في الدقيقة، كلمات الحشو (um, uh, like)، وتنوع مفرداتك. <b>لا توجد درجة نطق</b> — أرقام حقيقية من كلامك فقط.</p>
  <div class="accent-box"><b>🎯 موضوعك:</b> ${esc(topic)} <span class="muted">(بالإنجليزي طبعاً!)</span></div>
  ${r9SR()
    ? `<button class="btn green" id="r9SpeakBtn" onclick="r9SpeakStart()">🎤 ابدأ الدقيقة</button>
       <p class="muted" id="r9SpeakStatus">اضغط وابدأ الكلام فوراً — المؤقت يعمل أثناء حديثك.</p>`
    : `<p class="banner warn">⚠️ تعرّف الكلام غير متاح في متصفحك. البديل الصادق: تحدث بصوت عالٍ دقيقة بمؤقت هاتفك، ثم اكتب هنا ما قلته تقريباً وسنحلله.</p>
       <label>اكتب ما قلته (أو اكتب كلامك مباشرة)</label>
       <textarea id="r9SpeakText" rows="4" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Yesterday I went to…"></textarea>
       <label>كم ثانية تحدثت؟</label>
       <input id="r9SpeakSecs" type="number" min="10" max="300" value="60">
       <button class="btn green" onclick="r9SpeakManual()">📊 حلّل كلامي</button>`}
  <div id="r9SpeakBox"></div></div>`;
}
function r9SpeakStart() {
  const SR = r9SR(); if (!SR) return;
  r9Speak = { start: Date.now(), text: "", pauses: 0, lastEnd: Date.now() };
  const status = $("#r9SpeakStatus"), btn = $("#r9SpeakBtn");
  if (btn) btn.disabled = true;
  const rec = new SR();
  rec.lang = "en-US"; rec.continuous = true; rec.interimResults = false;
  rec.onresult = (e) => {
    const now = Date.now();
    if (now - r9Speak.lastEnd > 2500 && r9Speak.text) r9Speak.pauses++;
    r9Speak.lastEnd = now;
    for (let i = e.resultIndex; i < e.results.length; i++) r9Speak.text += " " + e.results[i][0].transcript;
    if (status) status.innerHTML = "🎤 أسمعك… " + Math.round((now - r9Speak.start) / 1000) + " ثانية — واصل!";
  };
  rec.onerror = () => { if (status) status.textContent = "⚠️ توقف السماع — أعد المحاولة في مكان أهدأ."; if (btn) btn.disabled = false; };
  rec.onend = () => r9SpeakReport();
  try { rec.start(); } catch (e) { if (status) status.textContent = "⚠️ تعذر بدء السماع."; return; }
  r9Speak.rec = rec;
  setTimeout(() => { try { rec.stop(); } catch (e) {} }, 60000);
  if (status) status.textContent = "🎤 أسمعك… تحدث الآن!";
}
function r9SpeakManual() {
  const text = ($("#r9SpeakText")?.value || "").trim();
  const secs = Math.max(10, parseInt($("#r9SpeakSecs")?.value || "60", 10) || 60);
  if (text.split(/\s+/).length < 10) return toast("✏️ اكتب 10 كلمات على الأقل من كلامك");
  r9Speak = { text: text, pauses: null, start: Date.now() - secs * 1000 };
  r9SpeakReport();
}
async function r9SpeakReport() {
  const box = $("#r9SpeakBox"); if (!box || !r9Speak) return;
  const secs = Math.max(5, Math.round((Date.now() - r9Speak.start) / 1000));
  const a = r9AnalyzeSpeech(r9Speak.text, secs);
  if (a.words < 5) { box.innerHTML = `<p class="banner warn">⚠️ لم أسمع كلاماً كافياً للتحليل — جرّب مجدداً بصوت أعلى.</p>`; const b = $("#r9SpeakBtn"); if (b) b.disabled = false; return; }
  const speedNote = a.wpm < 70 ? "بطيئة — طبيعي للمبتدئ، والطلاقة تأتي بالممارسة اليومية"
    : a.wpm <= 130 ? "مريحة وواضحة — قريبة من كلام المحادثة الطبيعي"
    : "سريعة — تأكد أن المستمع يلحق بك، الوقفات القصيرة تساعد";
  let xp = "";
  if (await r9XpOnce("ea9_speech_xp", 10, "speech-analyzer")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card">
  <h3>📊 تقرير كلامك (${secs} ثانية)</h3>
  <div class="grid2">
    <div class="stat-box"><div class="big">${a.wpm}</div><p class="muted">كلمة في الدقيقة<br>${esc(speedNote)}</p></div>
    <div class="stat-box"><div class="big">${a.words}</div><p class="muted">كلمة قلتها<br>منها ${a.unique} مختلفة (تنوع ${a.variety}%)</p></div>
    <div class="stat-box"><div class="big">${a.fillerTotal}</div><p class="muted">كلمة حشو${a.fillerTotal ? ": " + Object.keys(a.fillers).map((f) => esc(f) + " ×" + a.fillers[f]).join("، ") : " — نظيف!"}</p></div>
    <div class="stat-box"><div class="big">${r9Speak.pauses === null ? "—" : r9Speak.pauses}</div><p class="muted">توقف طويل (أكثر من 2.5 ثانية)${r9Speak.pauses === null ? "<br>لا يُقاس في الوضع اليدوي" : ""}</p></div>
  </div>
  <p class="muted">ما سمعته منك:</p>
  <p dir="ltr" class="en-sentence">${esc(r9Speak.text.trim())}</p>
  ${xp}
  <button class="btn green" onclick="renderR9Speech()">🔁 دقيقة أخرى</button></div>`;
  const b = $("#r9SpeakBtn"); if (b) b.disabled = false;
}
r9Add(1, "📊", "r9-speech", "محلّل الكلام الحر", "سرعتك وترددك في دقيقة");
EA_ROUTES["r9-speech"] = renderR9Speech;

/* ============================================================
   171 — فيديو بترجمة تفاعلية: سطور متزامنة، اضغط أي كلمة
   (مشهد مرئي + ترجمة تتحرك مع الصوت — بلا يوتيوب خارجي)
   ============================================================ */
const R9_SUB_LESSONS = [
  { id: "office", ico: "🏢", titleAr: "صباح في المكتب", scene: "🏢 💻 ☕ 👥 📧",
    lines: [
      { en: "Good morning, everyone. Let's start the meeting.", ar: "صباح الخير جميعاً. لنبدأ الاجتماع." },
      { en: "Yesterday we finished the new update.", ar: "أمس أنهينا التحديث الجديد." },
      { en: "Today we need to test the application carefully.", ar: "اليوم نحتاج اختبار التطبيق بعناية." },
      { en: "If you find a problem, please tell me quickly.", ar: "إذا وجدت مشكلة، أخبرني بسرعة من فضلك." },
      { en: "Thank you for your hard work, team.", ar: "شكراً لعملكم الجاد يا فريق." }
    ] },
  { id: "market", ico: "🛒", titleAr: "في السوق", scene: "🛒 🍎 🍞 🧺 💵",
    lines: [
      { en: "Excuse me, how much are these apples?", ar: "عفواً، كم سعر هذه التفاحات؟" },
      { en: "They are two dollars for one kilo.", ar: "دولاران للكيلو الواحد." },
      { en: "That is a good price. I will take two kilos.", ar: "هذا سعر جيد. سآخذ كيلوين." },
      { en: "Do you need anything else today?", ar: "هل تحتاج شيئاً آخر اليوم؟" },
      { en: "No, thank you. Here is the money.", ar: "لا، شكراً. تفضل النقود." }
    ] },
  { id: "travel", ico: "✈️", titleAr: "رحلة بالطائرة", scene: "✈️ 🧳 🎫 🪟 ☁️",
    lines: [
      { en: "Welcome aboard. Please find your seat.", ar: "مرحباً بكم على متن الطائرة. اعثروا على مقاعدكم." },
      { en: "We will fly for three hours today.", ar: "سنطير ثلاث ساعات اليوم." },
      { en: "The weather is clear and sunny.", ar: "الطقس صافٍ ومشمس." },
      { en: "Please keep your seat belt fastened.", ar: "أبقوا حزام الأمان مربوطاً من فضلكم." },
      { en: "We hope you enjoy your flight with us.", ar: "نتمنى أن تستمتعوا برحلتكم معنا." }
    ] }
];
let r9Sub = null;
function renderR9Subs() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎬 فيديو بترجمة تفاعلية</h2>
  <p class="muted">مشهد قصير تتحرك ترجمته سطراً سطراً مع الصوت. اضغط <b>أي كلمة</b> في الترجمة لمعناها ونطقها وحفظها — المشاهدة السلبية تصبح درساً.</p>
  ${R9_SUB_LESSONS.map((l, i) => `<div class="word-card center">
    <p style="font-size:40px;margin:6px 0;letter-spacing:8px">${l.scene}</p>
    <p><b>${l.ico} ${esc(l.titleAr)}</b> <span class="tag">${l.lines.length} سطور</span></p>
    <button class="btn green" onclick="r9SubOpen(${i})">شاهد وتعلّم ▶️</button></div>`).join("")}
  <div id="r9SubBox"></div></div>`;
}
function r9SubOpen(i) {
  r9SubStop();
  r9Sub = { lesson: R9_SUB_LESSONS[i], line: -1, timers: [] };
  r9SubDraw();
  const box = $("#r9SubBox");
  if (box) box.scrollIntoView({ behavior: "smooth" });
}
function r9SubStop() {
  if (r9Sub) r9Sub.timers.forEach(clearTimeout);
  try { speechSynthesis.cancel(); } catch (e) {}
}
function r9SubDraw() {
  const box = $("#r9SubBox"); if (!box || !r9Sub) return;
  const l = r9Sub.lesson, dict = r9Dict(); r9TapDict = dict;
  box.innerHTML = `<div class="word-card">
  <div class="center" style="background:#0b3d2e;border-radius:14px;padding:22px 8px">
    <p style="font-size:52px;margin:0;letter-spacing:10px">${l.scene}</p>
    <p style="color:#fff"><b>${l.ico} ${esc(l.titleAr)}</b></p>
  </div>
  <div id="r9WordBox"></div>
  ${l.lines.map((ln, j) => `<div style="padding:8px;border-radius:10px;${j === r9Sub.line ? "background:#fef3c7" : ""}">
    <p dir="ltr" style="font-size:17px;margin:2px 0">${r9WordHTML(ln.en, dict)}
    <button class="speak-btn" onclick="speak('${esc(ln.en.replace(/'/g, ""))}')">🔊</button></p>
    <p class="muted" style="margin:2px 0">${esc(ln.ar)}</p></div>`).join("")}
  <button class="btn green" onclick="r9SubPlay()">▶️ شغّل المشهد بالترجمة</button>
  <button class="btn ghost" onclick="r9SubStop()">⏹️ إيقاف</button>
  </div>`;
}
function r9SubPlay() {
  r9SubStop();
  const l = r9Sub.lesson;
  l.lines.forEach((ln, j) => {
    r9Sub.timers.push(setTimeout(() => { r9Sub.line = j; r9SubDraw(); speak(ln.en); }, j * 4200));
  });
  r9Sub.timers.push(setTimeout(async () => {
    r9Sub.line = -1; r9SubDraw();
    if (await r9XpOnce("ea9_sub_xp", 10, "interactive-subs")) toast("🎉 +10 نقاط XP — أكملت مشهد الترجمة");
  }, l.lines.length * 4200));
}
r9Add(1, "🎬", "r9-subs", "فيديو بترجمة تفاعلية", "اضغط أي كلمة في الترجمة");
EA_ROUTES["r9-subs"] = renderR9Subs;

/* ============================================================
   172 — «شبكة أمان» أثناء المحادثة: تلميح، أبطئ، ترجم
   ============================================================ */
const R9_SAFE_CHAT = [
  { npc: "Hi! How was your weekend?", npcAr: "مرحباً! كيف كانت عطلتك؟",
    hint: "It was great, thank you. I visited my family.", hintAr: "كانت رائعة، شكراً. زرت عائلتي.",
    opts: ["It was great, thank you.", "Weekend is two days.", "I am a weekend."], a: 0 },
  { npc: "What do you do for work?", npcAr: "ماذا تعمل؟",
    hint: "I work in technology. I build applications.", hintAr: "أعمل في التقنية. أبني تطبيقات.",
    opts: ["I work in technology.", "Work is hard every day.", "Yes, I do work work."], a: 0 },
  { npc: "Would you like some tea?", npcAr: "هل تريد بعض الشاي؟",
    hint: "Yes, please. That would be lovely.", hintAr: "نعم من فضلك. سيكون ذلك لطيفاً.",
    opts: ["Tea is a drink from leaves.", "Yes, please. Thank you.", "No tea in my house yesterday."], a: 1 },
  { npc: "Where are you from?", npcAr: "من أين أنت؟",
    hint: "I am from Sudan, and I live in Cairo now.", hintAr: "أنا من السودان، وأسكن القاهرة الآن.",
    opts: ["I am from Sudan.", "From is a word.", "My house is big and white."], a: 0 },
  { npc: "Can you help me with this problem?", npcAr: "هل تساعدني في هذه المشكلة؟",
    hint: "Of course. Let me have a look.", hintAr: "بالتأكيد. دعني ألقي نظرة.",
    opts: ["Problem is difficult word.", "Of course, let me look.", "Help me is a song."], a: 1 },
  { npc: "See you tomorrow, then!", npcAr: "أراك غداً إذن!",
    hint: "See you tomorrow. Have a good evening!", hintAr: "أراك غداً. أمسية سعيدة!",
    opts: ["Tomorrow is after today.", "See you tomorrow!", "I see with my eyes."], a: 1 }
];
let r9Safe = null;
function renderR9Safety() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🛟 شبكة أمان المحادثة</h2>
  <p class="muted">محادثة حقيقية الإيقاع، لكن عندك ثلاثة أزرار أمان في أي لحظة: <b>💡 تلميح</b> يعرض جملة مقترحة تقولها، <b>🐢 أبطئ</b> يعيد كلام الطرف الآخر ببطء، <b>🌐 ترجم</b> يظهر المعنى بالعربي. لن تتجمد في منتصف المحادثة أبداً.</p>
  <button class="btn green" onclick="r9SafeStart()">ابدأ المحادثة 🗣️</button>
  <div id="r9SafeBox"></div></div>`;
}
function r9SafeStart() { r9Safe = { i: 0, got: 0, hint: false, trans: false, answered: -1 }; r9SafeShow(); }
function r9SafeShow() {
  const box = $("#r9SafeBox"); if (!box || !r9Safe) return;
  const s = R9_SAFE_CHAT[r9Safe.i];
  if (!s) { r9SafeFinish(); return; }
  const done = r9Safe.answered >= 0;
  box.innerHTML = `<div class="word-card">
  <p class="muted">تبادل ${r9Safe.i + 1} من ${R9_SAFE_CHAT.length} • ردود صحيحة: ${r9Safe.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Safe.i / R9_SAFE_CHAT.length) * 100)}%"></i></div>
  <div class="accent-box">
    <p dir="ltr" style="font-size:19px">🗣️ “${esc(s.npc)}”</p>
    ${r9Safe.trans ? `<p class="muted">🌐 ${esc(s.npcAr)}</p>` : ""}
    <button class="speak-btn" onclick="speak('${esc(s.npc.replace(/'/g, ""))}')">🔊 اسمعها</button>
  </div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
    <button class="btn small ghost" onclick="r9Safe.hint=true;r9SafeShow()">💡 تلميح</button>
    <button class="btn small ghost" onclick="speakSlow('${esc(s.npc.replace(/'/g, ""))}')">🐢 أبطئ</button>
    <button class="btn small ghost" onclick="r9Safe.trans=true;r9SafeShow()">🌐 ترجم</button>
  </div>
  ${r9Safe.hint ? `<div class="banner">💡 قُل: <b dir="ltr">${esc(s.hint)}</b><br><span class="muted">${esc(s.hintAr)}</span>
    <button class="speak-btn" onclick="speak('${esc(s.hint.replace(/'/g, ""))}')">🔊</button></div>` : ""}
  <p><b>اختر ردك (وقُله بصوتك قبل الضغط):</b></p>
  ${s.opts.map((o, j) => `<button class="opt" ${done ? "disabled" : ""} style="${done && j === s.a ? "border-color:#16a34a;background:#dcfce7" : done && j === r9Safe.answered ? "border-color:#dc2626;background:#fee2e2" : ""}" onclick="r9SafeAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}
  ${done ? `<button class="btn green" onclick="r9Safe.i++;r9Safe.hint=false;r9Safe.trans=false;r9Safe.answered=-1;r9SafeShow()">${r9Safe.i + 1 >= R9_SAFE_CHAT.length ? "النتيجة 🏁" : "التالي ←"}</button>` : ""}
  </div>`;
}
function r9SafeAnswer(j) {
  const s = R9_SAFE_CHAT[r9Safe.i];
  r9Safe.answered = j;
  speak(s.opts[j]);
  if (j === s.a) { r9Safe.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9SafeShow();
}
async function r9SafeFinish() {
  const box = $("#r9SafeBox"); if (!box) return;
  let xp = "";
  if (await r9XpOnce("ea9_safe_xp", 10, "safety-net")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">🛟</div>
  <h3>أكملت المحادثة: ${r9Safe.got}/${R9_SAFE_CHAT.length} ردود صحيحة</h3>${xp}
  <p class="muted">تذكّر: في المحادثة الحقيقية اطلب الإبطاء والتكرار بلا خجل — «Could you speak more slowly, please?»</p>
  <button class="btn green" onclick="r9SafeStart()">🔁 محادثة أخرى</button></div>`;
}
r9Add(1, "🛟", "r9-safety", "شبكة أمان المحادثة", "تلميح، أبطئ، ترجم");
EA_ROUTES["r9-safety"] = renderR9Safety;

/* ============================================================
   173 — «مدرّب الحدث»: تحضير لحدث حقيقي بتاريخه مع عدّاد تنازلي
   ============================================================ */
const R9_EVENTS = {
  meeting: { ico: "🤝", name: "اجتماع شغل",
    phrases: [["Let's get started.", "لنبدأ."], ["In my opinion, we should…", "في رأيي، يجب أن…"], ["Could you explain that again?", "هل تشرح ذلك مجدداً؟"], ["I will finish this by Thursday.", "سأنهي هذا بحلول الخميس."], ["Does anyone have questions?", "هل لدى أحد أسئلة؟"]],
    qs: ["What is the update on your task?", "When will it be ready?", "Do you need any help?"] },
  interview: { ico: "💼", name: "مقابلة عمل",
    phrases: [["Nice to meet you. Thank you for your time.", "سعيد بلقائك. شكراً لوقتك."], ["I have experience in building applications.", "عندي خبرة في بناء التطبيقات."], ["I learn quickly and I work well in a team.", "أتعلم بسرعة وأعمل جيداً في فريق."], ["What does success look like in this role?", "كيف يبدو النجاح في هذه الوظيفة؟"], ["I look forward to hearing from you.", "أتطلع لسماع ردكم."]],
    qs: ["Tell me about yourself.", "What are your strengths?", "Why do you want this job?"] },
  presentation: { ico: "📊", name: "عرض تقديمي",
    phrases: [["Today I will talk about our new project.", "اليوم سأتحدث عن مشروعنا الجديد."], ["First, let me show you the problem.", "أولاً، دعوني أريكم المشكلة."], ["As you can see on this slide…", "كما ترون في هذه الشريحة…"], ["To sum up, the results are very good.", "باختصار، النتائج جيدة جداً."], ["Thank you. I am happy to take questions.", "شكراً. يسعدني تلقي الأسئلة."]],
    qs: ["What is the main benefit?", "How long will it take?", "What happens next?"] },
  call: { ico: "📞", name: "مكالمة هاتفية",
    phrases: [["Hello, this is Awab speaking.", "مرحباً، معك أواب."], ["Could you speak more slowly, please?", "هل تتكلم ببطء أكثر من فضلك؟"], ["Sorry, I did not catch that.", "آسف، لم ألتقط ذلك."], ["Let me write that down.", "دعني أكتب ذلك."], ["Thank you for calling. Goodbye.", "شكراً لاتصالك. إلى اللقاء."]],
    qs: ["Can I take your number?", "When is a good time to call back?", "Could you spell your name?"] }
};
function r9DaysUntil(dateStr, todayStr) {
  const a = new Date(dateStr + "T00:00:00"), b = new Date((todayStr || r9Today()) + "T00:00:00");
  return Math.round((a - b) / 86400000);
}
function renderR9Event() {
  const saved = r9Get("ea9_event", null);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎯 مدرّب الحدث</h2>
  <p class="muted">عندك اجتماع أو مقابلة أو عرض حقيقي قادم؟ اختر نوعه وتاريخه، وسيبني لك عدّة تحضير: عبارات ستحتاجها، أسئلة متوقعة تتدرب عليها بصوتك، وعدّاد تنازلي حتى يوم الحدث.</p>
  <label>نوع الحدث</label>
  <select id="r9EvType">${Object.keys(R9_EVENTS).map((k) => `<option value="${k}" ${saved && saved.type === k ? "selected" : ""}>${R9_EVENTS[k].ico} ${esc(R9_EVENTS[k].name)}</option>`).join("")}</select>
  <label>تاريخ الحدث</label>
  <input id="r9EvDate" type="date" value="${saved ? esc(saved.date) : r9Today()}">
  <label>عنوانه (اختياري)</label>
  <input id="r9EvTitle" placeholder="مثال: مقابلة شركة تقنية" maxlength="60" value="${saved ? esc(saved.title || "") : ""}">
  <button class="btn green" onclick="r9EvSave()">ابنِ عدّة التحضير 🎯</button>
  <div id="r9EvBox"></div></div>`;
  if (saved) r9EvDraw(saved);
}
function r9EvSave() {
  const type = $("#r9EvType")?.value || "meeting";
  const date = $("#r9EvDate")?.value || r9Today();
  const title = ($("#r9EvTitle")?.value || "").trim();
  const ev = { type: type, date: date, title: title };
  r9Set("ea9_event", ev);
  r9EvDraw(ev);
  toast("🎯 جاهزة عدّة تحضيرك — تدرّب كل يوم حتى الحدث");
}
function r9EvDraw(ev) {
  const box = $("#r9EvBox"); if (!box) return;
  const e = R9_EVENTS[ev.type] || R9_EVENTS.meeting;
  const days = r9DaysUntil(ev.date);
  const when = days > 1 ? "بقي <b>" + days + " يوم</b> على حدثك" : days === 1 ? "⏰ حدثك <b>غداً</b>!" : days === 0 ? "🎯 حدثك <b>اليوم</b> — بالتوفيق!" : "مرّ الحدث منذ " + Math.abs(days) + " يوم — حدّث التاريخ لحدثك التالي";
  box.innerHTML = `<div class="word-card">
  <h3>${e.ico} ${esc(ev.title || e.name)} <span class="tag">${esc(ev.date)}</span></h3>
  <div class="banner">${when}</div>
  <h3>🗣️ عبارات ستحتاجها — قُل كل واحدة بصوتك 3 مرات</h3>
  ${e.phrases.map((p) => `<div class="vocab-item"><div><b dir="ltr">${esc(p[0])}</b><small>${esc(p[1])}</small></div>
    <button class="speak-btn" onclick="speak('${esc(p[0].replace(/'/g, ""))}')">🔊</button></div>`).join("")}
  <h3>❓ أسئلة متوقعة — أجب عن كل سؤال بصوت عالٍ دقيقة</h3>
  ${e.qs.map((q, j) => `<div class="word-card"><p dir="ltr"><b>${esc(q)}</b>
    <button class="speak-btn" onclick="speak('${esc(q.replace(/'/g, ""))}')">🔊</button></p>
    <label>اكتب إجابتك المختصرة هنا لتتذكرها</label>
    <textarea rows="2" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="My answer…"
      onchange="r9EvAnswer(${j},this.value)">${esc(r9Get("ea9_event_ans", {})[ev.type + "_" + j] || "")}</textarea></div>`).join("")}
  <button class="btn green" onclick="r9EvPractice()">✅ تدرّبت اليوم</button>
  </div>`;
}
function r9EvAnswer(j, val) {
  const ev = r9Get("ea9_event", null); if (!ev) return;
  const ans = r9Get("ea9_event_ans", {});
  ans[ev.type + "_" + j] = val;
  r9Set("ea9_event_ans", ans);
}
async function r9EvPractice() {
  if (await r9XpOnce("ea9_event_xp", 10, "event-coach")) toast("🎉 +10 نقاط XP — تحضير اليوم تم!");
  else toast("✅ أحسنت — نقاط تحضير اليوم أُخذت أصلاً، واصل التدريب");
}
r9Add(1, "🎯", "r9-event", "مدرّب الحدث", "حضّر لاجتماعك الحقيقي بتاريخه");
EA_ROUTES["r9-event"] = renderR9Event;

/* ============================================================
   174 — عبارات مظللة داخل القراءة: احفظ العبارة كاملة
   ============================================================ */
const R9_PHRASES = [
  { en: "break the ice", ar: "يكسر الجليد (يبدأ الحديث ويزيل التوتر)" },
  { en: "as soon as possible", ar: "في أقرب وقت ممكن" },
  { en: "in my opinion", ar: "في رأيي" },
  { en: "on the other hand", ar: "من ناحية أخرى" },
  { en: "at the end of the day", ar: "في نهاية المطاف" },
  { en: "take care of", ar: "يعتني بـ / يتولى" },
  { en: "look forward to", ar: "يتطلع إلى" },
  { en: "by the way", ar: "بالمناسبة" },
  { en: "in front of", ar: "أمام" },
  { en: "a lot of", ar: "كثير من" },
  { en: "of course", ar: "بالطبع" },
  { en: "right now", ar: "الآن فوراً" }
];
const R9_PHRASE_TEXT = "In my opinion, learning English is easier with friends. By the way, we should start right now, as soon as possible. A small joke can break the ice in a meeting. On the other hand, serious work needs quiet time. Of course, we take care of each other in our team. I look forward to the next lesson. At the end of the day, practice makes everything easier, and we have a lot of fun together.";
function r9HighlightPhrases(text, phrases) {
  let out = esc(text);
  const sorted = phrases.slice().sort((a, b) => b.en.length - a.en.length);
  sorted.forEach((p) => {
    const re = new RegExp("\\b" + p.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi");
    out = out.replace(re, (m) => `<button type="button" onclick="r9PhraseShow('${esc(p.en)}')" style="background:#dbeafe;border:none;border-radius:6px;padding:1px 5px;font:inherit;color:inherit;cursor:pointer">${m}</button>`);
  });
  return out;
}
function renderR9Phrases() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🖍️ عبارات مظللة</h2>
  <p class="muted">الإنجليزي الحقيقي يُتحدث بعبارات جاهزة لا بكلمات منفصلة. العبارات الشائعة مظللة بالأزرق — اضغط أي عبارة لمعناها كوحدة واحدة وحفظها.</p>
  <div id="r9PhraseBox"></div>
  <div class="word-card"><p dir="ltr" style="font-size:18px;line-height:2">${r9HighlightPhrases(R9_PHRASE_TEXT, R9_PHRASES)}</p>
  <button class="btn" onclick="speak('${esc(R9_PHRASE_TEXT.replace(/'/g, ""))}')">🔊 اسمع النص كاملاً</button></div>
  <h3>كل العبارات</h3>
  <div class="vocab">${R9_PHRASES.map((p) => `<div class="vocab-item"><div><b dir="ltr">${esc(p.en)}</b> <span class="ar">${esc(p.ar)}</span></div>
  <button class="speak-btn" onclick="speak('${esc(p.en)}')">🔊</button></div>`).join("")}</div>
  </div>`;
}
function r9PhraseShow(en) {
  const p = R9_PHRASES.find((x) => x.en === en);
  const box = $("#r9PhraseBox"); if (!p || !box) return;
  speak(p.en);
  box.innerHTML = `<div class="accent-box"><p><b dir="ltr" style="font-size:19px">${esc(p.en)}</b> = <b>${esc(p.ar)}</b></p>
  <button class="btn small green" onclick="r9SaveWord({en:'${esc(p.en)}',ar:'${esc(p.ar)}'})">⭐ احفظ العبارة كاملة</button></div>`;
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
r9Add(2, "🖍️", "r9-phrases", "عبارات مظللة", "احفظ العبارة كاملة لا الكلمة");
EA_ROUTES["r9-phrases"] = renderR9Phrases;

/* ============================================================
   175 — مؤقت نوم + تكرار للاستماع
   ============================================================ */
let r9Sleep = null;
function r9SleepLines() {
  let lines = [];
  try { lines = lines.concat(STORIES.flatMap((s) => s.lines.map((l) => l.en))); } catch (e) {}
  if (!lines.length) lines = ["I learn English every day.", "Practice makes progress.", "Small steps every day."];
  return lines;
}
function renderR9Sleep() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🌙 مؤقت النوم والتكرار</h2>
  <p class="muted">استماع مريح قبل النوم أو في المواصلات: جمل قصص التطبيق تُقرأ عليك، مع زر تكرار يعيدها، ومؤقت يوقف الصوت بعد 10 أو 20 أو 30 دقيقة فلا يستمر طوال الليل.</p>
  <label>مؤقت النوم</label>
  <div style="display:flex;gap:6px;flex-wrap:wrap">
    ${[0, 10, 20, 30].map((m) => `<button class="btn small ${r9Sleep && r9Sleep.minutes === m ? "green" : "ghost"}" onclick="r9SleepSet(${m})">${m === 0 ? "بلا مؤقت" : m + " دقيقة"}</button>`).join("")}
  </div>
  <label style="margin-top:8px">التكرار</label>
  <button class="btn small ${r9Sleep && r9Sleep.repeat ? "green" : "ghost"}" onclick="r9SleepToggleRepeat()">🔁 تكرار تلقائي ${r9Sleep && r9Sleep.repeat ? "مفعّل" : "مغلق"}</button>
  <div id="r9SleepBox" style="margin-top:10px"></div>
  <button class="btn green" onclick="r9SleepPlay()">▶️ ابدأ الاستماع</button>
  <button class="btn ghost" onclick="r9SleepStop();renderR9Sleep()">⏹️ إيقاف</button>
  </div>`;
}
function r9SleepEnsure() {
  if (!r9Sleep) r9Sleep = { minutes: 0, repeat: false, timers: [], stopAt: 0, playing: false };
  return r9Sleep;
}
function r9SleepSet(m) { r9SleepEnsure().minutes = m; renderR9Sleep(); toast(m ? "🌙 سيتوقف الصوت بعد " + m + " دقيقة" : "بلا مؤقت نوم"); }
function r9SleepToggleRepeat() { const s = r9SleepEnsure(); s.repeat = !s.repeat; renderR9Sleep(); }
function r9SleepStop() {
  if (r9Sleep) { r9Sleep.timers.forEach(clearTimeout); r9Sleep.playing = false; }
  try { speechSynthesis.cancel(); } catch (e) {}
}
function r9SleepPlay() {
  const s = r9SleepEnsure();
  r9SleepStop();
  s.playing = true;
  s.stopAt = s.minutes ? Date.now() + s.minutes * 60000 : 0;
  const lines = r9SleepLines();
  const box = $("#r9SleepBox");
  const playFrom = (i) => {
    if (!s.playing) return;
    if (s.stopAt && Date.now() >= s.stopAt) {
      s.playing = false;
      if (box) box.innerHTML = `<div class="banner">🌙 انتهى مؤقت النوم — توقف الصوت. نوماً هانئاً!</div>`;
      try { speechSynthesis.cancel(); } catch (e) {}
      return;
    }
    if (i >= lines.length) {
      if (s.repeat) { playFrom(0); return; }
      s.playing = false;
      if (box) box.innerHTML = `<div class="banner">✅ انتهى الاستماع. فعّل التكرار 🔁 ليعيد نفسه.</div>`;
      r9XpOnce("ea9_sleep_xp", 5, "sleep-listening");
      return;
    }
    if (box) box.innerHTML = `<div class="accent-box"><p class="muted">🎧 جملة ${i + 1} من ${lines.length}${s.stopAt ? " • يتوقف بعد " + Math.max(1, Math.round((s.stopAt - Date.now()) / 60000)) + " دقيقة" : ""}${s.repeat ? " • 🔁 تكرار" : ""}</p>
    <p dir="ltr" style="font-size:18px">${esc(lines[i])}</p></div>`;
    speak(lines[i]);
    s.timers.push(setTimeout(() => playFrom(i + 1), 4200));
  };
  playFrom(0);
}
r9Add(1, "🌙", "r9-sleep", "مؤقت النوم والتكرار", "استماع قبل النوم براحة");
EA_ROUTES["r9-sleep"] = renderR9Sleep;

/* ============================================================
   176 — كلمات متقاطعة من كلماتك أنت
   ============================================================ */
function r9Crossword(words) {
  const clean = words.map((w) => ({ en: w.en.toUpperCase().replace(/[^A-Z]/g, ""), ar: w.ar }))
    .filter((w) => w.en.length >= 3 && w.en.length <= 9);
  const uniq = [];
  clean.forEach((w) => { if (!uniq.some((x) => x.en === w.en)) uniq.push(w); });
  const sorted = uniq.sort((a, b) => b.en.length - a.en.length).slice(0, 8);
  const grid = {};
  const placed = [];
  const key = (r, c) => r + "," + c;
  const canPlace = (word, r, c, dr, dc) => {
    let crosses = 0;
    for (let i = 0; i < word.length; i++) {
      const cell = grid[key(r + dr * i, c + dc * i)];
      if (cell && cell !== word[i]) return -1;
      if (cell === word[i]) crosses++;
    }
    return crosses;
  };
  const put = (w, r, c, dr, dc) => {
    for (let i = 0; i < w.en.length; i++) grid[key(r + dr * i, c + dc * i)] = w.en[i];
    placed.push({ en: w.en, ar: w.ar, r: r, c: c, dr: dr, dc: dc, num: placed.length + 1 });
  };
  if (sorted.length) put(sorted[0], 0, 0, 0, 1);
  for (let wi = 1; wi < sorted.length; wi++) {
    const w = sorted[wi];
    let best = null;
    placed.forEach((p) => {
      for (let i = 0; i < p.en.length; i++) {
        for (let j = 0; j < w.en.length; j++) {
          if (p.en[i] !== w.en[j]) continue;
          const dr = p.dc, dc = p.dr;
          const r = p.r + p.dr * i - dr * j, c = p.c + p.dc * i - dc * j;
          const crosses = canPlace(w.en, r, c, dr, dc);
          if (crosses > 0 && (!best || crosses > best.crosses)) best = { r: r, c: c, dr: dr, dc: dc, crosses: crosses };
        }
      }
    });
    if (best) put(w, best.r, best.c, best.dr, best.dc);
  }
  let minR = 0, maxR = 0, minC = 0, maxC = 0;
  Object.keys(grid).forEach((k) => {
    const [r, c] = k.split(",").map(Number);
    minR = Math.min(minR, r); maxR = Math.max(maxR, r);
    minC = Math.min(minC, c); maxC = Math.max(maxC, c);
  });
  placed.forEach((p) => { p.r -= minR; p.c -= minC; });
  const cells = {};
  Object.keys(grid).forEach((k) => {
    const [r, c] = k.split(",").map(Number);
    cells[(r - minR) + "," + (c - minC)] = grid[k];
  });
  return { placed: placed, cells: cells, rows: maxR - minR + 1, cols: maxC - minC + 1 };
}
let r9Cross = null;
function renderR9Cross() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 كلمات متقاطعة من كلماتك</h2>
  <p class="muted">لغز يُبنى من كلماتك المحفوظة والصعبة — التلميح بالعربي، واملأ الكلمة بالإنجليزي من ذاكرتك. مراجعة بالإملاء والتفكير، لا بالاختيار.</p>
  <button class="btn green" onclick="r9CrossStart()">ابنِ لغزاً جديداً 🧩</button>
  <div id="r9CrossBox"></div></div>`;
}
function r9CrossStart() {
  let pool = [];
  try { pool = pool.concat(getFavs() || [], getHard() || []); } catch (e) {}
  if (pool.length < 6) pool = pool.concat(r9Shuffle(r9AllWords()).slice(0, 14));
  const cw = r9Crossword(r9Shuffle(pool));
  if (cw.placed.length < 3) return toast("⚠️ تعذر بناء لغز — جرّب مجدداً");
  r9Cross = { cw: cw, solved: {} };
  r9CrossDraw();
}
function r9CrossDraw() {
  const box = $("#r9CrossBox"); if (!box || !r9Cross) return;
  const { placed, cells, rows, cols } = r9Cross.cw;
  const startNums = {};
  placed.forEach((p) => { startNums[p.r + "," + p.c] = p.num; });
  let gridHTML = `<div dir="ltr" style="display:grid;grid-template-columns:repeat(${cols},34px);gap:2px;justify-content:center;margin:10px 0">`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ch = cells[r + "," + c];
    if (!ch) { gridHTML += `<div style="width:34px;height:34px"></div>`; continue; }
    const solvedHere = placed.some((p) => r9Cross.solved[p.num] &&
      ((p.dr === 0 && p.r === r && c >= p.c && c < p.c + p.en.length) ||
       (p.dc === 0 && p.c === c && r >= p.r && r < p.r + p.en.length)));
    gridHTML += `<div style="width:34px;height:34px;border:1.5px solid #94a3b8;border-radius:6px;position:relative;background:${solvedHere ? "#dcfce7" : "#fff"};display:flex;align-items:center;justify-content:center;font-weight:700;color:#0f172a">
      ${startNums[r + "," + c] ? `<small style="position:absolute;top:0;inset-inline-start:2px;font-size:9px;color:#64748b">${startNums[r + "," + c]}</small>` : ""}
      ${solvedHere ? ch : ""}</div>`;
  }
  gridHTML += "</div>";
  const doneCount = Object.keys(r9Cross.solved).length;
  box.innerHTML = `<div class="word-card">
  <p class="muted">حللت ${doneCount} من ${placed.length} كلمات</p>
  <div class="progress"><i style="width:${Math.round((doneCount / placed.length) * 100)}%"></i></div>
  ${gridHTML}
  ${placed.map((p) => r9Cross.solved[p.num]
    ? `<p>✅ <b>${p.num}.</b> <span dir="ltr"><b>${esc(p.en.toLowerCase())}</b></span> = ${esc(p.ar)} <button class="speak-btn" onclick="speak('${esc(p.en.toLowerCase())}')">🔊</button></p>`
    : `<div class="input-row"><span><b>${p.num}.</b> ${p.dr === 0 ? "أفقي" : "عمودي"} (${p.en.length} حروف): ${esc(p.ar)}</span>
       <input id="r9CrossIn-${p.num}" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="word">
       <button class="btn small green" onclick="r9CrossCheck(${p.num})">تحقق</button></div>`).join("")}
  ${doneCount === placed.length ? `<div class="banner">🎉 أكملت اللغز كاملاً من كلماتك!</div>` : ""}
  </div>`;
}
async function r9CrossCheck(num) {
  const p = r9Cross.cw.placed.find((x) => x.num === num);
  const val = ($("#r9CrossIn-" + num)?.value || "").trim().toUpperCase();
  if (!p || !val) return;
  if (val === p.en) {
    r9Cross.solved[num] = true;
    speak(p.en.toLowerCase());
    if (Object.keys(r9Cross.solved).length === r9Cross.cw.placed.length &&
        await r9XpOnce("ea9_cross_xp", 15, "crossword")) toast("🎉 +15 نقطة XP — لغز كامل!");
    else toast("✅ صح: " + p.en.toLowerCase());
    r9CrossDraw();
  } else toast("❌ ليست هي — " + p.en.length + " حروف، معناها: " + p.ar);
}
r9Add(3, "🧩", "r9-cross", "كلمات متقاطعة", "لغز من كلماتك أنت");
EA_ROUTES["r9-cross"] = renderR9Cross;

/* ============================================================
   177 — تدريبات التراكيب: أي فعل أو حرف جر يمشي مع الكلمة؟
   ============================================================ */
const R9_COLLOC = [
  { q: "Please ___ a decision quickly.", opts: ["do", "make", "take"], a: 1, why: "make a decision — مع decision نقول make لا do.", ar: "اتخذ قراراً بسرعة" },
  { q: "I need to ___ a break.", opts: ["make", "do", "take"], a: 2, why: "take a break = يأخذ استراحة.", ar: "أحتاج أن آخذ استراحة" },
  { q: "She is interested ___ technology.", opts: ["on", "in", "at"], a: 1, why: "interested in تركيب ثابت.", ar: "مهتمة بالتقنية" },
  { q: "He ___ a mistake in the report.", opts: ["did", "made", "took"], a: 1, why: "make a mistake — الخطأ يُصنع بـ make.", ar: "ارتكب خطأ في التقرير" },
  { q: "We depend ___ the internet at work.", opts: ["from", "on", "with"], a: 1, why: "depend on = يعتمد على.", ar: "نعتمد على الإنترنت في الشغل" },
  { q: "Please ___ your homework now.", opts: ["make", "do", "take"], a: 1, why: "do homework — الواجب يُعمل بـ do.", ar: "اعمل واجبك الآن" },
  { q: "I am good ___ solving problems.", opts: ["in", "at", "for"], a: 1, why: "good at + فعل ing = يجيد.", ar: "أجيد حل المشكلات" },
  { q: "They arrived ___ the airport early.", opts: ["to", "at", "in"], a: 1, why: "arrive at + مكان محدد (المطار)، وarrive in + مدينة/بلد.", ar: "وصلوا المطار مبكراً" },
  { q: "Can you ___ me a favour?", opts: ["make", "do", "take"], a: 1, why: "do someone a favour = يسدي معروفاً.", ar: "هل تسدي لي معروفاً؟" },
  { q: "She is responsible ___ the project.", opts: ["of", "for", "about"], a: 1, why: "responsible for = مسؤول عن.", ar: "هي مسؤولة عن المشروع" },
  { q: "Let's ___ a photo together.", opts: ["make", "do", "take"], a: 2, why: "take a photo = يلتقط صورة.", ar: "لنلتقط صورة معاً" },
  { q: "I am afraid ___ making mistakes.", opts: ["from", "of", "with"], a: 1, why: "afraid of = خائف من.", ar: "أخاف من ارتكاب الأخطاء" }
];
let r9Coll = null;
function renderR9Colloc() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧲 تدريبات التراكيب</h2>
  <p class="muted">أغلب أخطاء العرب ليست في الكلمة نفسها بل في الكلمة التي تأتي معها: make a decision لا do a decision. اختر الفعل أو حرف الجر الصحيح، وستعرف لماذا بعد كل سؤال.</p>
  <button class="btn green" onclick="r9CollStart()">ابدأ 12 تركيباً ▶️</button>
  <div id="r9CollBox"></div></div>`;
}
function r9CollStart() { r9Coll = { list: r9Shuffle(R9_COLLOC), i: 0, got: 0, answered: -1 }; r9CollShow(); }
function r9CollShow() {
  const box = $("#r9CollBox"); if (!box || !r9Coll) return;
  const q = r9Coll.list[r9Coll.i];
  if (!q) { r9CollFinish(); return; }
  const done = r9Coll.answered >= 0;
  box.innerHTML = `<div class="word-card">
  <p class="muted">تركيب ${r9Coll.i + 1} من ${r9Coll.list.length} • صحيح: ${r9Coll.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Coll.i / r9Coll.list.length) * 100)}%"></i></div>
  <p class="en-sentence" dir="ltr" style="font-size:19px">${esc(q.q)}</p>
  <p class="muted">${esc(q.ar)}</p>
  ${q.opts.map((o, j) => `<button class="opt" ${done ? "disabled" : ""} style="${done && j === q.a ? "border-color:#16a34a;background:#dcfce7" : done && j === r9Coll.answered ? "border-color:#dc2626;background:#fee2e2" : ""}" onclick="r9CollAnswer(${j})"><span dir="ltr">${esc(o)}</span></button>`).join("")}
  ${done ? `<div class="accent-box"><p>${r9Coll.answered === q.a ? "✅ <b>صح!</b>" : "❌ <b>الصح: <span dir=\"ltr\">" + esc(q.opts[q.a]) + "</span></b>"} ${esc(q.why)}</p></div>
  <button class="btn green" onclick="r9Coll.i++;r9Coll.answered=-1;r9CollShow()">${r9Coll.i + 1 >= r9Coll.list.length ? "النتيجة 🏁" : "التالي ←"}</button>` : ""}
  </div>`;
}
function r9CollAnswer(j) {
  const q = r9Coll.list[r9Coll.i];
  r9Coll.answered = j;
  speak(q.q.replace("___", q.opts[q.a]));
  if (j === q.a) { r9Coll.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9CollShow();
}
async function r9CollFinish() {
  const box = $("#r9CollBox"); if (!box) return;
  const pct = Math.round((r9Coll.got / r9Coll.list.length) * 100);
  let xp = "";
  if (pct >= 70 && await r9XpOnce("ea9_coll_xp", 10, "collocations")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">🧲</div>
  <h3>${r9Coll.got}/${r9Coll.list.length} تراكيب صحيحة (${pct}%)</h3>${xp}
  <button class="btn green" onclick="r9CollStart()">🔁 جولة جديدة</button></div>`;
}
r9Add(2, "🧲", "r9-colloc", "تدريبات التراكيب", "أي فعل يمشي مع الكلمة؟");
EA_ROUTES["r9-colloc"] = renderR9Colloc;

/* ============================================================
   179 — «علّم صديقك»: اشرح قاعدة بكلماتك والأصدقاء يقيّمون
   (جدولا teach_posts / teach_ratings — part19، local-first)
   ============================================================ */
const R9_TEACH_TOPICS = [
  "الفرق بين present simple وpresent continuous",
  "متى نستخدم a ومتى the؟",
  "قاعدة الماضي البسيط بأمثلتك",
  "الفرق بين make وdo",
  "كيف تكوّن سؤالاً بالإنجليزي؟",
  "معنى كلمة صعبة تعلمتها مؤخراً",
  "الفرق بين since وfor",
  "قاعدة if الشرطية بمثال من حياتك"
];
let r9TeachCache = [];
async function renderR9Teach() {
  const ids = await r2bFriendIds();
  if (me) ids.add(me.id);
  const res = await r2bLoadList("teach_posts", "ea9_teach_posts", "created_at");
  const rates = await r2bLoadList("teach_ratings", "ea9_teach_ratings", "created_at");
  const all = (res.rows || []).filter((m) => ids.has(m.author_id));
  r9TeachCache = all;
  const rateBy = {};
  (rates.rows || []).forEach((r) => { (rateBy[r.post_id] = rateBy[r.post_id] || []).push(r); });
  const topic = R9_TEACH_TOPICS[new Date().getDate() % R9_TEACH_TOPICS.length];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>👩‍🏫 علّم صديقك</h2>
  <p class="muted">الشرح لغيرك أعمق طريقة لتثبيت المعلومة عندك. اشرح قاعدة أو كلمة <b>بكلماتك أنت</b>، وأصدقاؤك يقيّمون شرحك ويصححونه — وأفضل شرح يأخذ XP.</p>
  ${r2bFriendsNote()}${res.server ? "" : r9SqlNote("part19")}
  <div class="accent-box"><b>🎯 موضوع اليوم المقترح:</b> ${esc(topic)}</div>
  <label>الموضوع الذي ستشرحه</label>
  <input id="r9TeachTopic" value="${esc(topic)}" maxlength="90">
  <label>شرحك بأسلوبك (عربي وإنجليزي كما تحب، مع مثال واحد على الأقل)</label>
  <textarea id="r9TeachText" rows="4" autocomplete="off" placeholder="مثال: نستخدم present simple للعادات… مثل I work every day، أما الآن فأقول I am working…"></textarea>
  <button class="btn green" onclick="r9TeachPost()">انشر شرحي 👩‍🏫</button>
  <h3 style="margin-top:16px">شروحات الأصدقاء</h3>
  ${all.length ? all.map((m, i) => {
    const rs = rateBy[m.id] || [];
    const stars = rs.length ? (rs.reduce((a, r) => a + (r.stars || 0), 0) / rs.length).toFixed(1) : null;
    const mine = me && m.author_id === me.id;
    return `<div class="word-card"><p><b>${esc(m.author_name || "صديق")}</b> <span class="tag">${esc(m.topic || "شرح")}</span>
    <small class="muted">${timeAgo(m.created_at)}</small> ${stars ? `<span class="tag">⭐ ${stars} (${rs.length})</span>` : ""}</p>
    <p>${esc(m.text)}</p>
    ${rs.filter((r) => r.note).map((r) => `<div class="accent-box"><b>✏️ ${esc(r.author_name || "صديق")}:</b> ${esc(r.note)}</div>`).join("")}
    ${mine ? `<p class="muted">شرحك أنت — بانتظار تقييم الأصدقاء ⭐</p>`
      : `<p><b>قيّم الشرح:</b> ${[1, 2, 3, 4, 5].map((n) => `<button class="btn small ghost" onclick="r9TeachRate(${i},${n})">${n}⭐</button>`).join(" ")}</p>
         <div class="input-row"><input id="r9TeachNote-${i}" placeholder="تصحيح أو إضافة (اختياري)…">
         <button class="btn small" onclick="r9TeachRate(${i},5,true)">أرسل ✏️</button></div>`}
    </div>`;
  }).join("") : `<p class="muted">لا شروحات بعد — كن أول معلّم في المجموعة! 👩‍🏫</p>`}
  </div>`;
}
async function r9TeachPost() {
  const topic = ($("#r9TeachTopic")?.value || "").trim();
  const text = ($("#r9TeachText")?.value || "").trim();
  if (!topic) return toast("✏️ اكتب الموضوع");
  if (text.length < 40) return toast("✏️ اشرح أكثر قليلاً (40 حرفاً على الأقل) مع مثال");
  await r2bInsert("teach_posts", "ea9_teach_posts", { author_id: me.id, author_name: me.username, topic: topic, text: text });
  if (await r9XpOnce("ea9_teach_xp", 10, "teach-friend")) toast("🎉 +10 نقاط XP — نُشر شرحك");
  else toast("✅ نُشر شرحك");
  renderR9Teach();
}
async function r9TeachRate(i, stars, withNote) {
  const m = r9TeachCache[i];
  if (!m) return;
  const note = withNote ? ($("#r9TeachNote-" + i)?.value || "").trim() : "";
  await r2bInsert("teach_ratings", "ea9_teach_ratings", { post_id: m.id, author_id: me.id, author_name: me.username, stars: stars, note: note });
  toast("⭐ تم تقييمك — شكراً لتشجيعك صديقك");
  renderR9Teach();
}
r9Add(4, "👩‍🏫", "r9-teach", "علّم صديقك", "اشرح قاعدة بكلماتك أنت");
EA_ROUTES["r9-teach"] = renderR9Teach;

/* ============================================================
   180 — درس الـ 5 دقائق: «اليوم المشغول» يحفظ الستريك
   ============================================================ */
let r9Busy = null;
function r9BusyWords() {
  const risk = (typeof r9AtRiskWords === "function") ? r9AtRiskWords().map((x) => x.w) : [];
  let pool = risk.slice();
  try { pool = pool.concat(getHard() || [], getFavs() || []); } catch (e) {}
  if (pool.length < 5) pool = pool.concat(r9Shuffle(r9AllWords()).slice(0, 10));
  const seen = new Set();
  return pool.filter((w) => w && w.en && w.ar && !seen.has(w.en.toLowerCase()) && seen.add(w.en.toLowerCase())).slice(0, 5);
}
function renderR9Busy() {
  const doneToday = r9Get("ea9_busy_" + r9Today(), false);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⏱️ درس الـ 5 دقائق — اليوم المشغول</h2>
  <p class="muted">يومك مليان؟ 5 أسئلة فقط من كلماتك المستحقة في المراجعة، تكفي وحدها لحفظ سلسلة أيامك 🔥 بدل أن ينكسر الستريك.</p>
  ${doneToday ? `<div class="banner">✅ أكملت درس اليوم المشغول — ستريكك محفوظ اليوم 🔥</div>` : ""}
  <button class="btn green" onclick="r9BusyStart()">${doneToday ? "🔁 جولة إضافية" : "ابدأ 5 أسئلة ⏱️"}</button>
  <div id="r9BusyBox"></div></div>`;
}
function r9BusyStart() {
  const words = r9BusyWords();
  const all = r9AllWords();
  r9Busy = { qs: words.map((w) => {
    const wrongs = r9Shuffle(all.filter((x) => x.en !== w.en)).slice(0, 3).map((x) => x.ar);
    return { w: w, opts: r9Shuffle([w.ar].concat(wrongs)) };
  }), i: 0, got: 0, answered: -1 };
  r9BusyShow();
}
function r9BusyShow() {
  const box = $("#r9BusyBox"); if (!box || !r9Busy) return;
  const q = r9Busy.qs[r9Busy.i];
  if (!q) { r9BusyFinish(); return; }
  const done = r9Busy.answered >= 0;
  box.innerHTML = `<div class="word-card center">
  <p class="muted">سؤال ${r9Busy.i + 1} من ${r9Busy.qs.length} • صحيح: ${r9Busy.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Busy.i / r9Busy.qs.length) * 100)}%"></i></div>
  <p class="muted">ما معنى:</p>
  <p class="en-word" dir="ltr" style="font-size:32px">${esc(q.w.en)}</p>
  <button class="speak-btn" onclick="speak('${esc(q.w.en.replace(/'/g, ""))}')">🔊</button>
  ${q.opts.map((o, j) => `<button class="opt" ${done ? "disabled" : ""} style="${done && o === q.w.ar ? "border-color:#16a34a;background:#dcfce7" : done && j === r9Busy.answered ? "border-color:#dc2626;background:#fee2e2" : ""}" onclick="r9BusyAnswer(${j})">${esc(o)}</button>`).join("")}
  ${done ? `<button class="btn green" onclick="r9Busy.i++;r9Busy.answered=-1;r9BusyShow()">${r9Busy.i + 1 >= r9Busy.qs.length ? "النتيجة 🏁" : "التالي ←"}</button>` : ""}
  </div>`;
}
function r9BusyAnswer(j) {
  const q = r9Busy.qs[r9Busy.i];
  r9Busy.answered = j;
  const ok = q.opts[j] === q.w.ar;
  if (typeof srsMark === "function") srsMark(q.w.en, ok);
  if (ok) { r9Busy.got++; if (typeof playSound === "function") playSound("correct"); }
  else { if (typeof playSound === "function") playSound("wrong"); if (typeof addHardWord === "function") addHardWord(q.w); }
  r9BusyShow();
}
async function r9BusyFinish() {
  const box = $("#r9BusyBox"); if (!box) return;
  r9Set("ea9_busy_" + r9Today(), true);
  let xp = "";
  if (await r9XpOnce("ea9_busy_xp", 10, "busy-day")) xp = "<p>🎉 +10 نقاط XP</p>";
  box.innerHTML = `<div class="word-card center"><div class="big">⏱️</div>
  <h3>${r9Busy.got}/${r9Busy.qs.length} — وستريكك محفوظ اليوم 🔥</h3>${xp}
  <p class="muted">خمس دقائق في يوم مشغول خير من انقطاع كامل. غداً درس أطول إن سمح وقتك.</p>
  <button class="btn green" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}
r9Add(0, "⏱️", "r9-busy", "درس الـ 5 دقائق", "اليوم المشغول يحفظ الستريك");
EA_ROUTES["r9-busy"] = renderR9Busy;

/* ============================================================
   181 — «اسمع أولاً بلا نص»: فهم من السمع فقط ثم قارن بالنص
   ============================================================ */
const R9_LISTEN_FIRST = [
  { titleAr: "مكالمة قصيرة", lines: [
      "Hello, Sara. This is Omar from the office.",
      "The meeting moved to three o'clock today.",
      "Please bring your laptop and the report.",
      "See you in the big room near the door." ],
    qs: [
      { q: "من المتصل؟", opts: ["عمر من المكتب", "سارة من البيت", "المدير"], a: 0 },
      { q: "متى الاجتماع الآن؟", opts: ["الساعة الثانية", "الساعة الثالثة", "غداً صباحاً"], a: 1 },
      { q: "ماذا يجب أن تحضر سارة؟", opts: ["القهوة والكتاب", "اللابتوب والتقرير", "المفاتيح"], a: 1 } ] },
  { titleAr: "في محطة القطار", lines: [
      "Attention, please. The train to the city is late.",
      "It will arrive at platform four in ten minutes.",
      "Please keep your ticket ready.",
      "We are sorry for the delay." ],
    qs: [
      { q: "ما الخبر في المحطة؟", opts: ["القطار أُلغي", "القطار متأخر", "القطار وصل"], a: 1 },
      { q: "من أي رصيف؟", opts: ["الرصيف الثاني", "الرصيف الرابع", "الرصيف العاشر"], a: 1 },
      { q: "بعد كم دقيقة يصل؟", opts: ["خمس دقائق", "عشر دقائق", "ساعة"], a: 1 } ] },
  { titleAr: "وصفة سريعة", lines: [
      "First, wash the rice and put it in a pot.",
      "Add two cups of water and a little salt.",
      "Cook it on low heat for twenty minutes.",
      "Then serve it hot with chicken." ],
    qs: [
      { q: "ما أول خطوة؟", opts: ["تسخين الزيت", "غسل الأرز", "تقطيع الدجاج"], a: 1 },
      { q: "كم كوب ماء؟", opts: ["كوب واحد", "كوبان", "ثلاثة أكواب"], a: 1 },
      { q: "كم مدة الطبخ؟", opts: ["عشر دقائق", "عشرون دقيقة", "ساعة"], a: 1 } ] }
];
let r9LF = null;
function renderR9ListenFirst() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎧 اسمع أولاً بلا نص</h2>
  <p class="muted">في الحياة لا يوجد نص أمامك وأنت تسمع. اسمع الحوار كاملاً بلا أي كلمات على الشاشة، أجب عن 3 أسئلة فهم، وبعدها فقط يظهر النص لتقارن ما سمعته بما قيل فعلاً.</p>
  ${R9_LISTEN_FIRST.map((l, i) => `<div class="word-card"><p><b>🎧 ${esc(l.titleAr)}</b> <span class="tag">4 جمل • 3 أسئلة</span></p>
  <button class="btn green" onclick="r9LFStart(${i})">ابدأ الاستماع ▶️</button></div>`).join("")}
  <div id="r9LFBox"></div></div>`;
}
function r9LFStart(i) {
  r9LF = { lesson: R9_LISTEN_FIRST[i], phase: "listen", qi: 0, got: 0, timers: [] };
  r9LFShow();
  const box = $("#r9LFBox");
  if (box) box.scrollIntoView({ behavior: "smooth" });
}
function r9LFPlay(slow) {
  const l = r9LF.lesson;
  r9LF.timers.forEach(clearTimeout); r9LF.timers = [];
  try { speechSynthesis.cancel(); } catch (e) {}
  l.lines.forEach((ln, j) => {
    r9LF.timers.push(setTimeout(() => { if (slow) speakSlow(ln); else speak(ln); }, j * (slow ? 5600 : 4200)));
  });
}
function r9LFShow() {
  const box = $("#r9LFBox"); if (!box || !r9LF) return;
  const l = r9LF.lesson;
  if (r9LF.phase === "listen") {
    box.innerHTML = `<div class="word-card center">
    <p style="font-size:64px;margin:10px 0">🎧</p>
    <p><b>${esc(l.titleAr)}</b> — اسمع بلا نص، وركّز في الأسماء والأرقام والأوقات.</p>
    <button class="btn green" onclick="r9LFPlay(false)">🔊 اسمع الحوار</button>
    <button class="btn ghost" onclick="r9LFPlay(true)">🐢 اسمعه ببطء</button>
    <button class="btn" onclick="r9LF.phase='quiz';r9LFShow()">سمعته — إلى الأسئلة ←</button>
    </div>`;
    return;
  }
  if (r9LF.phase === "quiz") {
    const q = l.qs[r9LF.qi];
    if (!q) { r9LF.phase = "reveal"; r9LFShow(); return; }
    box.innerHTML = `<div class="word-card">
    <p class="muted">سؤال فهم ${r9LF.qi + 1} من ${l.qs.length} • صحيح: ${r9LF.got}</p>
    <div class="progress"><i style="width:${Math.round((r9LF.qi / l.qs.length) * 100)}%"></i></div>
    <p><b>${esc(q.q)}</b></p>
    ${q.opts.map((o, j) => `<button class="opt" onclick="r9LFAnswer(${j})">${esc(o)}</button>`).join("")}
    <button class="btn ghost small" onclick="r9LFPlay(false)">🔊 اسمع الحوار مرة أخرى</button>
    </div>`;
    return;
  }
  const pct = Math.round((r9LF.got / l.qs.length) * 100);
  box.innerHTML = `<div class="word-card">
  <h3>🎧 فهمك من السمع وحده: ${r9LF.got}/${l.qs.length} (${pct}%)</h3>
  <p class="muted">الآن النص الكامل — قارن ما سمعته بما قيل فعلاً، ولاحظ أين ضاعت منك الجملة:</p>
  ${l.lines.map((ln) => `<p dir="ltr" style="font-size:17px">${esc(ln)}
    <button class="speak-btn" onclick="speak('${esc(ln.replace(/'/g, ""))}')">🔊</button></p>`).join("")}
  <button class="btn green" onclick="renderR9ListenFirst()">🎧 حوار آخر</button>
  </div>`;
  r9XpOnce("ea9_lf_xp", 10, "listen-first").then((got) => { if (got) toast("🎉 +10 نقاط XP"); });
}
function r9LFAnswer(j) {
  const q = r9LF.lesson.qs[r9LF.qi];
  if (j === q.a) { r9LF.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9LF.qi++;
  r9LFShow();
}
r9Add(1, "🎧", "r9-listenfirst", "اسمع أولاً بلا نص", "فهم من السمع فقط ثم قارن");
EA_ROUTES["r9-listenfirst"] = renderR9ListenFirst;

/* ============================================================
   الدفعة 182–201 (17 ديسمبر 2026) — 192 و193 موجودان أصلاً
   في متجر النقاط (app2b: إصلاح السلسلة 88، سلسلة الصداقة 89)
   ============================================================ */
function r9Mistakes() { try { return (typeof r4GetMistakes === "function" ? r4GetMistakes() : []) || []; } catch (e) { return []; } }
function r9Hard() { try { return getHard() || []; } catch (e) { return []; } }
function r9Opts(correct, pool, n) {
  const d = r9Shuffle(pool.filter((x) => x && x !== correct)).slice(0, (n || 4) - 1);
  return r9Shuffle([correct].concat(d));
}

/* ---------- 182 — «راجع درسك» فوراً: أخطاؤك أمامك وتعيدها الآن ---------- */
let r9Rev = null;
function renderR9ReviewNow() {
  const ms = r9Mistakes().slice(0, 8);
  const hard = r9Hard().slice(0, 8);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔁 راجع درسك الآن</h2>
  <p class="muted">مراجعة فورية لأخطائك الأخيرة وكلماتك الصعبة — تعيد نفس الأسئلة الآن وتجاوب صح، وتأخذ XP على المراجعة نفسها. التصحيح في لحظة الخطأ يثبّت أكثر من مراجعة بعد أيام.</p>
  <p>أخطاء مسجلة عندك: <b>${r9Mistakes().length}</b> • كلمات صعبة: <b>${r9Hard().length}</b></p>
  ${(ms.length || hard.length)
    ? `<button class="btn green" onclick="r9RevStart()">ابدأ المراجعة الفورية ▶️</button>`
    : `<p class="banner info">🎉 لا أخطاء مسجلة بعد — أكمل درساً أولاً، وأي خطأ سيظهر هنا فوراً لتعيده.</p>
       <button class="btn" onclick="r9RevStart()">تدرّب على كلمات من دروسك بدلاً من ذلك</button>`}
  <div id="r9RevBox"></div></div>`;
}
function r9RevStart() {
  const qs = [];
  r9Mistakes().slice(0, 6).forEach((m) => {
    const pool = r9Mistakes().map((x) => x.correct).concat(r9AllWords().map((w) => w.ar));
    qs.push({ q: m.q || "ما الإجابة الصحيحة؟", correct: m.correct, chosen: m.chosen || "", opts: r9Opts(m.correct, pool), en: m.en || "" });
  });
  r9Hard().slice(0, 6).forEach((w) => {
    qs.push({ q: "ما معنى كلمة «" + w.en + "»؟", correct: w.ar, chosen: "", opts: r9Opts(w.ar, r9AllWords().map((x) => x.ar)), en: w.en });
  });
  if (!qs.length) r9Shuffle(r9AllWords()).slice(0, 8).forEach((w) => {
    qs.push({ q: "ما معنى كلمة «" + w.en + "»؟", correct: w.ar, chosen: "", opts: r9Opts(w.ar, r9AllWords().map((x) => x.ar)), en: w.en });
  });
  r9Rev = { qs: r9Shuffle(qs).slice(0, 10), i: 0, got: 0, answered: -1 };
  r9RevShow();
}
function r9RevShow() {
  const box = $("#r9RevBox"); if (!box || !r9Rev) return;
  const q = r9Rev.qs[r9Rev.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>🔁 انتهت المراجعة الفورية: ${r9Rev.got}/${r9Rev.qs.length}</h3>
    <p class="muted">${r9Rev.got === r9Rev.qs.length ? "أصلحت كل أخطائك — هذا هو التثبيت الحقيقي 🏆" : "ما بقي سيعود في مراجعة الغد — لا بأس، التكرار هو الطريق."}</p>
    <button class="btn green" onclick="renderR9ReviewNow()">مراجعة أخرى</button></div>`;
    r9XpOnce("ea9_revnow_xp", 10, "review-now").then((g) => { if (g) toast("🎉 +10 نقاط XP على المراجعة"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r9Rev.i + 1} من ${r9Rev.qs.length} • أصلحت: ${r9Rev.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Rev.i / r9Rev.qs.length) * 100)}%"></i></div>
  <p><b>${esc(q.q)}</b></p>
  ${q.chosen ? `<p class="muted">إجابتك السابقة كانت: «${esc(q.chosen)}» — جرّب الآن من جديد.</p>` : ""}
  ${q.opts.map((o, j) => `<button class="opt" ${r9Rev.answered >= 0 ? "disabled" : ""} onclick="r9RevAnswer(${j})" style="${r9Rev.answered >= 0 && o === q.correct ? "border-color:#22c55e;background:#dcfce7" : r9Rev.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9Rev.answered >= 0 ? `<p>${r9Rev.optsOk ? "✅ أحسنت — أصلحتها بنفسك!" : "❌ الصحيحة مظللة بالأخضر — اقرأها بصوت عالٍ مرة."}</p>
  ${q.en ? `<button class="speak-btn" onclick="speak('${esc(q.en.replace(/'/g, ""))}')">🔊 اسمعها</button>` : ""}
  <button class="btn green" onclick="r9Rev.i++;r9Rev.answered=-1;r9RevShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9RevAnswer(j) {
  const q = r9Rev.qs[r9Rev.i];
  r9Rev.answered = j;
  r9Rev.optsOk = q.opts[j] === q.correct;
  if (r9Rev.optsOk) { r9Rev.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9RevShow();
}
r9Add(3, "🔁", "r9-reviewnow", "راجع درسك الآن", "أخطاؤك أمامك وتعيدها فوراً");
EA_ROUTES["r9-reviewnow"] = renderR9ReviewNow;

/* ---------- 183 — مدرّب الأفعال المركبة للشغل ---------- */
const R9_PHRASAL = [
  ["set up", "يجهّز / يركّب", "We need to set up the server today.", "نحتاج تجهيز الخادم اليوم."],
  ["roll out", "يطلق تدريجياً", "We will roll out the update next week.", "سنطلق التحديث تدريجياً الأسبوع القادم."],
  ["follow up", "يتابع", "I will follow up with the client tomorrow.", "سأتابع مع العميل غداً."],
  ["look into", "يتحقق من مشكلة", "Can you look into this error?", "هل يمكنك التحقق من هذا الخطأ؟"],
  ["come up with", "يبتكر حلاً", "She came up with a simple solution.", "ابتكرت حلاً بسيطاً."],
  ["run into", "يواجه مشكلة", "We ran into a problem with the login.", "واجهنا مشكلة في تسجيل الدخول."],
  ["put off", "يؤجل", "Do not put off the meeting again.", "لا تؤجل الاجتماع مرة أخرى."],
  ["bring up", "يطرح موضوعاً", "He brought up the budget in the meeting.", "طرح موضوع الميزانية في الاجتماع."],
  ["carry out", "ينفّذ", "The team carried out the plan.", "نفّذ الفريق الخطة."],
  ["figure out", "يفهم / يحل", "I cannot figure out this bug.", "لا أستطيع فهم هذا العطل."],
  ["back up", "ينسخ احتياطياً", "Back up your files every week.", "انسخ ملفاتك احتياطياً كل أسبوع."],
  ["log in", "يسجّل الدخول", "Log in with your email.", "سجّل الدخول ببريدك."],
  ["sign up", "ينشئ حساباً", "Sign up for a free account.", "أنشئ حساباً مجانياً."],
  ["check in", "يتحقق / يسجّل حضوره", "Let us check in with the team.", "دعنا نتحقق مع الفريق."],
  ["wrap up", "يختم / ينهي", "Let us wrap up the meeting.", "دعنا ننهي الاجتماع."],
  ["take over", "يتولى", "She took over the project.", "تولّت المشروع."],
  ["hand over", "يسلّم لغيره", "Hand over the report to Ali.", "سلّم التقرير لعلي."],
  ["point out", "يلفت النظر إلى", "He pointed out a mistake.", "لفت النظر إلى خطأ."],
  ["go over", "يراجع بالتفصيل", "Go over the code before you send it.", "راجع الكود قبل إرساله."],
  ["deal with", "يتعامل مع", "We deal with many clients.", "نتعامل مع عملاء كثيرين."],
  ["break down", "يتعطل / يقسّم", "The system broke down at night.", "تعطل النظام ليلاً."],
  ["speed up", "يسرّع", "This change will speed up the app.", "هذا التغيير سيسرّع التطبيق."],
  ["slow down", "يببطئ", "The network slowed down today.", "تباطأت الشبكة اليوم."],
  ["turn down", "يرفض / يخفض", "They turned down our offer.", "رفضوا عرضنا."]
].map((x) => ({ en: x[0], ar: x[1], ex: x[2], exAr: x[3] }));
let r9Ph = null;
function renderR9Phrasal() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧩 الأفعال المركبة للشغل</h2>
  <p class="muted">فعل + حرف = معنى جديد لا يُفهم حرفياً. هذه الأكثر استعمالاً في الاجتماعات والشغل: set up, roll out, follow up…</p>
  <button class="btn green" onclick="r9PhStart()">ابدأ التدريب (10 أسئلة) ▶️</button>
  <h3 style="margin-top:14px">📋 كل الأفعال (${R9_PHRASAL.length})</h3>
  ${R9_PHRASAL.map((p) => `<div class="vocab-item"><div><b dir="ltr">${esc(p.en)}</b> <span class="ar">${esc(p.ar)}</span><small dir="ltr">${esc(p.ex)}</small></div><button class="speak-btn" onclick="speak('${esc(p.en)}')">🔊</button></div>`).join("")}
  <div id="r9PhBox"></div></div>`;
}
function r9PhStart() { r9Ph = { list: r9Shuffle(R9_PHRASAL).slice(0, 10), i: 0, got: 0, answered: -1, opts: [] }; r9PhShow(); const b = $("#r9PhBox"); if (b) b.scrollIntoView({ behavior: "smooth" }); }
function r9PhShow() {
  const box = $("#r9PhBox"); if (!box || !r9Ph) return;
  const p = r9Ph.list[r9Ph.i];
  if (!p) {
    box.innerHTML = `<div class="word-card center"><h3>🧩 نتيجتك: ${r9Ph.got}/${r9Ph.list.length}</h3>
    <p class="muted">الآن اكتب جملة من شغلك بأحد هذه الأفعال — الاستعمال هو ما يثبّتها.</p>
    <button class="btn green" onclick="r9PhStart()">جولة أخرى</button></div>`;
    if (r9Ph.got >= 7) r9XpOnce("ea9_phrasal_xp", 10, "phrasal").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  if (r9Ph.answered < 0 && !r9Ph.opts.length) {
    const parts = p.en.split(" ");
    const verb = parts[0], rest = parts.slice(1).join(" ");
    const wrong = r9Shuffle(["up", "out", "into", "off", "over", "down", "in", "with", "for"]).filter((x) => x !== rest).slice(0, 3);
    r9Ph.opts = r9Shuffle([rest].concat(wrong));
    r9Ph.verb = verb;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r9Ph.i + 1} من ${r9Ph.list.length} • صحيح: ${r9Ph.got}</p>
  <p>اختر الحرف الصحيح لمعنى: <b>${esc(p.ar)}</b></p>
  <p class="en-word" dir="ltr" style="font-size:26px">${esc(r9Ph.verb)} ___</p>
  ${r9Ph.opts.map((o, j) => `<button class="opt" dir="ltr" ${r9Ph.answered >= 0 ? "disabled" : ""} onclick="r9PhAnswer(${j})" style="${r9Ph.answered >= 0 && (r9Ph.verb + " " + o) === p.en ? "border-color:#22c55e;background:#dcfce7" : r9Ph.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(r9Ph.verb + " " + o)}</button>`).join("")}
  ${r9Ph.answered >= 0 ? `<div class="accent-box"><p dir="ltr"><b>${esc(p.en)}</b> = ${esc(p.ar)}</p><p dir="ltr">${esc(p.ex)}</p><p class="muted">${esc(p.exAr)}</p>
  <button class="speak-btn" onclick="speak('${esc(p.ex.replace(/'/g, ""))}')">🔊 اسمع المثال</button>
  <button class="btn small green" onclick="r9SaveWord({en:'${esc(p.en)}',ar:'${esc(p.ar)}',ex:'${esc(p.ex.replace(/'/g, ""))}',exAr:'${esc(p.exAr)}'})">⭐ احفظه</button></div>
  <button class="btn green" onclick="r9Ph.i++;r9Ph.answered=-1;r9Ph.opts=[];r9PhShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9PhAnswer(j) {
  const p = r9Ph.list[r9Ph.i];
  r9Ph.answered = j;
  if ((r9Ph.verb + " " + r9Ph.opts[j]) === p.en) { r9Ph.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9PhShow();
}
r9Add(2, "🧩", "r9-phrasal", "الأفعال المركبة للشغل", "set up, roll out, follow up");
EA_ROUTES["r9-phrasal"] = renderR9Phrasal;

/* ---------- 184 — القراءة المتوازية: إنجليزي وعربي سطراً بسطر ---------- */
let r9Par = null;
function renderR9Parallel() {
  const stories = (typeof STORIES !== "undefined" ? STORIES : []);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📖 القراءة المتوازية</h2>
  <p class="muted">كل سطر إنجليزي وتحته ترجمته العربية، مع تظليل متزامن أثناء الاستماع. اضغط أي كلمة إنجليزية لمعناها وحفظها.</p>
  ${stories.map((s, i) => `<button class="btn" onclick="r9ParOpen(${i})">${esc(s.titleAr)} — <span dir="ltr">${esc(s.titleEn)}</span> (${s.lines.length} أسطر)</button>`).join("") || "<p class='muted'>لا قصص متاحة الآن.</p>"}
  <div id="r9WordBox"></div>
  <div id="r9ParBox"></div></div>`;
}
function r9ParOpen(i) {
  const s = STORIES[i]; if (!s) return;
  r9Par = { story: s, active: -1, timers: [] };
  r9TapDict = r9Dict();
  r9ParShow();
}
function r9ParShow() {
  const box = $("#r9ParBox"); if (!box || !r9Par) return;
  const s = r9Par.story;
  box.innerHTML = `<div class="word-card">
  <h3>${esc(s.titleAr)} — <span dir="ltr">${esc(s.titleEn)}</span></h3>
  <button class="btn green" onclick="r9ParPlay(false)">🔊 اقرأها لي مع التظليل</button>
  <button class="btn ghost" onclick="r9ParPlay(true)">🐢 ببطء</button>
  ${s.lines.map((ln, j) => `<div style="padding:8px;border-radius:8px;margin:6px 0;${r9Par.active === j ? "background:#fef3c7" : ""}">
    <p dir="ltr" style="font-size:18px;margin:2px 0">${r9WordHTML(ln.en, r9TapDict)} <button class="speak-btn" onclick="speak('${esc(ln.en.replace(/'/g, ""))}')">🔊</button></p>
    <p class="muted" style="margin:2px 0">${esc(ln.ar)}</p></div>`).join("")}
  <button class="btn" onclick="renderR9Parallel()">📖 قصة أخرى</button></div>`;
  const b = $("#r9ParBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r9ParPlay(slow) {
  if (!r9Par) return;
  r9Par.timers.forEach(clearTimeout); r9Par.timers = [];
  try { speechSynthesis.cancel(); } catch (e) {}
  r9Par.story.lines.forEach((ln, j) => {
    r9Par.timers.push(setTimeout(() => { r9Par.active = j; r9ParShow(); if (slow) speakSlow(ln.en); else speak(ln.en); }, j * (slow ? 5600 : 4200)));
  });
  r9Par.timers.push(setTimeout(() => { r9Par.active = -1; r9ParShow(); r9XpOnce("ea9_parallel_xp", 5, "parallel-reading").then((g) => { if (g) toast("🎉 +5 نقاط XP"); }); }, r9Par.story.lines.length * (slow ? 5600 : 4200)));
}
r9Add(2, "📖", "r9-parallel", "القراءة المتوازية", "القصة إنجليزي وعربي سطراً بسطر");
EA_ROUTES["r9-parallel"] = renderR9Parallel;

/* ---------- 185 — «فكّك الكلمة»: جذور وبادئات ولواحق ---------- */
const R9_ROOTS = [
  ["port", "يحمل / ينقل", ["transport = ينقل", "portable = محمول", "export = يصدّر", "import = يستورد"]],
  ["tele-", "عن بُعد", ["telephone = هاتف", "television = تلفاز", "telescope = منظار"]],
  ["micro-", "صغير جداً", ["microphone = ميكروفون", "microscope = مجهر", "microchip = شريحة صغيرة"]],
  ["inter-", "بين", ["internet = الشبكة البينية", "international = دولي", "interview = مقابلة"]],
  ["un-", "النفي / العكس", ["happy → unhappy = غير سعيد", "lock → unlock = يفتح القفل", "known → unknown = مجهول"]],
  ["re-", "مرة أخرى", ["write → rewrite = يعيد الكتابة", "start → restart = يعيد التشغيل", "view → review = يراجع"]],
  ["pre-", "قبل", ["view → preview = معاينة قبلية", "pay → prepaid = مدفوع مسبقاً", "pare → prepare = يجهّز"]],
  ["-tion", "تحويل الفعل لاسم", ["inform → information = معلومات", "educate → education = تعليم", "connect → connection = اتصال"]],
  ["-able", "قابل لـ", ["read → readable = قابل للقراءة", "port → portable = محمول", "use → usable = قابل للاستعمال"]],
  ["-ware", "برامج / أدوات", ["software = برمجيات", "hardware = عتاد", "malware = برامج خبيثة"]],
  ["dict", "يقول", ["dictionary = قاموس", "predict = يتنبأ (يقول قبل)", "dictation = إملاء"]],
  ["spect", "ينظر", ["inspect = يفتّش", "respect = يحترم", "expect = يتوقع"]],
  ["struct", "يبني", ["structure = بنية", "construct = يبني", "instruct = يعلّم / يوجّه"]],
  ["auto-", "ذاتي / تلقائي", ["automatic = تلقائي", "automobile = سيارة", "autobiography = سيرة ذاتية"]],
  ["-less", "بدون", ["wire → wireless = لاسلكي", "hope → hopeless = بلا أمل", "use → useless = بلا فائدة"]],
  ["-ful", "مليء بـ", ["help → helpful = مفيد / مساعد", "care → careful = حذر", "power → powerful = قوي"]]
].map((x) => ({ root: x[0], ar: x[1], family: x[2] }));
const R9_ROOT_QS = [
  { w: "unbelievable", parts: "un- (نفي) + believe (يصدّق) + -able (قابل)", opts: ["لا يُصدَّق", "سريع جداً", "قابل للكسر", "مجهول"], a: 0 },
  { w: "preview", parts: "pre- (قبل) + view (يرى)", opts: ["مراجعة بعدية", "معاينة قبلية", "منظر بعيد", "رؤية واضحة"], a: 1 },
  { w: "wireless", parts: "wire (سلك) + -less (بدون)", opts: ["مليء بالأسلاك", "سلك طويل", "لاسلكي", "كهربائي"], a: 2 },
  { w: "restart", parts: "re- (مرة أخرى) + start (يبدأ)", opts: ["يوقف", "يعيد التشغيل", "يبدأ مبكراً", "ينهي"], a: 1 },
  { w: "transport", parts: "trans- (عبر) + port (يحمل)", opts: ["يحمل عبر مكان", "يقف ثابتاً", "يكتب بسرعة", "يبني بيتاً"], a: 0 },
  { w: "helpful", parts: "help (يساعد) + -ful (مليء)", opts: ["بلا مساعدة", "يحتاج مساعدة", "مفيد ومساعد", "سريع"], a: 2 },
  { w: "international", parts: "inter- (بين) + nation (أمة)", opts: ["داخل مدينة", "دولي بين الأمم", "محلي", "شخصي"], a: 1 },
  { w: "readable", parts: "read (يقرأ) + -able (قابل)", opts: ["قابل للقراءة", "مقروء أمس", "صعب القراءة", "قارئ"], a: 0 }
];
let r9Root = null;
function renderR9Roots() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧬 فكّك الكلمة</h2>
  <p class="muted">الكلمة الطويلة ليست وحشاً — هي أجزاء صغيرة تعرفها. تعلّم الجذور والبادئات واللواحق، وخمّن معنى كلمات لم ترها من قبل.</p>
  <button class="btn green" onclick="r9RootStart()">🎯 تمرين: خمّن المعنى من الأجزاء</button>
  <div id="r9RootBox"></div>
  <h3 style="margin-top:14px">🌳 عائلات الكلمات</h3>
  ${R9_ROOTS.map((r) => `<div class="word-card"><p><b dir="ltr" style="font-size:20px">${esc(r.root)}</b> = <b>${esc(r.ar)}</b></p>
  ${r.family.map((f) => `<p class="muted" dir="ltr" style="text-align:left">${esc(f)}</p>`).join("")}</div>`).join("")}
  </div>`;
}
function r9RootStart() { r9Root = { list: r9Shuffle(R9_ROOT_QS), i: 0, got: 0, answered: -1 }; r9RootShow(); const b = $("#r9RootBox"); if (b) b.scrollIntoView({ behavior: "smooth" }); }
function r9RootShow() {
  const box = $("#r9RootBox"); if (!box || !r9Root) return;
  const q = r9Root.list[r9Root.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>🧬 نتيجتك: ${r9Root.got}/${r9Root.list.length}</h3>
    <p class="muted">كل كلمة طويلة بعد اليوم: فكّكها أولاً قبل أن تخاف منها.</p>
    <button class="btn green" onclick="r9RootStart()">تمرين آخر</button></div>`;
    if (r9Root.got >= 6) r9XpOnce("ea9_roots_xp", 10, "roots").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">كلمة ${r9Root.i + 1} من ${r9Root.list.length} • صحيح: ${r9Root.got}</p>
  <p class="en-word center" dir="ltr" style="font-size:30px">${esc(q.w)}</p>
  <p class="center muted">أجزاؤها: ${esc(q.parts)}</p>
  <p><b>ما معناها إذن؟</b></p>
  ${q.opts.map((o, j) => `<button class="opt" ${r9Root.answered >= 0 ? "disabled" : ""} onclick="r9RootAnswer(${j})" style="${r9Root.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r9Root.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9Root.answered >= 0 ? `<button class="speak-btn" onclick="speak('${esc(q.w)}')">🔊 اسمع نطقها</button>
  <button class="btn green" onclick="r9Root.i++;r9Root.answered=-1;r9RootShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9RootAnswer(j) {
  const q = r9Root.list[r9Root.i];
  r9Root.answered = j;
  if (j === q.a) { r9Root.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9RootShow();
}
r9Add(2, "🧬", "r9-roots", "فكّك الكلمة", "جذور وبادئات تفك أي كلمة طويلة");
EA_ROUTES["r9-roots"] = renderR9Roots;

/* ---------- 186 — «كلمة اليوم»: Wordle من 5 حروف في 6 محاولات ---------- */
const R9_WORDLE_POOL = ["apple","bread","chair","dance","eagle","flame","grape","house","input","juice","knife","lemon","mango","night","ocean","piano","queen","river","snake","tiger","uncle","voice","water","young","zebra","cloud","dream","earth","fruit","glass","happy","light","money","novel","ocean","plant","quick","radio","stone","train","urban","vivid","whale","yield"];
function r9WordleWord(dateStr) {
  let h = 0; const s = dateStr || r9Today();
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return R9_WORDLE_POOL[h % R9_WORDLE_POOL.length];
}
function r9WordleScore(guess, answer) {
  const res = Array(5).fill("gray"); const used = Array(5).fill(false);
  for (let i = 0; i < 5; i++) if (guess[i] === answer[i]) { res[i] = "green"; used[i] = true; }
  for (let i = 0; i < 5; i++) {
    if (res[i] === "green") continue;
    for (let j = 0; j < 5; j++) if (!used[j] && guess[i] === answer[j]) { res[i] = "yellow"; used[j] = true; break; }
  }
  return res;
}
function renderR9Wordle() {
  const st = r9Get("ea9_wordle_" + r9Today(), { guesses: [], done: false, won: false });
  const answer = r9WordleWord();
  const dict = r9Dict(); const info = dict[answer];
  const rows = st.guesses.map((g) => {
    const sc = r9WordleScore(g, answer);
    return `<div dir="ltr" style="display:flex;gap:5px;justify-content:center;margin:5px 0">${g.split("").map((c, i) => `<span style="width:46px;height:46px;display:inline-flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;border-radius:8px;color:#fff;background:${sc[i] === "green" ? "#22c55e" : sc[i] === "yellow" ? "#eab308" : "#94a3b8"}">${esc(c.toUpperCase())}</span>`).join("")}</div>`;
  }).join("");
  const empty = Array(Math.max(0, 6 - st.guesses.length)).fill(`<div dir="ltr" style="display:flex;gap:5px;justify-content:center;margin:5px 0">${Array(5).fill(`<span style="width:46px;height:46px;display:inline-flex;border:2px solid #cbd5e1;border-radius:8px"></span>`).join("")}</div>`).join("");
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🟩 كلمة اليوم</h2>
  <p class="muted">كلمة واحدة من 5 حروف، نفسها لكل الأصدقاء اليوم، في 6 محاولات. 🟩 الحرف في مكانه، 🟨 موجود في مكان آخر، ⬜ غير موجود.</p>
  ${rows}${st.done ? "" : empty}
  ${st.done
    ? `<div class="accent-box center"><h3>${st.won ? "🎉 حللتها في " + st.guesses.length + " محاولات!" : "انتهت المحاولات — كلمة اليوم كانت:"}</h3>
       <p class="en-word" dir="ltr" style="font-size:30px">${esc(answer)}</p>
       ${info ? `<p><b>${esc(info.ar)}</b></p>${info.ex ? `<p dir="ltr">${esc(info.ex)}</p><p class="muted">${esc(info.exAr || "")}</p>` : ""}` : ""}
       <button class="speak-btn" onclick="speak('${esc(answer)}')">🔊 اسمعها</button>
       <button class="btn" onclick="r9WordleShare()">📋 انسخ نتيجتك وشاركها</button>
       <p class="muted">كلمة جديدة غداً — تعال كل يوم 🌅</p></div>`
    : `<div class="input-row"><input id="r9WordleIn" dir="ltr" maxlength="5" placeholder="5 letters…" style="text-transform:lowercase" onkeydown="if(event.key==='Enter')r9WordleGuess()">
       <button class="btn green" onclick="r9WordleGuess()">خمّن</button></div>
       <p class="muted">محاولة ${st.guesses.length + 1} من 6</p>`}
  </div>`;
}
function r9WordleGuess() {
  const inp = $("#r9WordleIn"); if (!inp) return;
  const g = (inp.value || "").trim().toLowerCase();
  if (!/^[a-z]{5}$/.test(g)) return toast("✏️ اكتب كلمة إنجليزية من 5 حروف");
  const k = "ea9_wordle_" + r9Today();
  const st = r9Get(k, { guesses: [], done: false, won: false });
  if (st.done) return;
  if (st.guesses.includes(g)) return toast("جرّبت هذه الكلمة من قبل");
  st.guesses.push(g);
  const answer = r9WordleWord();
  if (g === answer) { st.done = true; st.won = true; if (typeof playSound === "function") playSound("correct"); }
  else if (st.guesses.length >= 6) { st.done = true; st.won = false; }
  r9Set(k, st);
  if (st.won) r9XpOnce("ea9_wordle_xp", 15, "wordle").then((x) => { if (x) toast("🎉 +15 نقاط XP"); });
  renderR9Wordle();
}
function r9WordleShare() {
  const st = r9Get("ea9_wordle_" + r9Today(), { guesses: [], won: false });
  const answer = r9WordleWord();
  const grid = st.guesses.map((g) => r9WordleScore(g, answer).map((s) => s === "green" ? "🟩" : s === "yellow" ? "🟨" : "⬜").join("")).join("\n");
  const t = "🟩 كلمة اليوم في ENGLISH PRIME (" + r9Today() + "): " + (st.won ? st.guesses.length + "/6" : "X/6") + "\n" + grid;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => toast("📋 نُسخت نتيجتك — الصقها لأصدقائك"), () => toast(t));
  else toast(t);
}
r9Add(4, "🟩", "r9-wordle", "كلمة اليوم", "خمّن 5 حروف في 6 محاولات");
EA_ROUTES["r9-wordle"] = renderR9Wordle;

/* ---------- 187 — «طاقة» بدل القلوب داخل الجلسة ---------- */
let r9Energy = null;
function renderR9Energy() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>⚡ وضع الطاقة</h2>
  <p class="muted">بدل خسارة قلب مع كل خطأ: جلسة من 10 أسئلة بشريط طاقة. الخطأ ينقص الطاقة قليلاً، وسلسلة إجابات صحيحة متتالية تعيد شحنها. ومراجعة أخطائك في النهاية مجانية بلا أي تكلفة.</p>
  <button class="btn green" onclick="r9EnergyStart()">ابدأ جلسة الطاقة ▶️</button>
  <div id="r9EnergyBox"></div></div>`;
}
function r9EnergyStart() {
  const words = r9Shuffle(r9AllWords()).slice(0, 10);
  r9Energy = { qs: words.map((w) => ({ w: w, opts: r9Opts(w.ar, r9AllWords().map((x) => x.ar)) })), i: 0, got: 0, energy: 100, streak: 0, answered: -1, wrongs: [] };
  r9EnergyShow();
}
function r9EnergyShow() {
  const box = $("#r9EnergyBox"); if (!box || !r9Energy) return;
  const e = r9Energy;
  const bar = `<p>⚡ طاقتك: <b>${e.energy}%</b> ${e.streak >= 2 ? "• سلسلة صحيحة: " + e.streak + " 🔥" : ""}</p>
  <div class="progress"><i style="width:${e.energy}%;background:${e.energy > 50 ? "#22c55e" : e.energy > 25 ? "#eab308" : "#ef4444"}"></i></div>`;
  const q = e.qs[e.i];
  if (!q) {
    box.innerHTML = `<div class="word-card">${bar}
    <h3 class="center">⚡ انتهت الجلسة: ${e.got}/${e.qs.length} — طاقة متبقية ${e.energy}%</h3>
    ${e.wrongs.length ? `<h4>🔁 مراجعة أخطائك (مجانية):</h4>${e.wrongs.map((w) => `<p><b dir="ltr">${esc(w.en)}</b> = ${esc(w.ar)} <button class="speak-btn" onclick="speak('${esc(w.en.replace(/'/g, ""))}')">🔊</button></p>`).join("")}` : "<p class='center'>بلا أي خطأ — طاقة كاملة! 🏆</p>"}
    <button class="btn green" onclick="r9EnergyStart()">جلسة أخرى</button></div>`;
    r9XpOnce("ea9_energy_xp", 10, "energy-mode").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">${bar}
  <p class="muted">سؤال ${e.i + 1} من ${e.qs.length} • صحيح: ${e.got}</p>
  <p>ما معنى كلمة <b dir="ltr" style="font-size:22px">${esc(q.w.en)}</b>؟ <button class="speak-btn" onclick="speak('${esc(q.w.en.replace(/'/g, ""))}')">🔊</button></p>
  ${q.opts.map((o, j) => `<button class="opt" ${e.answered >= 0 ? "disabled" : ""} onclick="r9EnergyAnswer(${j})" style="${e.answered >= 0 && o === q.w.ar ? "border-color:#22c55e;background:#dcfce7" : e.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${e.answered >= 0 ? `<p>${e.lastOk ? "✅ صحيح" + (e.streak >= 2 ? " — سلسلتك شحنت طاقتك ⚡" : "") : "❌ الصحيحة بالأخضر — نقصت طاقتك قليلاً، أكمل ولا تتوقف"}</p>
  <button class="btn green" onclick="r9Energy.i++;r9Energy.answered=-1;r9EnergyShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9EnergyAnswer(j) {
  const e = r9Energy; const q = e.qs[e.i];
  e.answered = j;
  e.lastOk = q.opts[j] === q.w.ar;
  if (e.lastOk) {
    e.got++; e.streak++;
    e.energy = Math.min(100, e.energy + (e.streak >= 3 ? 15 : e.streak === 2 ? 10 : 5));
    if (typeof playSound === "function") playSound("correct");
  } else {
    e.streak = 0; e.energy = Math.max(5, e.energy - 15); e.wrongs.push(q.w);
    if (typeof playSound === "function") playSound("wrong");
  }
  r9EnergyShow();
}
r9Add(0, "⚡", "r9-energy", "وضع الطاقة", "الصواب المتتالي يعيد طاقتك");
EA_ROUTES["r9-energy"] = renderR9Energy;

/* ---------- 188 — مقابلة تفاعلية متفرعة ---------- */
const R9_INTERVIEW = {
  start: { q: "Tell me about yourself.", ar: "حدثني عن نفسك.", opts: [
    { t: "أذكر مشروعاً حقيقياً بنيته", say: "I am an IT student. I built a small web app for my friends.", next: "project", fb: "ممتاز — مثال حقيقي يفتح باب أسئلة سهلة عنك." },
    { t: "إجابة عامة قصيرة", say: "I am a student. I like computers.", next: "vague", fb: "صحيحة لكنها عامة — المقابِل سيسألك لتحديد أكثر." },
    { t: "أتردد وأتوقف", say: "Um… I… maybe…", next: "easy", fb: "لا بأس — المقابِل الجيد يعيد السؤال بصيغة أسهل." }
  ]},
  project: { q: "Interesting! What was the hardest part of that project?", ar: "ما أصعب جزء في ذلك المشروع؟", opts: [
    { t: "أصف مشكلة وحلها", say: "The hardest part was the login. I solved it step by step.", next: "team", fb: "هذا ما يريد سماعه: مشكلة ← حل." },
    { t: "أقول: لا شيء صعب", say: "Nothing was hard.", next: "team", fb: "تبدو غير صادقة — كل مشروع فيه صعوبة." }
  ]},
  vague: { q: "Can you give me an example of something you built or learned?", ar: "هل تعطيني مثالاً لشيء بنيته أو تعلمته؟", opts: [
    { t: "أعطي مثالاً الآن", say: "Yes. I learned JavaScript and made a small game.", next: "team", fb: "أحسنت — المثال ينقذك دائماً." },
    { t: "أبقى عاماً", say: "I learn many things every day.", next: "easy", fb: "ما زالت عامة — جرّب مثالاً واحداً محدداً." }
  ]},
  easy: { q: "No problem. Let us start simple: what do you study?", ar: "لا مشكلة. لنبدأ ببساطة: ماذا تدرس؟", opts: [
    { t: "أجيب بجملة كاملة", say: "I study information technology at university.", next: "team", fb: "جملة كاملة وواضحة — عدت للطريق." },
    { t: "كلمة واحدة", say: "Computers.", next: "team", fb: "مفهومة، لكن الجملة الكاملة أقوى." }
  ]},
  team: { q: "How do you work with a team when you disagree?", ar: "كيف تعمل مع فريق عند الاختلاف؟", opts: [
    { t: "أستمع ثم أقترح حلاً", say: "I listen first, then I suggest a solution and we test it.", next: "end", fb: "إجابة ناضجة — استماع ثم حل قابل للتجربة." },
    { t: "أصرّ على رأيي", say: "I always keep my opinion.", next: "end", fb: "خطرة — الشركات تبحث عن من يتعاون." }
  ]},
  end: { q: "Thank you. Do you have any questions for us?", ar: "شكراً. هل لديك أسئلة لنا؟", opts: [
    { t: "أسأل عن الفريق والتعلم", say: "Yes. What will I learn in the first three months?", next: null, fb: "سؤال ذكي يظهر حماسك للتعلم." },
    { t: "لا أسئلة", say: "No, thank you.", next: null, fb: "مقبولة، لكن سؤالاً واحداً يترك انطباعاً أفضل." }
  ]}
};
let r9Int = null;
function renderR9Interview() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎤 مقابلة متفرعة</h2>
  <p class="muted">المقابِل يسألك سؤال متابعة مبنياً على إجابتك أنت — كما في المقابلة الحقيقية. اختر أسلوب إجابتك، واقرأ الجملة الإنجليزية بصوت عالٍ قبل أن تختار.</p>
  <button class="btn green" onclick="r9IntStart()">ابدأ المقابلة ▶️</button>
  <div id="r9IntBox"></div></div>`;
}
function r9IntStart() { r9Int = { node: "start", steps: 0, good: 0 }; r9IntShow(); }
function r9IntShow(fb) {
  const box = $("#r9IntBox"); if (!box || !r9Int) return;
  const node = R9_INTERVIEW[r9Int.node];
  if (!node) {
    box.innerHTML = `<div class="word-card center"><h3>🎤 انتهت المقابلة</h3>
    <p>إجابات قوية: <b>${r9Int.good}</b> من ${r9Int.steps}</p>
    <p class="muted">تذكّر: مثال حقيقي + مشكلة وحلها + سؤال في النهاية = مقابلة تُنسى بصعوبة.</p>
    <button class="btn green" onclick="r9IntStart()">مقابلة أخرى</button></div>`;
    r9XpOnce("ea9_interview_xp", 10, "branch-interview").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  ${fb ? `<div class="accent-box"><p>${esc(fb)}</p></div>` : ""}
  <p class="muted">🧑‍💼 المقابِل يسأل:</p>
  <p dir="ltr" style="font-size:20px"><b>${esc(node.q)}</b> <button class="speak-btn" onclick="speak('${esc(node.q.replace(/'/g, ""))}')">🔊</button></p>
  <p class="muted">${esc(node.ar)}</p>
  <p><b>كيف تجيب؟</b> (اقرأ الجملة بصوتك أولاً)</p>
  ${node.opts.map((o, j) => `<button class="opt" onclick="r9IntPick(${j})"><b>${esc(o.t)}</b><br><span dir="ltr">“${esc(o.say)}”</span></button>`).join("")}
  </div>`;
}
function r9IntPick(j) {
  const node = R9_INTERVIEW[r9Int.node]; const o = node.opts[j];
  r9Int.steps++;
  if (j === 0) r9Int.good++;
  speak(o.say);
  r9Int.node = o.next;
  setTimeout(() => r9IntShow(o.fb), 600);
}
r9Add(1, "🎤", "r9-interview2", "مقابلة متفرعة", "السؤال التالي يعتمد على إجابتك");
EA_ROUTES["r9-interview2"] = renderR9Interview;

/* ---------- 189 — تقرير «أنماط أخطائك» ---------- */
const R9_PATTERNS = [
  { id: "prep", name: "حروف الجر", ico: "🧭", test: (s) => /\b(in|on|at|to|for|with|from|of|about)\b/.test(s), tip: "احفظ الحرف مع فعله كوحدة واحدة: depend on, interested in, good at.",
    drill: [
      { q: "I am interested ___ technology.", opts: ["in", "on", "at", "for"], a: 0 },
      { q: "She is good ___ English.", opts: ["in", "at", "on", "with"], a: 1 },
      { q: "We depend ___ the internet.", opts: ["from", "in", "on", "at"], a: 2 },
      { q: "The meeting is ___ Monday.", opts: ["in", "at", "on", "to"], a: 2 },
      { q: "He arrived ___ the airport.", opts: ["at", "in", "on", "for"], a: 0 }
    ]},
  { id: "past", name: "الزمن الماضي", ico: "⏳", test: (s) => /\b(was|were|went|did|had|yesterday|last|ed)\b/.test(s), tip: "مع yesterday وlast استعمل الماضي دائماً، واحفظ الأفعال الشاذة: go→went, see→saw.",
    drill: [
      { q: "Yesterday I ___ to work by bus.", opts: ["go", "went", "goes", "going"], a: 1 },
      { q: "She ___ a film last night.", opts: ["watch", "watches", "watched", "watching"], a: 2 },
      { q: "___ you see the match?", opts: ["Do", "Did", "Does", "Are"], a: 1 },
      { q: "We ___ at home last week.", opts: ["was", "were", "are", "is"], a: 1 },
      { q: "He ___ his homework yesterday.", opts: ["do", "does", "did", "done"], a: 2 }
    ]},
  { id: "article", name: "أدوات التعريف a/the", ico: "🔤", test: (s) => /\b(a|an|the)\b/.test(s), tip: "a/an لأول مرة أو واحد من كثير، وthe لشيء معروف للطرفين.",
    drill: [
      { q: "I am ___ engineer.", opts: ["a", "an", "the", "—"], a: 1 },
      { q: "___ sun rises in the east.", opts: ["A", "An", "The", "—"], a: 2 },
      { q: "I need ___ new phone.", opts: ["a", "an", "the", "—"], a: 0 },
      { q: "She plays ___ football every Friday.", opts: ["a", "the", "an", "—"], a: 3 },
      { q: "Close ___ door, please. (باب معروف)", opts: ["a", "an", "the", "—"], a: 2 }
    ]},
  { id: "order", name: "ترتيب الكلمات", ico: "🔀", test: (s) => /\b(always|usually|often|never|already|just)\b/.test(s), tip: "الترتيب الإنجليزي: فاعل + فعل + مفعول. وalways تأتي قبل الفعل الرئيسي.",
    drill: [
      { q: "أيها الصحيحة؟", opts: ["I always drink tea.", "Always I drink tea.", "I drink always tea.", "Tea I always drink."], a: 0 },
      { q: "أيها الصحيحة؟", opts: ["She speaks English well.", "She well speaks English.", "English she speaks well.", "Speaks she English well."], a: 0 },
      { q: "أيها الصحيحة؟", opts: ["Where you work?", "Where do you work?", "Where work you?", "You where work?"], a: 1 },
      { q: "أيها الصحيحة؟", opts: ["I have a car red.", "I have a red car.", "A red I have car.", "Car red I have a."], a: 1 },
      { q: "أيها الصحيحة؟", opts: ["He never is late.", "He is never late.", "Never he is late.", "He late is never."], a: 1 }
    ]},
  { id: "vocab", name: "معاني الكلمات", ico: "📚", test: () => true, tip: "راجع كلماتك الصعبة يومياً في «مركز المراجعة» — المعنى يثبت بالاستعمال لا بالحفظ وحده.",
    drill: [] }
];
function r9ErrorPatterns() {
  const counts = {};
  R9_PATTERNS.forEach((p) => { counts[p.id] = 0; });
  r9Mistakes().forEach((m) => {
    const s = ((m.q || "") + " " + (m.correct || "") + " " + (m.chosen || "")).toLowerCase();
    let matched = false;
    R9_PATTERNS.slice(0, 4).forEach((p) => { if (p.test(s)) { counts[p.id]++; matched = true; } });
    if (!matched) counts.vocab++;
  });
  counts.vocab += r9Hard().length;
  return R9_PATTERNS.map((p) => ({ p: p, n: counts[p.id] })).sort((a, b) => b.n - a.n);
}
let r9Pat = null;
function renderR9Patterns() {
  const rows = r9ErrorPatterns();
  const max = Math.max(1, ...rows.map((r) => r.n));
  const top = rows[0];
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📊 أنماط أخطائك</h2>
  <p class="muted">أخطاؤك مصنّفة حسب نوعها — بدل قائمة طويلة، نقطة ضعف واحدة واضحة تبدأ منها.</p>
  ${rows.map((r) => `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>${r.p.ico} ${esc(r.p.name)}</span><b>${r.n}</b></div>
  <div class="progress"><i style="width:${Math.round((r.n / max) * 100)}%"></i></div></div>`).join("")}
  ${top.n > 0
    ? `<div class="accent-box"><h3>🎯 خطؤك رقم 1: ${top.p.ico} ${esc(top.p.name)} (${top.n} مرة)</h3>
       <p>${esc(top.p.tip)}</p>
       ${top.p.drill.length ? `<button class="btn green" onclick="r9PatStart('${top.p.id}')">تمرين موجّه لهذا النمط فقط ▶️</button>` : `<button class="btn green" onclick="setNav('r9-reviewhub')">إلى مركز المراجعة ▶️</button>`}
       </div>`
    : `<p class="banner info">🎉 لا أخطاء مسجلة بعد — أكمل دروساً وسيظهر نمطك هنا.</p>`}
  <div id="r9PatBox"></div></div>`;
}
function r9PatStart(id) {
  const p = R9_PATTERNS.find((x) => x.id === id); if (!p) return;
  r9Pat = { p: p, i: 0, got: 0, answered: -1 };
  r9PatShow();
}
function r9PatShow() {
  const box = $("#r9PatBox"); if (!box || !r9Pat) return;
  const q = r9Pat.p.drill[r9Pat.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>${r9Pat.p.ico} ${esc(r9Pat.p.name)}: ${r9Pat.got}/${r9Pat.p.drill.length}</h3>
    <p class="muted">${esc(r9Pat.p.tip)}</p>
    <button class="btn green" onclick="renderR9Patterns()">رجوع للتقرير</button></div>`;
    if (r9Pat.got >= 4) r9XpOnce("ea9_patterns_xp", 10, "error-patterns").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">تمرين ${esc(r9Pat.p.name)} — ${r9Pat.i + 1} من ${r9Pat.p.drill.length} • صحيح: ${r9Pat.got}</p>
  <p dir="ltr" style="font-size:19px"><b>${esc(q.q)}</b></p>
  ${q.opts.map((o, j) => `<button class="opt" dir="ltr" ${r9Pat.answered >= 0 ? "disabled" : ""} onclick="r9PatAnswer(${j})" style="${r9Pat.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r9Pat.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9Pat.answered >= 0 ? `<button class="btn green" onclick="r9Pat.i++;r9Pat.answered=-1;r9PatShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9PatAnswer(j) {
  const q = r9Pat.p.drill[r9Pat.i];
  r9Pat.answered = j;
  if (j === q.a) { r9Pat.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9PatShow();
}
r9Add(0, "📊", "r9-patterns", "أنماط أخطائك", "ما خطؤك الأول؟ وتمرين له وحده");
EA_ROUTES["r9-patterns"] = renderR9Patterns;

/* ---------- 190 — مركز مراجعة واحد: «راجع اليوم» ---------- */
let r9Hub = null;
function r9HubQueue() {
  const q = [];
  try { (typeof srsDueList === "function" ? srsDueList() : []).forEach((w) => q.push({ kind: "srs", label: "⏰ مستحقة اليوم", q: "ما معنى «" + w.en + "»؟", correct: w.ar, en: w.en })); } catch (e) {}
  r9Mistakes().slice(0, 5).forEach((m) => q.push({ kind: "mistake", label: "❌ من أخطائك", q: m.q || "ما الإجابة الصحيحة؟", correct: m.correct, en: m.en || "" }));
  r9Hard().slice(0, 5).forEach((w) => { if (!q.some((x) => x.en === w.en)) q.push({ kind: "hard", label: "📕 كلمة صعبة", q: "ما معنى «" + w.en + "»؟", correct: w.ar, en: w.en }); });
  return r9Shuffle(q).slice(0, 12);
}
function renderR9Hub() {
  const q = r9HubQueue();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🧠 راجع اليوم</h2>
  <p class="muted">طابور واحد يجمع كل شيء: كلمات SRS المستحقة + أخطاؤك الأخيرة + كلماتك الصعبة — جلسة واحدة بدل ثلاث صفحات.</p>
  <p>في طابور اليوم: <b>${q.length}</b> عنصراً</p>
  ${q.length ? `<button class="btn green" onclick="r9HubStart()">ابدأ جلسة المراجعة ▶️</button>`
    : `<p class="banner info">🎉 طابورك فارغ — لا شيء مستحق اليوم. أكمل درساً جديداً!</p>`}
  <div id="r9HubBox"></div></div>`;
}
function r9HubStart() {
  r9Hub = { qs: r9HubQueue().map((x) => Object.assign({}, x, { opts: r9Opts(x.correct, r9AllWords().map((w) => w.ar).concat(r9Mistakes().map((m) => m.correct))) })), i: 0, got: 0, answered: -1 };
  r9HubShow();
}
function r9HubShow() {
  const box = $("#r9HubBox"); if (!box || !r9Hub) return;
  const q = r9Hub.qs[r9Hub.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>🧠 انتهت مراجعة اليوم: ${r9Hub.got}/${r9Hub.qs.length}</h3>
    <p class="muted">كل شيء رُوجع في جلسة واحدة — عد غداً لطابور جديد.</p>
    <button class="btn green" onclick="renderR9Hub()">رجوع</button></div>`;
    r9XpOnce("ea9_hub_xp", 10, "review-hub").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">${esc(q.label)} • ${r9Hub.i + 1} من ${r9Hub.qs.length} • صحيح: ${r9Hub.got}</p>
  <div class="progress"><i style="width:${Math.round((r9Hub.i / r9Hub.qs.length) * 100)}%"></i></div>
  <p><b>${esc(q.q)}</b></p>
  ${q.opts.map((o, j) => `<button class="opt" ${r9Hub.answered >= 0 ? "disabled" : ""} onclick="r9HubAnswer(${j})" style="${r9Hub.answered >= 0 && o === q.correct ? "border-color:#22c55e;background:#dcfce7" : r9Hub.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9Hub.answered >= 0 ? `${q.en ? `<button class="speak-btn" onclick="speak('${esc(q.en.replace(/'/g, ""))}')">🔊 اسمعها</button>` : ""}
  <button class="btn green" onclick="r9Hub.i++;r9Hub.answered=-1;r9HubShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9HubAnswer(j) {
  const q = r9Hub.qs[r9Hub.i];
  r9Hub.answered = j;
  const ok = q.opts[j] === q.correct;
  if (ok) { r9Hub.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  try { if (q.en && typeof srsMark === "function") srsMark(q.en, ok); } catch (e) {}
  r9HubShow();
}
r9Add(3, "🧠", "r9-reviewhub", "راجع اليوم", "كل مراجعتك في جلسة واحدة");
EA_ROUTES["r9-reviewhub"] = renderR9Hub;

/* ---------- 191 — «اكتب الـ commit بالإنجليزي» ---------- */
const R9_COMMIT_TYPES = [
  ["feat", "ميزة جديدة", "feat: add password reset page"],
  ["fix", "إصلاح عطل", "fix: stop crash on empty email"],
  ["docs", "توثيق", "docs: update setup guide"],
  ["style", "تنسيق بلا تغيير منطق", "style: format login page"],
  ["refactor", "إعادة هيكلة", "refactor: split user service"],
  ["test", "اختبارات", "test: add login tests"],
  ["chore", "صيانة عامة", "chore: update dependencies"]
];
const R9_COMMIT_TASKS = [
  { ar: "أصلحت عطلاً كان يوقف التطبيق عند تسجيل الدخول", good: "fix: stop crash on login", bad: "fixed bug" },
  { ar: "أضفت صفحة جديدة لاستعادة كلمة السر", good: "feat: add password reset page", bad: "new page" },
  { ar: "حدّثت دليل التثبيت في التوثيق", good: "docs: update setup guide", bad: "docs update" },
  { ar: "سرّعت تحميل الصفحة الرئيسية", good: "perf: speed up home page loading", bad: "fast" },
  { ar: "أضفت اختبارات لصفحة الدفع", good: "test: add payment page tests", bad: "tests" }
];
function r9CommitCheck(text) {
  const t = String(text || "").trim();
  const checks = [];
  checks.push({ ok: /^(feat|fix|docs|style|refactor|test|chore|perf)(\(.+\))?:\s/.test(t), msg: "يبدأ بنوع: feat: / fix: / docs: …" });
  const body = t.replace(/^[a-z]+(\(.+\))?:\s*/, "");
  checks.push({ ok: /^[a-z]/.test(body), msg: "بعد النوع فعل بأحرف صغيرة (add, fix, update…)" });
  checks.push({ ok: /^(add|fix|update|remove|change|improve|stop|speed|split|rename|move|clean|handle|prevent|allow|show|hide)\b/.test(body), msg: "فعل أمر واضح في البداية (add / fix / update)" });
  checks.push({ ok: body.length >= 12 && body.length <= 60, msg: "الوصف بين 12 و60 حرفاً — واضح بلا إطالة" });
  checks.push({ ok: !/\.$/.test(t), msg: "بلا نقطة في النهاية" });
  checks.push({ ok: !/\b(fixed|added|updated|changed)\b/.test(body), msg: "صيغة أمر لا ماضٍ (fix لا fixed)" });
  return checks;
}
function renderR9Commit() {
  const hist = r9Get("ea9_commits", []);
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>💻 اكتب الـ commit بالإنجليزي</h2>
  <p class="muted">إنجليزي شغلك الحقيقي: رسالة commit واضحة، ووصف pull request. القالب: <b dir="ltr">type: imperative summary</b></p>
  <h3>الأنواع السبعة</h3>
  ${R9_COMMIT_TYPES.map((t) => `<div class="vocab-item"><div><b dir="ltr">${esc(t[0])}:</b> ${esc(t[1])}<small dir="ltr">${esc(t[2])}</small></div><button class="speak-btn" onclick="speak('${esc(t[2].replace(/'/g, ""))}')">🔊</button></div>`).join("")}
  <h3 style="margin-top:14px">✍️ مهمة: اكتب commit لهذا التغيير</h3>
  <div id="r9CommitTask"></div>
  <div class="input-row"><input id="r9CommitIn" dir="ltr" placeholder="fix: …" style="text-align:left">
  <button class="btn green" onclick="r9CommitSubmit()">افحص واحفظ</button></div>
  <div id="r9CommitBox"></div>
  <h3 style="margin-top:14px">📋 وصف Pull Request جاهز</h3>
  <div class="accent-box" dir="ltr" style="text-align:left"><p><b>What:</b> This PR adds …</p><p><b>Why:</b> Users needed …</p><p><b>How to test:</b> Open …, then …</p></div>
  ${hist.length ? `<h3>🕘 رسائلك المحفوظة</h3>${hist.slice(0, 8).map((h) => `<p dir="ltr" style="text-align:left">• ${esc(h)}</p>`).join("")}` : ""}
  </div>`;
  r9CommitNewTask();
}
let r9CommitTaskI = 0;
function r9CommitNewTask() {
  const box = $("#r9CommitTask"); if (!box) return;
  r9CommitTaskI = Math.floor(Math.random() * R9_COMMIT_TASKS.length);
  const t = R9_COMMIT_TASKS[r9CommitTaskI];
  box.innerHTML = `<div class="accent-box"><p><b>${esc(t.ar)}</b></p>
  <button class="btn small ghost" onclick="r9CommitHint()">💡 أرني مثالاً جيداً وسيئاً</button>
  <div id="r9CommitHint"></div></div>`;
}
function r9CommitHint() {
  const t = R9_COMMIT_TASKS[r9CommitTaskI];
  const box = $("#r9CommitHint"); if (!box) return;
  box.innerHTML = `<p dir="ltr" style="text-align:left">✅ ${esc(t.good)}</p><p dir="ltr" style="text-align:left">❌ ${esc(t.bad)} <span class="muted">(غامض — لا يقول ماذا تغيّر)</span></p>`;
}
function r9CommitSubmit() {
  const inp = $("#r9CommitIn"); if (!inp) return;
  const t = (inp.value || "").trim();
  if (!t) return toast("✏️ اكتب رسالة الـ commit أولاً");
  const checks = r9CommitCheck(t);
  const passed = checks.filter((c) => c.ok).length;
  const box = $("#r9CommitBox");
  if (box) box.innerHTML = `<div class="word-card"><p dir="ltr" style="text-align:left"><b>${esc(t)}</b></p>
  ${checks.map((c) => `<p>${c.ok ? "✅" : "❌"} ${esc(c.msg)}</p>`).join("")}
  <p><b>${passed}/${checks.length}</b> ${passed === checks.length ? "— رسالة commit احترافية 🏆" : "— عدّل ما عليه ❌ وحاول مجدداً"}</p></div>`;
  if (passed >= 5) {
    const hist = r9Get("ea9_commits", []);
    if (!hist.includes(t)) { hist.unshift(t); r9Set("ea9_commits", hist.slice(0, 30)); }
    r9XpOnce("ea9_commit_xp", 10, "commit-english").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
  }
}
r9Add(2, "💻", "r9-commit", "اكتب الـ commit بالإنجليزي", "إنجليزي الشغل الحقيقي للمهندس");
EA_ROUTES["r9-commit"] = renderR9Commit;

/* ---------- 194 — مراجعة الجمل بالتكرار المتباعد ---------- */
function r9Sentences() { return r9Get("ea9_sentences_" + (me ? me.id : "anon"), []); }
function r9SaveSentences(a) { r9Set("ea9_sentences_" + (me ? me.id : "anon"), a.slice(0, 100)); }
function r9SentenceSeed() {
  let list = r9Sentences();
  if (list.length) return list;
  const seed = [];
  r9Mistakes().slice(0, 5).forEach((m) => { if (m.correct && m.correct.split(" ").length >= 3) seed.push({ en: m.correct, ar: m.q || "", box: 1, due: 0 }); });
  try { (STORIES || []).slice(0, 2).forEach((s) => s.lines.slice(0, 3).forEach((ln) => seed.push({ en: ln.en, ar: ln.ar, box: 1, due: 0 }))); } catch (e) {}
  r9AllWords().filter((w) => w.ex).slice(0, 6).forEach((w) => seed.push({ en: w.ex, ar: w.exAr || w.ar, box: 1, due: 0 }));
  list = seed.slice(0, 15);
  r9SaveSentences(list);
  return list;
}
let r9Sent = null;
function renderR9Sentences() {
  const list = r9SentenceSeed();
  const due = list.filter((s) => (s.due || 0) <= Date.now());
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📝 مراجعة الجمل</h2>
  <p class="muted">الجملة كاملة تُراجَع بالتكرار المتباعد (يوم، 3 أيام، أسبوع) — لأن معرفة الكلمة وحدها لا تعني معرفة استعمالها. ترى المعنى العربي وتكتب أو تقول الجملة الإنجليزية.</p>
  <p>جملك: <b>${list.length}</b> • مستحقة اليوم: <b>${due.length}</b></p>
  ${due.length ? `<button class="btn green" onclick="r9SentStart()">ابدأ مراجعة الجمل ▶️</button>` : `<p class="banner info">✅ لا جمل مستحقة اليوم — عد غداً.</p>`}
  <h3 style="margin-top:14px">➕ أضف جملة من عندك</h3>
  <div class="input-row"><input id="r9SentEn" dir="ltr" placeholder="English sentence…" style="text-align:left"></div>
  <div class="input-row"><input id="r9SentAr" placeholder="معناها بالعربي…"><button class="btn" onclick="r9SentAdd()">أضف</button></div>
  <div id="r9SentBox"></div>
  <h3 style="margin-top:14px">📋 جملك</h3>
  ${list.slice(0, 15).map((s) => `<div class="vocab-item"><div><b dir="ltr">${esc(s.en)}</b><small>${esc(s.ar)} • صندوق ${s.box || 1}</small></div><button class="speak-btn" onclick="speak('${esc(s.en.replace(/'/g, ""))}')">🔊</button></div>`).join("")}
  </div>`;
}
function r9SentAdd() {
  const en = ($("#r9SentEn")?.value || "").trim();
  const ar = ($("#r9SentAr")?.value || "").trim();
  if (en.split(" ").length < 3 || !ar) return toast("✏️ اكتب جملة إنجليزية كاملة ومعناها");
  const list = r9SentenceSeed();
  if (list.some((s) => s.en.toLowerCase() === en.toLowerCase())) return toast("هذه الجملة موجودة أصلاً");
  list.unshift({ en: en, ar: ar, box: 1, due: 0 });
  r9SaveSentences(list);
  toast("📝 أُضيفت الجملة لجدول المراجعة");
  renderR9Sentences();
}
function r9SentStart() {
  const due = r9SentenceSeed().filter((s) => (s.due || 0) <= Date.now());
  r9Sent = { list: r9Shuffle(due).slice(0, 8), i: 0, got: 0, shown: false };
  r9SentShow();
}
function r9SentShow() {
  const box = $("#r9SentBox"); if (!box || !r9Sent) return;
  const s = r9Sent.list[r9Sent.i];
  if (!s) {
    box.innerHTML = `<div class="word-card center"><h3>📝 انتهت مراجعة الجمل: ${r9Sent.got}/${r9Sent.list.length}</h3>
    <button class="btn green" onclick="renderR9Sentences()">رجوع</button></div>`;
    r9XpOnce("ea9_sentences_xp", 10, "sentence-srs").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">جملة ${r9Sent.i + 1} من ${r9Sent.list.length} • عرفت: ${r9Sent.got}</p>
  <p><b>قل أو اكتب بالإنجليزي:</b></p>
  <p style="font-size:19px">${esc(s.ar)}</p>
  ${r9Sent.shown
    ? `<div class="accent-box"><p dir="ltr" style="font-size:19px"><b>${esc(s.en)}</b></p>
       <button class="speak-btn" onclick="speak('${esc(s.en.replace(/'/g, ""))}')">🔊 اسمعها وكرّرها</button></div>
       <p><b>هل قلتها صح قبل الكشف؟</b></p>
       <button class="btn green" onclick="r9SentGrade(true)">✅ قلتها صح</button>
       <button class="btn ghost" onclick="r9SentGrade(false)">❌ لم أعرفها</button>`
    : `<div class="input-row"><input id="r9SentTry" dir="ltr" placeholder="Write it in English…" style="text-align:left"></div>
       <button class="btn" onclick="r9Sent.shown=true;r9SentShow()">اكشف الجملة وقارن</button>`}
  </div>`;
}
function r9SentGrade(ok) {
  const s = r9Sent.list[r9Sent.i];
  const day = 24 * 60 * 60 * 1000;
  const list = r9SentenceSeed();
  const item = list.find((x) => x.en === s.en);
  if (item) {
    if (ok) { item.box = Math.min(3, (item.box || 1) + 1); item.due = Date.now() + (item.box === 2 ? 3 * day : 7 * day); r9Sent.got++; }
    else { item.box = 1; item.due = Date.now() + day; }
    r9SaveSentences(list);
  }
  r9Sent.i++; r9Sent.shown = false;
  r9SentShow();
}
r9Add(3, "📝", "r9-sentences", "مراجعة الجمل", "جمل كاملة بالتكرار المتباعد");
EA_ROUTES["r9-sentences"] = renderR9Sentences;

/* ---------- 195 — «حقيقتان وكذبة» بين الأصدقاء ---------- */
async function renderR9Truths() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎭 حقيقتان وكذبة</h2>
  <p class="muted">اكتب 3 جمل عن نفسك بالإنجليزي: حقيقتان وكذبة واحدة. أصدقاؤك يخمّنون الكذبة — وأصعب كذبة تأخذ XP.</p>
  <div class="input-row"><input id="r9Truth1" dir="ltr" placeholder="Sentence 1…" style="text-align:left"></div>
  <div class="input-row"><input id="r9Truth2" dir="ltr" placeholder="Sentence 2…" style="text-align:left"></div>
  <div class="input-row"><input id="r9Truth3" dir="ltr" placeholder="Sentence 3…" style="text-align:left"></div>
  <p><b>أيّها الكذبة؟</b>
  <label><input type="radio" name="r9Lie" value="0"> الأولى</label>
  <label><input type="radio" name="r9Lie" value="1"> الثانية</label>
  <label><input type="radio" name="r9Lie" value="2"> الثالثة</label></p>
  <button class="btn green" onclick="r9TruthPost()">انشرها لأصدقائك 🎭</button>
  <div id="r9TruthBox"><p class="muted">جارٍ تحميل منشورات الأصدقاء…</p></div></div>`;
  r9TruthLoad();
}
async function r9TruthLoad() {
  const box = $("#r9TruthBox"); if (!box) return;
  const res = await r2bLoadList("two_truths", "ea9_truths", "created_at");
  const rows = res.rows || [];
  box.innerHTML = (res.server ? "" : r9SqlNote("part20")) +
    `<h3 style="margin-top:12px">🎭 خمّن كذبة أصدقائك (${rows.length})</h3>` +
    (rows.length ? rows.map((r, i) => {
      const mine = me && r.author_id === me.id;
      const guessed = r9Get("ea9_truth_guess_" + r.id, -1);
      const sents = [r.s1, r.s2, r.s3];
      return `<div class="word-card"><p><b>${esc(r.author_name || "صديق")}</b> ${mine ? "(أنت)" : ""} <span class="muted">${esc(timeAgo(r.created_at))}</span></p>
      ${sents.map((s, j) => `<button class="opt" dir="ltr" style="text-align:left;${guessed >= 0 && j === r.lie ? "border-color:#22c55e;background:#dcfce7" : guessed === j ? "border-color:#ef4444;background:#fee2e2" : ""}" ${mine || guessed >= 0 ? "disabled" : ""} onclick="r9TruthGuess('${esc(String(r.id))}',${j},${r.lie})">${j + 1}. ${esc(s)}</button>`).join("")}
      ${mine ? `<p class="muted">كذبتك هي رقم ${r.lie + 1} — بانتظار تخمين أصدقائك.</p>` : guessed >= 0 ? `<p>${guessed === r.lie ? "✅ أصبت — هذه هي الكذبة!" : "❌ الكذبة مظللة بالأخضر."}</p>` : `<p class="muted">اضغط الجملة التي تظنها الكذبة.</p>`}
      </div>`;
    }).join("") : `<p class="muted">لا منشورات بعد — كن أول من ينشر!</p>`);
}
async function r9TruthPost() {
  const s = [1, 2, 3].map((n) => ($("#r9Truth" + n)?.value || "").trim());
  const lieEl = document.querySelector("input[name=r9Lie]:checked");
  if (s.some((x) => x.split(" ").length < 3)) return toast("✏️ اكتب 3 جمل إنجليزية كاملة عن نفسك");
  if (!lieEl) return toast("🎭 حدّد أيّها الكذبة");
  await r2bInsert("two_truths", "ea9_truths", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    s1: s[0], s2: s[1], s3: s[2], lie: parseInt(lieEl.value, 10)
  });
  toast("🎭 نُشرت — بانتظار تخمين أصدقائك!");
  r9XpOnce("ea9_truths_xp", 10, "two-truths").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
  renderR9Truths();
}
function r9TruthGuess(id, j, lie) {
  r9Set("ea9_truth_guess_" + id, j);
  if (j === lie) { if (typeof playSound === "function") playSound("correct"); r9XpOnce("ea9_truth_guess_xp", 5, "two-truths-guess"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9TruthLoad();
}
r9Add(4, "🎭", "r9-truths", "حقيقتان وكذبة", "لعبة تخمين بالإنجليزي مع الأصدقاء");
EA_ROUTES["r9-truths"] = renderR9Truths;

/* ---------- 196 — Hangman: خمّن الكلمة حرفاً حرفاً ---------- */
let r9Hang = null;
function renderR9Hangman() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🪢 خمّن الكلمة حرفاً حرفاً</h2>
  <p class="muted">كلمة من كلماتك المتعلَّمة تظهر كفراغات. خمّن حروفها واحداً واحداً — 6 أخطاء وتخسر. تراجع الإملاء من الذاكرة لا من الاختيارات.</p>
  <button class="btn green" onclick="r9HangStart()">ابدأ لعبة ▶️</button>
  <div id="r9HangBox"></div></div>`;
}
function r9HangStart() {
  let pool = [];
  try { pool = pool.concat(getFavs() || [], r9Hard()); } catch (e) {}
  pool = pool.concat(r9AllWords());
  pool = pool.filter((w) => /^[a-z]{4,9}$/.test(w.en.toLowerCase()));
  const w = pool[Math.floor(Math.random() * pool.length)];
  r9Hang = { w: w, word: w.en.toLowerCase(), guessed: [], wrong: 0, done: false };
  r9HangShow();
}
function r9HangShow() {
  const box = $("#r9HangBox"); if (!box || !r9Hang) return;
  const h = r9Hang;
  const won = h.word.split("").every((c) => h.guessed.includes(c));
  const lost = h.wrong >= 6;
  h.done = won || lost;
  const faces = ["😀", "🙂", "😐", "😟", "😣", "😖", "💀"];
  box.innerHTML = `<div class="word-card center">
  <p style="font-size:56px;margin:6px 0">${faces[h.wrong]}</p>
  <p class="muted">أخطاء: ${h.wrong} من 6 • تلميح: ${esc(h.w.ar)}</p>
  <p dir="ltr" style="font-size:36px;letter-spacing:8px;font-weight:800">${h.word.split("").map((c) => h.guessed.includes(c) || lost ? esc(c.toUpperCase()) : "_").join("")}</p>
  ${h.done
    ? `<h3>${won ? "🎉 عرفتها!" : "انتهت المحاولات — الكلمة كانت:"} <span dir="ltr">${esc(h.w.en)}</span> = ${esc(h.w.ar)}</h3>
       ${h.w.ex ? `<p dir="ltr">${esc(h.w.ex)}</p><p class="muted">${esc(h.w.exAr || "")}</p>` : ""}
       <button class="speak-btn" onclick="speak('${esc(h.w.en.replace(/'/g, ""))}')">🔊 اسمعها</button>
       <button class="btn green" onclick="r9HangStart()">كلمة أخرى</button>`
    : `<div dir="ltr" style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center">
       ${"abcdefghijklmnopqrstuvwxyz".split("").map((c) => `<button class="btn small ${h.guessed.includes(c) ? "ghost" : ""}" style="min-width:40px" ${h.guessed.includes(c) ? "disabled" : ""} onclick="r9HangGuess('${c}')">${c.toUpperCase()}</button>`).join("")}
       </div>`}
  </div>`;
  if (won) r9XpOnce("ea9_hangman_xp", 10, "hangman").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
}
function r9HangGuess(c) {
  const h = r9Hang; if (!h || h.done || h.guessed.includes(c)) return;
  h.guessed.push(c);
  if (!h.word.includes(c)) { h.wrong++; if (typeof playSound === "function") playSound("wrong"); }
  else if (typeof playSound === "function") playSound("correct");
  r9HangShow();
}
r9Add(4, "🪢", "r9-hangman", "خمّن الكلمة حرفاً حرفاً", "Hangman من كلماتك المتعلَّمة");
EA_ROUTES["r9-hangman"] = renderR9Hangman;

/* ---------- 197 — «تعزيز XP»: 15 دقيقة نقاط مضاعفة ---------- */
function r9BoostState() { return r9Get("ea9_boost_" + (me ? me.id : "anon"), { tokens: 0, until: 0, startXpToday: 0, lastEarn: "" }); }
function r9SaveBoost(s) { r9Set("ea9_boost_" + (me ? me.id : "anon"), s); }
let r9BoostTimer = null;
function renderR9Boost() {
  const s = r9BoostState();
  const active = s.until > Date.now();
  const earnedToday = s.lastEarn === r9Today();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🚀 تعزيز XP</h2>
  <p class="muted">15 دقيقة تتضاعف فيها نقاطك من الدروس والمراجعات: فعّل التعزيز ثم ادرس، وعند الانتهاء نضيف لك مثل ما كسبته أثناء التعزيز (حتى 50 XP إضافية). تكسب تذكرة تعزيز بإكمال تحدّي سريع هنا مرة كل يوم.</p>
  <p>تذاكرك: <b>${s.tokens}</b> 🎟️</p>
  ${active
    ? `<div class="accent-box center"><h3>🚀 التعزيز يعمل الآن!</h3>
       <p>الوقت المتبقي: <b id="r9BoostClock">…</b></p>
       <p class="muted">اذهب ادرس الآن — كل XP تكسبه سيُضاعف. عد هنا للمطالبة بالمكافأة.</p>
       <button class="btn green" onclick="r9BoostClaim()">طالِب بالمكافأة الآن</button></div>`
    : `${s.tokens > 0 ? `<button class="btn green" onclick="r9BoostActivate()">فعّل تعزيز 15 دقيقة 🚀</button>` : ""}
       ${earnedToday ? `<p class="banner info">كسبت تذكرة اليوم — عد غداً لتذكرة جديدة.</p>`
         : `<button class="btn" onclick="r9BoostChallenge()">🎯 تحدّي سريع: 5 أسئلة لكسب تذكرة</button>`}
       <div id="r9BoostBox"></div>`}
  </div>`;
  if (r9BoostTimer) clearInterval(r9BoostTimer);
  if (active) {
    const tick = () => {
      const el = $("#r9BoostClock"); const st = r9BoostState();
      const left = st.until - Date.now();
      if (!el) { clearInterval(r9BoostTimer); return; }
      if (left <= 0) { clearInterval(r9BoostTimer); el.textContent = "انتهى — طالِب بمكافأتك"; return; }
      el.textContent = Math.floor(left / 60000) + ":" + String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
    };
    tick(); r9BoostTimer = setInterval(tick, 1000);
  }
}
let r9BoostQ = null;
function r9BoostChallenge() {
  const words = r9Shuffle(r9AllWords()).slice(0, 5);
  r9BoostQ = { qs: words.map((w) => ({ w: w, opts: r9Opts(w.ar, r9AllWords().map((x) => x.ar)) })), i: 0, got: 0, answered: -1 };
  r9BoostQShow();
}
function r9BoostQShow() {
  const box = $("#r9BoostBox"); if (!box || !r9BoostQ) return;
  const q = r9BoostQ.qs[r9BoostQ.i];
  if (!q) {
    const won = r9BoostQ.got >= 4;
    if (won) { const s = r9BoostState(); s.tokens = (s.tokens || 0) + 1; s.lastEarn = r9Today(); r9SaveBoost(s); }
    box.innerHTML = `<div class="word-card center"><h3>${won ? "🎟️ كسبت تذكرة تعزيز!" : "تحتاج 4/5 على الأقل — حاول مجدداً"}</h3>
    <p>نتيجتك: ${r9BoostQ.got}/5</p>
    <button class="btn green" onclick="renderR9Boost()">رجوع</button></div>`;
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r9BoostQ.i + 1} من 5 • صحيح: ${r9BoostQ.got}</p>
  <p>ما معنى <b dir="ltr">${esc(q.w.en)}</b>؟</p>
  ${q.opts.map((o, j) => `<button class="opt" ${r9BoostQ.answered >= 0 ? "disabled" : ""} onclick="r9BoostQAnswer(${j})" style="${r9BoostQ.answered >= 0 && o === q.w.ar ? "border-color:#22c55e;background:#dcfce7" : r9BoostQ.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9BoostQ.answered >= 0 ? `<button class="btn green" onclick="r9BoostQ.i++;r9BoostQ.answered=-1;r9BoostQShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9BoostQAnswer(j) {
  const q = r9BoostQ.qs[r9BoostQ.i];
  r9BoostQ.answered = j;
  if (q.opts[j] === q.w.ar) { r9BoostQ.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9BoostQShow();
}
function r9BoostActivate() {
  const s = r9BoostState();
  if (s.tokens <= 0) return toast("🎟️ لا تذاكر عندك — اكسب واحدة بالتحدي");
  s.tokens -= 1;
  s.until = Date.now() + 15 * 60 * 1000;
  s.startXpToday = (typeof xpToday === "function" ? xpToday() : 0);
  r9SaveBoost(s);
  toast("🚀 بدأ التعزيز — ادرس الآن 15 دقيقة!");
  renderR9Boost();
}
async function r9BoostClaim() {
  const s = r9BoostState();
  if (!s.until) return;
  const earned = Math.max(0, (typeof xpToday === "function" ? xpToday() : 0) - (s.startXpToday || 0));
  const bonus = Math.min(50, earned);
  s.until = 0; r9SaveBoost(s);
  if (bonus > 0) { await awardXp(bonus, "xp-boost"); toast("🚀 مكافأة التعزيز: +" + bonus + " XP مضاعفة!"); }
  else toast("لم تكسب XP أثناء التعزيز — فعّله وادرس فوراً المرة القادمة");
  renderR9Boost();
}
r9Add(0, "🚀", "r9-boost", "تعزيز XP", "15 دقيقة نقاط مضاعفة");
EA_ROUTES["r9-boost"] = renderR9Boost;

/* ---------- 198 — اختبار قصير بعد كل فيديو ---------- */
function r9VideoQuizzes() { return r9Get("ea9_video_quizzes", []); }
let r9VQ = null;
function renderR9VideoQuiz() {
  const list = r9VideoQuizzes();
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🎬 اختبار بعد الفيديو</h2>
  <p class="muted">شاهد الفيديو ثم أجب عن 3–5 أسئلة من كلماته نفسه — المشاهدة وحدها تُنسى، والاختبار بعدها يثبّتها.</p>
  ${list.length ? list.map((v, i) => `<div class="word-card"><p><b>${esc(v.title)}</b> <span class="muted">(${v.qs.length} أسئلة)</span></p>
    <button class="btn small" onclick="r9VQWatch(${i})">▶️ شاهد ثم اختبر</button></div>`).join("")
    : `<p class="banner info">لا اختبارات فيديو بعد — أضف أول فيديو بأسئلته بالأسفل، أو اطلب من الأدمن إضافة فيديوهات.</p>`}
  <h3 style="margin-top:14px">➕ أضف فيديو باختباره</h3>
  <div class="input-row"><input id="r9VQTitle" placeholder="عنوان الفيديو…"></div>
  <div class="input-row"><input id="r9VQUrl" dir="ltr" placeholder="https://www.youtube.com/watch?v=…" style="text-align:left"></div>
  <p class="muted">أسئلة الاختبار — سطر لكل سؤال: <span dir="ltr">السؤال | الصحيحة | خاطئة | خاطئة</span></p>
  <textarea id="r9VQQs" rows="4" dir="ltr" style="width:100%;text-align:left" placeholder="What does 'rapid' mean? | fast | slow | happy"></textarea>
  <button class="btn green" onclick="r9VQAdd()">احفظ الفيديو واختباره</button>
  <div id="r9VQBox"></div></div>`;
}
function r9VQParse(text) {
  return String(text || "").split("\n").map((ln) => ln.split("|").map((x) => x.trim()))
    .filter((p) => p.length >= 3 && p[0] && p[1])
    .map((p) => ({ q: p[0], correct: p[1], opts: r9Shuffle(p.slice(1)) })).slice(0, 5);
}
function r9VQAdd() {
  const title = ($("#r9VQTitle")?.value || "").trim();
  const url = ($("#r9VQUrl")?.value || "").trim();
  const qs = r9VQParse($("#r9VQQs")?.value || "");
  const id = (typeof extractYouTubeId === "function" ? extractYouTubeId(url) : null);
  if (!title || !id) return toast("✏️ اكتب العنوان ورابط يوتيوب صحيحاً");
  if (qs.length < 3) return toast("✏️ اكتب 3 أسئلة على الأقل بالصيغة الموضحة");
  const list = r9VideoQuizzes();
  list.unshift({ title: title, yt: id, qs: qs });
  r9Set("ea9_video_quizzes", list.slice(0, 20));
  toast("🎬 حُفظ الفيديو واختباره");
  renderR9VideoQuiz();
}
function r9VQWatch(i) {
  const v = r9VideoQuizzes()[i]; if (!v) return;
  r9VQ = { v: v, i: 0, got: 0, answered: -1, phase: "watch" };
  r9VQShow();
}
function r9VQShow() {
  const box = $("#r9VQBox"); if (!box || !r9VQ) return;
  const v = r9VQ.v;
  if (r9VQ.phase === "watch") {
    box.innerHTML = `<div class="word-card"><h3>${esc(v.title)}</h3>
    <iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/${esc(v.yt)}?rel=0" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px"></iframe>
    <p class="muted">شاهد بتركيز — الأسئلة من كلمات هذا الفيديو نفسه.</p>
    <button class="btn green" onclick="r9VQ.phase='quiz';r9VQShow()">شاهدته — إلى الاختبار ←</button></div>`;
    box.scrollIntoView({ behavior: "smooth" });
    return;
  }
  const q = v.qs[r9VQ.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>🎬 نتيجة اختبار الفيديو: ${r9VQ.got}/${v.qs.length}</h3>
    <button class="btn green" onclick="renderR9VideoQuiz()">رجوع</button></div>`;
    if (r9VQ.got >= Math.ceil(v.qs.length * 0.6)) r9XpOnce("ea9_videoquiz_xp", 10, "video-quiz").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">سؤال ${r9VQ.i + 1} من ${v.qs.length} • صحيح: ${r9VQ.got}</p>
  <p><b>${esc(q.q)}</b></p>
  ${q.opts.map((o, j) => `<button class="opt" ${r9VQ.answered >= 0 ? "disabled" : ""} onclick="r9VQAnswer(${j})" style="${r9VQ.answered >= 0 && o === q.correct ? "border-color:#22c55e;background:#dcfce7" : r9VQ.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9VQ.answered >= 0 ? `<button class="btn green" onclick="r9VQ.i++;r9VQ.answered=-1;r9VQShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9VQAnswer(j) {
  const q = r9VQ.v.qs[r9VQ.i];
  r9VQ.answered = j;
  if (q.opts[j] === q.correct) { r9VQ.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9VQShow();
}
r9Add(1, "🎬", "r9-videoquiz", "اختبار بعد الفيديو", "أسئلة من كلمات الفيديو نفسه");
EA_ROUTES["r9-videoquiz"] = renderR9VideoQuiz;

/* ---------- 199 — «اقترح فيديو» ---------- */
async function renderR9SuggestVideo() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>📺 اقترح فيديو</h2>
  <p class="muted">وجدت فيديو يوتيوب مفيداً للإنجليزي؟ أرسله هنا مع سبب فائدته — الأدمن يوافق أو يرفض، والموافق عليه يظهر للجميع باسمك.</p>
  <div class="input-row"><input id="r9SVUrl" dir="ltr" placeholder="https://www.youtube.com/watch?v=…" style="text-align:left"></div>
  <div class="input-row"><input id="r9SVTitle" placeholder="عنوان الفيديو…"></div>
  <div class="input-row"><input id="r9SVWhy" placeholder="لماذا هو مفيد؟ (نطق، محادثة، قواعد…)"></div>
  <button class="btn green" onclick="r9SVPost()">أرسل الاقتراح 📺</button>
  <div id="r9SVBox"><p class="muted">جارٍ تحميل الاقتراحات…</p></div></div>`;
  r9SVLoad();
}
async function r9SVLoad() {
  const box = $("#r9SVBox"); if (!box) return;
  const res = await r2bLoadList("video_suggestions", "ea9_video_sugg", "created_at");
  const rows = res.rows || [];
  const isAdmin = !!(me && me.is_admin);
  box.innerHTML = (res.server ? "" : r9SqlNote("part20")) +
    `<h3 style="margin-top:12px">📺 الاقتراحات (${rows.length})</h3>` +
    (rows.length ? rows.map((r) => {
      const yt = (typeof extractYouTubeId === "function" ? extractYouTubeId(r.url) : null);
      return `<div class="word-card">
      <p><b>${esc(r.title || "فيديو مقترح")}</b> <span class="pill">${r.status === "approved" ? "✅ معتمد" : r.status === "rejected" ? "❌ مرفوض" : "⏳ بانتظار الأدمن"}</span></p>
      <p class="muted">اقترحه ${esc(r.author_name || "متعلم")} — ${esc(r.why || "")}</p>
      ${yt ? `<img loading="lazy" src="https://i.ytimg.com/vi/${esc(yt)}/mqdefault.jpg" alt="" style="width:100%;border-radius:10px">` : ""}
      <p><a href="${esc(r.url)}" target="_blank" rel="noopener">▶️ شاهد على يوتيوب</a></p>
      ${isAdmin && r.status === "pending" ? `<button class="btn small green" onclick="r9SVDecide('${esc(String(r.id))}','approved')">✅ اعتماد</button>
      <button class="btn small ghost" onclick="r9SVDecide('${esc(String(r.id))}','rejected')">❌ رفض</button>` : ""}
      </div>`;
    }).join("") : `<p class="muted">لا اقتراحات بعد — كن أول من يقترح!</p>`);
}
async function r9SVPost() {
  const url = ($("#r9SVUrl")?.value || "").trim();
  const title = ($("#r9SVTitle")?.value || "").trim();
  const why = ($("#r9SVWhy")?.value || "").trim();
  const yt = (typeof extractYouTubeId === "function" ? extractYouTubeId(url) : null);
  if (!yt || !title || !why) return toast("✏️ أكمل الرابط والعنوان وسبب الفائدة");
  await r2bInsert("video_suggestions", "ea9_video_sugg", {
    author_id: me ? me.id : "anon", author_name: me ? me.username : "زائر",
    url: url, title: title, why: why, status: "pending"
  });
  toast("📺 أُرسل اقتراحك للأدمن — شكراً!");
  r9XpOnce("ea9_suggestvideo_xp", 5, "suggest-video").then((g) => { if (g) toast("🎉 +5 نقاط XP"); });
  renderR9SuggestVideo();
}
async function r9SVDecide(id, status) {
  let done = false;
  if (!DEMO && sb) {
    try { const res = await sb.from("video_suggestions").update({ status: status }).eq("id", id); done = !res.error; } catch (e) {}
  }
  if (!done && typeof r2bLocalUpdate === "function") r2bLocalUpdate("ea9_video_sugg", id, { status: status });
  toast(status === "approved" ? "✅ اعتُمد الفيديو" : "❌ رُفض الاقتراح");
  r9SVLoad();
}
r9Add(1, "📺", "r9-suggestvideo", "اقترح فيديو", "فيديو منك يتعلّم منه الجميع");
EA_ROUTES["r9-suggestvideo"] = renderR9SuggestVideo;

/* ---------- 200 — رموز النطق IPA ---------- */
const R9_IPA = [
  ["computer", "kəmˈpjuːtər", "حاسوب"], ["water", "ˈwɔːtər", "ماء"], ["people", "ˈpiːpəl", "ناس"],
  ["beautiful", "ˈbjuːtɪfəl", "جميل"], ["important", "ɪmˈpɔːrtənt", "مهم"], ["different", "ˈdɪfərənt", "مختلف"],
  ["language", "ˈlæŋɡwɪdʒ", "لغة"], ["question", "ˈkwestʃən", "سؤال"], ["answer", "ˈænsər", "إجابة"],
  ["business", "ˈbɪznəs", "عمل / تجارة"], ["comfortable", "ˈkʌmftəbəl", "مريح"], ["vegetable", "ˈvedʒtəbəl", "خضار"],
  ["knowledge", "ˈnɒlɪdʒ", "معرفة"], ["schedule", "ˈskedʒuːl", "جدول"], ["develop", "dɪˈveləp", "يطوّر"],
  ["engineer", "ˌendʒɪˈnɪər", "مهندس"], ["software", "ˈsɒftweər", "برمجيات"], ["internet", "ˈɪntərnet", "إنترنت"],
  ["information", "ˌɪnfərˈmeɪʃən", "معلومات"], ["education", "ˌedʒuˈkeɪʃən", "تعليم"], ["possible", "ˈpɒsəbəl", "ممكن"],
  ["available", "əˈveɪləbəl", "متاح"], ["experience", "ɪkˈspɪəriəns", "خبرة"], ["necessary", "ˈnesəsəri", "ضروري"],
  ["environment", "ɪnˈvaɪrənmənt", "بيئة"], ["government", "ˈɡʌvərnmənt", "حكومة"], ["technology", "tekˈnɒlədʒi", "تقنية"],
  ["university", "ˌjuːnɪˈvɜːrsəti", "جامعة"], ["community", "kəˈmjuːnəti", "مجتمع"], ["opportunity", "ˌɒpərˈtjuːnəti", "فرصة"],
  ["particularly", "pərˈtɪkjələli", "بشكل خاص"], ["pronunciation", "prəˌnʌnsiˈeɪʃən", "نطق"], ["communication", "kəˌmjuːnɪˈkeɪʃən", "تواصل"],
  ["development", "dɪˈveləpmənt", "تطوير"], ["management", "ˈmænɪdʒmənt", "إدارة"], ["performance", "pərˈfɔːrməns", "أداء"],
  ["security", "sɪˈkjʊərəti", "أمن"], ["database", "ˈdeɪtəbeɪs", "قاعدة بيانات"], ["network", "ˈnetwɜːrk", "شبكة"],
  ["project", "ˈprɒdʒekt", "مشروع"], ["problem", "ˈprɒbləm", "مشكلة"], ["solution", "səˈluːʃən", "حل"],
  ["meeting", "ˈmiːtɪŋ", "اجتماع"], ["customer", "ˈkʌstəmər", "عميل"], ["service", "ˈsɜːrvɪs", "خدمة"],
  ["quality", "ˈkwɒləti", "جودة"], ["support", "səˈpɔːrt", "دعم"], ["system", "ˈsɪstəm", "نظام"],
  ["program", "ˈprəʊɡræm", "برنامج"], ["design", "dɪˈzaɪn", "تصميم"]
].map((x) => ({ en: x[0], ipa: x[1], ar: x[2] }));
function r9IpaHTML(ipa) {
  return esc(ipa).replace(/ˈ([^ˈˌ]+)/, "<b style=\"color:#d97706\">ˈ$1</b>");
}
let r9IpaQ = null;
function renderR9Ipa() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🔡 رموز النطق IPA</h2>
  <p class="muted">الرمز الصوتي الدولي يعطيك النطق الدقيق بلا تخمين. علامة <b style="color:#d97706">ˈ</b> قبل المقطع المشدد — اضغط عليه بقوة أكبر. وə صوت خفيف سريع (schwa) في المقاطع غير المشددة.</p>
  <button class="btn green" onclick="r9IpaStart()">🎯 تمرين: أي كلمة هذا نطقها؟</button>
  <div id="r9IpaBox"></div>
  <h3 style="margin-top:14px">📖 قاموس IPA (${R9_IPA.length} كلمة)</h3>
  ${R9_IPA.map((w) => `<div class="vocab-item"><div><b dir="ltr">${esc(w.en)}</b> <span dir="ltr" class="muted">/${r9IpaHTML(w.ipa)}/</span> <span class="ar">${esc(w.ar)}</span></div>
  <span><button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊</button><button class="speak-btn" title="ببطء" onclick="speakSlow('${esc(w.en)}')">🐢</button></span></div>`).join("")}
  </div>`;
}
function r9IpaStart() {
  r9IpaQ = { list: r9Shuffle(R9_IPA).slice(0, 8), i: 0, got: 0, answered: -1, opts: [] };
  r9IpaShow();
  const b = $("#r9IpaBox"); if (b) b.scrollIntoView({ behavior: "smooth" });
}
function r9IpaShow() {
  const box = $("#r9IpaBox"); if (!box || !r9IpaQ) return;
  const w = r9IpaQ.list[r9IpaQ.i];
  if (!w) {
    box.innerHTML = `<div class="word-card center"><h3>🔡 نتيجتك: ${r9IpaQ.got}/${r9IpaQ.list.length}</h3>
    <button class="btn green" onclick="r9IpaStart()">تمرين آخر</button></div>`;
    if (r9IpaQ.got >= 6) r9XpOnce("ea9_ipa_xp", 10, "ipa").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  if (!r9IpaQ.opts.length) r9IpaQ.opts = r9Opts(w.en, R9_IPA.map((x) => x.en));
  box.innerHTML = `<div class="word-card center">
  <p class="muted">كلمة ${r9IpaQ.i + 1} من ${r9IpaQ.list.length} • صحيح: ${r9IpaQ.got}</p>
  <p dir="ltr" style="font-size:32px">/${r9IpaHTML(w.ipa)}/</p>
  <p><b>أي كلمة هذا نطقها؟</b> (${esc(w.ar)})</p>
  ${r9IpaQ.opts.map((o, j) => `<button class="opt" dir="ltr" ${r9IpaQ.answered >= 0 ? "disabled" : ""} onclick="r9IpaAnswer(${j})" style="${r9IpaQ.answered >= 0 && o === w.en ? "border-color:#22c55e;background:#dcfce7" : r9IpaQ.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9IpaQ.answered >= 0 ? `<button class="speak-btn" onclick="speakSlow('${esc(w.en)}')">🐢 اسمعها ببطء</button>
  <button class="btn green" onclick="r9IpaQ.i++;r9IpaQ.answered=-1;r9IpaQ.opts=[];r9IpaShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9IpaAnswer(j) {
  const w = r9IpaQ.list[r9IpaQ.i];
  r9IpaQ.answered = j;
  if (r9IpaQ.opts[j] === w.en) { r9IpaQ.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9IpaShow();
}
r9Add(2, "🔡", "r9-ipa", "رموز النطق IPA", "النطق الدقيق بلا تخمين");
EA_ROUTES["r9-ipa"] = renderR9Ipa;

/* ---------- 201 — «ثقافة الشغل»: small talk وآداب الاجتماعات ---------- */
const R9_CULTURE = [
  { title: "☕ حديث خفيف قبل الاجتماع", phrases: [
    ["How was your weekend?", "كيف كانت عطلة نهاية أسبوعك؟"],
    ["Did you have a good trip here?", "هل كانت رحلتك إلى هنا جيدة؟"],
    ["Would you like some coffee before we start?", "هل تريد قهوة قبل أن نبدأ؟"],
    ["How is the weather over there?", "كيف الطقس عندكم؟"],
    ["It is great to finally meet you in person.", "سعيد بلقائك شخصياً أخيراً."]
  ]},
  { title: "✋ المقاطعة بأدب", phrases: [
    ["Sorry to interrupt, but this is important.", "آسف للمقاطعة، لكن هذا مهم."],
    ["If I could just add something here…", "لو أضيف شيئاً هنا فقط…"],
    ["Can I jump in for a second?", "هل أتدخل لثانية؟"],
    ["Before we move on, one quick point.", "قبل أن ننتقل، نقطة سريعة."]
  ]},
  { title: "🤝 الاعتراض بأدب", phrases: [
    ["I see where you are coming from, but…", "أفهم وجهة نظرك، لكن…"],
    ["That is a good point. However…", "نقطة جيدة. ومع ذلك…"],
    ["I am not sure I agree. What if we…?", "لست متأكداً أني أوافق. ماذا لو…؟"],
    ["Let us look at the data first.", "دعنا ننظر إلى البيانات أولاً."]
  ]},
  { title: "✅ مواضيع آمنة وممنوعة", phrases: [
    ["Safe: weekend, travel, food, hobbies, the project.", "آمن: العطلة، السفر، الطعام، الهوايات، المشروع."],
    ["Avoid: salary, politics, religion, personal questions.", "تجنّب: الراتب، السياسة، الدين، الأسئلة الشخصية."],
    ["How long have you worked here?", "منذ متى تعمل هنا؟ (سؤال آمن وودود)"]
  ]}
];
const R9_CULTURE_QS = [
  { q: "بدأ الاجتماع بعد 5 دقائق وزميل أجنبي بجانبك. أفضل بداية؟", opts: ["How was your weekend?", "How much is your salary?", "Why are you late?", "الصمت التام"], a: 0 },
  { q: "تريد مقاطعة المتحدث لنقطة مهمة. تقول؟", opts: ["Stop! Listen to me.", "Sorry to interrupt, but this is important.", "You are wrong.", "تتكلم فوقه بصوت أعلى"], a: 1 },
  { q: "لا توافق على اقتراح مديرك. الصيغة المهنية؟", opts: ["No, this is a bad idea.", "I see where you are coming from, but…", "I do not like it.", "تسكت وتغضب"], a: 1 },
  { q: "أي موضوع تتجنبه في الحديث الخفيف؟", opts: ["عطلة نهاية الأسبوع", "الطعام", "راتب زميلك", "الهوايات"], a: 2 },
  { q: "زميلك أنهى كلامه وتريد إضافة. تقول؟", opts: ["If I could just add something here…", "Me! Me!", "Wrong, wrong.", "تخرج من الاجتماع"], a: 0 }
];
let r9Cult = null;
function renderR9Culture() {
  view.innerHTML = `<div class="card">${r2bBack()}
  <h2>🤝 ثقافة الشغل</h2>
  <p class="muted">الدقائق الخمس قبل الاجتماع تبني العلاقة مع الزملاء — وهذا الكلام لا يُتعلم من القواعد. اسمع كل عبارة وكرّرها بصوتك.</p>
  <button class="btn green" onclick="r9CultStart()">🎯 اختبار مواقف (5 أسئلة)</button>
  <div id="r9CultBox"></div>
  ${R9_CULTURE.map((sec) => `<h3 style="margin-top:14px">${esc(sec.title)}</h3>
  ${sec.phrases.map((p) => `<div class="vocab-item"><div><b dir="ltr">${esc(p[0])}</b><small>${esc(p[1])}</small></div>
  <button class="speak-btn" onclick="speak('${esc(p[0].replace(/'/g, ""))}')">🔊</button></div>`).join("")}`).join("")}
  </div>`;
}
function r9CultStart() { r9Cult = { list: r9Shuffle(R9_CULTURE_QS), i: 0, got: 0, answered: -1 }; r9CultShow(); const b = $("#r9CultBox"); if (b) b.scrollIntoView({ behavior: "smooth" }); }
function r9CultShow() {
  const box = $("#r9CultBox"); if (!box || !r9Cult) return;
  const q = r9Cult.list[r9Cult.i];
  if (!q) {
    box.innerHTML = `<div class="word-card center"><h3>🤝 نتيجتك: ${r9Cult.got}/${r9Cult.list.length}</h3>
    <p class="muted">الاحتراف ليس قواعد فقط — هو كلمات صغيرة في وقتها الصحيح.</p>
    <button class="btn green" onclick="r9CultStart()">اختبار آخر</button></div>`;
    if (r9Cult.got >= 4) r9XpOnce("ea9_culture_xp", 10, "work-culture").then((g) => { if (g) toast("🎉 +10 نقاط XP"); });
    return;
  }
  box.innerHTML = `<div class="word-card">
  <p class="muted">موقف ${r9Cult.i + 1} من ${r9Cult.list.length} • صحيح: ${r9Cult.got}</p>
  <p><b>${esc(q.q)}</b></p>
  ${q.opts.map((o, j) => `<button class="opt" ${r9Cult.answered >= 0 ? "disabled" : ""} onclick="r9CultAnswer(${j})" style="${r9Cult.answered >= 0 && j === q.a ? "border-color:#22c55e;background:#dcfce7" : r9Cult.answered === j ? "border-color:#ef4444;background:#fee2e2" : ""}">${esc(o)}</button>`).join("")}
  ${r9Cult.answered >= 0 ? `<button class="btn green" onclick="r9Cult.i++;r9Cult.answered=-1;r9CultShow()">التالي ←</button>` : ""}
  </div>`;
}
function r9CultAnswer(j) {
  const q = r9Cult.list[r9Cult.i];
  r9Cult.answered = j;
  if (j === q.a) { r9Cult.got++; if (typeof playSound === "function") playSound("correct"); }
  else if (typeof playSound === "function") playSound("wrong");
  r9CultShow();
}
r9Add(1, "🤝", "r9-culture", "ثقافة الشغل", "small talk وآداب الاجتماعات");
EA_ROUTES["r9-culture"] = renderR9Culture;
