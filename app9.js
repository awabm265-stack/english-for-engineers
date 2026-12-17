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
