// ============================================================
//  ENGLISH PRIME — Global Mastery | app.js | app.js
//  وضعان: Supabase (مزامنة حقيقية بين 10 تلفونات) أو وضع التجربة
//  المحلي (نفس التلفون فقط) حتى تُلصق المفاتيح في config.js
// ============================================================
"use strict";

/* ---------- أدوات ---------- */
const $ = (s) => document.querySelector(s);
const view = $("#view");
const todayStr = () => new Date().toISOString().slice(0, 10);
const yesterdayStr = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); };
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, rand) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function speak(text, lang) {
  speakSafe(text, lang || getAccent(), { rate: 0.85 });
}
/* لهجة النطق: أمريكي أو بريطاني — تُحفظ في الإعدادات */
function getAccent() { try { return localStorage.getItem("ea_accent") || "en-US"; } catch { return "en-US"; } }
function setAccent(v) { try { localStorage.setItem("ea_accent", v === "en-GB" ? "en-GB" : "en-US"); } catch {} }
/* نطق بطيء للكلمات الصعبة */
function speakSlow(text) {
  speakSafe(text, getAccent(), { rate: 0.5 });
}

/* ---------- صوت آمن: TTS مع معالجة صريحة للفشل (إصلاح 2026-12-07) ----------
   أسباب الصمت على هواتف أندرويد: (1) لا يوجد صوت إنجليزي مثبّت على الجهاز
   فيفشل speak() بصمت؛ (2) قائمة الأصوات فارغة حتى حدث voiceschanged؛
   (3) جُمل طويلة تُقطع في Chrome على أندرويد. كل مسار هنا يُظهر رسالة
   واضحة بدل الصمت، ولا يخترع صوتاً غير موجود.
   إصلاح 2026-12-07 (السطر الواحد لا ينطق): في Chrome على أندرويد
   cancel() متزامن مع speak() في نفس المهمة يُسقط الجملة الجديدة بصمت —
   لذلك نلغي ثم ننطق بعد فاصل 120ms، وآخر طلب فقط هو الذي يُنطق
   (رقم تسلسلي). وأيضاً خطأ «canceled» كان يستدعي onend فيكمل سلسلة
   «تشغيل الكل» ويبتلع نقرة السطر الواحد — الآن الإلغاء المقصود يوقف
   السلسلة بدل إكمالها. */
function speakSafe(text, lang, opts) {
  opts = opts || {};
  if (!text) return false;
  try {
    if (!window.speechSynthesis) { toast("🔇 النطق غير متاح على هذا الجهاز"); return false; }
    const want = String(lang || getAccent() || "en-US");
    /* زر النطق المضغوط قبل لحظات (يسجّله مستمع الالتقاط أدناه) — لإظهار
       حالة «يُشغَّل الآن» عليه. يُقبل فقط إن كان زر نطق (🔊) ونُقر حديثاً. */
    let btn = null;
    try {
      const b = window.__eaTtsClickedBtn, at = window.__eaTtsClickedAt || 0;
      if (b && Date.now() - at < 1000 && ((b.classList && b.classList.contains("speak-btn")) || (b.textContent || "").includes("🔊"))) btn = b;
    } catch {}
    window.__eaTtsClickedBtn = null;
    /* إعادة النقر على نفس السطر أثناء نطقه = إيقافه. */
    if (btn && window.__eaTtsPlayingBtn === btn && btn.classList.contains("playing")) {
      try { speechSynthesis.cancel(); } catch {}
      try { btn.classList.remove("playing"); } catch {}
      window.__eaTtsPlayingBtn = null;
      window.__eaTtsSeq = (window.__eaTtsSeq || 0) + 1; /* أبطل أي نطق مجدول */
      return false;
    }
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = want;
    u.rate = opts.rate || 0.85;
    try {
      const vs = speechSynthesis.getVoices() || [];
      const v = (opts.voiceName && vs.find((x) => x.name === opts.voiceName))
        || vs.find((x) => (x.lang || "").toLowerCase() === want.toLowerCase())
        || vs.find((x) => (x.lang || "").toLowerCase().startsWith(want.slice(0, 2).toLowerCase()))
        || vs.find((x) => (x.lang || "").toLowerCase().startsWith("en"));
      if (v) u.voice = v;
    } catch {}
    window.__eaTtsSeq = (window.__eaTtsSeq || 0) + 1;
    const mySeq = window.__eaTtsSeq;
    window.__eaTtsStarted = false; /* حارس جديد لكل طلب نطق */
    let finished = false;
    function clearPlaying() {
      try { const p = window.__eaTtsPlayingBtn; if (p && p.isConnected) p.classList.remove("playing"); } catch {}
      try { if (btn && btn.isConnected) btn.classList.remove("playing"); } catch {}
      window.__eaTtsPlayingBtn = null;
    }
    function done() { if (finished) return; finished = true; clearPlaying(); try { if (opts.onend) opts.onend(); } catch {} }
    u.onstart = function () {
      try { window.__eaTtsStarted = true; } catch {}
      try { if (btn && btn.isConnected) { btn.classList.add("playing"); window.__eaTtsPlayingBtn = btn; } } catch {}
    };
    u.onend = function () { done(); };
    u.onerror = function (ev) {
      const why = (ev && ev.error) || "";
      /* إيقاف مقصود (إلغاء/رفض/مقاطعة) — لا نكمل السلسلة ولا ننبّه. */
      if (why === "not-allowed" || why === "canceled" || why === "interrupted") { finished = true; clearPlaying(); return; }
      done();
      toast("🔇 تعذّر تشغيل الصوت — تأكد أن صوتاً إنجليزياً مثبّتاً على جهازك (Google Text-to-Speech من متجر Play) وأن صوت الهاتف مرفوع");
    };
    /* أوقف أي نطق جارٍ، ثم انطق بعد فاصل قصير: cancel() ثم speak() في
       نفس المهمة يُسقط الجملة في Chrome على أندرويد. الفاصل 120ms مع
       الرقم التسلسلي يضمن أن آخر طلب فقط هو الذي يُنطق. */
    try { speechSynthesis.cancel(); } catch {}
    clearPlaying();
    setTimeout(() => {
      try {
        if (mySeq !== window.__eaTtsSeq) return; /* طلب أحدث أبطل هذا الطلب */
        if (window.speechSynthesis) { try { speechSynthesis.resume(); } catch {} }
        speechSynthesis.speak(u);
      } catch {}
    }, 120);
    /* حارس: إن لم يبدأ النطق إطلاقاً خلال ثانيتين (بلا خطأ وبلا صوت) أخبر المستخدم مرة واحدة */
    setTimeout(() => {
      try {
        if (mySeq !== window.__eaTtsSeq) return;
        if (!window.__eaTtsStarted && !speechSynthesis.speaking && !speechSynthesis.pending) {
          clearPlaying();
          if (!window.__eaTtsWarned) { window.__eaTtsWarned = true; toast("🔇 لم يصدر صوت — جرّب رفع صوت الهاتف، أو ثبّت صوتاً إنجليزياً (Google Text-to-Speech)"); }
        }
      } catch {}
    }, 2000);
    return true;
  } catch (e) { toast("🔊 النطق غير متاح في هذا المتصفح"); return false; }
}
/* تسخين أصوات TTS مبكراً — في أندرويد تكون القائمة فارغة حتى حدث voiceschanged */
try {
  if (window.speechSynthesis) {
    speechSynthesis.getVoices();
    speechSynthesis.addEventListener("voiceschanged", () => { try { speechSynthesis.getVoices(); } catch {} });
  }
} catch {}

/* ---------- الأصوات التفاعلية: WebAudio فقط، بلا ملفات خارجية ---------- */
let audioCtx = null;
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch {}
}
/* فك قفل الصوت عند أول لمسة — بدونه يبقى AudioContext موقوفاً (suspended)
   على أندرويد فتُجدول النغمات ولا تُسمع أبداً. */
try {
  ["pointerdown", "touchstart", "click"].forEach((ev) => document.addEventListener(ev, unlockAudio, { passive: true }));
} catch {}
/* تتبّع زر النطق المضغوط لإظهار حالة «يُشغَّل الآن» عليه (إصلاح 2026-12-07):
   المستمع يعمل في طور الالتقاط فيسجّل الزر قبل تنفيذ onclick، ويسخّن
   قائمة الأصوات عند كل لمسة (في أندرويد تكون فارغة حتى تُطلب). */
try {
  document.addEventListener("click", function (ev) {
    try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch {}
    try {
      const b = ev.target && ev.target.closest ? ev.target.closest("button") : null;
      if (b) { window.__eaTtsClickedBtn = b; window.__eaTtsClickedAt = Date.now(); }
    } catch {}
  }, true);
} catch {}
function soundOn() { try { return localStorage.getItem("ea_sound") !== "0"; } catch { return true; } }
function setSoundOn(v) { try { localStorage.setItem("ea_sound", v ? "1" : "0"); } catch {} }
function tone(freq, start, dur, type, vol) {
  try {
    unlockAudio();
    let done = false;
    const play = () => {
      if (done) return; done = true;
      try {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = type || "sine"; o.frequency.value = freq;
        g.gain.setValueAtTime(vol || 0.1, audioCtx.currentTime + start);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + start + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(audioCtx.currentTime + start); o.stop(audioCtx.currentTime + start + dur + 0.05);
      } catch {}
    };
    if (audioCtx.state === "suspended") {
      /* resume() غير متزامن — لا نُجدول قبل أن يعمل فعلاً، مع مهلة احتياطية */
      try { audioCtx.resume().then(play).catch(play); } catch { play(); }
      setTimeout(play, 300);
    } else play();
  } catch {}
}
function playSound(kind) {
  if (!soundOn()) return;
  try {
    if (kind === "correct") { tone(660, 0, 0.12, "sine", 0.12); tone(880, 0.1, 0.18, "sine", 0.12); }
    else if (kind === "wrong") { tone(220, 0, 0.2, "sawtooth", 0.05); tone(160, 0.12, 0.25, "sawtooth", 0.05); }
    else if (kind === "click") { tone(520, 0, 0.06, "sine", 0.06); }
    else if (kind === "levelup") { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, "triangle", 0.12)); }
    else if (kind === "celebrate") { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.2, "triangle", 0.11)); }
    else if (kind === "cheer") { tone(784, 0, 0.12, "sine", 0.1); tone(988, 0.1, 0.16, "sine", 0.1); }
  } catch {}
}
let toastTimer = null;
function toast(msg, ms = 3200) { const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add("hidden"), ms); }
function logoHTML(cls = "") { const tpl = document.getElementById("logo-svg"); return tpl ? tpl.innerHTML.replace("<svg", `<svg class="${cls}"`) : "🏆"; }
document.getElementById("headerLogo").innerHTML = logoHTML();
document.getElementById("headerName").textContent = APP_CONFIG.APP_NAME_EN;
document.getElementById("headerTag").textContent = APP_CONFIG.APP_NAME_AR + " • " + APP_CONFIG.APP_TAGLINE;

/* ---------- Supabase ---------- */
let sb = null;
if (IS_SUPABASE_CONFIGURED && window.supabase) {
  try { sb = window.supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY); } catch (e) { sb = null; }
}
const DEMO = !sb;
const LS_USERS = "ea_demo_users", LS_SESSION = "ea_demo_session", LS_ACT = "ea_demo_activity", LS_CH = "ea_demo_challenges", LS_FRIENDS = "ea_demo_friends";
function demoUsers() { try { return JSON.parse(localStorage.getItem(LS_USERS) || "[]"); } catch { return []; } }
function saveDemoUsers(u) { localStorage.setItem(LS_USERS, JSON.stringify(u)); }
function demoActivity() { try { return JSON.parse(localStorage.getItem(LS_ACT) || "[]"); } catch { return []; } }
function saveDemoActivity(a) { localStorage.setItem(LS_ACT, JSON.stringify(a.slice(0, 60))); }

/* ---------- الحالة ---------- */
let me = null;            // الملف الحالي
let nav = "home";
let lessonState = null;   // {lesson, step, qi, correct, total, answers}
let gameState = null;

function xpLevel(xp) { let cur = XP_LEVELS[0]; for (const l of XP_LEVELS) if (xp >= l.xp) cur = l; return cur; }
function levelOf(id) { return LEVELS.find((l) => l.id === id) || LEVELS[0]; }
function lessonById(id) { return allLessons().find((l) => l.id === id); }
function doneLessons() { return me?.lessons_completed || []; }
function progressPct() { return Math.round((doneLessons().length / totalLessons()) * 100); }
function totalLessons() { return ALL_LESSONS.length + customLessons.length; }
function allLessons() { return [...ALL_LESSONS, ...customLessons]; }
function computerPct() { const d = doneLessons().filter((x) => x.startsWith("c")).length; return Math.round((d / 4) * 100); }
function engineeringPct() { const d = doneLessons().filter((x) => x.startsWith("g")).length; return Math.round((d / 4) * 100); }
function levelPathPct(levelId) { const ls = LESSONS.filter((l) => l.level === levelId); const d = ls.filter((l) => doneLessons().includes(l.id)).length; return Math.round((d / ls.length) * 100); }

/* ---------- النشاط (إشعارات داخل التطبيق) ---------- */
// كل بداية درس / إكمال تحدي / فوز بلعبة يُسجَّل هنا، فيظهر في لوحة النشاط
// للأدمن ولباقي الأصدقاء — فيعرف أواب من يتعلم الآن.
async function logActivity(kind, text) {
  if (!me) return;
  const item = { user_id: me.id, username: me.username, kind, text, created_at: new Date().toISOString() };
  if (DEMO) { const a = demoActivity(); a.unshift(item); saveDemoActivity(a); return; }
  try { await sb.from("activity").insert(item); } catch (e) { /* لا نوقف التعلم لو فشل التسجيل */ }
}
/* ---------- الأصدقاء فقط: لا أسماء ولا نقاط تظهر إلا للأصدقاء المقبولين ---------- */
// معرّف الصداقة: أول 8 أحرف من الـ UUID (للأسماء التجريبية demo-... نحذف البادئة أولاً)
function friendCode(id) { const clean = String(id || "").replace(/^demo-/, ""); return clean.slice(0, 8); }
function demoFriends() { try { return JSON.parse(localStorage.getItem(LS_FRIENDS) || "[]"); } catch { return []; } }
function saveDemoFriends(f) { localStorage.setItem(LS_FRIENDS, JSON.stringify(f)); }
// ترجع { accepted: [ملفات الأصدقاء], incoming: [{row, from}], outgoing: [{row, to}] }
async function loadFriends() {
  if (!me) return { accepted: [], incoming: [], outgoing: [] };
  if (DEMO) {
    const users = demoUsers();
    const rows = demoFriends().filter((r) => r.user_id === me.id || r.friend_id === me.id);
    const accepted = [], incoming = [], outgoing = [];
    for (const r of rows) {
      const otherId = r.user_id === me.id ? r.friend_id : r.user_id;
      const other = users.find((u) => u.id === otherId);
      if (!other) continue;
      if (r.status === "accepted") accepted.push(other);
      else if (r.status === "pending" && r.friend_id === me.id) incoming.push({ row: r, from: other });
      else if (r.status === "pending") outgoing.push({ row: r, to: other });
    }
    return { accepted, incoming, outgoing };
  }
  try {
    const { data: rows } = await sb.from("friends").select("*").or(`user_id.eq.${me.id},friend_id.eq.${me.id}`);
    if (!rows?.length) return { accepted: [], incoming: [], outgoing: [] };
    const ids = [...new Set(rows.map((r) => (r.user_id === me.id ? r.friend_id : r.user_id)))];
    const { data: profs } = await sb.from("profiles").select("*").in("id", ids);
    const byId = Object.fromEntries((profs || []).map((p) => [p.id, p]));
    const accepted = [], incoming = [], outgoing = [];
    for (const r of rows) {
      const otherId = r.user_id === me.id ? r.friend_id : r.user_id;
      const other = byId[otherId]; if (!other) continue;
      if (r.status === "accepted") accepted.push(other);
      else if (r.status === "pending" && r.friend_id === me.id) incoming.push({ row: r, from: other });
      else if (r.status === "pending") outgoing.push({ row: r, to: other });
    }
    return { accepted, incoming, outgoing };
  } catch { return { accepted: [], incoming: [], outgoing: [] }; }
}
async function loadFriendIds() { const f = await loadFriends(); return new Set(f.accepted.map((u) => u.id)); }
async function sendFriendRequest(codeOrId) {
  const input = (codeOrId || "").trim();
  if (!input) return toast("✏️ الصق معرّف صديقك أولاً");
  if (input === me.id || input === friendCode(me.id)) return toast("😄 هذا معرّفك أنت!");
  let friendId = input;
  if (DEMO) {
    const u = demoUsers().find((x) => x.id === input || friendCode(x.id) === input);
    if (!u) return toast("⚠️ لم نجد مستخدماً بهذا المعرّف");
    friendId = u.id;
    const rows = demoFriends();
    if (rows.some((r) => ((r.user_id === me.id && r.friend_id === friendId) || (r.user_id === friendId && r.friend_id === me.id)) && r.status !== "rejected")) return toast("📩 طلب صداقة موجود بالفعل مع هذا الشخص");
    rows.push({ id: "fr-" + Date.now(), user_id: me.id, friend_id: friendId, status: "pending", created_at: new Date().toISOString() });
    saveDemoFriends(rows); toast(`📩 تم إرسال طلب الصداقة إلى ${u.username} — بعد قبوله يرى كل منكما نقاط الآخر`); renderSettings(); return;
  }
  // Supabase: المعرّف الكامل (UUID) يُستخدم مباشرة بلا قراءة ملفات الغير.
  // الكود القصير (8 أحرف) نحاول حله، ولو لم يُحل نطلب المعرّف الكامل.
  if (input.length < 30) {
    try {
      const { data } = await sb.from("profiles").select("id, username").ilike("id", input + "%").limit(1);
      if (!data?.length) return toast("⚠️ لم نجد مستخدماً بهذا الكود — الصق المعرّف الكامل (36 حرفاً) من إعدادات صديقك");
      friendId = data[0].id;
    } catch { return toast("⚠️ لم نجد مستخدماً بهذا الكود — الصق المعرّف الكامل (36 حرفاً) من إعدادات صديقك"); }
  }
  const { error } = await sb.from("friends").insert({ user_id: me.id, friend_id: friendId, status: "pending" });
  if (error) return toast("⚠️ " + (error.code === "23505" ? "طلب صداقة موجود بالفعل مع هذا الشخص" : error.message));
  toast("📩 تم إرسال طلب الصداقة — بعد قبوله يرى كل منكما نقاط الآخر");
  renderSettings();
}
async function acceptFriend(rowId) {
  if (DEMO) { const rows = demoFriends().map((r) => (r.id === rowId ? { ...r, status: "accepted" } : r)); saveDemoFriends(rows); }
  else { try { await sb.from("friends").update({ status: "accepted" }).eq("id", rowId); } catch {} }
  await logActivity("approve", "أضاف صديقاً جديداً 🤝");
  toast("🤝 تم قبول الصداقة! الآن يرى كل منكما نقاط الآخر"); renderSettings();
}
async function rejectFriend(rowId) {
  if (DEMO) { const rows = demoFriends().map((r) => (r.id === rowId ? { ...r, status: "rejected" } : r)); saveDemoFriends(rows); }
  else { try { await sb.from("friends").update({ status: "rejected" }).eq("id", rowId); } catch {} }
  toast("تم رفض طلب الصداقة"); renderSettings();
}
async function removeFriend(otherId) {
  if (DEMO) { saveDemoFriends(demoFriends().filter((r) => !((r.user_id === me.id && r.friend_id === otherId) || (r.user_id === otherId && r.friend_id === me.id)))); }
  else { try { await sb.from("friends").delete().or(`and(user_id.eq.${me.id},friend_id.eq.${otherId}),and(user_id.eq.${otherId},friend_id.eq.${me.id})`); } catch {} }
  toast("تم حذف الصديق — لن يرى نقاطك بعد الآن"); renderSettings();
}
function copyMyId() {
  const id = me.id;
  const done = () => toast("📋 تم نسخ معرّفك — أرسله لصديقك ليضيفك");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(id).then(done, () => toast("معرّفك: " + id));
  else toast("معرّفك: " + id);
}
async function loadActivity(limit = 15, adminScope = false) {
  if (DEMO) {
    const a = demoActivity();
    if (adminScope && me?.is_admin) return a.slice(0, limit);
    const ids = await loadFriendIds(); ids.add(me.id);
    return a.filter((f) => ids.has(f.user_id)).slice(0, limit);
  }
  try { const { data } = await sb.from("activity").select("*").order("created_at", { ascending: false }).limit(50); const all = data || [];
    if (adminScope && me?.is_admin) return all.slice(0, limit);
    const ids = await loadFriendIds(); ids.add(me.id);
    return all.filter((f) => ids.has(f.user_id)).slice(0, limit);
  } catch { return []; }
}
const KIND_ICON = { lesson_start: "📖", lesson_done: "✅", daily: "🎯", game: "🎮", challenge: "⚔️", badge: "🏅", streak: "🔥", join: "👋", approve: "✔️", cheer: "👏" };
function timeAgo(iso) { const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000); if (m < 1) return "الآن"; if (m < 60) return "قبل " + m + " دقيقة"; const h = Math.floor(m / 60); if (h < 24) return "قبل " + h + " ساعة"; return "قبل " + Math.floor(h / 24) + " يوم"; }
function isLive(iso) { return Date.now() - new Date(iso).getTime() < 10 * 60 * 1000; }

/* ---------- XP + سلسلة + أوسمة ---------- */
function xpTodayKey() { return "ea_xp_today_" + todayStr(); }
function addXpToday(n) { const k = xpTodayKey(); localStorage.setItem(k, String((parseInt(localStorage.getItem(k) || "0", 10) || 0) + n)); }
function xpToday() { return parseInt(localStorage.getItem(xpTodayKey()) || "0", 10) || 0; }

async function persistMe() {
  if (DEMO) { const users = demoUsers().map((u) => (u.id === me.id ? me : u)); saveDemoUsers(users); return true; }
  try {
    await sb.from("profiles").update({ username: me.username, xp: me.xp, streak: me.streak, last_active_date: me.last_active_date, lessons_completed: me.lessons_completed, badges: me.badges, level: me.level, daily_done_count: me.daily_done_count, speed_wins: me.speed_wins || 0, daily_done_date: me.daily_done_date || null, words_learned: me.words_learned || 0, exams_done: me.exams_done || 0, league_wins: me.league_wins || 0 }).eq("id", me.id);
    return true;
  } catch (e) { return false; }
}
function touchStreak() {
  const t = todayStr();
  if (me.last_active_date === t) return;
  me.streak = me.last_active_date === yesterdayStr() ? (me.streak || 0) + 1 : 1;
  me.last_active_date = t;
  if (me.streak === 3 || me.streak === 7) logActivity("streak", `حافظ على سلسلة ${me.streak} أيام متتالية! 🔥`);
}
async function awardXp(n, reason) {
  if (!me) return;
  touchStreak();
  const before = xpLevel(me.xp);
  me.xp = (me.xp || 0) + n;
  addXpToday(n);
  const after = xpLevel(me.xp);
  await persistMe();
  if (after.xp !== before.xp) { playSound("levelup"); toast(`🎉 مستوى جديد: ${after.icon} ${after.name}!`); logActivity("badge", `وصل إلى مستوى اللاعب «${after.name}»`); }
  checkBadges();
  renderHeader();
}
async function checkBadges() {
  if (!me) return;
  me.badges = me.badges || [];
  let unlocked = [];
  for (const b of BADGES) {
    if (!me.badges.includes(b.id)) { try { if (b.check(me)) { me.badges.push(b.id); unlocked.push(b); } } catch {} }
  }
  if (unlocked.length) {
    await persistMe();
    try { const dates = JSON.parse(localStorage.getItem("ea_badge_dates_" + me.id) || "{}"); unlocked.forEach((b) => { dates[b.id] = todayStr(); }); localStorage.setItem("ea_badge_dates_" + me.id, JSON.stringify(dates)); } catch {}
    unlocked.forEach((b) => toast(`🏅 وسام جديد: ${b.icon} ${b.name} — ${b.desc}`)); logActivity("badge", `حصل على وسام «${unlocked[0].name}» ${unlocked[0].icon}`);
  }
}


/* ================= الدفعة الثانية: ترحيب + كلمات صعبة ومحفوظة + تقرير أسبوعي + شهادات + استئناف + تواصل + مشاركة + بدون نت + تذكير سلسلة + تحدي أسبوعي + جمل يومية + امتحان + هدف يومي + نطق الجمل + تحدي سرعة + قفل + تركيز + ملخص درس ================= */
/* كلها خفيفة على النت الضعيف (نص فقط، بلا صور أو ملفات خارجية) وخاصة بالهاتف فقط حيث يلزم — لا بيانات جديدة تُرسل للسيرفر ولا تظهر لغير الأصدقاء. */

const APP_LINK = "https://awabm265-stack.github.io/english-for-engineers/";

/* ---------- احتفال: قصاصات ملوّنة CSS فقط، بلا صوت وبلا صور ---------- */
function celebrate() {
  playSound("celebrate");
  try {
    const old = document.getElementById("confettiBox"); if (old) old.remove();
    const box = document.createElement("div"); box.id = "confettiBox"; box.className = "confetti-box";
    const colors = ["#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ef4444", "#06b6d4"];
    for (let i = 0; i < 30; i++) {
      const s = document.createElement("span");
      s.style.left = Math.floor(Math.random() * 100) + "%";
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      s.style.animationDuration = (2.2 + Math.random() * 1.6).toFixed(2) + "s";
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(() => { const b = document.getElementById("confettiBox"); if (b) b.remove(); }, 4200);
  } catch {}
}

/* ---------- الترحيب الأول: 3 خطوات، مرة واحدة لكل جهاز ---------- */
const ONB_STEPS = [
  { icon: "🎮", title: "تعلّم باللعب", text: "دروس قصيرة وألعاب ونقاط — تتعلم الإنجليزية وأنت تلعب." },
  { icon: "🎯", title: "تحدي يومي", text: "كل يوم 50 كلمة جديدة وتحدي قصير — أكمله لتحافظ على سلسلتك." },
  { icon: "🔒", title: "أصدقاء فقط", text: "اسمك ونقاطك لا يظهرون إلا لأصدقائك المقبولين." },
];
let onbStep = 0;
function renderOnboarding() {
  const s = ONB_STEPS[onbStep];
  view.innerHTML = `<div class="card center"><div class="hero-logo">${logoHTML()}</div>
  <div class="big">${s.icon}</div><h2>${s.title}</h2><p class="muted">${s.text}</p>
  <p class="muted">خطوة ${onbStep + 1} من 3</p>
  <div class="onb-dots">${ONB_STEPS.map((_, i) => `<span class="${i === onbStep ? "on" : ""}">●</span>`).join(" ")}</div>
  ${onbStep < 2 ? `<button class="btn green" onclick="onbNext()">التالي ←</button>` : `<button class="btn green" onclick="onbFinish()">ابدأ التعلم 🚀</button>`}
  <button class="btn ghost" onclick="onbFinish()">تخطي</button></div>`;
}
function onbNext() { onbStep++; renderOnboarding(); }
function onbFinish() { try { localStorage.setItem("ea_onboarded", "1"); } catch {} startApp(); }

/* ---------- قفل التطبيق: رقم سري 4 أرقام، على الهاتف فقط، اختياري ومغلق افتراضياً ---------- */
function pinKey() { return "ea_pin"; }
function getPin() { try { return localStorage.getItem(pinKey()) || ""; } catch { return ""; } }
function renderLockScreen() {
  view.innerHTML = `<div class="card center"><div class="big">🔒</div><h2>التطبيق مقفل</h2><p class="muted">أدخل الرقم السري (4 أرقام) لفتح التطبيق.</p>
  <input id="pinUnlock" type="password" inputmode="numeric" maxlength="4" placeholder="••••" dir="ltr" style="text-align:center;font-size:24px;letter-spacing:8px">
  <button class="btn green" onclick="unlockApp()">فتح 🔓</button>
  <p class="muted">نسيت الرقم؟ لن تستطيع فتح التطبيق إلا بحذف بيانات الموقع من إعدادات المتصفح — احفظ رقمك جيداً.</p></div>`;
  const el = document.getElementById("pinUnlock"); if (el) el.focus();
}
function unlockApp() {
  const v = ($("#pinUnlock").value || "").trim();
  if (v.length === 4 && v === getPin()) { try { sessionStorage.setItem("ea_unlocked", "1"); } catch {} if (!localStorage.getItem("ea_onboarded")) renderOnboarding(); else startApp(); }
  else { toast("❌ الرقم غير صحيح — حاول مرة أخرى"); const el = $("#pinUnlock"); if (el) el.value = ""; }
}
function savePin() {
  const v = ($("#pinInput").value || "").trim();
  if (!/^\d{4}$/.test(v)) return toast("✏️ الرقم السري 4 أرقام بالظبط");
  try { localStorage.setItem(pinKey(), v); } catch {}
  toast("🔒 تم تفعيل قفل التطبيق — سيُطلب الرقم عند فتح التطبيق"); renderSettings();
}
function disablePin() {
  const v = ($("#pinInput").value || "").trim();
  if (!getPin()) return toast("القفل غير مفعّل أصلاً");
  if (v !== getPin()) return toast("❌ أدخل رقمك الحالي أولاً لإيقاف القفل");
  try { localStorage.removeItem(pinKey()); sessionStorage.removeItem("ea_unlocked"); } catch {}
  toast("🔓 تم إيقاف قفل التطبيق"); renderSettings();
}

/* ---------- بدون نت: حفظ الدروس على الهاتف + مؤشر + Service Worker ---------- */
function initOffline() {
  try { localStorage.setItem("ea_lessons_cache", JSON.stringify(ALL_LESSONS.map((l) => ({ id: l.id, titleAr: l.titleAr, titleEn: l.titleEn, lecture: l.lecture, grammar: l.grammar, vocab: l.vocab })))); } catch {}
  let pill = document.getElementById("offlinePill");
  if (!pill) { pill = document.createElement("div"); pill.id = "offlinePill"; pill.className = "offline-pill hidden"; pill.textContent = "📶 بدون نت — الدروس المحفوظة شغالة، الفيديو يحتاج نت"; document.body.appendChild(pill); }
  const upd = () => { pill.classList.toggle("hidden", navigator.onLine !== false); };
  window.addEventListener("online", upd); window.addEventListener("offline", upd); upd();
  if ("serviceWorker" in navigator) { try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch {} }
}

/* ---------- وضع التركيز: يخفي القلوب والنقاط أثناء الدرس (تستمر في الخلفية) ---------- */
function focusKey() { return "ea_focus"; }
function isFocus() { try { return localStorage.getItem(focusKey()) === "1"; } catch { return false; } }
function applyFocus() { try { document.body.classList.toggle("focus-mode", isFocus()); } catch {} }
function toggleFocus() { try { localStorage.setItem(focusKey(), isFocus() ? "0" : "1"); } catch {} applyFocus(); toast(isFocus() ? "🎯 وضع التركيز مفعّل — القلوب والنقاط مخفية أثناء الدرس" : "🎯 وضع التركيز متوقف"); if (lessonState) renderLesson(); }

/* ---------- أكمل من وين وقفت: آخر درس/مرحلة ---------- */
function lastKey() { return "ea_last_" + (me ? me.id : "anon"); }
function saveLast(type, id, title) { try { localStorage.setItem(lastKey(), JSON.stringify({ type, id, title })); } catch {} }
function getLast() { try { return JSON.parse(localStorage.getItem(lastKey()) || "null"); } catch { return null; } }
function continueHTML() {
  const last = getLast(); if (!last) return "";
  if (last.type === "lesson") { if (doneLessons().includes(last.id)) return ""; return `<button class="btn green" onclick="openLesson('${esc(last.id)}')">▶️ أكمل من وين وقفت: ${esc(last.title)}</button>`; }
  if (last.type === "stage") { const n = parseInt(last.id, 10); if (stageDone(n)) return ""; return `<button class="btn green" onclick="openStage(${n})">▶️ أكمل من وين وقفت: ${esc(last.title)}</button>`; }
  return "";
}

/* ---------- المراجعة الذكية (تكرار متباعد): الكلمة الغلط ترجع بعد يوم و3 أيام وأسبوع ---------- */
function srsKey() { return "ea_srs_" + (me ? me.id : "anon"); }
function getSrs() { try { return JSON.parse(localStorage.getItem(srsKey()) || "{}"); } catch { return {}; } }
function saveSrs(s) { try { localStorage.setItem(srsKey(), JSON.stringify(s)); } catch {} }
function srsDueList() {
  const s = getSrs(); const now = Date.now();
  return getHard().filter((w) => { const r = s[w.en]; return !r || (r.due || 0) <= now; });
}
function srsMark(en, ok) {
  const s = getSrs(); const cur = s[en] || { box: 1, due: 0 };
  const day = 24 * 60 * 60 * 1000;
  if (ok) { cur.box = Math.min(3, (cur.box || 1) + 1); cur.due = Date.now() + (cur.box === 1 ? day : cur.box === 2 ? 3 * day : 7 * day); }
  else { cur.box = 1; cur.due = Date.now() + day; }
  s[en] = cur; saveSrs(s);
}

/* ---------- الكلمات الصعبة: تُجمع من الأخطاء وتُراجع حتى تُحفظ ---------- */
function hardKey() { return "ea_hard_" + (me ? me.id : "anon"); }
function getHard() { try { return JSON.parse(localStorage.getItem(hardKey()) || "[]"); } catch { return []; } }
function saveHard(a) { try { localStorage.setItem(hardKey(), JSON.stringify(a.slice(0, 50))); } catch {} }
function addHardWord(w) {
  if (!w || !w.en) return;
  const list = getHard(); const ex = list.find((x) => x.en === w.en);
  if (ex) { ex.fails = (ex.fails || 1) + 1; } else list.push({ en: w.en, ar: w.ar, pron: w.pron || "", ex: w.ex || "", exAr: w.exAr || "", fails: 1 });
  saveHard(list);
  const s = getSrs(); if (!s[w.en]) { s[w.en] = { box: 1, due: Date.now() + 24 * 60 * 60 * 1000 }; saveSrs(s); }
}
function removeHard(en) { saveHard(getHard().filter((x) => x.en !== en)); }
function findWordForAnswer(lesson, answer) { if (!lesson?.vocab) return null; return lesson.vocab.find((w) => w.ar === answer || w.en === answer) || null; }
function renderHardWords() {
  const list = getHard(); const due = srsDueList();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📕 كلماتي الصعبة (${list.length})</h2>
  <p class="muted">الكلمات التي أخطأت فيها تتجمع هنا وتُراجع بنظام التكرار المتباعد: الكلمة ترجع بعد يوم، ثم 3 أيام، ثم أسبوع — حتى تحفظها نهائياً.</p>
  ${due.length ? `<div class="banner warn">⏰ <b>مراجعة اليوم: ${due.length} كلمة</b> حان وقت مراجعتها — ابدأ بها أولاً!</div><button class="btn" onclick="startHardQuiz(true)">🔁 ابدأ مراجعة اليوم (${due.length})</button>` : `<p class="muted">✅ لا كلمات مستحقة للمراجعة اليوم — أحسنت!</p>`}
  ${list.length ? `<button class="btn green" onclick="startHardQuiz()">🔁 ابدأ مراجعة الكلمات الصعبة</button>
  <div class="vocab">${list.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • أخطأت فيها ${w.fails || 1} مرة</small></div><div class="rec-btns"><button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊</button><button class="rec-btn" title="اسمع الجملة" onclick="speak('${esc(w.ex)}')">🗣️</button><button class="rec-btn" title="حذف من القائمة" onclick="removeHard('${esc(w.en)}');renderHardWords()">✕</button></div></div>`).join("")}</div>` : `<p class="muted">لا كلمات صعبة بعد — أحسنت! عندما تخطئ في تمرين ستظهر الكلمة هنا.</p>`}</div>`;
}
let hardQuiz = null;
function startHardQuiz(dueOnly) {
  const list = dueOnly ? srsDueList() : getHard(); if (!list.length) return toast("لا كلمات صعبة للمراجعة");
  const rand = rng(Date.now() % 100000);
  hardQuiz = { words: shuffle(list, rand).slice(0, 10), qi: 0, correct: 0, dueOnly: !!dueOnly };
  renderHardQuiz();
}
function renderHardQuiz() {
  const q = hardQuiz.words[hardQuiz.qi];
  if (!q) {
    view.innerHTML = `<div class="card center"><div class="big">📕🎉</div><h2>انتهت المراجعة!</h2><p>أجبت صحيحاً على <b>${hardQuiz.correct}/${hardQuiz.words.length}</b> — الكلمات الصحيحة خرجت من قائمة الصعبة.</p><p class="muted">متبقٍ في القائمة: <b>${getHard().length}</b> كلمة</p><button class="btn green" onclick="setNav('hard')">رجوع لكلماتي الصعبة</button><button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    return;
  }
  const pool = getHard().length > 3 ? getHard() : poolVocab();
  const distract = shuffle(pool.filter((x) => x.en !== q.en), rng(Date.now() % 100000 + hardQuiz.qi)).slice(0, 3).map((x) => x.ar);
  const options = shuffle([q.ar, ...distract], rng(Date.now() % 100000 + hardQuiz.qi + 5));
  view.innerHTML = `<div class="card"><p class="muted">مراجعة ${hardQuiz.qi + 1} من ${hardQuiz.words.length} • صحيح: ${hardQuiz.correct}</p>
  <div class="progress"><i style="width:${Math.round((hardQuiz.qi / hardQuiz.words.length) * 100)}%"></i></div>
  <p class="quiz-q">ما معنى كلمة <b>${esc(q.en)}</b>؟</p>
  <div id="opts">${options.map((o) => `<button class="opt" onclick="answerHard(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function answerHard(btn, chosen) {
  const q = hardQuiz.words[hardQuiz.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.ar) b.classList.add("correct"); });
  if (chosen === q.ar) { hardQuiz.correct++; btn.classList.add("correct"); $("#quizFeed").textContent = "✅ صحيح! خرجت الكلمة من قائمة الصعبة"; srsMark(q.en, true); removeHard(q.en); }
  else { btn.classList.add("wrong"); $("#quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.ar} — ستبقى في القائمة للمراجعة`; srsMark(q.en, false); }
  setTimeout(() => { hardQuiz.qi++; renderHardQuiz(); }, 1000);
}

/* ---------- كلماتي المحفوظة: نجمة ⭐ بجانب أي كلمة ---------- */
function favKey() { return "ea_fav_" + (me ? me.id : "anon"); }
function getFavs() { try { return JSON.parse(localStorage.getItem(favKey()) || "[]"); } catch { return []; } }
function saveFavs(a) { try { localStorage.setItem(favKey(), JSON.stringify(a.slice(0, 100))); } catch {} }
function isFav(en) { return getFavs().some((x) => x.en === en); }
function findWord(en) {
  const all = [...allLessons().flatMap((l) => l.vocab), ...DAILY_WORDS, ...COMPUTER_DAILY_WORDS, ...ENGINEERING_DAILY_WORDS];
  return all.find((w) => w.en === en) || null;
}
function favBtnHTML(w) { return `<button class="fav-btn ${isFav(w.en) ? "on" : ""}" title="حفظ الكلمة" onclick="toggleFav('${esc(w.en)}',this)">${isFav(w.en) ? "⭐" : "☆"}</button>`; }
function toggleFav(en, btn) {
  const list = getFavs();
  if (list.some((x) => x.en === en)) { saveFavs(list.filter((x) => x.en !== en)); if (btn) { btn.textContent = "☆"; btn.classList.remove("on"); } toast("☆ أُزيلت من كلماتك المحفوظة"); }
  else { const w = findWord(en); if (!w) return toast("لم أجد الكلمة"); list.push({ en: w.en, ar: w.ar, pron: w.pron || "", ex: w.ex || "", exAr: w.exAr || "" }); saveFavs(list); if (btn) { btn.textContent = "⭐"; btn.classList.add("on"); } toast("⭐ حُفظت في «كلماتي المحفوظة»"); }
}
function renderFavs() {
  const list = getFavs();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>⭐ كلماتي المحفوظة (${list.length})</h2>
  <p class="muted">اضغط ⭐ بجانب أي كلمة في الدروس لتظهر هنا وتراجعها في أي وقت — محفوظة على هاتفك فقط.</p>
  ${list.length ? `<div class="vocab">${list.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div>${recButtonsHTML(w)}</div>`).join("")}</div>` : `<p class="muted">لا كلمات محفوظة بعد — اضغط ⭐ بجانب أي كلمة في الدروس.</p>`}</div>`;
  refreshRecButtons();
}

/* ---------- سجل الأسبوع + التقرير الأسبوعي (من الاثنين إلى اليوم) ---------- */
function weekLogKey() { return "ea_weeklog_" + (me ? me.id : "anon"); }
function getWeekLog() { try { return JSON.parse(localStorage.getItem(weekLogKey()) || "[]"); } catch { return []; } }
function logWeek(kind, xp, words) { try { const l = getWeekLog(); l.push({ kind, date: todayStr(), xp, words }); localStorage.setItem(weekLogKey(), JSON.stringify(l.slice(-200))); } catch {} }
function weekStartStr() { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d.toISOString().slice(0, 10); }
function xpThisWeek() { let sum = 0; const start = new Date(weekStartStr()); for (let i = 0; i < 7; i++) { const d = new Date(start); d.setDate(d.getDate() + i); sum += parseInt(localStorage.getItem("ea_xp_today_" + d.toISOString().slice(0, 10)) || "0", 10) || 0; } return sum; }
function weeklyReportHTML() {
  const start = weekStartStr();
  const entries = getWeekLog().filter((e) => e.date >= start);
  const lessons = entries.filter((e) => e.kind === "lesson").length;
  const stages = entries.filter((e) => e.kind === "stage").length;
  const words = entries.reduce((a, e) => a + (e.words || 0), 0);
  return `<div class="card"><h3>📅 تقرير هذا الأسبوع</h3>
  <p class="muted">من الاثنين ${esc(start)} إلى اليوم — من بيانات هذا الهاتف.</p>
  <div class="stats"><div class="stat"><b>${lessons}</b><span>دروس</span></div><div class="stat"><b>${stages}</b><span>مراحل</span></div><div class="stat"><b>${words}</b><span>كلمات</span></div><div class="stat"><b>${xpThisWeek()}</b><span>نقاط XP</span></div></div>
  <p class="muted">🔥 سلسلتك الحالية: <b>${me.streak || 0} يوم</b>${entries.length ? "" : `<br>لا توجد بيانات مسجلة لهذا الأسبوع بعد — أكمل درساً أو مرحلة وستظهر هنا. إجمالي دروسك: <b>${doneLessons().length}/${totalLessons()}</b>.`}</p></div>`;
}

/* ---------- شهادات إكمال المستوى ---------- */
function certKey() { return "ea_certs_" + (me ? me.id : "anon"); }
function getCerts() { try { return JSON.parse(localStorage.getItem(certKey()) || "[]"); } catch { return []; } }
function saveCerts(a) { try { localStorage.setItem(certKey(), JSON.stringify(a)); } catch {} }
function grantCertificateIfLevelDone(lesson) {
  const lvlLessons = LESSONS.filter((x) => x.level === lesson.level);
  if (!lvlLessons.length || !lvlLessons.every((x) => doneLessons().includes(x.id))) return null;
  const certs = getCerts();
  if (certs.some((c) => c.levelId === lesson.level)) return null;
  const cert = { levelId: lesson.level, levelName: levelOf(lesson.level).nameAr, levelCode: levelOf(lesson.level).code, date: todayStr() };
  certs.push(cert); saveCerts(certs); return cert;
}
function ensureCertificates() {
  const certs = getCerts(); let changed = false;
  for (const lv of LEVELS) {
    const ls = LESSONS.filter((x) => x.level === lv.id);
    if (ls.length && ls.every((x) => doneLessons().includes(x.id)) && !certs.some((c) => c.levelId === lv.id)) { certs.push({ levelId: lv.id, levelName: lv.nameAr, levelCode: lv.code, date: todayStr() }); changed = true; }
  }
  if (changed) saveCerts(certs);
}
function renderCertificate(levelId) {
  const c = getCerts().find((x) => x.levelId === levelId); if (!c) return toast("لا توجد شهادة لهذا المستوى بعد");
  view.innerHTML = `<div class="card center"><button class="btn ghost small" onclick="goProfile()">← رجوع للملف</button>
  <div class="cert"><div class="cert-inner"><div class="big">🎓</div><h2>شهادة إكمال مستوى</h2>
  <p class="muted">تشهد «ENGLISH PRIME» بأن</p><h2 style="color:var(--accent)">${esc(me.username)}</h2>
  <p>أكمل مستوى <b>${esc(c.levelName)}</b> (${esc(c.levelCode)}) بنجاح — 4 دروس كاملة</p>
  <p class="muted">📅 التاريخ: ${esc(c.date)} • ENGLISH PRIME — Global Mastery</p></div></div>
  <button class="btn blue" onclick="shareCertificate('${esc(c.levelId)}')">📣 مشاركة الشهادة</button>
  <button class="btn ghost" onclick="goProfile()">رجوع للملف</button></div>`;
}
function shareCertificate(levelId) {
  const c = getCerts().find((x) => x.levelId === levelId); if (!c) return;
  const text = `🎓 شهادة إكمال مستوى — أكملت مستوى «${c.levelName}» (${c.levelCode}) في تطبيق «ENGLISH PRIME» بتاريخ ${c.date}! تعلّم معنا: ${APP_LINK}`;
  if (navigator.share) { navigator.share({ title: "شهادتي — ENGLISH PRIME", text }).catch(() => {}); return; }
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast("📋 تم نسخ نص الشهادة — الصقه في واتساب"), () => toast(text));
  else window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
}

/* ---------- الهدف اليومي من النقاط ---------- */
function goalKey() { return "ea_goal_" + (me ? me.id : "anon"); }
function getDailyGoal() { try { return parseInt(localStorage.getItem(goalKey()) || "50", 10) || 50; } catch { return 50; } }
function saveDailyGoal() { const v = parseInt(($("#goalInput").value || "50"), 10); if (!v || v < 10 || v > 1000) return toast("✏️ الهدف بين 10 و 1000 نقطة"); try { localStorage.setItem(goalKey(), String(v)); } catch {} toast("🎯 هدفك اليومي: " + v + " نقطة"); renderSettings(); }
function dailyGoalHTML() {
  const g = getDailyGoal(), x = xpToday(), pct = Math.min(100, Math.round((x / g) * 100));
  return `<div class="card"><h3>🎯 هدفي اليوم: ${x}/${g} نقطة</h3><div class="progress"><i style="width:${pct}%"></i></div><p class="muted">${pct >= 100 ? "🎉 حققت هدف اليوم! أحسنت!" : "باقي " + (g - x) + " نقطة لتحقيق هدف اليوم — أكمل درساً أو العب لعبة."}</p></div>`;
}

/* ---------- مشاركة التطبيق + التواصل مع الأدمن ---------- */
function shareApp() {
  const text = `تعلّم الإنجليزية معي في «ENGLISH PRIME» — دروس قصيرة وألعاب وتحدي يومي ونقاط، حتى 10 أصدقاء: ${APP_LINK}`;
  if (navigator.share) { navigator.share({ title: "ENGLISH PRIME", text, url: APP_LINK }).catch(() => {}); return; }
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(APP_LINK).catch(() => {});
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  toast("📋 تم نسخ رابط التطبيق — وفتحت واتساب للمشاركة");
}
function contactAdmin() {
  const input = document.getElementById("adminMsg");
  const msg = (input?.value || "").trim() || `مرحباً أواب، أنا ${me.username} من تطبيق «ENGLISH PRIME». عندي سؤال/اقتراح:`;
  const done = () => toast("📋 تم نسخ رسالتك — الأدمن سيضيف رقم واتساب قريباً؛ الصق الرسالة له في واتساب مباشرة");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).then(done, () => toast("رسالتك: " + msg));
  else toast("رسالتك: " + msg);
}

/* ---------- تحدي الأسبوع بين الأصدقاء (من نشاط هذا الأسبوع، للأصدقاء فقط) ---------- */
const WEEK_POINTS = { lesson_done: 50, daily: 50, challenge: 50, game: 20, lesson_start: 0, badge: 0, streak: 0, approve: 0, join: 0 };
let weeklyChallengeCache = null;
async function weeklyChallenge() {
  const feed = await loadActivity(50);
  const start = weekStartStr();
  const pts = {};
  for (const f of feed) {
    if ((f.created_at || "").slice(0, 10) < start) continue;
    const w = WEEK_POINTS[f.kind] || 0; if (!w) continue;
    pts[f.user_id] = pts[f.user_id] || { user_id: f.user_id, username: f.username, points: 0 };
    pts[f.user_id].points += w;
  }
  return Object.values(pts).sort((a, b) => b.points - a.points);
}

/* ---------- تحدي السرعة: أفضل نتيجة ---------- */
function speedBestKey() { return "ea_speed_best_" + (me ? me.id : "anon"); }
function getSpeedBest() { try { return parseInt(localStorage.getItem(speedBestKey()) || "0", 10) || 0; } catch { return 0; } }
function saveSpeedBest(s) { try { localStorage.setItem(speedBestKey(), String(s)); } catch {} }

/* ---------- جمل من الحياة اليومية ---------- */
function renderSentences() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>💬 جمل من الحياة اليومية</h2><p class="muted">جمل عملية تستخدمها كل يوم — اضغط 🔊 لتسمع الجملة كاملة، ورددها بصوت عالٍ.</p>
  ${EVERYDAY_SETS.map((set) => `<h3 style="margin-top:14px">${esc(set.titleAr)} <span class="muted">— ${esc(set.titleEn)}</span></h3>${set.sentences.map((s) => `<div class="vocab-item"><div><b>${esc(s.en)}</b><span class="ar">${esc(s.ar)}</span></div><button class="speak-btn" title="اسمع الجملة" onclick="speak('${esc(s.en)}')">🔊</button></div>`).join("")}`).join("")}</div>`;
}

/* ---------- وضع «استماع فقط»: يقرأ الكلمات والجمل تلقائياً ---------- */
let listenState = null;
function listenItems() {
  const words = dailyWords(todayStr()).slice(0, 10).map((w) => ({ kind: "word", en: w.en, ar: w.ar }));
  const sents = EVERYDAY_SETS.flatMap((s) => s.sentences).slice(0, 5).map((s) => ({ kind: "sentence", en: s.en, ar: s.ar }));
  return [...words, ...sents];
}
function renderListen() {
  listenState = { items: listenItems(), i: 0, playing: false };
  view.innerHTML = `<div class="card center"><button class="btn ghost small" onclick="stopListen();setNav('home')">← رجوع</button>
  <h2>🎧 استماع فقط</h2><p class="muted">استمع للكلمات والجمل تلقائياً — للتعلم وأنت سايق أو ماشي. اضغط تشغيل وخلّي التطبيق يقرأ لك.</p>
  <div class="listen-big"><div class="en-sentence" id="listenEn">—</div><div class="muted" id="listenAr" style="font-size:16px;margin-top:8px">اضغط تشغيل للبدء</div><p class="muted" id="listenCount">0 / ${listenState.items.length}</p></div>
  <div class="listen-controls"><button class="btn" id="listenPlayBtn" onclick="toggleListen()">▶️ تشغيل</button><button class="btn navy" onclick="listenNext()">التالي ⏭️</button></div>
  <button class="btn ghost" onclick="stopListen(); setNav('home')">إيقاف ورجوع</button></div>`;
}
function listenSpeakCurrent() {
  const it = listenState.items[listenState.i]; if (!it) return;
  const enEl = $("#listenEn"), arEl = $("#listenAr"), cEl = $("#listenCount");
  if (enEl) enEl.textContent = it.en; if (arEl) arEl.textContent = it.ar; if (cEl) cEl.textContent = (listenState.i + 1) + " / " + listenState.items.length;
  const adv = () => { if (listenState && listenState.playing) setTimeout(() => { if (listenState && listenState.playing) { listenState.i = (listenState.i + 1) % listenState.items.length; listenSpeakCurrent(); } }, 900); };
  if (typeof speakSafe === "function") { speakSafe(it.en, getAccent(), { rate: 0.8, onend: adv }); return; }
  try {
    const u = new SpeechSynthesisUtterance(it.en); u.lang = getAccent(); u.rate = 0.8;
    u.onend = adv;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch {}
}
function toggleListen() {
  if (!listenState) return;
  listenState.playing = !listenState.playing;
  const b = $("#listenPlayBtn"); if (b) b.textContent = listenState.playing ? "⏸️ إيقاف مؤقت" : "▶️ تشغيل";
  if (listenState.playing) listenSpeakCurrent(); else try { speechSynthesis.cancel(); } catch {}
}
function listenNext() {
  if (!listenState) return;
  listenState.i = (listenState.i + 1) % listenState.items.length;
  if (listenState.playing) listenSpeakCurrent();
  else { const it = listenState.items[listenState.i]; const enEl = $("#listenEn"), arEl = $("#listenAr"), cEl = $("#listenCount"); if (enEl) enEl.textContent = it.en; if (arEl) arEl.textContent = it.ar; if (cEl) cEl.textContent = (listenState.i + 1) + " / " + listenState.items.length; }
}
function stopListen() { if (listenState) listenState.playing = false; try { speechSynthesis.cancel(); } catch {} }

/* ---------- القواعد: شرح قصير قبل التمارين ---------- */
function renderGrammar() {
  const topics = (typeof GRAMMAR_TOPICS !== "undefined" ? GRAMMAR_TOPICS : []);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📖 القواعد — خفيفة وعملية</h2><p class="muted">قاعدة قصيرة مع أمثلة — اقرأها قبل التمارين، فهي مفتاح الإجابات الصحيحة.</p>
  ${topics.length ? topics.map((t) => `<h3 style="margin-top:14px">${esc(t.titleAr)} — ${esc(t.titleEn)}</h3><p class="muted">${esc(t.rule)}</p>${t.examples.map((e) => `<div class="vocab-item"><div><b class="en-sentence">${esc(e.en)}</b><span class="ar">${esc(e.ar)}</span></div><button class="speak-btn" onclick="speak('${esc(e.en)}')">🔊</button></div>`).join("")}`).join("") : `<p class="muted">مواضيع القواعد تُضاف قريباً.</p>`}</div>`;
}

/* ---------- قصص قصيرة: 5 سطور تقرأها وتترجمها ---------- */
function renderStories() {
  const stories = (typeof STORIES !== "undefined" ? STORIES : []);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>📚 قصص قصيرة</h2><p class="muted">اقرأ قصة من 5 سطور وترجمها — اضغط 🔊 لتسمع كل سطر.</p>
  ${stories.length ? stories.map((s, i) => `<div class="task-row"><div><b>${esc(s.titleAr)}</b><span class="muted">${esc(s.titleEn)} • 5 سطور</span></div><button class="btn small navy" onclick="readStory(${i})">اقرأ 📖</button></div>`).join("") : `<p class="muted">القصص تُضاف قريباً.</p>`}</div>`;
}
function readStory(i) {
  const s = (typeof STORIES !== "undefined" ? STORIES : [])[i]; if (!s) return;
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('stories')">← رجوع للقصص</button>
  <h2>${esc(s.titleAr)} — ${esc(s.titleEn)}</h2>
  ${s.lines.map((l) => `<div class="vocab-item"><div><b class="en-sentence">${esc(l.en)}</b><span class="ar">${esc(l.ar)}</span></div><button class="speak-btn" onclick="speak('${esc(l.en)}')">🔊</button></div>`).join("")}
  <button class="btn" onclick="readStoryAll(${i})">🔊 اقرأ القصة كاملة</button></div>`;
}
function readStoryAll(i) { const s = (typeof STORIES !== "undefined" ? STORIES : [])[i]; if (!s) return; speak(s.lines.map((l) => l.en).join(" ")); }

/* ---------- دردشة الأصدقاء: إنجليزي فقط ---------- */
let chatTimer = null;
async function renderChat() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>💬 دردشة الأصدقاء</h2><p class="muted">🔒 للأعضاء المعتمدين فقط — اكتبوا بالإنجليزي فقط 🇬🇧، وتعلّموا من بعض. الرسائل تظهر للجميع.</p>
  <div class="chat-box" id="chatBox"><p class="muted">جارٍ تحميل الرسائل…</p></div>
  <div class="chat-input-row"><input id="chatInput" placeholder="Write in English only…" dir="ltr"><button class="btn" onclick="sendChatMsg()">إرسال ➤</button></div>
  <p class="muted">تُحدَّث الرسائل كل 15 ثانية تلقائياً.</p></div>`;
  await loadChatMsgs();
  clearInterval(chatTimer);
  chatTimer = setInterval(() => { if (nav === "chat") loadChatMsgs(); }, 15000);
}
async function loadChatMsgs() {
  const box = $("#chatBox"); if (!box) return;
  let msgs = [];
  if (DEMO) { try { msgs = JSON.parse(localStorage.getItem("ea_chat") || "[]"); } catch { msgs = []; } }
  else {
    try { const { data } = await sb.from("group_messages").select("*").order("created_at", { ascending: false }).limit(30); msgs = (data || []).reverse(); }
    catch { try { msgs = JSON.parse(localStorage.getItem("ea_chat") || "[]"); } catch { msgs = []; } }
  }
  // سطور القصة الجماعية [STORY] وتحدي النطق [PRON] تُحفظ في نفس الجدول لكنها لا تظهر في الدردشة
  msgs = msgs.filter((m) => !(m.body || "").startsWith("[STORY]") && !(m.body || "").startsWith("[PRON"));
  box.innerHTML = msgs.length ? msgs.map((m) => `<div class="chat-msg ${m.user_id === me.id ? "me" : ""}"><b>${esc(m.username)}</b> ${esc(m.body)}<small>${timeAgo(m.created_at)}</small></div>`).join("") : `<p class="muted">لا رسائل بعد — كن أول من يكتب! 🇬🇧</p>`;
  box.scrollTop = box.scrollHeight;
}
async function sendChatMsg() {
  const inp = $("#chatInput"); const body = (inp?.value || "").trim();
  if (!body) return;
  if (/[\u0600-\u06FF]/.test(body)) { toast("🇬🇧 اكتب بالإنجليزي فقط في الدردشة — جرّب: Hello everyone!"); return; }
  const msg = { user_id: me.id, username: me.username, body, created_at: new Date().toISOString() };
  if (DEMO) { const list = JSON.parse(localStorage.getItem("ea_chat") || "[]"); list.push(msg); localStorage.setItem("ea_chat", JSON.stringify(list.slice(-50))); }
  else { const { error } = await sb.from("group_messages").insert({ user_id: me.id, username: me.username, body }); if (error) { toast("⚠️ لم تُرسل — تأكد أن part9-social.sql شُغِّل في Supabase: " + error.message); return; } }
  inp.value = ""; await loadChatMsgs();
}

/* ---------- اختبار الأسبوع: 20 كلمة من كلمات الأسبوع ---------- */
let weeklyTestState = null;
function renderWeeklyTest() {
  const words = weekDailyWords();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🗓️ اختبار الأسبوع</h2><p class="muted">20 سؤالاً من كلمات هذا الأسبوع (${words.length} كلمة جديدة من الاثنين إلى اليوم) — النجاح 60% فأكثر يعطي +50 نقطة.</p>
  ${words.length < 5 ? `<p class="muted">كلمات قليلة هذا الأسبوع بعد — أكمل تحدي اليوم أولاً.</p>` : `<button class="btn" onclick="startWeeklyTest()">ابدأ اختبار الأسبوع ✍️</button>`}</div>`;
}
function startWeeklyTest() {
  const rand = rng(Date.now() % 100000);
  const words = shuffle(weekDailyWords(), rand).slice(0, 20);
  const qs = words.map((w) => ({ prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(words.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
  weeklyTestState = { qs, qi: 0, correct: 0 };
  renderWeeklyTestQ();
}
function renderWeeklyTestQ() {
  const s = weeklyTestState; if (!s) return;
  if (s.qi >= s.qs.length) { endWeeklyTest(); return; }
  const q = s.qs[s.qi];
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <div class="progress"><i style="width:${Math.round((s.qi / s.qs.length) * 100)}%"></i></div>
  <p class="quiz-q">${q.prompt}</p>
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="answerWeeklyTest(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function answerWeeklyTest(btn, chosen) {
  const s = weeklyTestState, q = s.qs[s.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { s.correct++; btn.classList.add("correct"); playSound("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); playSound("wrong"); $("#quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; }
  setTimeout(() => { s.qi++; renderWeeklyTestQ(); }, 900);
}
async function endWeeklyTest() {
  const s = weeklyTestState; if (!s) return;
  const pct = Math.round((s.correct / s.qs.length) * 100); const passed = pct >= 60;
  if (passed) { await awardXp(50, "weekly-test"); await logActivity("game", `أكمل اختبار الأسبوع 🗓️ (${s.correct}/${s.qs.length})`); }
  weeklyTestState = null;
  view.innerHTML = `<div class="card center"><div class="big">${passed ? "🗓️🎉" : "💪"}</div><h2>نتيجة اختبار الأسبوع: ${s.correct}/${s.qs.length} (${pct}%)</h2><p>${passed ? "ممتاز! كلمات الأسبوع صارت عندك." : "راجع كلمات الأسبوع وحاول مرة أخرى."}</p>${passed ? "<p class='muted'>+50 نقطة</p>" : ""}<button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}

/* ---------- الامتحان الشهري: 20 سؤالاً + شهادة عند 80% ---------- */
let monthlyExamState = null;
function renderMonthlyExam() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🎓 الامتحان الشهري</h2><p class="muted">20 سؤالاً من كل الدروس — 15 ثانية لكل سؤال. النجاح 80% فأكثر يعطي شهادة الشهر +100 نقطة.</p>
  <button class="btn" onclick="startMonthlyExam()">ابدأ الامتحان الشهري 🎓</button></div>`;
}
function startMonthlyExam() {
  const rand = rng(Date.now() % 100000);
  const pool = shuffle(poolVocab(), rand);
  const qs = pool.slice(0, 20).map((w) => ({ prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
  monthlyExamState = { qs, qi: 0, correct: 0, time: 15, timer: null };
  renderMonthlyExamQ();
}
function renderMonthlyExamQ() {
  const s = monthlyExamState; if (!s) return;
  if (s.qi >= s.qs.length) { endMonthlyExam(); return; }
  const q = s.qs[s.qi]; s.time = 15;
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <div class="timer" id="examTimer">⏱️ ${s.time} ث</div>
  <div class="progress"><i style="width:${Math.round((s.qi / s.qs.length) * 100)}%"></i></div>
  <p class="quiz-q">${q.prompt}</p>
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="answerMonthlyExam(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
  clearInterval(s.timer);
  s.timer = setInterval(() => { s.time--; const t = $("#examTimer"); if (t) t.textContent = "⏱️ " + s.time + " ث"; if (s.time <= 0) { clearInterval(s.timer); $("#quizFeed").textContent = `⏰ انتهى الوقت! الإجابة: ${q.answer}`; document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); }); setTimeout(() => { s.qi++; renderMonthlyExamQ(); }, 1000); } }, 1000);
}
function answerMonthlyExam(btn, chosen) {
  const s = monthlyExamState; if (!s) return; clearInterval(s.timer);
  const q = s.qs[s.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { s.correct++; btn.classList.add("correct"); playSound("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); playSound("wrong"); $("#quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; }
  setTimeout(() => { s.qi++; renderMonthlyExamQ(); }, 900);
}
async function endMonthlyExam() {
  const s = monthlyExamState; if (!s) return; clearInterval(s.timer);
  const pct = Math.round((s.correct / s.qs.length) * 100); const passed = pct >= 80;
  me.exams_done = (me.exams_done || 0) + 1;
  if (passed) {
    await awardXp(100, "monthly-exam");
    try { const key = "ea_month_certs_" + me.id; const list = JSON.parse(localStorage.getItem(key) || "[]"); const month = todayStr().slice(0, 7); if (!list.some((c) => c.month === month)) { list.push({ month, score: s.correct + "/" + s.qs.length, date: todayStr() }); localStorage.setItem(key, JSON.stringify(list)); } } catch {}
    await logActivity("badge", `حصل على شهادة الشهر 🎓 (${s.correct}/${s.qs.length})`);
  }
  await persistMe(); checkBadges();
  monthlyExamState = null;
  view.innerHTML = `<div class="card center"><div class="big">${passed ? "🎓🎉" : "💪"}</div><h2>نتيجة الامتحان الشهري: ${s.correct}/${s.qs.length} (${pct}%)</h2><p>${passed ? "مبروك! حصلت على شهادة هذا الشهر +100 نقطة. 🎓" : "تحتاج 80% للشهادة — راجع دروسك وحاول الشهر القادم."}</p>${passed ? "<p class='muted'>+100 نقطة • شهادتك محفوظة في ملفك</p>" : ""}<button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}

/* ---------- لعبة الأضداد: ما عكس الكلمة؟ ---------- */
let oppGame = null;
function startOppositesGame() {
  const list = (typeof OPPOSITES !== "undefined" ? OPPOSITES : []);
  if (!list.length) return toast("لعبة الأضداد تُضاف قريباً");
  const rand = rng(Date.now() % 100000);
  oppGame = { items: shuffle(list, rand).slice(0, 10), qi: 0, correct: 0 };
  renderOppositesQ();
}
function renderOppositesQ() {
  const g = oppGame; if (!g) return;
  if (g.qi >= g.items.length) { endOpposites(); return; }
  const it = g.items[g.qi];
  const pool = (typeof OPPOSITES !== "undefined" ? OPPOSITES : []);
  const opts = shuffle([it.opp, ...shuffle(pool.filter((x) => x.en !== it.en), rng(Date.now() % 100000 + g.qi)).slice(0, 3).map((x) => x.opp)], rng(Date.now() % 100000 + g.qi + 3));
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${g.qi + 1} من ${g.items.length} • صحيح: ${g.correct}</p>
  <p class="quiz-q">ما عكس كلمة <b class="en-word">${esc(it.en)}</b> (${esc(it.ar)})؟</p>
  <div id="opts">${opts.map((o) => `<button class="opt" onclick="answerOpposites(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function answerOpposites(btn, chosen) {
  const g = oppGame, it = g.items[g.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === it.opp) b.classList.add("correct"); });
  if (chosen === it.opp) { g.correct++; btn.classList.add("correct"); playSound("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); playSound("wrong"); $("#quizFeed").textContent = `❌ العكس الصحيح: ${it.opp}`; }
  setTimeout(() => { g.qi++; renderOppositesQ(); }, 900);
}
async function endOpposites() {
  const g = oppGame; if (!g) return;
  if (g.correct > 0) { await awardXp(g.correct * 10, "opposites"); }
  oppGame = null;
  view.innerHTML = `<div class="card center"><div class="big">🔄🎉</div><h2>لعبة الأضداد: ${g.correct}/10</h2><p class="muted">+${g.correct * 10} نقطة</p><button class="btn" onclick="renderGames()">ألعاب أخرى</button></div>`;
}
/* ---------- لعبة المرادفات: ما الكلمة القريبة في المعنى؟ ---------- */
let synGame = null;
function startSynonymsGame() {
  const list = (typeof SYNONYMS !== "undefined" ? SYNONYMS : []);
  if (!list.length) return toast("لعبة المرادفات تُضاف قريباً");
  const rand = rng(Date.now() % 100000);
  synGame = { items: shuffle(list, rand).slice(0, 10), qi: 0, correct: 0 };
  renderSynonymsQ();
}
function renderSynonymsQ() {
  const g = synGame; if (!g) return;
  if (g.qi >= g.items.length) { endSynonyms(); return; }
  const it = g.items[g.qi];
  const pool = (typeof SYNONYMS !== "undefined" ? SYNONYMS : []);
  const opts = shuffle([it.syn, ...shuffle(pool.filter((x) => x.en !== it.en), rng(Date.now() % 100000 + g.qi)).slice(0, 3).map((x) => x.syn)], rng(Date.now() % 100000 + g.qi + 3));
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${g.qi + 1} من ${g.items.length} • صحيح: ${g.correct}</p>
  <p class="quiz-q">ما مرادف كلمة <b class="en-word">${esc(it.en)}</b> (${esc(it.ar)})؟</p>
  <div id="opts">${opts.map((o) => `<button class="opt" onclick="answerSynonyms(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function answerSynonyms(btn, chosen) {
  const g = synGame, it = g.items[g.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === it.syn) b.classList.add("correct"); });
  if (chosen === it.syn) { g.correct++; btn.classList.add("correct"); playSound("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); playSound("wrong"); $("#quizFeed").textContent = `❌ المرادف الصحيح: ${it.syn}`; }
  setTimeout(() => { g.qi++; renderSynonymsQ(); }, 900);
}
async function endSynonyms() {
  const g = synGame; if (!g) return;
  if (g.correct > 0) { await awardXp(g.correct * 10, "synonyms"); }
  synGame = null;
  view.innerHTML = `<div class="card center"><div class="big">📖🎉</div><h2>لعبة المرادفات: ${g.correct}/10</h2><p class="muted">+${g.correct * 10} نقطة</p><button class="btn" onclick="renderGames()">ألعاب أخرى</button></div>`;
}

/* ---------- وضع الامتحان: 10 أسئلة، 15 ثانية لكل سؤال ---------- */
let examState = null;
function renderExam() {
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('games')">← رجوع للألعاب</button>
  <h2>📝 وضع الامتحان</h2><p class="muted">10 أسئلة من كلمات الدروس — 15 ثانية لكل سؤال. لا قلوب هنا، بس ركّز! النتيجة في النهاية + 10 نقاط عن كل إجابة صحيحة.</p>
  <button class="btn green" onclick="startExam()">ابدأ الامتحان 📝</button></div>`;
}
function startExam() {
  const rand = rng(Date.now() % 100000);
  const pool = shuffle(poolVocab(), rand);
  const qs = pool.slice(0, 10).map((w) => ({ prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
  examState = { qs, qi: 0, correct: 0, time: 15, timer: null };
  renderExamQ();
}
function renderExamQ() {
  const s = examState; if (!s) return;
  if (s.qi >= s.qs.length) { endExam(); return; }
  const q = s.qs[s.qi]; s.time = 15;
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${s.qi + 1} من ${s.qs.length} • صحيح: ${s.correct}</p>
  <div class="timer" id="examTimer">⏱️ ${s.time} ث</div>
  <div class="progress"><i style="width:${Math.round((s.qi / s.qs.length) * 100)}%"></i></div>
  <p class="quiz-q">${q.prompt}</p>
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="answerExam(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
  clearInterval(s.timer);
  s.timer = setInterval(() => { s.time--; const t = $("#examTimer"); if (t) t.textContent = "⏱️ " + s.time + " ث"; if (s.time <= 0) { clearInterval(s.timer); $("#quizFeed").textContent = `⏰ انتهى الوقت! الإجابة: ${q.answer}`; document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); }); setTimeout(() => { s.qi++; renderExamQ(); }, 1000); } }, 1000);
}
function answerExam(btn, chosen) {
  const s = examState; if (!s) return; clearInterval(s.timer);
  const q = s.qs[s.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { s.correct++; btn.classList.add("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); $("#quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; }
  setTimeout(() => { s.qi++; renderExamQ(); }, 900);
}
async function endExam() {
  const s = examState; if (!s) return; clearInterval(s.timer);
  const score = s.correct; examState = null;
  if (score > 0) { await awardXp(score * 10, "exam"); await logActivity("game", `أكمل وضع الامتحان 📝 (${score}/10)`); }
  view.innerHTML = `<div class="card center"><div class="big">${score >= 7 ? "📝🎉" : "📝💪"}</div><h2>نتيجة الامتحان: ${score}/10</h2><p>${score >= 7 ? "ممتاز! مستواك يتحسن فعلاً." : "لا بأس — راجع دروسك وحاول مرة أخرى."}</p><p class="muted">+${score * 10} نقطة مكتسبة</p><button class="btn green" onclick="startExam()">امتحان جديد 🔄</button><button class="btn ghost" onclick="setNav('games')">رجوع للألعاب</button></div>`;
}

/* ================= المزايا الجديدة: سمة + قلوب + تسجيل صوت + ملف + مراحل + فيديو + دروس الأدمن ================= */
/* السمة الافتراضية فاتحة؛ القلوب 5 وكل قلب يرجع بعد 15 دقيقة من خسارته؛ التسجيلات على الهاتف فقط. */

/* ---------- السمة وحجم الخط ---------- */
function getTheme() { return localStorage.getItem("ea_theme") || "light"; }
function resolveTheme() { const th = getTheme(); if (th !== "auto") return th; try { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch { return "light"; } }
function applyTheme() {
  const th = getTheme();
  document.documentElement.dataset.theme = resolveTheme();
  document.documentElement.style.fontSize = localStorage.getItem("ea_font") === "large" ? "18px" : "";
  const b = $("#themeToggle"); if (b) b.textContent = th === "auto" ? "🌗" : resolveTheme() === "dark" ? "☀️" : "🌙";
}
function toggleTheme() { const next = getTheme() === "light" ? "dark" : getTheme() === "dark" ? "auto" : "light"; localStorage.setItem("ea_theme", next); applyTheme(); toast(next === "dark" ? "🌙 السمة المظلمة" : next === "auto" ? "🌗 سمة تلقائية — تتبع جهازك" : "☀️ السمة الفاتحة"); }
function toggleFontSize() { const big = localStorage.getItem("ea_font") === "large"; localStorage.setItem("ea_font", big ? "normal" : "large"); applyTheme(); toast(big ? "🔤 حجم الخط العادي" : "🔤🔍 حجم الخط أكبر"); }

/* ---------- القلوب: 5 قلوب، كل قلب يرجع بعد 15 دقيقة من خسارته ---------- */
const HEART_MAX = 5, HEART_REFILL_MS = 15 * 60 * 1000;
function heartsKey() { return "ea_hearts_" + (me ? me.id : "anon"); }
function heartsState() { try { const s = JSON.parse(localStorage.getItem(heartsKey()) || "null"); if (s && Array.isArray(s.lostAt)) return s; } catch {} return { lostAt: [] }; }
function saveHearts(s) { try { localStorage.setItem(heartsKey(), JSON.stringify(s)); } catch {} }
function refreshHearts() { const s = heartsState(); const now = Date.now(); const kept = s.lostAt.filter((x) => now - x < HEART_REFILL_MS); if (kept.length !== s.lostAt.length) { s.lostAt = kept; saveHearts(s); } return s; }
function heartsLeft() { return HEART_MAX - refreshHearts().lostAt.length; }
function heartsHTML() { const n = heartsLeft(); return "❤️".repeat(n) + "🤍".repeat(HEART_MAX - n); }
function nextHeartInMs() { const s = refreshHearts(); if (!s.lostAt.length) return 0; return Math.min(...s.lostAt) + HEART_REFILL_MS - Date.now(); }
function fmtWait(ms) { const sec = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); }
function loseHeart() {
  if (!me) return;
  const s = refreshHearts(); if (s.lostAt.length >= HEART_MAX) return;
  s.lostAt.push(Date.now()); saveHearts(s); renderHeader();
  if (heartsLeft() === 0) toast("💔 خلصت قلوبك! كل قلب يرجع بعد 15 دقيقة — خذ استراحة قصيرة 😊");
}
function renderHeartsEmpty() {
  view.innerHTML = `<div class="card center"><div class="big">💔</div><h2>خلصت قلوبك!</h2>
  <p class="muted">أخطأت 5 مرات — لا بأس، التعلم يحتاج صبر 😊<br>قلبك الأول يرجع بعد <b>${fmtWait(nextHeartInMs())}</b> — كل قلب يرجع بعد 15 دقيقة من خسارته.</p>
  <p class="muted">في الانتظار: اسمع الكلمات 🎙️ أو شاهد فيديو 🎬 — بدون قلوب.</p>
  <button class="btn" onclick="renderHeartsEmpty()">تحديث ⏱️ — ${fmtWait(nextHeartInMs())}</button>
  <button class="btn blue" onclick="setNav('videos')">🎬 تعلّم بالفيديو</button>
  <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
}

/* ---------- تسجيل الصوت: MediaRecorder، التخزين على الهاتف فقط (IndexedDB) ---------- */
let recState = null;
function idbOpen() { return new Promise((res, rej) => { const r = indexedDB.open("ea_recordings", 1); r.onupgradeneeded = () => { r.result.createObjectStore("recs"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbPut(key, blob) { try { const db = await idbOpen(); return new Promise((res, rej) => { const tx = db.transaction("recs", "readwrite"); tx.objectStore("recs").put(blob, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); } catch { return false; } }
async function idbGet(key) { try { const db = await idbOpen(); return new Promise((res, rej) => { const q = db.transaction("recs").objectStore("recs").get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); }); } catch { return null; } }
async function idbHas(key) { return !!(await idbGet(key)); }
function recKey(en) { return (me ? me.id : "anon") + "::" + en; }
function recButtonsHTML(w) {
  return `<div class="rec-btns"><button class="speak-btn" title="اسمع النطق الصحيح" onclick="speak('${esc(w.en)}')">🔊</button><button class="speak-btn" title="نطق بطيء" onclick="speakSlow('${esc(w.en)}')">🐢</button><button class="rec-btn" title="اسمع الجملة كاملة" onclick="speak('${esc(w.ex)}')">🗣️</button><button class="rec-btn" title="سجّل صوتك" onclick="toggleRecord('${esc(w.en)}',this)">🎙️</button><button class="rec-btn play-mine" title="اسمع تسجيلي" data-rec="${esc(w.en)}" onclick="playMyRecording('${esc(w.en)}')">▶️</button>${favBtnHTML(w)}</div>`;
}
async function refreshRecButtons() { document.querySelectorAll("[data-rec]").forEach(async (b) => { b.disabled = !(await idbHas(recKey(b.dataset.rec))); }); }
async function toggleRecord(en, btn) {
  if (recState) { try { recState.recorder.stop(); } catch {} return; }
  if (!navigator.mediaDevices?.getUserMedia) { toast("🎙️ المتصفح لا يدعم التسجيل — جرّب كروم على أندرويد"); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { toast("🎙️ لم يُسمح بالميكروفون — فعّل الإذن من إعدادات المتصفح ثم حاول مرة أخرى"); return; }
  try {
    const chunks = [];
    const rec = new MediaRecorder(stream);
    recState = { en, recorder: rec, stream, btn };
    btn.classList.add("recording"); btn.textContent = "⏹️";
    toast("🎙️ يُسجَّل الآن… قل الكلمة بصوت واضح (حتى 10 ثوانٍ)");
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
      await idbPut(recKey(en), blob);
      recState = null; btn.classList.remove("recording"); btn.textContent = "🎙️";
      toast("✅ تم حفظ تسجيلك على هاتفك — اضغط ▶️ لتسمعه وتقارنه بالنطق الصحيح");
      refreshRecButtons();
    };
    rec.start();
    setTimeout(() => { if (recState && recState.en === en) { try { recState.recorder.stop(); } catch {} } }, 10000);
  } catch (e) { stream.getTracks().forEach((x) => x.stop()); toast("🎙️ تعذّر التسجيل في هذا المتصفح"); }
}
async function playMyRecording(en) {
  const blob = await idbGet(recKey(en));
  if (!blob) { toast("🎙️ لا يوجد تسجيل لهذه الكلمة بعد — اضغط 🎙️ وسجّلها"); return; }
  const url = URL.createObjectURL(blob);
  const a = new Audio(url);
  a.onended = () => URL.revokeObjectURL(url);
  a.play().catch(() => toast("تعذّر تشغيل التسجيل"));
}

/* ---------- الصورة الشخصية: تُحفظ على الهاتف فقط ---------- */
function avatarKey() { return "ea_avatar_" + (me ? me.id : "anon"); }
function avatarURL() { try { return localStorage.getItem(avatarKey()) || ""; } catch { return ""; } }
function handleAvatarUpload(input) {
  const f = input.files && input.files[0]; if (!f) return;
  if (!f.type.startsWith("image/")) { toast("اختر صورة من معرض هاتفك"); return; }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const s = 128, c = document.createElement("canvas"); c.width = s; c.height = s;
      const ctx = c.getContext("2d"); const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
      try { localStorage.setItem(avatarKey(), c.toDataURL("image/jpeg", 0.8)); toast("✅ تم حفظ صورتك"); renderHeader(); renderProfile(); }
      catch { toast("⚠️ الصورة كبيرة — جرّب صورة أصغر"); }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(f);
}

/* ---------- دروس وفيديوهات الأدمن (part7) ---------- */
let customLessons = [], customVideos = [];
function mapCustomLesson(r) { return { id: r.id, track: r.track || "general", level: r.level || "basics", n: "✦", titleAr: r.title_ar, titleEn: r.title_en || "", lecture: r.lecture || "", grammar: r.grammar || "", vocab: Array.isArray(r.vocab) ? r.vocab : [], custom: true }; }
async function loadCustomLessons() {
  if (DEMO) { try { customLessons = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]").map(mapCustomLesson); } catch { customLessons = []; } return customLessons; }
  try { const { data, error } = await sb.from("custom_lessons").select("*").order("created_at", { ascending: true }); if (error) throw error; customLessons = (data || []).map(mapCustomLesson); }
  catch { customLessons = []; } // لو part7 لم تُشغَّل بعد: الدروس الـ 24 المدمجة فقط
  return customLessons;
}
async function loadCustomVideos() {
  if (DEMO) { try { customVideos = JSON.parse(localStorage.getItem("ea_custom_videos") || "[]"); } catch { customVideos = []; } return customVideos; }
  try { const { data, error } = await sb.from("custom_videos").select("*").order("created_at", { ascending: true }); if (error) throw error; customVideos = data || []; }
  catch { customVideos = []; }
  return customVideos;
}
function extractYouTubeId(url) { const m = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : null; }

/* ---------- المراحل: 24 مرحلة، مرحلة لكل درس، تفتح بالترتيب ---------- */
function stageLessons() { return ALL_LESSONS.slice(0, 24); } // 16 عامة + 4 كمبيوتر + 4 هندسة
function buildStages() { return stageLessons().map((l, i) => ({ n: i + 1, id: "stage-" + (i + 1), lessonId: l.id, titleAr: "المرحلة " + (i + 1) + " — " + l.titleAr, titleEn: "Stage " + (i + 1) + " — " + l.titleEn, words: l.vocab })); }
function stageKey() { return "ea_stages_" + (me ? me.id : "anon"); }
function doneStages() { try { return JSON.parse(localStorage.getItem(stageKey()) || "[]"); } catch { return []; } }
function saveDoneStages(a) { try { localStorage.setItem(stageKey(), JSON.stringify(a)); } catch {} }
function stageDone(n) { return doneStages().includes(n); }
function stageUnlocked(n) { return n === 1 || stageDone(n - 1); }
function openStage(n) {
  const st = buildStages()[n - 1]; if (!st) return;
  if (!stageUnlocked(n)) return toast("🔒 أكمل المرحلة السابقة أولاً — المراحل تفتح بالترتيب");
  if (heartsLeft() === 0) { renderHeartsEmpty(); return; }
  const lesson = lessonById(st.lessonId);
  saveLast("stage", n, st.titleAr);
  lessonState = { lesson, step: 1, qi: 0, correct: 0, questions: buildQuestions(lesson), firstTime: !stageDone(n), isStage: true, stageNum: n };
  logActivity("lesson_start", `بدأ ${st.titleAr} 🪜`);
  renderLesson();
}
function renderStages() {
  const stages = buildStages(); const done = doneStages();
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🪜 المراحل — 24 مرحلة</h2>
  <p class="muted">مرحلة لكل درس بالترتيب: 16 عامة + 4 كمبيوتر + 4 هندسة. كل مرحلة 8 كلمات؛ انجح بـ 60% فأكثر لتفتح المرحلة التالية. خفيفة على النت — نص فقط ونطق عند الطلب.</p>
  <div class="progress"><i style="width:${Math.round(done.length / 24 * 100)}%"></i></div>
  <p class="muted">${done.length}/24 مرحلة مكتملة • ${Math.round(done.length / 24 * 100)}%</p>
  ${stages.map((st) => { const d = stageDone(st.n), un = stageUnlocked(st.n); return `<div class="stage-row ${d ? "done" : un ? "" : "locked"}" onclick="openStage(${st.n})"><div class="lesson-num">${d ? "✓" : st.n}</div><div style="flex:1"><b>${esc(st.titleAr)}</b><span>${esc(st.titleEn)} • ${st.words.length} كلمات</span></div><span>${d ? "✅ مكتملة" : un ? "ابدأ ←" : "🔒 مقفلة"}</span></div>`; }).join("")}</div>`;
}

/* ---------- تعلّم بالفيديو: لا تشغيل تلقائي ولا تحميل مسبق ---------- */
async function renderVideos() {
  await loadCustomVideos();
  const vs = customVideos;
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🎬 تعلّم بالفيديو</h2>
  <p class="muted">فيديوهات قصيرة يضيفها الأدمن. خفيفة على النت الضعيف: لا تشغيل تلقائي ولا تحميل مسبق — الفيديو يتحمل بس لما تضغط ▶️.</p>
  ${navigator.onLine === false ? `<div class="banner warn">📶 بدون نت — الفيديوهات تحتاج إنترنت. الدروس النصية شغالة من النسخة المحفوظة على هاتفك.</div>` : ""}
  ${vs.length ? vs.map((v) => { const id = extractYouTubeId(v.youtube_url); if (!id) return ""; return `<div class="video-card"><h3>${esc(v.title)}</h3><p class="muted">${v.duration ? esc(v.duration) + " • " : ""}يوتيوب</p><div class="video-thumb" id="vt-${esc(v.id)}" onclick="playVideo('${esc(v.id)}','${id}')"><img loading="lazy" src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="${esc(v.title)}"><div class="play">▶️</div></div></div>`; }).join("") : `<div class="banner info">📺 لا توجد فيديوهات بعد — سيضيفها الأدمن قريباً.</div>`}</div>`;
}
function playVideo(vid, ytId) {
  const el = document.getElementById("vt-" + vid); if (!el) return;
  el.outerHTML = `<iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}

/* ---------- تدريب النطق ---------- */
function renderPronounce() {
  const words = LESSONS.filter((l) => l.level === me.level).flatMap((l) => l.vocab).slice(0, 8);
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  <h2>🎙️ تدريب النطق</h2>
  <p class="muted">اسمع النطق الصحيح 🔊، ثم سجّل صوتك 🎙️، ثم اسمع تسجيلك ▶️ وقارنه. تسجيلاتك تبقى على هاتفك فقط ولا تُرفع أبداً. لو رفضت إذن الميكروفون، فعّله من إعدادات المتصفح.</p>
  <div class="vocab">${words.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)}</small></div>${recButtonsHTML(w)}</div>`).join("")}</div></div>`;
  refreshRecButtons();
}

/* ---------- الملف الشخصي ---------- */
async function renderProfile() {
  ensureCertificates();
  const wc = await weeklyChallenge();
  const leader = wc[0];
  const iAmLeader = leader && leader.user_id === me.id && leader.points > 0;
  const lvl = xpLevel(me.xp || 0); const av = avatarURL();
  view.innerHTML = `<div class="card center"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
  ${av ? `<img class="avatar-big" src="${av}" alt="صورتي">` : `<div class="hero-logo">${logoHTML()}</div>`}
  <h2>${esc(me.username)}</h2><p class="muted">${esc(me.email)}</p>
  <p class="muted">المستوى التعليمي: <b>${esc(levelOf(me.level).nameAr)}</b> • لقب اللاعب: <b>${lvl.icon} ${esc(lvl.name)}</b></p>
  <div class="stats"><div class="stat"><b>${me.xp || 0}</b><span>نقطة XP</span></div><div class="stat"><b>${me.streak || 0} 🔥</b><span>سلسلة أيام</span></div><div class="stat"><b>${doneLessons().length}/${totalLessons()}</b><span>دروس</span></div><div class="stat"><b>${doneStages().length}/24</b><span>مراحل</span></div></div>
  <p class="muted">🔒 ملفك يظهر لأصدقائك المقبولين فقط — وليس لكل العشرة.</p></div>
  <div class="card"><h3>✏️ تغيير الاسم والصورة</h3>
  <label>الاسم الظاهر لأصدقائك</label><input id="profName" value="${esc(me.username)}">
  <button class="btn" onclick="saveProfileName()">حفظ الاسم 💾</button>
  <label>صورة الملف الشخصي (من هاتفك — تُحفظ على هاتفك فقط)</label>
  <input type="file" accept="image/*" onchange="handleAvatarUpload(this)">
  <p class="muted">معرّف الصداقة: <b dir="ltr">${esc(friendCode(me.id))}</b></p>
  <button class="btn blue" onclick="shareMyId()">📣 مشاركة معرّفي عبر واتساب</button></div>
  <div class="card"><h3>🏅 أوسمتي (${(me.badges || []).length}/${BADGES.length})</h3>
  <div class="badge-grid">${BADGES.map((b) => `<div class="badge ${me.badges?.includes(b.id) ? "" : "locked"}"><span class="ico">${b.icon}</span>${esc(b.name)}<br><small class="muted">${esc(b.desc)}</small></div>`).join("")}</div></div>
  ${(() => { let dates = {}; try { dates = JSON.parse(localStorage.getItem("ea_badge_dates_" + me.id) || "{}"); } catch {} const got = (me.badges || []).map((id) => ({ b: BADGES.find((x) => x.id === id), date: dates[id] })).filter((x) => x.b); return `<div class="card"><h3>📜 سجل إنجازاتي</h3>${got.length ? got.map((x) => `<div class="task-row"><div><b>${x.b.icon} ${esc(x.b.name)}</b><span class="muted">${esc(x.b.desc)}</span></div><small class="muted">${esc(x.date || "")}</small></div>`).join("") : `<p class="muted">لا إنجازات بعد — أكمل درساً أو تحدياً لتحصل على أول وسام!</p>`}</div>`; })()}
  ${weeklyReportHTML()}
  ${window.r4ProfileExtrasHTML ? window.r4ProfileExtrasHTML() : ""}${window.r7ProfileExtrasHTML ? window.r7ProfileExtrasHTML() : ""}
  <div class="card"><h3>🎓 شهاداتي (${getCerts().length})</h3>
  ${getCerts().length ? getCerts().map((c) => `<div class="task-row"><div><b>مستوى ${esc(c.levelName)} (${esc(c.levelCode)})</b><span class="muted">📅 ${esc(c.date)}</span></div><button class="btn small blue" onclick="renderCertificate('${esc(c.levelId)}')">عرض 🎓</button></div>`).join("") : `<p class="muted">أكمل 4 دروس من مستوى واحد لتحصل على شهادتك الأولى 🎓</p>`}</div>
  ${iAmLeader ? `<div class="card" style="border-color:gold"><h3>🏆 بطل الأسبوع!</h3><p class="muted">أنت متصدر تحدي الأسبوع بين أصدقائك هذا الأسبوع — ${leader.points} نقطة — واصل التعلم لتحافظ على اللقب! 👑</p></div>` : ""}`;
}
async function saveProfileName() {
  const v = $("#profName").value.trim(); if (v.length < 2) return toast("✏️ الاسم حرفان على الأقل");
  me.username = v; await persistMe(); toast("✅ تم تغيير اسمك إلى " + v); renderHeader(); renderProfile();
}
function shareMyId() {
  const text = `تعلّم معي الإنجليزية في «ENGLISH PRIME»! معرّف الصداقة الخاص بي: ${me.id} (الكود القصير: ${friendCode(me.id)}) — أضفني من الإعدادات ← أصدقائي.`;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(me.id).catch(() => {});
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  toast("📋 تم نسخ معرّفك — وفتحت واتساب للمشاركة");
}

/* ---------- كلمة اليوم + بحث الكلمات ---------- */
function wordOfTheDay() {
  const pool = ALL_LESSONS.flatMap((l) => l.vocab);
  return pool[hashStr("wotd-" + todayStr()) % pool.length];
}
function doWordSearch(q) {
  const box = $("#searchResults"); if (!box) return;
  q = (q || "").trim().toLowerCase();
  if (!q) { box.innerHTML = ""; return; }
  const done = new Set(doneLessons());
  const hits = allLessons().filter((l) => done.has(l.id)).flatMap((l) => l.vocab).filter((w) => w.en.toLowerCase().includes(q) || w.ar.includes(q)).slice(0, 8);
  box.innerHTML = hits.length
    ? hits.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)}</small></div>${recButtonsHTML(w)}</div>`).join("")
    : `<p class="muted">لا توجد كلمة مطابقة في الدروس التي أكملتها بعد — أكمل دروساً أكثر لتظهر كلماتها هنا.</p>`;
  refreshRecButtons();
}

/* ---------- نماذج الأدمن: إضافة درس + إضافة فيديو ---------- */
function adminCourseFormHTML() {
  return `<h3 style="margin-top:14px">📚 إضافة درس / كورس جديد</h3>
  <p class="muted">يظهر الدرس الجديد لكل الأعضاء فور حفظه (بعد تشغيل part7 في Supabase). املأ الكلمات — الإنجليزي والمعنى والنطق والمثال.</p>
  <div class="admin-form"><label>العنوان بالعربي</label><input id="ncTitleAr" placeholder="مثال: مصطلحات الشبكات">
  <label>العنوان بالإنجليزي</label><input id="ncTitleEn" placeholder="Network Terms">
  <label>المسار</label><select id="ncTrack"><option value="general">عام</option><option value="computer">كمبيوتر</option><option value="engineering">هندسة (حاسوب)</option></select>
  <label>المستوى (للمسار العام)</label><select id="ncLevel">${levelOptions("basics")}</select>
  <label>الشرح (بالعربي)</label><textarea id="ncLecture" rows="2"></textarea>
  <label>القاعدة</label><input id="ncGrammar">
  <label>الكلمات (8 كحد أقصى)</label>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="word-row"><input id="ncW${i}En" placeholder="English ${i + 1}" dir="ltr"><input id="ncW${i}Ar" placeholder="المعنى"><input id="ncW${i}Pr" placeholder="النطق"><input id="ncW${i}Ex" placeholder="مثال: I use it." dir="ltr"></div>`).join("")}
  <button class="btn green" onclick="saveCustomLesson()">💾 حفظ الدرس الجديد</button></div>`;
}
function adminVideoFormHTML() {
  return `<h3 style="margin-top:14px">🎬 إضافة فيديو تعليمي</h3>
  <p class="muted">الصق رابط يوتيوب (watch أو youtu.be أو Shorts) — يظهر في قسم «تعلّم بالفيديو» ولا يتحمل إلا لما يضغط المستخدم تشغيل.</p>
  <div class="admin-form"><label>عنوان الفيديو</label><input id="nvTitle" placeholder="مثال: كيف تنطق كلمات الكمبيوتر؟">
  <label>رابط يوتيوب</label><input id="nvUrl" placeholder="https://www.youtube.com/watch?v=..." dir="ltr">
  <label>المدة (اختياري، مثال: 5:32)</label><input id="nvDur" placeholder="5:32" dir="ltr">
  <button class="btn green" onclick="saveCustomVideo()">💾 حفظ الفيديو</button></div>
  ${customVideos.length ? `<h3>فيديوهاتك</h3>` + customVideos.map((v) => `<div class="task-row"><div><b>${esc(v.title)}</b><span class="muted">${esc(v.youtube_url)}</span></div><button class="btn small ghost" onclick="deleteCustomVideo('${esc(v.id)}')">حذف</button></div>`).join("") : ""}
  ${customLessons.length ? `<h3>دروسك المضافة</h3>` + customLessons.map((l) => `<div class="task-row"><div><b>${esc(l.titleAr)}</b><span class="muted">${esc(l.titleEn || "")}</span></div><button class="btn small ghost" onclick="deleteCustomLesson('${esc(l.id)}')">حذف</button></div>`).join("") : ""}`;
}
async function saveCustomLesson() {
  const vocab = [];
  for (let i = 0; i < 8; i++) {
    const en = $("#ncW" + i + "En").value.trim(); if (!en) continue;
    vocab.push({ en, ar: $("#ncW" + i + "Ar").value.trim(), pron: $("#ncW" + i + "Pr").value.trim(), ex: $("#ncW" + i + "Ex").value.trim(), exAr: "" });
  }
  const titleAr = $("#ncTitleAr").value.trim();
  if (!titleAr || !vocab.length) return toast("✏️ اكتب العنوان وكلمة واحدة على الأقل");
  const rec = { id: "x" + Date.now().toString(36), track: $("#ncTrack").value, level: $("#ncLevel").value, title_ar: titleAr, title_en: $("#ncTitleEn").value.trim(), lecture: $("#ncLecture").value.trim(), grammar: $("#ncGrammar").value.trim(), vocab, created_by: me.id };
  if (DEMO) { const list = JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]"); list.push(rec); localStorage.setItem("ea_custom_lessons", JSON.stringify(list)); }
  else { const { error } = await sb.from("custom_lessons").insert(rec); if (error) { toast("⚠️ لم يُحفظ — تأكد أن part7 شُغِّل في Supabase: " + error.message); return; } }
  await loadCustomLessons();
  toast("✅ تمت إضافة الدرس «" + titleAr + "» — يظهر للجميع الآن");
  logActivity("lesson_start", `أضاف الأدمن درساً جديداً «${titleAr}» 📚`);
  renderAdmin();
}
async function saveCustomVideo() {
  const title = $("#nvTitle").value.trim(), url = $("#nvUrl").value.trim();
  if (!title || !extractYouTubeId(url)) return toast("✏️ اكتب عنواناً ورابط يوتيوب صحيحاً (watch / youtu.be / Shorts)");
  const rec = { id: "v" + Date.now().toString(36), title, youtube_url: url, duration: $("#nvDur").value.trim(), created_by: me.id };
  if (DEMO) { const list = JSON.parse(localStorage.getItem("ea_custom_videos") || "[]"); list.push(rec); localStorage.setItem("ea_custom_videos", JSON.stringify(list)); }
  else { const { error } = await sb.from("custom_videos").insert(rec); if (error) { toast("⚠️ لم يُحفظ — تأكد أن part7 شُغِّل في Supabase: " + error.message); return; } }
  await loadCustomVideos();
  toast("✅ تمت إضافة الفيديو — يظهر في قسم «تعلّم بالفيديو»");
  renderAdmin();
}
async function deleteCustomLesson(id) {
  if (DEMO) localStorage.setItem("ea_custom_lessons", JSON.stringify(JSON.parse(localStorage.getItem("ea_custom_lessons") || "[]").filter((r) => r.id !== id)));
  else { try { await sb.from("custom_lessons").delete().eq("id", id); } catch {} }
  await loadCustomLessons(); toast("تم حذف الدرس"); renderAdmin();
}
async function deleteCustomVideo(id) {
  if (DEMO) localStorage.setItem("ea_custom_videos", JSON.stringify(JSON.parse(localStorage.getItem("ea_custom_videos") || "[]").filter((r) => r.id !== id)));
  else { try { await sb.from("custom_videos").delete().eq("id", id); } catch {} }
  await loadCustomVideos(); toast("تم حذف الفيديو"); renderAdmin();
}

/* ---------- اختبار تحديد المستوى: 10 أسئلة عند التسجيل ---------- */
let placementState = null;
function placementQuestions() {
  const rand = rng(Date.now() % 100000);
  const pick = (lessonId) => { const l = lessonById(lessonId); return shuffle(l.vocab, rand)[0]; };
  const pool = ALL_LESSONS.flatMap((l) => l.vocab);
  const mk = (w, level) => ({ level, prompt: `ما معنى كلمة <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar });
  const w5 = pick("a2");
  const sent = w5.ex.replace(new RegExp(w5.en.split(" ")[0], "i"), "______");
  const w6 = pick("i3");
  const sent2 = w6.ex.replace(new RegExp(w6.en.split(" ")[0], "i"), "______");
  const qs = [mk(pick("b1"), "beginner"), mk(pick("b2"), "beginner"), mk(pick("e1"), "basics"), mk(pick("e3"), "basics"),
    mk(pick("i1"), "intermediate"), mk(pick("i2"), "intermediate"), mk(pick("a1"), "advanced"), mk(pick("a3"), "advanced"),
    { level: "advanced", prompt: `${esc(sent)}<br><small class="muted">${esc(w5.exAr)}</small>`, options: shuffle([w5.en, ...shuffle(pool.filter((x) => x.en !== w5.en), rand).slice(0, 3).map((x) => x.en)], rand), answer: w5.en },
    { level: "intermediate", prompt: `${esc(sent2)}<br><small class="muted">${esc(w6.exAr)}</small>`, options: shuffle([w6.en, ...shuffle(pool.filter((x) => x.en !== w6.en), rand).slice(0, 3).map((x) => x.en)], rand), answer: w6.en }];
  return shuffle(qs, rand);
}
function renderPlacement() {
  placementState = { qi: 0, correct: 0, questions: placementQuestions() };
  view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="renderAuth()">← رجوع</button>
  <h2>🎯 اختبر نفسك لتحديد مستواك</h2>
  <p class="muted">10 أسئلة — نحدد مستواك تلقائياً (مبتدئ / أساسيات / متوسط / متقدم). تقدر تغيّر مستواك لاحقاً من الإعدادات.</p>
  <div id="placementArea"><button class="btn green" onclick="renderPlacementQ()">ابدأ الاختبار — 10 أسئلة ⚡</button></div></div>`;
}
function renderPlacementQ() {
  const s = placementState;
  if (s.qi >= s.questions.length) {
    const levelId = s.correct <= 2 ? "beginner" : s.correct <= 4 ? "basics" : s.correct <= 7 ? "intermediate" : "advanced";
    const lv = levelOf(levelId);
    view.innerHTML = `<div class="card center"><div class="big">🎯</div><h2>نتيجتك: ${esc(lv.nameAr)} (${esc(lv.code)})</h2>
    <p>أجبت صحيحاً على <b>${s.correct}/10</b> أسئلة — حددنا مستواك تلقائياً: <b>${esc(lv.nameAr)}</b>.<br>تقدر تغيّره لاحقاً من الإعدادات في أي وقت.</p>
    <button class="btn green" onclick="finishPlacement('${levelId}')">إنشاء حسابي بهذا المستوى 🎓</button>
    <button class="btn ghost" onclick="renderAuth()">رجوع للتسجيل</button></div>`;
    return;
  }
  const q = s.questions[s.qi];
  view.innerHTML = `<div class="card"><p class="muted">سؤال ${s.qi + 1} من 10 — اختبر نفسك لتحديد مستواك</p>
  <div class="progress"><i style="width:${Math.round((s.qi / 10) * 100)}%"></i></div>
  <p class="quiz-q">${q.prompt}</p>
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="answerPlacement(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
}
function answerPlacement(btn, chosen) {
  const s = placementState, q = s.questions[s.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  if (chosen === q.answer) { s.correct++; btn.classList.add("correct"); $("#quizFeed").textContent = "✅ صحيح!"; }
  else { btn.classList.add("wrong"); $("#quizFeed").textContent = `❌ الإجابة الصحيحة: ${q.answer}`; }
  setTimeout(() => { s.qi++; renderPlacementQ(); }, 900);
}
function finishPlacement(levelId) {
  renderAuth(); showAuthTab("signup");
  const sel = $("#suLevel"); if (sel) sel.value = levelId;
  toast("✅ مستواك: " + levelOf(levelId).nameAr + " — أكمل بياناتك وأنشئ حسابك");
}

/* ---------- الحسابات: تسجيل / دخول ---------- */
async function signUp(username, email, password, level) {
  username = username.trim();
  if (username.length < 2) return toast("✏️ اكتب اسم مستخدم من حرفين على الأقل");
  if (!email.includes("@")) return toast("✏️ اكتب بريداً صحيحاً");
  if (password.length < 6) return toast("🔑 كلمة السر 6 أحرف على الأقل");
  if (DEMO) {
    const users = demoUsers();
    const approved = users.filter((u) => u.status === "approved").length;
    if (users.some((u) => u.email === email)) return toast("⚠️ هذا البريد مسجل من قبل — سجل دخولك");
    if (users.length >= 20) return toast("المجموعة ممتلئة");
    const isFirst = users.length === 0; // أول حساب = أواب الأدمن
    const u = { id: "demo-" + Date.now(), username, email, password, level, xp: 0, streak: 0, last_active_date: null, lessons_completed: [], badges: [], daily_done_count: 0, speed_wins: 0, status: isFirst ? "approved" : "pending", is_admin: isFirst, created_at: new Date().toISOString() };
    users.push(u); saveDemoUsers(users);
    localStorage.setItem(LS_SESSION, u.id);
    me = u;
    await logActivity("join", `انضم إلى الساحة ${isFirst ? "(الأدمن)" : "— بانتظار موافقة الأدمن"}`);
    toast(isFirst ? "👑 أهلاً أواب! أنت الأدمن — حسابك معتمد" : "⏳ تم التسجيل! حسابك قيد الانتظار حتى يوافق الأدمن");
    route();
    return;
  }
  // Supabase
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) return toast("⚠️ " + error.message);
  const uid = data.user?.id;
  if (!uid) return toast("تحقق من بريدك لتأكيد الحساب ثم سجل دخولك");
  const { data: existing } = await sb.from("profiles").select("id").eq("id", uid).single();
  let isFirst = false;
  if (!existing) {
    // عدد المعتمدين عبر دالة approved_count (part6) لأن قراءة profiles
    // أصبحت مقيدة بالأصدقاء؛ ولو لم تُشغَّل part6 بعد نرجع للطريقة القديمة.
    let approvedCount = null;
    try { const r = await sb.rpc("approved_count"); if (typeof r.data === "number") approvedCount = r.data; } catch {}
    if (approvedCount === null) { try { const { count } = await sb.from("profiles").select("id", { count: "exact", head: true }).eq("status", "approved"); approvedCount = count || 0; } catch { approvedCount = 0; } }
    isFirst = (approvedCount === 0);
    const { error: insErr } = await sb.from("profiles").insert({ id: uid, username, email, level, status: isFirst ? "approved" : "pending", is_admin: isFirst, xp: 0, streak: 0, lessons_completed: [], badges: [] });
    if (insErr) return toast("⚠️ تعذّر إنشاء ملفك: " + insErr.message + " — جرّب تسجيل الدخول مرة أخرى");
    await sb.from("approvals").insert({ user_id: uid, status: isFirst ? "approved" : "pending" });
  } else {
    // حساب موجود من قبل — اقرأ حالته الحقيقية بدل افتراض الانتظار
    const { data: ex } = await sb.from("profiles").select("status,is_admin").eq("id", uid).single();
    if (ex) isFirst = !!ex.is_admin;
  }
  toast(isFirst ? "👑 أهلاً أواب! أنت الأدمن — حسابك معتمد" : "⏳ تم التسجيل! حسابك قيد الانتظار حتى يوافق الأدمن");
  await loadMe();
}
async function signIn(email, password) {
  if (DEMO) {
    const u = demoUsers().find((x) => x.email === email && x.password === password);
    if (!u) return toast("⚠️ البريد أو كلمة السر غير صحيحة");
    localStorage.setItem(LS_SESSION, u.id); me = u; route(); return;
  }
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return toast("⚠️ " + error.message);
  await loadMe();
}
async function loadMe() {
  if (DEMO) { const id = localStorage.getItem(LS_SESSION); me = demoUsers().find((u) => u.id === id) || null; route(); return; }
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { me = null; route(); return; }
  // الطريقة الأساسية: دالة ensure_my_profile (part8) تقرأ/تنشئ ملفي
  // عبر security definer فتتجاوز أي مشكلة في سياسات القراءة المباشرة.
  let data = null;
  try { const r = await sb.rpc("ensure_my_profile", { p_username: user.email.split("@")[0], p_email: user.email, p_level: "basics" }); if (r.data) data = r.data; } catch {}
  if (!data) {
    let r0 = await sb.from("profiles").select("*").eq("id", user.id).single();
    data = r0.data;
  }
  if (!data) {
    // إصلاح ذاتي: حساب مسجل في Auth لكن ملفه غير موجود (فشل إدخال سابق)
    // — أنشئ الملف الآن؛ أول حساب معتمد يصبح الأدمن.
    let approvedCount = 0;
    try { const r = await sb.rpc("approved_count"); if (typeof r.data === "number") approvedCount = r.data; } catch {}
    const first = (approvedCount === 0);
    const { error: fixErr } = await sb.from("profiles").insert({ id: user.id, username: user.email.split("@")[0], email: user.email, level: "basics", status: first ? "approved" : "pending", is_admin: first, xp: 0, streak: 0, lessons_completed: [], badges: [] });
    if (!fixErr) { const r2 = await sb.from("profiles").select("*").eq("id", user.id).single(); data = r2.data; }
  }
  me = data || { id: user.id, username: user.email.split("@")[0], email: user.email, level: "basics", xp: 0, streak: 0, lessons_completed: [], badges: [], status: "pending", is_admin: false };
  route();
}
function signOut() { if (!DEMO) sb.auth.signOut(); localStorage.removeItem(LS_SESSION); me = null; nav = "home"; route(); }

/* ---------- لوحة الصدارة: الأصدقاء المقبولون + أنا فقط (الأدمن يرى الكل في لوحته) ---------- */
// آخر خطأ من استعلام profiles (للتشخيص في لوحة الأدمن) — يُصفَّر في بداية renderAdmin
window.__eaProfilesError = null;
function eaSetProfilesError(e) { if (!e) return; window.__eaProfilesError = (e.message || String(e)) + (e.code ? " (" + e.code + ")" : ""); }
async function loadBoard(adminScope = false) {
  const approved = DEMO
    ? demoUsers().filter((u) => u.status === "approved").sort((a, b) => (b.xp || 0) - (a.xp || 0))
    : (await (async () => { try { const { data, error } = await sb.from("profiles").select("*").eq("status", "approved").order("xp", { ascending: false }).limit(10); if (error) eaSetProfilesError(error); return data || []; } catch (e) { eaSetProfilesError(e); return []; } })());
  if (adminScope && me?.is_admin) return approved;
  const ids = await loadFriendIds(); ids.add(me.id);
  return approved.filter((u) => ids.has(u.id));
}
async function loadPending() {
  if (DEMO) return demoUsers().filter((u) => u.status === "pending");
  try { const { data, error } = await sb.from("profiles").select("*").eq("status", "pending").order("created_at", { ascending: true }); if (error) eaSetProfilesError(error); return data || []; } catch (e) { eaSetProfilesError(e); return []; }
}
/* الضيوف (ea-v18): من دخل «كضيف بدون تسجيل» — يُقرأ من guest_visits (part17)، للأدمن فقط */
async function loadGuestVisits() {
  if (DEMO || !sb) return { rows: [], error: null };
  try {
    const { data, error } = await sb.from("guest_visits").select("*").order("created_at", { ascending: false }).limit(50);
    return { rows: data || [], error: error || null };
  } catch (e) { return { rows: [], error: e }; }
}
function eaDeviceLabel(ua) {
  const parts = String(ua || "").split("||");
  const u = parts[0] || "";
  const geo = (parts[1] || "").split("|");
  const os = /Android/i.test(u) ? "أندرويد" : /iPhone/i.test(u) ? "آيفون" : /iPad/i.test(u) ? "آيباد" : /Windows/i.test(u) ? "ويندوز" : /Macintosh|Mac OS/i.test(u) ? "ماك" : /Linux/i.test(u) ? "لينكس" : "جهاز غير معروف";
  const br = /Edg\//i.test(u) ? "Edge" : /Chrome\//i.test(u) ? "كروم" : /Firefox\//i.test(u) ? "فايرفوكس" : /Safari\//i.test(u) ? "سفاري" : "";
  /* موديل الهاتف إن أظهره المتصفح (غالباً مخفي في كروم الحديث) */
  let model = "";
  const m = u.match(/Android [^;]+;\s*([^;)]+)/i);
  if (m) {
    model = m[1].replace(/\s*Build\/.*$/i, "").trim();
    if (!model || model === "K" || model.length > 40) model = "";
  }
  const arCountry = { Egypt: "مصر", Sudan: "السودان", "Saudi Arabia": "السعودية", "United Arab Emirates": "الإمارات", Qatar: "قطر", Libya: "ليبيا", Kuwait: "الكويت", Oman: "عُمان", Bahrain: "البحرين", Jordan: "الأردن", Iraq: "العراق", Yemen: "اليمن", Ethiopia: "إثيوبيا", Chad: "تشاد", "South Sudan": "جنوب السودان" };
  const arCity = { Cairo: "القاهرة", Giza: "الجيزة", Alexandria: "الإسكندرية", Khartoum: "الخرطوم", Omdurman: "أم درمان", "Port Sudan": "بورتسودان", Riyadh: "الرياض", Jeddah: "جدة", Dubai: "دبي", Doha: "الدوحة", Tripoli: "طرابلس" };
  const bits = [];
  if (model) bits.push("📱 " + model);
  bits.push(br ? os + " • " + br : os);
  if (geo[0]) bits.push("🌍 " + (arCountry[geo[0]] || geo[0]) + (geo[1] ? " – " + (arCity[geo[1]] || geo[1]) : ""));
  return bits.join(" • ");
}
async function setApproval(userId, approve) {
  if (DEMO) {
    const users = demoUsers();
    if (approve && users.filter((u) => u.status === "approved").length >= APP_CONFIG.MAX_USERS) return toast(`⛔ الحد الأقصى ${APP_CONFIG.MAX_USERS} أشخاص — لا يمكن اعتماد المزيد`);
    const u = users.find((x) => x.id === userId); if (!u) return;
    u.status = approve ? "approved" : "rejected"; saveDemoUsers(users);
    toast(approve ? `✅ تم اعتماد ${u.username}` : `❌ تم رفض ${u.username}`);
    renderAdmin(); return;
  }
  if (approve) { const { count } = await sb.from("profiles").select("id", { count: "exact", head: true }).eq("status", "approved"); if ((count || 0) >= APP_CONFIG.MAX_USERS) return toast(`⛔ الحد الأقصى ${APP_CONFIG.MAX_USERS} أشخاص`); }
  await sb.from("profiles").update({ status: approve ? "approved" : "rejected" }).eq("id", userId);
  await sb.from("approvals").update({ status: approve ? "approved" : "rejected", decided_by: me.id, decided_at: new Date().toISOString() }).eq("user_id", userId);
  toast(approve ? "✅ تم الاعتماد" : "❌ تم الرفض"); renderAdmin();
}

/* ---------- التحدي اليومي (50 كلمة جديدة كل يوم حسب التاريخ) ---------- */
function dailyWords(dateStr) {
  const rand = rng(hashStr("daily-" + dateStr));
  // الكلمات متدرجة حسب المستوى: المبتدئ كلمات يومية أكثر، والمتقدم مصطلحات تقنية أكثر — المجموع دائماً 50
  const mix = { beginner: [40, 5, 5], basics: [35, 8, 7], intermediate: [30, 10, 10], advanced: [25, 12, 13] }[(me && me.level) || "basics"] || [30, 10, 10];
  const general = shuffle(DAILY_WORDS, rand).slice(0, mix[0]);
  const comp = shuffle(COMPUTER_DAILY_WORDS, rng(hashStr("comp-" + dateStr))).slice(0, mix[1]);
  const eng = shuffle(ENGINEERING_DAILY_WORDS, rng(hashStr("eng-" + dateStr))).slice(0, mix[2]);
  return [...general, ...comp, ...eng]; // 50 كلمة جديدة كل يوم: عامة + كمبيوتر + هندسة حسب المستوى
}
/* ---------- كلمات الشهر: مجموعة جديدة كل أول شهر ---------- */
function monthlyWords(dateStr) {
  const monthKey = (dateStr || todayStr()).slice(0, 7); // YYYY-MM
  const pool = [...DAILY_WORDS, ...COMPUTER_DAILY_WORDS, ...ENGINEERING_DAILY_WORDS];
  return shuffle(pool, rng(hashStr("month-" + monthKey))).slice(0, 20);
}
function monthNameAr(monthKey) {
  const names = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const m = parseInt((monthKey || "").slice(5, 7), 10);
  return names[m - 1] || monthKey;
}
/* كلمات الأسبوع للاختبار الأسبوعي: كلمات أيام الاثنين..اليوم بدون تكرار */
function weekDailyWords() {
  const seen = new Set(); const out = [];
  const start = new Date(weekStartStr());
  for (let i = 0; i < 7; i++) { const d = new Date(start); d.setDate(d.getDate() + i); if (d > new Date()) break; const ds = d.toISOString().slice(0, 10); for (const w of dailyWords(ds)) if (!seen.has(w.en)) { seen.add(w.en); out.push(w); } }
  return out;
}
function dailyDone() { return me?.daily_done_date === todayStr(); }

/* ---------- المهام اليومية والأسبوعية ---------- */
function dailyTasks() {
  const doneLessonsToday = (me.today_lessons || {})[todayStr()] || 0;
  return [
    { id: "d1", name: "أكمل درساً واحداً", desc: "أي درس من مسارك", xp: 30, done: doneLessonsToday >= 1, prog: `${Math.min(doneLessonsToday, 1)}/1` },
    { id: "d2", name: "اجمع 100 نقطة اليوم", desc: `جمعت ${xpToday()} نقطة`, xp: 30, done: xpToday() >= 100, prog: `${Math.min(xpToday(), 100)}/100` },
    { id: "d3", name: "أكمل تحدي اليوم", desc: "50 كلمة جديدة", xp: 50, done: dailyDone(), prog: dailyDone() ? "1/1" : "0/1" },
  ];
}
function weeklyTasks() {
  const weekLessons = doneLessons().length; // مبسط: إجمالي الدروس — يُحسب أسبوعياً في السيرفر
  return [
    { id: "w1", name: "أكمل 5 دروس هذا الأسبوع", desc: "درس كل يوم تقريباً", xp: 100, done: weekLessons >= 5, prog: `${Math.min(weekLessons, 5)}/5` },
    { id: "w2", name: "سلسلة 5 أيام", desc: "تعلم 5 أيام متتالية", xp: 100, done: (me.streak || 0) >= 5, prog: `${Math.min(me.streak || 0, 5)}/5` },
    { id: "w3", name: "أكمل درس كمبيوتر", desc: "من مسار الكمبيوتر بالإنجليزي", xp: 80, done: doneLessons().some((x) => x.startsWith("c")), prog: doneLessons().some((x) => x.startsWith("c")) ? "1/1" : "0/1" },
    { id: "w4", name: "أكمل درس هندسة", desc: "من مسار إنجليزي المهندسين", xp: 80, done: doneLessons().some((x) => x.startsWith("g")), prog: doneLessons().some((x) => x.startsWith("g")) ? "1/1" : "0/1" },
  ];
}


/* ================= الواجهات ================= */
function renderHeader() {
  if (!me) return;
  $("#headerXp").textContent = me.xp || 0;
  $("#headerStreak").textContent = "🔥 " + (me.streak || 0);
  const hp = $("#headerHearts"); if (hp) hp.textContent = heartsHTML();
  const av = $("#headerAvatar");
  if (av) { const u = avatarURL(); if (u) { av.src = u; av.classList.remove("hidden"); } else av.classList.add("hidden"); }
  const tb = $("#themeToggle"); if (tb) tb.textContent = getTheme() === "dark" ? "☀️" : "🌙";
}
function goProfile() { nav = "profile"; route(); }
function setNav(n) { playSound("click"); if (n !== "chat") clearInterval(chatTimer); if (n !== "listen") stopListen(); nav = n; document.querySelectorAll("#bottomNav button").forEach((b) => b.classList.toggle("active", b.dataset.nav === n)); route(); }
document.querySelectorAll("#bottomNav button").forEach((b) => b.addEventListener("click", () => setNav(b.dataset.nav)));

/* ---------- القائمة الجانبية (درج ☰): كل الأقسام في مكان واحد ---------- */
function drawerSections() {
  const hard = getHard().length, favs = getFavs().length, due = srsDueList().length;
  const secs = [
    { title: "تعلّم", items: [
      { ico: "🏠", nav: "home", name: "الرئيسية", desc: "ملفك ودرسك اليوم" },
      { ico: "🎯", nav: "daily", name: "تحدي اليوم", desc: "50 كلمة جديدة كل يوم" },
      { ico: "🪜", nav: "stages", name: "المراحل", desc: "24 مرحلة بالترتيب" },
      { ico: "🎬", nav: "videos", name: "تعلّم بالفيديو", desc: "فيديوهات الأدمن", hide: !customVideos.length },
      { ico: "🎙️", nav: "pronounce", name: "تدريب النطق", desc: "اسمع وسجّل وقارن" },
      { ico: "🎧", nav: "listen", name: "استماع فقط", desc: "تعلّم وأنت سايق أو ماشي" },
      { ico: "📖", nav: "grammar", name: "القواعد", desc: "مضارع، ماضي، أسئلة" },
      { ico: "📚", nav: "stories", name: "قصص قصيرة", desc: "اقرأ وترجم" },
    ]},
    { title: "مراجعة وألعاب", items: [
      { ico: "📕", nav: "hard", name: "كلماتي الصعبة", desc: due ? `⏰ ${due} كلمة للمراجعة اليوم` : `${hard} كلمة`, badge: due },
      { ico: "⭐", nav: "favs", name: "كلماتي المحفوظة", desc: `${favs} كلمة` },
      { ico: "💬", nav: "sentences", name: "جمل يومية", desc: "سوق، شغل، تلفون" },
      { ico: "🎮", nav: "games", name: "الألعاب", desc: "سرعة، مطابقة، ترتيب" },
      { ico: "📝", nav: "exam", name: "وضع الامتحان", desc: "10 أسئلة بوقت" },
      { ico: "🗓️", nav: "weeklytest", name: "اختبار الأسبوع", desc: "20 كلمة من كلمات الأسبوع" },
      { ico: "🎓", nav: "monthlyexam", name: "الامتحان الشهري", desc: "20 سؤالاً + شهادة" },
    ]},
    { title: "أصدقاء ومنافسة", items: [
      { ico: "🏆", nav: "board", name: "لوحة الصدارة", desc: "أصدقائي فقط" },
      { ico: "💬", nav: "chat", name: "دردشة الأصدقاء", desc: "اكتبوا إنجليزي فقط" },
      { ico: "👤", nav: "profile", name: "ملفي الشخصي", desc: "أوسمتي وشهاداتي" },
    ]},
    { title: "حسابي", items: [
      { ico: "⚙️", nav: "settings", name: "الإعدادات", desc: "أصدقاء، صوت، نسخة احتياطية" },
    ]},
  ];
  if (me?.is_admin) secs.push({ title: "الأدمن", items: [{ ico: "👑", nav: "admin", name: "لوحة الأدمن", desc: "اعتماد الأعضاء والتقارير" }] });
  /* امتدادات الجولتين 2 و3 (ملفات app2.js / app2b.js / app3.js / app3b.js) */
  if (window.EA_DRAWER_FNS) for (const f of window.EA_DRAWER_FNS) { try { secs.push(...f()); } catch {} }
  return secs;
}
function renderDrawerNav() {
  const el = $("#drawerNav"); if (!el) return;
  /* إصلاح 2026-12-07: عناصر app6/app7 كانت بصيغة {name, route} بلا ico/nav/desc،
     فطبع `${i.ico}` كلمة "undefined" حرفياً وتداخلت مع الاسم، وdrawerGo('undefined')
     كان يفتح لا شيء. هنا نطبّع كل الحقول ونقبل nav أو route، ولا نعرض <small> إلا
     بوجود وصف غير فارغ. */
  el.innerHTML = drawerSections().map((s) => `<div class="drawer-sec">${esc(s.title)}</div>` + s.items.filter((i) => !i.hide).map((i) => {
    const nav = i.nav || i.route || "";
    const ico = i.ico || "";
    const name = i.name || "";
    const desc = (typeof i.desc === "string" && i.desc.trim()) ? i.desc : "";
    return `<button class="drawer-item" onclick="drawerGo('${esc(nav)}')">${ico ? `<span class="ico">${esc(ico)}</span>` : ""}<span style="flex:1">${esc(name)}${i.badge ? ` <span style="background:var(--amber);color:#111;border-radius:10px;padding:1px 7px;font-size:11px">${i.badge}</span>` : ""}${desc ? `<small>${esc(desc)}</small>` : ""}</span><span>‹</span></button>`;
  }).join("")).join("");
}
function openDrawer() { renderDrawerNav(); document.body.classList.add("drawer-open"); $("#drawerOverlay").classList.add("open"); $("#drawer").classList.add("open"); }
function closeDrawer() { document.body.classList.remove("drawer-open"); $("#drawerOverlay").classList.remove("open"); $("#drawer").classList.remove("open"); }
function drawerGo(n) { closeDrawer(); if (n === "admin") { renderAdmin(); return; } setNav(n); }

function route() {
  const header = $("#appHeader"), navEl = $("#bottomNav");
  if (!me) { header.classList.add("hidden"); navEl.classList.add("hidden"); renderAuth(); return; }
  if (me.status === "pending") { header.classList.add("hidden"); navEl.classList.add("hidden"); renderPending(); return; }
  if (me.status === "rejected") { header.classList.add("hidden"); navEl.classList.add("hidden"); view.innerHTML = `<div class="card center"><div class="big">❌</div><h2>تم رفض طلبك</h2><p class="muted">تواصل مع الأدمن (أواب) إذا كان هذا خطأ.</p><button class="btn ghost" onclick="signOut()">تسجيل الخروج</button></div>`; return; }
  header.classList.remove("hidden"); navEl.classList.remove("hidden");
  renderHeader();
  if (nav === "home") renderHome();
  else if (nav === "games") renderGames();
  else if (nav === "daily") renderDaily();
  else if (nav === "board") renderBoard();
  else if (nav === "settings") renderSettings();
  else if (nav === "videos") renderVideos();
  else if (nav === "stages") renderStages();
  else if (nav === "pronounce") renderPronounce();
  else if (nav === "profile") renderProfile();
  else if (nav === "hard") renderHardWords();
  else if (nav === "favs") renderFavs();
  else if (nav === "sentences") renderSentences();
  else if (nav === "exam") renderExam();
  else if (nav === "chat") renderChat();
  else if (nav === "grammar") renderGrammar();
  else if (nav === "listen") renderListen();
  else if (nav === "stories") renderStories();
  else if (nav === "weeklytest") renderWeeklyTest();
  else if (nav === "monthlyexam") renderMonthlyExam();
  else if (window.EA_ROUTES && EA_ROUTES[nav]) { try { EA_ROUTES[nav](); } catch (e) { view.innerHTML = `<div class="card center"><h2>حدث خطأ</h2><p class="muted">تعذر فتح هذا القسم — جرّب مرة أخرى.</p><button class="btn" onclick="setNav('home')">رجوع للرئيسية</button></div>`; } }
  else renderHome();
}

function levelOptions(selected) {
  return LEVELS.map((l) => `<option value="${l.id}" ${l.id === selected ? "selected" : ""}>${l.nameAr} — ${l.nameEn} (${l.code})</option>`).join("");
}

function renderAuth() {
  view.innerHTML = `
  <div class="card center">
    <div class="hero-logo">${logoHTML()}</div>
    <div class="big">${esc(APP_CONFIG.APP_NAME_EN)}</div>
    <h2 style="color:var(--accent)">${esc(APP_CONFIG.APP_NAME_AR)}</h2>
    <p class="muted">${esc(APP_CONFIG.APP_TAGLINE)} — تعلّم الإنجليزية باللعب والمنافسة مع أصدقائك، حتى 10 أشخاص.</p>
    <div class="tabs"><button id="tabLogin" class="active" onclick="showAuthTab('login')">تسجيل دخول</button><button id="tabSignup" onclick="showAuthTab('signup')">حساب جديد</button></div>
    <div id="authLogin">
      <label>البريد الإلكتروني</label><input id="liEmail" type="email" placeholder="example@mail.com" dir="ltr">
      <label>كلمة السر</label><input id="liPass" type="password" placeholder="••••••" dir="ltr">
      <button class="btn" onclick="doLogin()">دخول 🚀</button>
    </div>
    <div id="authSignup" class="hidden">
      <label>اسم المستخدم (يظهر لأصدقائك)</label><input id="suName" placeholder="مثال: أواب">
      <label>البريد الإلكتروني</label><input id="suEmail" type="email" placeholder="example@mail.com" dir="ltr">
      <label>كلمة السر (6 أحرف على الأقل)</label><input id="suPass" type="password" placeholder="••••••" dir="ltr">
      <label>مستواك في الإنجليزي — اختره الآن، وتقدر تغيره لاحقاً</label>
      <select id="suLevel">${levelOptions("basics")}</select>
      <button class="btn blue" onclick="renderPlacement()">🎯 اختبر نفسك لتحديد مستواك</button>
      <button class="btn green" onclick="doSignup()">إنشاء حسابي 🎓</button>
      <p class="muted">بعد التسجيل حسابك يبقى <b>قيد الانتظار</b> حتى يوافق عليك الأدمن (أواب) — أول حساب يُنشأ في التطبيق هو الأدمن تلقائياً.</p>
    </div>
    <button class="btn ghost" onclick="r4GuestLogin()">🚀 جرّب كضيف بدون تسجيل</button>
    <p class="muted">وضع الضيف: جرّب الدروس على هذا الهاتف فقط — أنشئ حساباً لاحقاً لحفظ تقدمك ومزامنته.</p>
  </div>`;
}
function showAuthTab(t) {
  $("#tabLogin").classList.toggle("active", t === "login");
  $("#tabSignup").classList.toggle("active", t === "signup");
  $("#authLogin").classList.toggle("hidden", t !== "login");
  $("#authSignup").classList.toggle("hidden", t !== "signup");
}
async function doLogin() { await signIn($("#liEmail").value.trim(), $("#liPass").value); }
async function doSignup() { await signUp($("#suName").value, $("#suEmail").value.trim(), $("#suPass").value, $("#suLevel").value); }

function renderPending() {
  view.innerHTML = `<div class="card center"><div class="big">⏳</div><h2>أهلاً ${esc(me.username)}!</h2>
  <p class="muted">حسابك مسجل ومستواك: <b>${esc(levelOf(me.level).nameAr)}</b><br>لكنك الآن <b>قيد الانتظار</b> — الأدمن (أواب) لازم يوافق عليك أولاً من لوحة الأدمن، وبعدها تقدر تتعلم وتنافس.</p>
  <button class="btn" onclick="loadMe()">تحديث الحالة 🔄</button>
  <button class="btn ghost" onclick="signOut()">تسجيل الخروج</button></div>`;
}

/* ---------- بطاقة الملف في أعلى الرئيسية: صورة + اسم قابل للتعديل + تقدم ---------- */
function profileHeroHTML() {
  const lvl = xpLevel(me.xp || 0); const av = avatarURL();
  return `<div class="profile-hero">
  <div class="row">
    <div class="avatar-wrap">
      ${av ? `<img src="${av}" alt="صورتي" onclick="goProfile()">` : `<div class="avatar-fallback">${logoHTML()}</div>`}
      <label class="avatar-edit" title="تغيير الصورة">📷<input type="file" accept="image/*" class="hidden" onchange="handleAvatarUpload(this); setTimeout(renderHome, 600)"></label>
    </div>
    <div style="flex:1;min-width:0">
      <h2><span id="heroNameText">${esc(me.username)}</span> <button class="name-edit-btn" onclick="editHeroName()">✏️ تعديل</button></h2>
      <div class="sub">${esc(me.email)} • ${esc(levelOf(me.level).nameAr)} (${esc(levelOf(me.level).code)})</div>
      <span class="lvl-name">${lvl.icon} ${esc(lvl.name)}</span>
    </div>
  </div>
  <div class="hero-stats">
    <div class="hero-stat"><b>${me.xp || 0}</b><span>نقطة XP</span></div>
    <div class="hero-stat"><b>${me.streak || 0} 🔥</b><span>سلسلة أيام</span></div>
    <div class="hero-stat"><b>${doneLessons().length}/${totalLessons()}</b><span>دروس</span></div>
    <div class="hero-stat"><b>${(me.badges || []).length}</b><span>أوسمة 🏅</span></div>
  </div>
  <div class="progress"><i style="width:${progressPct()}%"></i></div>
  <div class="hero-progress-label">تقدمك العام: ${progressPct()}% — ${doneLessons().length} من ${totalLessons()} درساً</div>
  </div>`;
}
function editHeroName() {
  const el = document.getElementById("heroNameText"); if (!el) return;
  el.outerHTML = `<span style="display:flex;gap:6px"><input id="heroNameInput" value="${esc(me.username)}" style="flex:1;margin:0;padding:6px 10px;color:#111"><button class="name-edit-btn" onclick="saveHeroName()">✓ حفظ</button></span>`;
  const inp = document.getElementById("heroNameInput"); if (inp) { inp.focus(); inp.select(); }
}
async function saveHeroName() {
  const v = ($("#heroNameInput").value || "").trim(); if (v.length < 2) return toast("✏️ الاسم حرفان على الأقل");
  me.username = v; await persistMe(); toast("✅ تم تغيير اسمك إلى " + v); renderHeader(); renderHome();
}
/* ---------- خطتي: الدرس المقترح حسب مستواك وأخطائك ---------- */
function recommendNextLesson() {
  const myLevel = levelOf(me.level);
  const inLevel = LESSONS.filter((l) => l.level === myLevel.id && !doneLessons().includes(l.id));
  if (inLevel.length) return { lesson: inLevel[0], reason: "التالي في مسارك: " + myLevel.nameAr };
  const any = allLessons().find((l) => !doneLessons().includes(l.id));
  if (any) return { lesson: any, reason: "أكملت مسارك — درس جديد من مسار آخر" };
  return null;
}
/* ---------- إحصاءات المجموعة هذا الأسبوع (من النشاط) ---------- */
async function groupWeekStats() {
  const feed = await loadActivity(50); const start = weekStartStr();
  let lessons = 0, xp = 0;
  for (const f of feed) { if ((f.created_at || "").slice(0, 10) < start) continue; if (f.kind === "lesson_done") lessons++; }
  const wc = weeklyChallengeCache || (await weeklyChallenge());
  xp = wc.reduce((a, w) => a + w.points, 0);
  return { lessons, xp, members: wc.length };
}
async function claimGroupGoal() {
  const key = "ea_groupgoal_" + weekStartStr();
  if (localStorage.getItem(key)) return toast("✅ استلمت مكافأة هدف المجموعة هذا الأسبوع بالفعل");
  localStorage.setItem(key, "1");
  await awardXp(100, "group-goal"); await logActivity("badge", "ساعد في تحقيق هدف المجموعة الأسبوعي 🎉 (+100 نقطة)");
  toast("🎉 مبروك! المجموعة حققت الهدف — +100 نقطة لك!"); renderHome();
}
async function claimLeagueWin() {
  const key = "ea_league_" + weekStartStr();
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, "1");
  me.league_wins = (me.league_wins || 0) + 1; await persistMe(); checkBadges();
}
function checkOvertaken() {
  // يُستدعى من لوحة الصدارة: لو صديق تفوق عليك منذ آخر مرة، نبهك مرة واحدة في اليوم
  const key = "ea_overtake_" + todayStr();
  if (localStorage.getItem(key)) return;
  loadBoard().then((board) => {
    const top = board.find((u) => u.id !== me.id);
    if (top && (top.xp || 0) > (me.xp || 0)) { localStorage.setItem(key, "1"); toast(`👀 ${top.username} تفوق عليك في النقاط (${top.xp} مقابل ${me.xp}) — العب درساً واستعد الصدارة!`); }
  }).catch(() => {});
}
/* ---------- كلمات مقترحة معتمدة + تحديات جماعية (part9) ---------- */
async function loadApprovedSuggestions() {
  if (DEMO) { try { return JSON.parse(localStorage.getItem("ea_sugg_approved") || "[]"); } catch { return []; } }
  try { const { data } = await sb.from("word_suggestions").select("*").eq("status", "approved").order("created_at", { ascending: false }).limit(10); return data || []; }
  catch { return []; }
}
async function loadGroupChallenges() {
  if (DEMO) { try { return JSON.parse(localStorage.getItem("ea_group_ch") || "[]"); } catch { return []; } }
  try { const { data } = await sb.from("group_challenges").select("*").order("created_at", { ascending: false }).limit(5); return data || []; }
  catch { return []; }
}
async function cheerFriend(id, name) {
  playSound("cheer");
  await logActivity("cheer", `شجع ${name} 👏 — «واصل، أنت تقدر!»`);
  toast(`👏 شجعت ${name}!`); renderBoard();
}

async function renderHome() {
  const lvl = xpLevel(me.xp || 0);
  const myLevel = levelOf(me.level);
  const feed = await loadActivity(8);
  weeklyChallengeCache = await weeklyChallenge();
  await loadCustomLessons(); await loadCustomVideos();
  const wotd = wordOfTheDay();
  const rec = recommendNextLesson();
  const due = srsDueList();
  const gstats = await groupWeekStats();
  const gch = await loadGroupChallenges();
  const groupGoalDone = gstats.lessons >= 50;
  const groupGoalClaimed = !!localStorage.getItem("ea_groupgoal_" + weekStartStr());
  const leader = weeklyChallengeCache && weeklyChallengeCache[0];
  if (leader && leader.user_id === me.id && leader.points > 0) claimLeagueWin();
  const trackCard = (track, pct, done, total) => `
    <div class="card"><h3>${track.id === "computer" ? "💻" : "🏗️"} ${esc(track.titleAr)} <span class="muted">— ${esc(track.titleEn)}</span></h3>
    <p class="muted">${esc(track.desc)}</p>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <p class="muted">${done}/${total} دروس • ${pct}%</p>
    ${track.lessons.map((l) => lessonRow(l)).join("")}</div>`;
  view.innerHTML = `
  ${profileHeroHTML()}
  ${window.EA_HOME_HTML ? window.EA_HOME_HTML.map((f) => { try { return f(); } catch { return ""; } }).join("") : ""}
  ${rec ? `<div class="card" style="border-color:var(--amber)"><h3>🎯 درسك المقترح</h3><p class="muted">${esc(rec.reason)}</p><button class="btn" onclick="openLesson('${rec.lesson.id}')">ابدأ: ${esc(rec.lesson.titleAr)} — ${esc(rec.lesson.titleEn)} ←</button>${continueHTML()}</div>` : `<div class="card"><h3>🎉 أكملت كل الدروس!</h3><p class="muted">أحسنت — راجع دروسك أو انتظر دروساً جديدة من الأدمن.</p></div>`}
  <div class="card"><h3>🎯 تحدي اليوم — 50 كلمة جديدة</h3><p class="muted">${dailyDone() ? "✅ أكملت تحدي اليوم — تعال غداً لكلمات جديدة!" : "كلمات جديدة بانتظارك، وسلسلتك " + (me.streak || 0) + " يوم تستمر بإكماله!"}</p><button class="btn" onclick="setNav('daily')">🎯 ${dailyDone() ? "مراجعة تحدي اليوم" : "ابدأ تحدي اليوم"}</button></div>
  ${due.length ? `<div class="card" style="border-color:var(--amber)"><h3>📕 مراجعة اليوم</h3><p class="muted">عندك <b>${due.length} كلمة صعبة</b> حان وقت مراجعتها (تكرار متباعد) — راجعها الآن قبل أن تنساها.</p><button class="btn" onclick="setNav('hard')">🔁 ابدأ المراجعة (${due.length})</button></div>` : ""}
  ${!dailyDone() ? `<div class="card" style="border-color:var(--amber)"><h3>🔔 تذكير اليوم</h3><p class="muted">لم تكمل تحدي اليوم بعد — 50 كلمة جديدة بانتظارك، وسلسلتك ${me.streak || 0} يوم تستمر بإكماله! اضغط الزر وابدأ قبل أن ينتهي اليوم.</p><button class="btn" onclick="setNav('daily')">🎯 أكمل تحدي اليوم الآن</button></div>` : ""}
  ${usualHourCardHTML()}
  ${new Date().getHours() >= 18 && !dailyDone() && (me.streak || 0) >= 1 ? `<div class="card" style="border-color:#dc2626"><h3>⏰ تنبيه السلسلة — المساء!</h3><p class="muted">الساعة تجاوزت 6 مساءً ولم تكمل تحدي اليوم بعد — سلسلتك <b>${me.streak} يوم</b> ستنقطع الليلة لو لم تكمله! خذ 5 دقائق وأكمل التحدي الآن.</p><button class="btn" onclick="setNav('daily')">🎯 أكمل التحدي قبل نهاية اليوم</button></div>` : ""}
  <div class="card"><h3>🤝 هدف المجموعة هذا الأسبوع — ${gstats.lessons}/50 درساً</h3>
    <div class="progress"><i style="width:${Math.min(100, Math.round((gstats.lessons / 50) * 100))}%"></i></div>
    <p class="muted">${gstats.lessons} درساً أكملتها المجموعة هذا الأسبوع • ${gstats.xp} نقطة جماعية • ${gstats.members} مشارك</p>
    ${groupGoalDone ? (groupGoalClaimed ? `<p class="muted">✅ استلمت مكافأتك (+100 نقطة) — أحسنتم جميعاً!</p>` : `<button class="btn" onclick="claimGroupGoal()">🎉 حققنا الهدف! استلم +100 نقطة</button>`) : `<p class="muted">لو أكملت المجموعة 50 درساً هذا الأسبوع، كل واحد يأخذ +100 نقطة! 🎉</p>`}</div>
  ${gch.length ? gch.map((c) => `<div class="card"><h3>⚔️ تحدي جماعي من الأدمن: ${esc(c.title)}</h3><p class="muted">الهدف: ${c.target} ${c.kind === "lessons" ? "درساً" : c.kind === "words" ? "كلمة" : "نقطة"} • آخر موعد: ${esc(c.deadline || "بدون موعد")}</p><button class="btn ghost" onclick="setNav('daily')">شارك في التحدي ←</button></div>`).join("") : ""}
  ${leader ? `<div class="card"><h3>🏆 تحدي الأسبوع</h3><p class="muted">متصدر هذا الأسبوع بين أصدقائك: <b>${esc(leader.username)}</b> — ${leader.points} نقطة ${leader.user_id === me.id ? "(أنت! 👑)" : ""}</p><button class="btn ghost small" onclick="setNav('board')">عرض تحدي الأسبوع</button></div>` : ""}
  <div id="adminBox"></div>
  ${me.is_admin ? `<button class="btn navy" onclick="renderAdmin()">👑 لوحة الأدمن — اعتماد الأعضاء والتقارير</button>` : ""}
  ${dailyGoalHTML()}
  <div class="card"><h3>📖 كلمة اليوم</h3><p><b class="en-word">${esc(wotd.en)}</b> <span class="ar" style="color:var(--accent)">${esc(wotd.ar)}</span> <small class="muted">${esc(wotd.pron)}</small></p><p class="muted">${esc(wotd.ex)} — ${esc(wotd.exAr)}</p><button class="speak-btn" onclick="speak('${esc(wotd.en)}')">🔊</button><button class="speak-btn" title="اسمع الجملة كاملة" onclick="speak('${esc(wotd.ex)}')">🗣️</button><button class="speak-btn" title="نطق بطيء" onclick="speakSlow('${esc(wotd.en)}')">🐢</button></div>
  <div class="card"><h3>🔍 ابحث في كلماتك</h3><input id="wordSearch" placeholder="اكتب كلمة إنجليزية أو عربية…" oninput="doWordSearch(this.value)"><div id="searchResults"></div></div>
  <div class="card"><h3>🎓 تعلّم بطرق مختلفة</h3>
    <p class="muted">اختر طريقتك — كلها خفيفة على النت الضعيف، بدون تحميل مسبق. باقي الأقسام في القائمة الجانبية ☰.</p>
    <button class="btn" onclick="setNav('stages')">🪜 المراحل — 24 مرحلة، مرحلة لكل درس</button>
    ${customVideos.length ? `<button class="btn navy" onclick="setNav('videos')">🎬 تعلّم بالفيديو — يشتغل بس لما تضغط تشغيل</button>` : ""}
    <button class="btn" onclick="setNav('pronounce')">🎙️ تدريب النطق — سجّل صوتك وقارنه</button>
    <button class="btn navy" onclick="setNav('listen')">🎧 استماع فقط — تعلّم وأنت سايق أو ماشي</button>
    <button class="btn" onclick="setNav('grammar')">📖 القواعد — مضارع، ماضي، أسئلة</button>
    <button class="btn navy" onclick="setNav('stories')">📚 قصص قصيرة — اقرأ وترجم</button>
    <button class="btn" onclick="setNav('hard')">📕 كلماتي الصعبة (${getHard().length}) — راجع أخطاءك حتى تحفظها</button>
    <button class="btn navy" onclick="setNav('favs')">⭐ كلماتي المحفوظة (${getFavs().length})</button>
    <button class="btn" onclick="setNav('sentences')">💬 جمل من الحياة اليومية — السوق، الشغل، التلفون</button>
    <button class="btn navy" onclick="setNav('weeklytest')">🗓️ اختبار الأسبوع — 20 كلمة من كلمات الأسبوع</button>
    <button class="btn" onclick="renderExam()">📝 وضع الامتحان — 10 أسئلة، 15 ثانية لكل سؤال</button>
    <button class="btn navy" onclick="setNav('monthlyexam')">🎓 الامتحان الشهري — 20 سؤالاً + شهادة</button>
    <button class="btn ghost" onclick="goProfile()">👤 ملفي الشخصي</button></div>
  ${customLessons.length ? `<div class="card"><h3>📚 دروس جديدة من الأدمن</h3>${customLessons.map((l) => lessonRow(l)).join("")}</div>` : ""}
  <div class="card"><h3>📘 مسارك: ${esc(myLevel.nameAr)} (${esc(myLevel.code)})</h3><p class="muted">${esc(myLevel.desc)}</p>
    <div class="progress"><i style="width:${levelPathPct(myLevel.id)}%"></i></div><p class="muted">${levelPathPct(myLevel.id)}% من مسارك</p>
    ${LESSONS.filter((l) => l.level === myLevel.id).map((l) => lessonRow(l)).join("")}
    <details><summary style="cursor:pointer;color:var(--accent)">عرض كل المستويات والدروس</summary>
    ${LEVELS.map((lv) => `<h3 style="margin-top:12px"><span class="level-tag">${esc(lv.nameAr)}</span></h3>${LESSONS.filter((l) => l.level === lv.id).map((l) => lessonRow(l)).join("")}`).join("")}</details>
  </div>
  ${trackCard(COMPUTER_TRACK, computerPct(), doneLessons().filter((x) => x.startsWith("c")).length, 4)}
  ${trackCard(ENGINEERING_TRACK, engineeringPct(), doneLessons().filter((x) => x.startsWith("g")).length, 4)}
  <div class="card"><h3>✅ مهام اليوم</h3>${dailyTasks().map((t) => taskRow(t)).join("")}
    <h3 style="margin-top:14px">📅 مهام الأسبوع</h3>${weeklyTasks().map((t) => taskRow(t)).join("")}
    <p class="muted">المهام تعطي نقاطاً إضافية عند إكمالها — ليست مجرد ضغط أزرار، لازم تخلص الدرس أو التحدي فعلاً.</p></div>
  <div class="card"><h3>🏅 أوسمتي</h3><div class="badge-grid">${BADGES.map((b) => `<div class="badge ${me.badges?.includes(b.id) ? "" : "locked"}"><span class="ico">${b.icon}</span>${esc(b.name)}<br><small class="muted">${esc(b.desc)}</small></div>`).join("")}</div>
    <h3 style="margin-top:14px">🎁 مكافآت النقاط</h3>${REWARDS.map((r) => `<p class="muted">${(me.xp || 0) >= r.xp ? "✅" : "🔒"} <b>${r.xp} نقطة:</b> ${esc(r.name)} — ${esc(r.desc)}</p>`).join("")}</div>
  <div class="card"><h3><span class="live-dot"></span>لوحة النشاط — من يتعلم الآن؟</h3>
    <p class="muted">عندما يبدأ أي صديق درساً أو يكمل تحدياً يظهر هنا فوراً.</p>
    ${feed.length ? feed.map((f) => `<div class="feed-item"><span class="ico">${KIND_ICON[f.kind] || "📌"}</span><div><b>${esc(f.username)}</b> ${esc(f.text)}<small>${timeAgo(f.created_at)} ${isLive(f.created_at) ? "• 🟢 يتعلم الآن" : ""}</small></div></div>`).join("") : `<p class="muted">لا نشاط بعد — كن أول من يبدأ درساً اليوم!</p>`}
    <button class="btn ghost small" onclick="renderHome()">تحديث النشاط 🔄</button></div>`;
}

function taskRow(t) { return `<div class="task-row ${t.done ? "done" : ""}"><div><b>${t.done ? "✅" : "⬜"} ${esc(t.name)}</b><span class="muted">${esc(t.desc)}</span></div><b style="color:var(--accent)">+${t.xp} XP<br><small class="muted">${t.prog}</small></b></div>`; }
function lessonRow(l) {
  const done = doneLessons().includes(l.id);
  return `<div class="lesson-row ${done ? "done" : ""}" onclick="openLesson('${l.id}')"><div class="lesson-num">${done ? "✓" : l.n}</div><div style="flex:1"><b>${esc(l.titleAr)}</b><span>${esc(l.titleEn)} • ${l.vocab.length} كلمات</span></div><span>${done ? "✅ مكتمل" : "ابدأ ←"}</span></div>`;
}

let boardSort = "xp"; // 'xp' أو 'streak'
async function renderBoard() {
  checkOvertaken();
  let board = await loadBoard();
  const feed = await loadActivity(6);
  const wc = await weeklyChallenge();
  board = [...board].sort((a, b) => boardSort === "streak" ? ((b.streak || 0) - (a.streak || 0)) : ((b.xp || 0) - (a.xp || 0)));
  view.innerHTML = `<div class="card"><h2>🏆 لوحة الصدارة — أصدقائي فقط</h2>
  <p class="muted">🔒 خصوصيتك محمية: هنا تظهر نقاطك ونقاط أصدقائك المقبولين فقط — لا أحد غيرهم يرى اسمك أو نقاطك. شريط تقدم كل صديق: مستواه، نقاطه، وكم درساً أكمل.</p>
  <div class="tabs"><button class="${boardSort === "xp" ? "active" : ""}" onclick="boardSort='xp';renderBoard()">ترتيب بالنقاط 🏆</button><button class="${boardSort === "streak" ? "active" : ""}" onclick="boardSort='streak';renderBoard()">ترتيب بالسلسلة 🔥</button></div>
  <button class="btn navy" onclick="setNav('settings')">👥 إضافة صديق بالمعرّف</button>
  ${board.length > 1 ? "" : `<p class="muted">ليس لديك أصدقاء بعد — انسخ معرّفك من الإعدادات وأرسله لصديق، أو الصق معرّفه هناك ليضيفك.</p>`}
  ${board.length ? board.map((u, i) => { const pct = Math.round(((u.lessons_completed || []).length / totalLessons()) * 100); const lv = xpLevel(u.xp || 0); return `
    <div class="lb-row ${u.id === me.id ? "me" : ""}"><div class="lb-rank">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}</div>
    <div class="lb-info"><b>${esc(u.username)} ${u.id === me.id ? "(أنت)" : ""} ${u.is_admin ? "👑" : ""}</b>
    <span>${lv.icon} ${esc(lv.name)} • ${esc(levelOf(u.level).nameAr)} • ${(u.lessons_completed || []).length}/${totalLessons()} دروس • 🔥 ${u.streak || 0} يوم</span>
    <div class="lb-bar"><i style="width:${pct}%"></i></div></div>
    <div class="lb-xp">${u.xp || 0} XP</div>
    ${u.id !== me.id ? `<button class="btn small navy" onclick="startVsFriend('${u.id}','${esc(u.username)}')">⚔️ تحدَّه</button> <button class="btn small" onclick="cheerFriend('${u.id}','${esc(u.username)}')">👏 شجّعه</button>` : ""}</div>`; }).join("") : `<p class="muted">لا أعضاء معتمدين بعد.</p>`}
  </div>
  <div class="card"><h3>🏆 تحدي الأسبوع — أصدقائي فقط</h3>
  <p class="muted">🔒 نقاط من نشاط هذا الأسبوع فقط: درس مكتمل 50، تحدي يومي 50، تحدي ضد صديق 50، فوز بلعبة 20. الفائز يظهر «بطل الأسبوع» 👑 في ملفه.</p>
  ${wc.length ? wc.map((w, i) => `<div class="lb-row ${w.user_id === me.id ? "me" : ""}"><div class="lb-rank">${i === 0 ? "🥇" : i + 1}</div><div class="lb-info"><b>${esc(w.username)} ${w.user_id === me.id ? "(أنت)" : ""} ${i === 0 ? "👑 بطل الأسبوع" : ""}</b><span>${w.points} نقطة هذا الأسبوع</span></div></div>`).join("") : `<p class="muted">لا نشاط هذا الأسبوع بعد — كن أول من يتعلم!</p>`}</div>
  <div class="card"><h3><span class="live-dot"></span>نشاط الأصدقاء</h3>
  ${feed.map((f) => `<div class="feed-item"><span class="ico">${KIND_ICON[f.kind] || "📌"}</span><div><b>${esc(f.username)}</b> ${esc(f.text)}<small>${timeAgo(f.created_at)}</small></div></div>`).join("") || `<p class="muted">لا نشاط بعد.</p>`}</div>`;
}

/* ---------- تقرير الأدمن الأسبوعي: من تعلم ومن توقف ---------- */
async function adminWeeklyReportHTML() {
  const feed = await loadActivity(50, true);
  const start = weekStartStr();
  const board = await loadBoard(true);
  const byUser = {};
  for (const u of board) byUser[u.id] = { user: u, lessons: 0, last: null };
  for (const f of feed) {
    if (!byUser[f.user_id]) byUser[f.user_id] = { user: { id: f.user_id, username: f.username, xp: 0 }, lessons: 0, last: null };
    if (f.kind === "lesson_done" && (f.created_at || "").slice(0, 10) >= start) byUser[f.user_id].lessons++;
    if (!byUser[f.user_id].last || f.created_at > byUser[f.user_id].last) byUser[f.user_id].last = f.created_at;
  }
  const rows = Object.values(byUser);
  const stopped = rows.filter((r) => !r.last || (Date.now() - new Date(r.last).getTime()) > 7 * 24 * 60 * 60 * 1000);
  return `<h3 style="margin-top:12px">📊 تقرير الأسبوع — من تعلم ومن توقف</h3>
  ${rows.length ? rows.map((r) => `<div class="task-row"><div><b>${esc(r.user.username)}</b><span class="muted">${r.lessons} درس هذا الأسبوع • آخر نشاط: ${r.last ? timeAgo(r.last) : "لا نشاط أبداً"}</span></div><b>${r.user.xp || 0} XP</b></div>`).join("") : "<p class='muted'>لا أعضاء بعد.</p>"}
  ${stopped.length ? `<div class="banner warn">😴 متوقفون (لا نشاط منذ 7 أيام): ${stopped.map((r) => esc(r.user.username)).join("، ")}</div>` : `<div class="banner ok">✅ الكل نشط هذا الأسبوع!</div>`}`;
}
/* ---------- تحدي جماعي من الأدمن ---------- */
function adminGroupChallengeFormHTML() {
  return `<h3 style="margin-top:14px">⚔️ إرسال تحدي جماعي لكل المجموعة</h3>
  <p class="muted">التحدي يظهر للجميع في الرئيسية. مثال: «أكملوا 50 درساً هذا الأسبوع».</p>
  <div class="admin-form"><label>عنوان التحدي</label><input id="gcTitle" placeholder="مثال: تحدي 50 درساً">
  <label>الهدف (عدد)</label><input id="gcTarget" type="number" value="50" dir="ltr">
  <label>النوع</label><select id="gcKind"><option value="lessons">دروس</option><option value="words">كلمات</option><option value="xp">نقاط</option></select>
  <label>آخر موعد</label><input id="gcDeadline" type="date">
  <button class="btn green" onclick="saveGroupChallenge()">📣 إرسال التحدي للجميع</button></div>`;
}
async function saveGroupChallenge() {
  const title = ($("#gcTitle").value || "").trim();
  if (!title) return toast("✏️ اكتب عنوان التحدي");
  const rec = { id: "gc-" + Date.now().toString(36), title, target: parseInt(($("#gcTarget").value || "50"), 10) || 50, kind: $("#gcKind").value, deadline: $("#gcDeadline").value || null, created_by: me.id };
  if (DEMO) { const list = JSON.parse(localStorage.getItem("ea_group_ch") || "[]"); list.push(rec); localStorage.setItem("ea_group_ch", JSON.stringify(list)); }
  else { const { error } = await sb.from("group_challenges").insert(rec); if (error) { toast("⚠️ لم يُحفظ — تأكد أن part9-social.sql شُغِّل في Supabase: " + error.message); return; } }
  await logActivity("challenge", `أرسل الأدمن تحدياً جماعياً «${title}» ⚔️`);
  toast("✅ تم إرسال التحدي الجماعي للجميع"); renderAdmin();
}
/* ---------- كلمات مقترحة من الأصدقاء: مراجعة الأدمن ---------- */
async function loadSuggestionsAdmin() {
  if (DEMO) { try { return JSON.parse(localStorage.getItem("ea_sugg") || "[]"); } catch { return []; } }
  try { const { data } = await sb.from("word_suggestions").select("*").order("created_at", { ascending: false }).limit(20); return data || []; }
  catch { return []; }
}
async function adminSuggestionsHTML() {
  const list = await loadSuggestionsAdmin();
  if (!list.length) return "";
  return `<h3 style="margin-top:14px">💡 كلمات مقترحة من الأصدقاء (${list.length})</h3>` + list.map((s) => `<div class="task-row"><div><b>${esc(s.en)} — ${esc(s.ar)}</b><span class="muted">${esc(s.pron || "")} • ${esc(s.ex || "")} • الحالة: ${s.status === "approved" ? "معتمدة ✅" : s.status === "rejected" ? "مرفوضة ❌" : "بانتظار ⏳"}</span></div>${s.status === "pending" ? `<div><button class="btn small green" onclick="decideSuggestion('${s.id}',true)">اعتماد ✅</button><button class="btn small ghost" onclick="decideSuggestion('${s.id}',false)">رفض ❌</button></div>` : ""}</div>`).join("");
}
async function decideSuggestion(id, ok) {
  if (DEMO) {
    const list = JSON.parse(localStorage.getItem("ea_sugg") || "[]").map((s) => (s.id === id ? { ...s, status: ok ? "approved" : "rejected" } : s));
    localStorage.setItem("ea_sugg", JSON.stringify(list));
    if (ok) { const s = list.find((x) => x.id === id); if (s) { const ap = JSON.parse(localStorage.getItem("ea_sugg_approved") || "[]"); ap.unshift({ en: s.en, ar: s.ar, pron: s.pron, ex: s.ex }); localStorage.setItem("ea_sugg_approved", JSON.stringify(ap.slice(0, 10))); } }
  } else { try { await sb.from("word_suggestions").update({ status: ok ? "approved" : "rejected" }).eq("id", id); } catch (e) { toast("⚠️ " + e.message); return; } }
  toast(ok ? "✅ تم اعتماد الكلمة — تظهر في تحدي اليوم" : "❌ تم رفض الاقتراح"); renderAdmin();
}
async function submitWordSuggestion() {
  const en = ($("#sgEn").value || "").trim(), ar = ($("#sgAr").value || "").trim();
  if (!en || !ar) return toast("✏️ اكتب الكلمة الإنجليزية ومعناها");
  const rec = { id: "sg-" + Date.now().toString(36), en, ar, pron: ($("#sgPr").value || "").trim(), ex: ($("#sgEx").value || "").trim(), suggested_by: me.id, status: "pending" };
  if (DEMO) { const list = JSON.parse(localStorage.getItem("ea_sugg") || "[]"); list.push(rec); localStorage.setItem("ea_sugg", JSON.stringify(list)); }
  else { const { error } = await sb.from("word_suggestions").insert(rec); if (error) { toast("⚠️ لم يُحفظ — تأكد أن part9-social.sql شُغِّل في Supabase: " + error.message); return; } }
  toast("💡 تم إرسال اقتراحك للأدمن — لو اعتمده يظهر في تحدي اليوم"); renderSettings();
}

/* ---------- إشعارات فورية (Web Push) لطلبات الانضمام — للأدمن فقط ---------- */
// يعمل على أندرويد (كروم) حتى لو التطبيق مغلق. على آيفون يعمل فقط إذا ثُبِّت
// التطبيق على الشاشة الرئيسية (iOS 16.4+). الاشتراك يُحفظ في جدول
// push_subscriptions (part15-push.sql)؛ والإرسال يتم من دالة Supabase
// notify-admin عند تسجيل عضو جديد (status = 'pending').
function eaPushSupported() {
  return ("serviceWorker" in navigator) && ("PushManager" in window) && ("Notification" in window) && !!APP_CONFIG.VAPID_PUBLIC_KEY;
}
function eaPushB64ToU8(s) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
async function eaPushCurrent() {
  try {
    if (!("serviceWorker" in navigator)) return null;
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch { return null; }
}
async function eaPushSave(sub, quiet) {
  try {
    if (DEMO || !sb) return false;
    const j = sub.toJSON();
    const { error } = await sb.from("push_subscriptions").upsert({ user_id: me.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: "endpoint" });
    if (error) { window.__eaPushSaveError = error.message || String(error); if (!quiet) toast("⚠️ تم الاشتراك في المتصفح لكن لم يُحفظ في السيرفر: " + (error.message || "")); return false; }
    window.__eaPushSaveError = null;
    return true;
  } catch (e) { window.__eaPushSaveError = (e && e.message) || String(e); return false; }
}
async function eaPushDelete(endpoint) {
  try { if (!DEMO && sb) await sb.from("push_subscriptions").delete().eq("endpoint", endpoint); } catch {}
}
async function eaPushToggle() {
  if (!me?.is_admin) return toast("⛔ هذه الميزة للأدمن فقط");
  if (!eaPushSupported()) return toast("⚠️ هذا المتصفح لا يدعم الإشعارات الفورية — جرّب كروم على أندرويد");
  if (DEMO) return toast("⚠️ الإشعارات تحتاج السيرفر — لن تعمل في الوضع التجريبي المحلي");
  try {
    if (Notification.permission === "denied") return toast("⛔ الإشعارات محظورة من إعدادات المتصفح — فعّلها من إعدادات الموقع ثم حاول مجدداً");
    if (Notification.permission === "default") {
      const p = await Notification.requestPermission();
      if (p !== "granted") return toast("⚠️ لم يتم منح إذن الإشعارات");
    }
    const reg = await navigator.serviceWorker.ready;
    const cur = await reg.pushManager.getSubscription();
    if (cur) {
      const ep = cur.endpoint;
      await cur.unsubscribe();
      await eaPushDelete(ep);
      toast("🔕 تم إيقاف إشعارات طلبات الانضمام");
    } else {
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: eaPushB64ToU8(APP_CONFIG.VAPID_PUBLIC_KEY) });
      const ok = await eaPushSave(sub);
      if (ok) toast("🔔 تم تفعيل إشعارات طلبات الانضمام — سيصلك إشعار فور تسجيل عضو جديد حتى لو التطبيق مغلق");
    }
  } catch (e) { toast("⚠️ تعذر تفعيل الإشعارات: " + (e && e.message ? e.message : "")); }
  renderAdmin();
}

let adminRefreshTimer = null; // مؤقت التحديث التلقائي للوحة الأدمن (30 ثانية)
async function renderAdmin() {
  if (!me?.is_admin) return toast("⛔ هذه اللوحة للأدمن فقط");
  if (adminRefreshTimer) { clearInterval(adminRefreshTimer); adminRefreshTimer = null; }
  window.__eaProfilesError = null; // يُصفَّر قبل الاستعلامات المباشرة لالتقاط أي خطأ جديد
  const pending = await loadPending();
  const board = await loadBoard(true); // الأدمن وحده يرى كل الأعضاء المعتمدين هنا
  const feed = await loadActivity(15, true); // نشاط الكل يظهر للأدمن فقط في لوحته
  const reportHTML = await adminWeeklyReportHTML();
  const suggHTML = await adminSuggestionsHTML();
  const pushSub = await eaPushCurrent(); // اشتراك الإشعارات الفورية الحالي (null إن لم يكن مفعّلاً)
  // إصلاح ذاتي (ea-v12): إن كان اشتراك المتصفح موجوداً أعد حفظه في السيرفر بصمت عند كل فتح للوحة،
  // لأن حفظ 7 ديسمبر فشل دون أن يظهر — وبدون هذا الصف لا يمكن أن يصل أي إشعار.
  let pushSaved = null;
  if (pushSub && !DEMO && sb && me?.id) { pushSaved = await eaPushSave(pushSub, true); }
  window.__eaPushSaved = pushSaved;
  const box = $("#adminBox");
  const diagMode = DEMO ? "وضع تجريبي محلي ⚠️ — البيانات على هذا الجهاز فقط" : "متصل بالسيرفر ✅";
  const diagLib = (typeof window.supabase !== "undefined" && window.supabase) ? "محمّلة ✅" : "غير محمّلة ❌";
  const diagErr = window.__eaProfilesError ? esc(window.__eaProfilesError) : "لا يوجد خطأ ✅";
  const _ud = new Date();
  const lastUpdate = String(_ud.getHours()).padStart(2, "0") + ":" + String(_ud.getMinutes()).padStart(2, "0");
  const diagHTML = `<div class="card" id="eaDiagCard" style="border:2px solid #f59e0b;margin:12px 0"><h3>🔧 حالة الاتصال</h3>
    <p class="muted">الوضع: <b>${diagMode}</b></p>
    <p class="muted">البريد الحالي: <b>${esc(me?.email || "—")}</b></p>
    <p class="muted">مكتبة Supabase: <b>${diagLib}</b></p>
    <p class="muted">المعتمدون: <b>${board.length}</b> • بانتظار الموافقة: <b>${pending.length}</b></p>
    <p class="muted">آخر خطأ من استعلام profiles: <b>${diagErr}</b></p>
    <p class="muted">آخر تحديث: <b>${lastUpdate}</b> • يتحدث تلقائياً كل 30 ثانية</p></div>`;
  const pushOn = !!pushSub;
  const pushServerTxt = !pushOn ? "" : (pushSaved === true ? "محفوظ في السيرفر ✅" : pushSaved === false ? "غير محفوظ في السيرفر ⚠️" + (window.__eaPushSaveError ? " — " + esc(String(window.__eaPushSaveError)) : "") : "جارٍ التحقق من الحفظ…");
  const pushCard = `<div class="card" id="eaPushCard" style="border:2px solid #0f172a;margin:12px 0"><h3>🔔 إشعارات طلبات الانضمام</h3>
    <p class="muted">الحالة: <b>${pushOn ? "مفعّلة ✅ — سيصلك إشعار فور تسجيل عضو جديد" : "متوقفة ⏳"}</b></p>
    ${pushOn ? `<p class="muted">الحفظ في السيرفر: <b>${pushServerTxt}</b></p>` : ""}
    <p class="muted">تعمل على أندرويد (كروم) حتى لو التطبيق مغلق. على آيفون تعمل فقط إذا ثبّت التطبيق على الشاشة الرئيسية (iOS 16.4+).</p>
    <button class="btn navy" id="eaPushBtn" onclick="eaPushToggle()">${pushOn ? "🔕 إيقاف الإشعارات" : "🔔 تفعيل إشعارات طلبات الانضمام"}</button></div>`;
  const guests = await loadGuestVisits(); // زيارات الضيوف (بدون تسجيل) — تظهر للأدمن فقط
  const guestRows = guests.rows || [];
  const guestUnique = new Set(guestRows.map((g) => g.guest_id)).size;
  const guestToday = guestRows.filter((g) => new Date(g.created_at).toDateString() === new Date().toDateString()).length;
  const guestsCard = `<div class="card" id="eaGuestsCard" style="border:2px solid #0ea5e9;margin:12px 0"><h3>👀 الضيوف — من دخل بدون تسجيل</h3>
    ${guests.error ? `<p class="muted">⚠️ تتبع الضيوف غير مفعّل بعد — شغّل ملف part17 في Supabase SQL Editor مرة واحدة وسيظهر هنا كل من يدخل كضيف.</p>`
      : guestRows.length ? `<p class="muted">زيارات اليوم: <b>${guestToday}</b> • ضيوف مختلفون (آخر 50 زيارة): <b>${guestUnique}</b></p>
    ${guestRows.slice(0, 15).map((g) => `<p class="muted">• ضيف <b dir="ltr">#${esc(String(g.guest_id || "").replace(/^g-/, ""))}</b> — ${esc(eaDeviceLabel(g.device))} • ${timeAgo(g.created_at)}</p>`).join("")}`
      : `<p class="muted">لا زيارات ضيوف مسجلة بعد — أول من يدخل كضيف سيظهر هنا.</p>`}
    </div>`;
  const html = `<div class="card"><h2>👑 لوحة الأدمن — ${esc(APP_CONFIG.APP_NAME_AR)}</h2>
    <p class="muted">أنت الأدمن. الأعضاء المعتمدون: <b>${board.length}/${APP_CONFIG.MAX_USERS}</b> • بانتظار الموافقة: <b>${pending.length}</b></p>
    ${diagHTML}
    ${pushCard}
    ${guestsCard}
    ${pending.length ? pending.map((u) => `<div class="task-row"><div><b>${esc(u.username)}</b><span class="muted">${esc(u.email)} • مستوى: ${esc(levelOf(u.level).nameAr)} • ${timeAgo(u.created_at)}</span></div><div><button class="btn small green" onclick="approveUser('${u.id}',true)">اعتماد ✅</button><button class="btn small ghost" onclick="approveUser('${u.id}',false)">رفض ❌</button></div></div>`).join("") : `<p class="muted">✅ لا طلبات بانتظار الموافقة.</p>`}
    <h3 style="margin-top:12px">👥 الأعضاء المعتمدون</h3>
    ${board.map((u) => `<p class="muted">• ${esc(u.username)} — ${u.xp || 0} XP • ${(u.lessons_completed || []).length} دروس • 🔥 ${u.streak || 0} ${u.is_admin ? "👑 أدمن" : ""}</p>`).join("") || "<p class='muted'>لا أحد بعد.</p>"}
    <h3 style="margin-top:12px">📡 نشاط حي — من يتعلم الآن؟</h3>
    ${feed.map((f) => `<div class="feed-item"><span class="ico">${KIND_ICON[f.kind] || "📌"}</span><div><b>${esc(f.username)}</b> ${esc(f.text)}<small>${timeAgo(f.created_at)} ${isLive(f.created_at) ? "• 🟢 يتعلم الآن" : ""}</small></div></div>`).join("") || "<p class='muted'>لا نشاط بعد.</p>"}
    ${reportHTML}
    ${window.r4AdminExtrasHTML ? await window.r4AdminExtrasHTML() : ""}
    ${adminGroupChallengeFormHTML()}
    ${suggHTML}
    ${adminCourseFormHTML()}
    ${adminVideoFormHTML()}
    <button class="btn ghost small" onclick="renderAdmin()">تحديث 🔄</button></div>`;
  if (box) { box.innerHTML = html; box.scrollIntoView({ behavior: "smooth" }); }
  else { view.innerHTML = html + `<button class="btn ghost" onclick="setNav('home')">← رجوع للرئيسية</button>`; }
  // تحديث تلقائي كل 30 ثانية ما دامت اللوحة مفتوحة — لظهور طلبات الانضمام فور وصولها
  adminRefreshTimer = setInterval(async () => {
    const stillOpen = !!document.getElementById("eaDiagCard");
    if (!stillOpen) { clearInterval(adminRefreshTimer); adminRefreshTimer = null; window.__eaAdminRefreshTimer = null; return; }
    await renderAdmin();
  }, 30000);
  window.__eaAdminRefreshTimer = adminRefreshTimer;
}
async function approveUser(id, ok) { await setApproval(id, ok); }

async function renderSettings() {
  const friends = await loadFriends();
  view.innerHTML = `<div class="card"><h2>👥 أصدقائي — خصوصية</h2>
  <p class="muted">🔒 اسمك ونقاطك وتقدمك لا يظهرون إلا لأصدقائك المقبولين. لكي يضيفك صديق، أرسل له معرّفك. ولكي تضيف صديقاً، الصق معرّفه هنا.</p>
  <label>معرّفي الخاص (انسخه وأرسله لصديقك)</label>
  <p><b dir="ltr">${esc(friendCode(me.id))}</b> <span class="muted">— الكود القصير</span></p>
  <p class="muted" dir="ltr" style="word-break:break-all">${esc(me.id)}</p>
  <button class="btn blue small" onclick="copyMyId()">📋 نسخ معرّفي الكامل</button>
  <label>إضافة صديق بالمعرّف</label>
  <input id="friendIdInput" placeholder="الصق معرّف صديقك هنا" dir="ltr">
  <button class="btn green" onclick="sendFriendRequest(document.getElementById('friendIdInput').value)">📩 إرسال طلب صداقة</button>
  <p class="muted">في السيرفر يُفضَّل لصق المعرّف الكامل (36 حرفاً)؛ الكود القصير يعمل فقط لو كان صديقك ظاهراً لك.</p>
  ${friends.incoming.length ? `<h3>📩 طلبات صداقة وصلتك</h3>${friends.incoming.map((r) => `<div class="task-row"><div><b>${esc(r.from.username)}</b><span class="muted">يريد أن يرى نقاطك وترى نقاطه • ${timeAgo(r.row.created_at)}</span></div><div><button class="btn small green" onclick="acceptFriend('${r.row.id}')">قبول 🤝</button><button class="btn small ghost" onclick="rejectFriend('${r.row.id}')">رفض ❌</button></div></div>`).join("")}` : ""}
  ${friends.outgoing.length ? `<h3>⏳ طلبات أرسلتها بانتظار القبول</h3>${friends.outgoing.map((r) => `<p class="muted">• ${esc(r.to.username)} — بانتظار قبوله</p>`).join("")}` : ""}
  <h3>أصدقائي المقبولون (${friends.accepted.length})</h3>
  ${friends.accepted.length ? friends.accepted.map((u) => `<div class="task-row"><div><b>${esc(u.username)}</b><span class="muted">${u.xp || 0} XP • ${(u.lessons_completed || []).length}/${totalLessons()} دروس</span></div><button class="btn small ghost" onclick="removeFriend('${u.id}')">حذف</button></div>`).join("") : `<p class="muted">لا أصدقاء بعد — أضف أول صديق بالمعرّف أعلاه.</p>`}
  </div>
  <div class="card"><h2>⚙️ إعداداتي</h2>
  <p class="muted">الاسم: <b>${esc(me.username)}</b> • البريد: ${esc(me.email)} • الحالة: ${esc(me.status)} ${me.is_admin ? "• 👑 أدمن" : ""}</p>
  <label>مستواي التعليمي (تقدر تغيره في أي وقت — ومسار دروسك يتغير معه)</label>
  <select id="setLevel">${levelOptions(me.level)}</select>
  <button class="btn blue" onclick="goProfile()">👤 ملفي الشخصي — الاسم والصورة والأوسمة</button>
  <button class="btn ghost" onclick="toggleTheme()">🌙 / ☀️ تبديل السمة (فاتح / مظلم / تلقائي)</button>
  <label>السمة — فاتح / مظلم / تلقائي (يتبع جهازك)</label>
  <select id="setTheme" onchange="r5SetTheme(this.value)"><option value="light" ${getTheme() === "light" ? "selected" : ""}>☀️ فاتح</option><option value="dark" ${getTheme() === "dark" ? "selected" : ""}>🌙 مظلم</option><option value="auto" ${getTheme() === "auto" ? "selected" : ""}>🌗 تلقائي</option></select>
  <label>⏰ تذكير بوقتي المفضل (ساعة يومية)</label>
  <input id="remindHourInput" type="time" value="${(() => { try { return localStorage.getItem("ea_remind_hour") || ""; } catch { return ""; } })()}">
  <button class="btn" onclick="r5SaveRemindHour()">حفظ وقت التذكير 💾</button>
  <label>🔔 التذكيرات داخل التطبيق</label>
  <select id="remindersToggle" onchange="r5SetReminders(this.value)"><option value="1" ${(() => { try { return (localStorage.getItem("ea_reminders_on") || "1") === "1" ? "selected" : ""; } catch { return "selected"; } })()}>مفعّلة</option><option value="0" ${(() => { try { return (localStorage.getItem("ea_reminders_on") || "1") === "0" ? "selected" : ""; } catch { return ""; } })()}>متوقفة</option></select>
  <button class="btn ghost" onclick="toggleFontSize()">🔤 تكبير الخط / تصغيره</button>
  <button class="btn" onclick="changeLevel()">حفظ المستوى 💾</button>
  <label>🎯 هدفي اليومي من النقاط (بين 10 و 1000 — افتراضي 50)</label>
  <input id="goalInput" type="number" min="10" max="1000" value="${getDailyGoal()}" dir="ltr">
  <button class="btn" onclick="saveDailyGoal()">حفظ هدفي اليومي 💾</button>
  <button class="btn ghost" onclick="shareApp()">📣 شارك التطبيق مع صديق</button>
  <label>النطق (استماع)</label><p class="muted">اضغط 🔊 بجانب أي كلمة لتسمع نطقها، و🗣️ لتسمع جملتها كاملة. يشتغل بأصوات الهاتف المدمجة (Text-to-Speech) — بدون نت إضافي.</p>
  <p class="muted">التطبيق: <b>${esc(APP_CONFIG.APP_NAME)}</b></p>
  <button class="btn ghost" onclick="r7ResetProgress()">🔄 إعادة تعيين تقدمي (يمسح النقاط والدروس)</button>
  <button class="btn ghost" onclick="r4DeleteAccount()">🗑️ احذف حسابي وامسح بياناتي</button>
  <button class="btn ghost" onclick="signOut()">تسجيل الخروج 🚪</button></div>
  <div class="card"><h2>🔊 الصوت والنطق</h2>
  <label>أصوات التفاعل (احتفال، إجابة صح/غلط)</label>
  <div class="tabs"><button class="${soundOn() ? "active" : ""}" onclick="setSoundOn(true);renderSettings()">مفعّلة 🔊</button><button class="${!soundOn() ? "active" : ""}" onclick="setSoundOn(false);renderSettings()">متوقفة 🔇</button></div>
  <label>لهجة النطق</label>
  <select id="accentSel" onchange="setAccent(this.value);toast('🗣️ لهجة النطق: ' + (this.value === 'en-GB' ? 'بريطاني' : 'أمريكي'))"><option value="en-US" ${getAccent() === "en-US" ? "selected" : ""}>أمريكي (en-US)</option><option value="en-GB" ${getAccent() === "en-GB" ? "selected" : ""}>بريطاني (en-GB)</option></select>
  <p class="muted">زر 🐢 بجانب أي كلمة ينطقها ببطء. وضع «استماع فقط» من القائمة الجانبية ☰ يقرأ الكلمات والجمل تلقائياً.</p></div>
  <div class="card"><h2>🔍 إضافة صديق بالاسم</h2>
  <p class="muted">ابحث باسم صديقك (بدل المعرّف) وأرسل له طلب صداقة.</p>
  <input id="friendNameInput" placeholder="اكتب اسم صديقك…">
  <button class="btn" onclick="searchFriendByName()">🔍 ابحث</button>
  <div id="friendNameResults"></div></div>
  <div class="card"><h2>💾 نسخة احتياطية للتقدم</h2>
  <p class="muted">احفظ نسخة من تقدمك (دروس، نقاط، قلوب، كلمات) في ملف على هاتفك — لو غيّرت التلفون استعدها من هنا.</p>
  <button class="btn navy" onclick="exportProgress()">⬇️ تنزيل نسخة احتياطية</button>
  <label>استعادة نسخة (اختر ملف النسخة)</label>
  <input type="file" accept="application/json,.json" onchange="importProgress(this)">
  </div>
  <div class="card"><h2>💡 اقترح كلمة</h2>
  <p class="muted">اقترح كلمة تضاف للمحتوى — الأدمن يراجعها، ولو اعتمدها تظهر في تحدي اليوم للجميع.</p>
  <input id="sgEn" placeholder="الكلمة بالإنجليزية" dir="ltr">
  <input id="sgAr" placeholder="المعنى بالعربي">
  <input id="sgPr" placeholder="النطق (مثال: هَلّو)">
  <input id="sgEx" placeholder="مثال بجملة إنجليزية" dir="ltr">
  <button class="btn" onclick="submitWordSuggestion()">💡 إرسال الاقتراح للأدمن</button></div>
  <div class="card"><h2>💬 تواصل مع الأدمن</h2>
  <p class="muted">اكتب سؤالك أو اقتراحك، واضغط الزر — تُنسخ رسالتك، والأدمن سيضيف رقم واتساب قريباً؛ الصق الرسالة له في واتساب مباشرة.</p>
  <textarea id="adminMsg" rows="3" placeholder="مرحباً أواب، عندي سؤال/اقتراح:"></textarea>
  <button class="btn blue" onclick="contactAdmin()">📋 نسخ رسالتي للأدمن</button></div>
  <div class="card"><h2>🔒 قفل التطبيق (اختياري)</h2>
  <p class="muted">${getPin() ? "القفل مفعّل الآن — يُطلب الرقم عند فتح التطبيق." : "القفل متوقف — فعّله برقم سري من 4 أرقام لو أردت حماية التطبيق على هاتفك."} الرقم يُحفظ على هاتفك فقط ولا يُرسل للسيرفر أبداً. لو نسيت الرقم لن تستطيع فتح التطبيق إلا بحذف بيانات الموقع من المتصفح.</p>
  <label>الرقم السري (4 أرقام)</label>
  <input id="pinInput" type="password" inputmode="numeric" maxlength="4" placeholder="••••" dir="ltr" style="text-align:center;font-size:20px;letter-spacing:6px">
  <button class="btn" onclick="savePin()">🔒 ${getPin() ? "تغيير الرقم السري" : "تفعيل القفل"}</button>
  ${getPin() ? `<button class="btn ghost" onclick="disablePin()">🔓 إيقاف القفل (أدخل رقمك الحالي أولاً)</button>` : ""}</div>`;
}
async function changeLevel() { me.level = $("#setLevel").value; await persistMe(); toast("✅ تم تغيير مستواك إلى " + levelOf(me.level).nameAr); logActivity("lesson_start", `غيّر مستواه إلى ${levelOf(me.level).nameAr}`); setNav("home"); }

/* ---------- إضافة صديق بالاسم ---------- */
async function searchFriendByName() {
  const q = ($("#friendNameInput").value || "").trim(); if (q.length < 2) return toast("✏️ اكتب حرفين على الأقل من الاسم");
  const box = $("#friendNameResults"); box.innerHTML = `<p class="muted">🔍 جارٍ البحث…</p>`;
  let users = [];
  if (DEMO) users = demoUsers().filter((u) => u.username.includes(q) && u.id !== me.id);
  else { try { const { data } = await sb.from("profiles").select("id, username, level").ilike("username", "%" + q + "%").eq("status", "approved").limit(5); users = (data || []).filter((u) => u.id !== me.id); } catch { users = []; } }
  if (!users.length) { box.innerHTML = `<p class="muted">لم نجد أحداً بهذا الاسم — جرّب المعرّف الكامل من الأعلى.</p>`; return; }
  box.innerHTML = users.map((u) => `<div class="task-row"><div><b>${esc(u.username)}</b><span class="muted">${esc(levelOf(u.level).nameAr)}</span></div><button class="btn small green" onclick="sendFriendRequest('${u.id}')">📩 إرسال طلب صداقة</button></div>`).join("");
}
/* ---------- نسخة احتياطية للتقدم: تنزيل واستعادة ---------- */
function exportProgress() {
  const data = { app: "english-for-engineers", version: 2, exported: todayStr(), me, hearts: heartsState(), stages: doneStages(), hard: getHard(), favs: getFavs(), srs: getSrs(), weeklog: getWeekLog(), certs: getCerts(), goal: getDailyGoal(), notes: (typeof r4GetNotes === "function" ? r4GetNotes() : []), mistakes: (typeof r4GetMistakes === "function" ? r4GetMistakes() : []), prefs: (typeof r4GetPrefs === "function" ? r4GetPrefs() : {}) };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "english-progress-" + todayStr() + ".json"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast("⬇️ تم تنزيل نسختك الاحتياطية — احفظ الملف في مكان آمن");
}
async function importProgress(input) {
  const f = input.files && input.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data || data.app !== "english-for-engineers" || !data.me) return toast("⚠️ هذا الملف ليس نسخة احتياطية صحيحة من التطبيق");
    me = { ...data.me, id: me.id, email: me.email };
    if (data.hearts) saveHearts(data.hearts);
    if (data.stages) saveDoneStages(data.stages);
    if (data.hard) saveHard(data.hard);
    if (data.favs) saveFavs(data.favs);
    if (data.srs) saveSrs(data.srs);
    if (data.weeklog) try { localStorage.setItem(weekLogKey(), JSON.stringify(data.weeklog)); } catch {}
    if (data.certs) saveCerts(data.certs);
    if (data.notes && typeof r4SaveNotes === "function") r4SaveNotes(data.notes);
    if (data.mistakes && typeof r4SaveMistakes === "function") r4SaveMistakes(data.mistakes);
    if (data.prefs && typeof r4ApplyPrefs === "function") r4ApplyPrefs(data.prefs);
    await persistMe(); toast("✅ تمت استعادة نسختك الاحتياطية!"); renderHome();
  } catch { toast("⚠️ تعذّرت قراءة الملف — تأكد أنه ملف النسخة الاحتياطية"); }
}


/* ================= الدروس: شرح + تمارين — لازم جهد حقيقي ================= */
function buildQuestions(lesson) {
  const rand = rng(hashStr("q-" + lesson.id + "-" + todayStr()));
  const pool = shuffle(lesson.vocab, rand);
  const qs = [];
  pool.slice(0, 3).forEach((w) => qs.push({ type: "معنى الكلمة", prompt: `ما معنى كلمة <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(lesson.vocab.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
  pool.slice(3, 5).forEach((w) => qs.push({ type: "ترجمة عكسية", prompt: `كيف تقول «${esc(w.ar)}» بالإنجليزية؟`, options: shuffle([w.en, ...shuffle(lesson.vocab.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.en)], rand), answer: w.en }));
  pool.slice(5, 7).forEach((w) => {
    const sent = w.ex.replace(new RegExp(w.en.split(" ")[0], "i"), "______");
    qs.push({ type: "أكمل الجملة", prompt: `${esc(sent)}<br><small class="muted">${esc(w.exAr)}</small>`, options: shuffle([w.en, ...shuffle(lesson.vocab.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.en)], rand), answer: w.en });
  });
  const lw = pool[0];
  qs.push({ type: "استماع 🔊", prompt: `استمع جيداً ثم اختر الكلمة التي سمعتها: <button class="btn small blue" onclick="speak('${esc(lw.en)}')">🔊 استمع</button>`, options: shuffle([lw.en, ...shuffle(lesson.vocab.filter((x) => x.en !== lw.en), rand).slice(0, 3).map((x) => x.en)], rand), answer: lw.en, listen: lw.en });
  const sw = pool[1] || pool[0];
  qs.push({ type: "ترجمة الجملة", prompt: `ترجم هذه الجملة كاملة: <b class="en-sentence">${esc(sw.ex)}</b>`, options: shuffle([sw.exAr, ...shuffle(lesson.vocab.filter((x) => x.en !== sw.en), rand).slice(0, 3).map((x) => x.exAr)], rand), answer: sw.exAr });
  return shuffle(qs, rand);
}
function claimTask(taskId, xp) {
  const key = `ea_claimed_${me.id}_${todayStr()}_${taskId}`;
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, "1"); awardXp(xp, taskId); toast(`✅ مهمة مكتملة! +${xp} XP`);
}
async function openLesson(id) {
  const lesson = lessonById(id); if (!lesson) return;
  if (heartsLeft() === 0) { renderHeartsEmpty(); return; }
  saveLast("lesson", id, lesson.titleAr);
  lessonState = { lesson, step: 0, qi: 0, correct: 0, questions: buildQuestions(lesson), firstTime: !doneLessons().includes(id) };
  logActivity("lesson_start", `بدأ درس «${lesson.titleAr}» 📖`);
  renderLesson();
}
function renderLesson() {
  const s = lessonState, l = s.lesson;
  if (s.qi >= s.questions.length) { finishLesson(); return; }
  if (heartsLeft() === 0) { renderHeartsEmpty(); return; }
  if (s.step === 0) {
    view.innerHTML = `<div class="card"><button class="btn ghost small" onclick="setNav('home')">← رجوع</button>
    <button class="btn small ghost" onclick="toggleFocus()">🎯 وضع التركيز: ${isFocus() ? "مفعّل" : "إيقاف"}</button>
    <h2>${esc(l.titleAr)} — ${esc(l.titleEn)}</h2>
    <p class="muted">📖 <b>شرح سريع:</b> ${esc(l.lecture)}</p>
    <p class="muted">✏️ <b>قاعدة:</b> ${esc(l.grammar)}</p>
    <h3>📚 الكلمات (${l.vocab.length}) — اضغط 🔊 لتسمع النطق، 🗣️ لتسمع الجملة كاملة، ⭐ لحفظ الكلمة • واضغط على أي كلمة إنجليزية لترى معناها فوراً</h3>
    <div class="vocab">${l.vocab.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div>${recButtonsHTML(w)}</div>`).join("")}</div>
    ${isFocus() ? "" : `<p class="muted">❤️ قلوبك: <b>${heartsHTML()}</b> — كل إجابة خاطئة تكلفك قلباً، وكل قلب يرجع بعد 15 دقيقة.</p>`}
    <button class="btn green" onclick="startLessonQuiz()">ابدأ التمارين ✍️ — لازم تجيب 60% على الأقل عشان الدرس يتحسب</button>
    <button class="btn ghost small" onclick="r4ReportLesson('${l.id}')">🐛 أبلغ عن خطأ في هذا الدرس</button></div>`;
    refreshRecButtons();
    if (l.vocab && l.vocab[0]) setTimeout(() => speak(l.vocab[0].en), 600); // نطق تلقائي لأول كلمة عند فتح الدرس
    return;
  }
  const q = s.questions[s.qi];
  view.innerHTML = `<div class="card"><button class="btn small ghost" onclick="toggleFocus()">🎯 وضع التركيز: ${isFocus() ? "مفعّل" : "إيقاف"}</button>
  <p class="muted">سؤال ${s.qi + 1} من ${s.questions.length} • صحيح حتى الآن: ${s.correct} • الدرس: ${esc(l.titleAr)}</p>
  <div class="progress"><i style="width:${Math.round((s.qi / s.questions.length) * 100)}%"></i></div>
  <p class="quiz-q">[${q.type}] ${q.prompt}</p>
  ${q.listen ? `<button class="btn blue small" onclick="speak('${esc(q.listen)}')">🔊 استمع مرة أخرى</button>` : ""}
  <div id="opts">${q.options.map((o) => `<button class="opt" onclick="answerQuiz(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}</div>
  <p class="muted" id="quizFeed"></p></div>`;
  if (q.listen) setTimeout(() => speak(q.listen), 400);
}
function startLessonQuiz() { if (heartsLeft() === 0) { renderHeartsEmpty(); return; } lessonState.step = 1; lessonState.qi = 0; renderLesson(); }
async function answerQuiz(btn, chosen) {
  const s = lessonState, q = s.questions[s.qi];
  document.querySelectorAll("#opts .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === q.answer) b.classList.add("correct"); });
  const ok = chosen === q.answer;
  if (ok) { s.correct++; btn.classList.add("correct"); playSound("correct"); $("#quizFeed").textContent = "✅ صحيح! +10 نقاط"; await awardXp(APP_CONFIG.XP_PER_CORRECT, "answer"); }
  else { btn.classList.add("wrong"); playSound("wrong"); $("#quizFeed").textContent = `❌ خطأ — الإجابة الصحيحة: ${q.answer}`; const hw = findWordForAnswer(s.lesson, q.answer); if (hw) addHardWord(hw); loseHeart(); }
  setTimeout(() => { s.qi++; if (s.qi >= s.questions.length) { renderLesson(); return; } if (heartsLeft() === 0) { renderHeartsEmpty(); return; } renderLesson(); }, 1100);
}
async function finishLesson() {
  const s = lessonState, l = s.lesson;
  const pct = Math.round((s.correct / s.questions.length) * 100);
  const passed = pct >= 60;
  let extra = "";
  let newCert = null;
  if (passed && s.firstTime) {
    me.lessons_completed = [...doneLessons(), l.id];
    me.today_lessons = me.today_lessons || {}; me.today_lessons[todayStr()] = (me.today_lessons[todayStr()] || 0) + 1;
    me.words_learned = (me.words_learned || 0) + l.vocab.length;
    await awardXp(50, "lesson"); // مكافأة إكمال الدرس
    await logActivity("lesson_done", `أكمل درس «${l.titleAr}» ✅ (+50 نقطة)`);
    // قلب إضافي هدية عند إكمال 3 دروس في اليوم
    if (me.today_lessons[todayStr()] === 3) { const hs = refreshHearts(); if (hs.lostAt.length) { hs.lostAt.shift(); saveHearts(hs); renderHeader(); toast("❤️🎁 هدية: أكملت 3 دروس اليوم — استرجعت قلباً!"); } }
    // مكافآت المهام اليومية عند إكمالها فعلاً
    if (dailyTasks().find((t) => t.id === "d1")?.done) claimTask("d1", 30);
    if (dailyTasks().find((t) => t.id === "d2")?.done) claimTask("d2", 30);
    extra = "<p class='muted'>+50 نقطة مكافأة إكمال الدرس 🎉</p>";
    await persistMe(); checkBadges();
    logWeek("lesson", 50, l.vocab.length);
    newCert = grantCertificateIfLevelDone(l);
  } else if (passed) { extra = "<p class='muted'>أعدت الدرس للمراجعة — النقاط تُحسب للإجابات الصحيحة فقط في الإعادة.</p>"; await persistMe(); }
  const xpEarned = s.correct * APP_CONFIG.XP_PER_CORRECT + (passed && s.firstTime ? 50 : 0);
  const summaryHTML = `<div class="card"><h3>📝 ملخص الدرس — الكلمات التي تعلمتها</h3><p class="muted">النقاط المكتسبة في هذا الدرس: <b>${xpEarned} نقطة</b></p><div class="vocab">${l.vocab.map((w) => `<div class="vocab-item"><div><b>${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div>${recButtonsHTML(w)}</div>`).join("")}</div></div>`;
  view.innerHTML = `<div class="card center"><div class="big">${passed ? "🎉" : "💪"}</div>
  <h2>${passed ? "أحسنت! الدرس مكتمل" : "حاول مرة أخرى"}</h2>
  <p>نتيجتك: <b>${s.correct}/${s.questions.length} (${pct}%)</b> — المطلوب 60% على الأقل.</p>${extra}
  ${newCert ? `<div class="banner ok">🎓 <b>مبروك! أكملت مستوى «${esc(newCert.levelName)}» كاملاً — حصلت على شهادة!</b></div><button class="btn blue" onclick="renderCertificate('${esc(newCert.levelId)}')">🎓 عرض شهادتي</button>` : ""}
  ${passed ? `<div style="margin:10px 0">${window.r7RateLessonHTML ? window.r7RateLessonHTML(l.id) : ""}</div>` : ""}
  ${passed ? `<button class="btn green" onclick="setNav('home')">متابعة التعلم ←</button>` : `<button class="btn" onclick="openLesson('${l.id}')">إعادة الدرس 🔄</button>`}
  <button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>
  ${summaryHTML}`;
  refreshRecButtons();
  if (newCert) celebrate();
}

/* ================= التحدي اليومي ================= */
async function renderDaily() {
  const words = dailyWords(todayStr());
  const done = dailyDone();
  const work = (typeof WORK_WORDS !== "undefined" ? WORK_WORDS : []).slice(0, 5);
  const sugg = await loadApprovedSuggestions();
  const month = monthlyWords();
  const monthKey = todayStr().slice(0, 7);
  view.innerHTML = `<div class="card"><h2>🎯 تحدي اليوم — ${todayStr()}</h2>
  <p class="muted">50 كلمة جديدة كل يوم (تتغير حسب التاريخ)، والخلطة حسب مستواك: المبتدئ كلمات يومية أكثر، والمتقدم مصطلحات كمبيوتر وهندسة أكثر. احفظها ثم اختبر نفسك في 20 سؤالاً — الإكمال يعطي <b>+${APP_CONFIG.DAILY_XP_BONUS} نقطة</b> ويحافظ على سلسلتك 🔥.</p>
  ${done ? `<div class="banner ok">✅ أكملت تحدي اليوم — تعال غداً لكلمات جديدة!</div>` : ""}
  <div class="vocab">${words.map((w) => `<div class="vocab-item"><div><b class="en-word">${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div>${recButtonsHTML(w)}</div>`).join("")}</div>
  <h3 style="margin-top:14px">📅 كلمات شهر ${esc(monthNameAr(monthKey))} — جديدة كل أول شهر</h3><p class="muted">20 كلمة إضافية تتجدد مع بداية كل شهر — راجعها خلال الشهر.</p><div class="vocab">${month.map((w) => `<div class="vocab-item"><div><b class="en-word">${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div><div class="rec-btns"><button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊</button><button class="speak-btn" title="نطق بطيء" onclick="speakSlow('${esc(w.en)}')">🐢</button></div></div>`).join("")}</div>
  ${work.length ? `<h3 style="margin-top:14px">💼 كلمات الشغل — جرّبها اليوم</h3><div class="vocab">${work.map((w) => `<div class="vocab-item"><div><b class="en-word">${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron)} • ${esc(w.ex)} — ${esc(w.exAr)}</small></div><div class="rec-btns"><button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊</button><button class="speak-btn" title="نطق بطيء" onclick="speakSlow('${esc(w.en)}')">🐢</button></div></div>`).join("")}</div>` : ""}
  ${sugg.length ? `<h3 style="margin-top:14px">💡 كلمات اقترحها الأصدقاء</h3><div class="vocab">${sugg.map((w) => `<div class="vocab-item"><div><b class="en-word">${esc(w.en)}</b> <span class="ar">${esc(w.ar)}</span><small>${esc(w.pron || "")} • ${esc(w.ex || "")}</small></div><button class="speak-btn" onclick="speak('${esc(w.en)}')">🔊</button></div>`).join("")}</div>` : ""}
  ${done ? `<button class="btn ghost" onclick="setNav('home')">رجوع</button>` : `<button class="btn green" onclick="startDailyQuiz()">ابدأ اختبار التحدي ✍️ — 20 سؤالاً</button>`}</div>`;
  refreshRecButtons();
}
function startDailyQuiz() {
  const words = dailyWords(todayStr());
  const rand = rng(hashStr("dq-" + todayStr()));
  const sampled = shuffle(words, rand).slice(0, 20);
  const qs = sampled.map((w) => ({ prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(words.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
  lessonState = { lesson: { id: "daily", titleAr: "تحدي اليوم", titleEn: "Daily Challenge", vocab: words }, step: 1, qi: 0, correct: 0, questions: qs, firstTime: true, isDaily: true };
  renderLesson();
  // استبدال نهاية الدرس بنهاية التحدي: نعيد تعريف finishLesson مؤقتاً عبر علامة
}
const _finishLesson = finishLesson;
finishLesson = async function () {
  if (lessonState?.isDaily) {
    const s = lessonState; const pct = Math.round((s.correct / s.questions.length) * 100);
    const passed = pct >= 60;
    if (passed) { me.daily_done_date = todayStr(); me.daily_done_count = (me.daily_done_count || 0) + 1; me.words_learned = (me.words_learned || 0) + 50; await awardXp(APP_CONFIG.DAILY_XP_BONUS, "daily"); await logActivity("daily", `أكمل تحدي اليوم 🎯 (+${APP_CONFIG.DAILY_XP_BONUS} نقطة)`); if (dailyTasks().find((t) => t.id === "d3")?.done) claimTask("d3", 50); await persistMe(); checkBadges(); logWeek("daily", APP_CONFIG.DAILY_XP_BONUS, 50); }
    view.innerHTML = `<div class="card center"><div class="big">${passed ? "🎯🎉" : "💪"}</div><h2>${passed ? "تحدي اليوم مكتمل!" : "حاول مرة أخرى"}</h2><p>نتيجتك: <b>${s.correct}/${s.questions.length} (${pct}%)</b></p>${passed ? `<p class="muted">+${APP_CONFIG.DAILY_XP_BONUS} نقطة • سلسلتك مستمرة 🔥</p>` : ""}<button class="btn" onclick="setNav('daily')">رجوع لتحدي اليوم</button></div>`;
    return;
  }
  return _finishLesson();
};

/* ================= الألعاب: تعلم باللعب ================= */
function poolVocab() { return ALL_LESSONS.flatMap((l) => l.vocab); }
function mcqFrom(pool, rand) {
  const w = pool[Math.floor(rand() * pool.length)];
  const distract = shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar);
  return { prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...distract], rand), answer: w.ar };
}
async function fetchRemoteChallenges() {
  if (DEMO) return;
  try {
    const { data } = await sb.from("challenges").select("*").eq("to_id", me.id).eq("status", "pending");
    if (!data?.length) return;
    const local = getChallenges();
    for (const r of data) {
      if (local.some((c) => c.seed === r.seed)) continue;
      const from = (await loadBoard()).find((u) => u.id === r.from_id);
      local.push({ id: "sb-" + r.id, from: r.from_id, fromName: from?.username || "صديق", to: r.to_id, toName: me.username, seed: r.seed, status: "pending", fromScore: r.from_score, toScore: r.to_score, created_at: r.created_at });
    }
    saveChallenges(local);
  } catch {}
}
async function renderGames() {
  await fetchRemoteChallenges();
  const challenges = getChallenges().filter((c) => c.to === me.id && c.status === "pending");
  view.innerHTML = `<div class="card"><h2>🎮 الألعاب — تعلم باللعب</h2><p class="muted">ألعاب قصيرة ممتعة بدل الحفظ الممل. كل فوز يعطي نقاطاً.</p>
  <button class="btn" onclick="startQuickGame()">⚡ اختيار سريع — 30 ثانية</button>
  <button class="btn blue" onclick="startSpeedGame()">🏃 تحدي السرعة — 60 ثانية</button>
  <p class="muted">🏆 أفضل نتيجة في تحدي السرعة: <b>${getSpeedBest()} نقطة</b> — أجب على أكبر عدد من الكلمات في 60 ثانية.</p>
  <button class="btn green" onclick="startMatching()">🧩 مطابقة: إنجليزي ↔ عربي</button>
  <button class="btn" onclick="startOppositesGame()">🔄 لعبة الأضداد — ما عكس الكلمة؟</button>
  <button class="btn" onclick="startSynonymsGame()">📖 لعبة المرادفات — ما الكلمة القريبة في المعنى؟</button>
  <button class="btn" onclick="startOrderGame()">🔤 ترتيب كلمات الجملة</button>
  <button class="btn blue" onclick="renderExam()">📝 وضع الامتحان — 10 أسئلة، 15 ثانية لكل سؤال</button>
  <p class="muted">⚔️ <b>تحدي ضد صديق:</b> اختر صديقاً من لوحة الصدارة واضغط «تحدَّه» — تلعبان نفس الأسئلة، والفائز يأخذ +50 نقطة.</p>
  ${challenges.length ? `<h3>📩 تحديات وصلتك</h3>${challenges.map((c) => `<div class="task-row"><div><b>⚔️ ${esc(c.fromName)} تحداك!</b><span class="muted">${timeAgo(c.created_at)}</span></div><button class="btn small blue" onclick="playVsChallenge('${c.id}')">العب الآن</button></div>`).join("")}` : ""}
  <div id="gameArea"></div></div>`;
}
function gameArea(html) { const el = $("#gameArea"); if (el) el.innerHTML = html; else view.innerHTML += `<div class="card" id="gameArea">${html}</div>`; }
function stopGameTimer() { if (gameState?.timer) { clearInterval(gameState.timer); gameState.timer = null; } }

async function startQuickGame() {
  stopGameTimer();
  const rand = rng(Date.now() % 100000);
  gameState = { type: "quick", score: 0, time: 30, rand, q: null };
  nextQuickQ();
  gameState.timer = setInterval(() => { gameState.time--; const t = $("#gameTimer"); if (t) t.textContent = gameState.time + " ث"; if (gameState.time <= 0) endTimedGame("اختيار سريع", 30); }, 1000);
}
function nextQuickQ() {
  const q = mcqFrom(poolVocab(), gameState.rand); gameState.q = q;
  gameArea(`<div class="timer" id="gameTimer">${gameState.time} ث</div><p class="quiz-q">${q.prompt}</p>${q.options.map((o) => `<button class="opt" onclick="answerTimed(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}<p class="muted">النقاط: ${gameState.score}</p>`);
}
async function answerTimed(btn, chosen) {
  const ok = chosen === gameState.q.answer;
  if (ok) { gameState.score += 10; await awardXp(10, "game"); }
  document.querySelectorAll("#gameArea .opt").forEach((b) => { b.disabled = true; if (b.textContent.trim() === gameState.q.answer) b.classList.add("correct"); });
  if (!ok) btn.classList.add("wrong");
  setTimeout(() => { if (gameState) nextQuickQ(); }, 700);
}
async function endTimedGame(name, bonusBase) {
  stopGameTimer();
  const score = gameState?.score || 0; gameState = null;
  if (score >= 50) { await awardXp(20, "game-win"); await logActivity("game", `فاز في لعبة «${name}» 🎮 (${score} نقطة)`); }
  gameArea(`<div class="center"><div class="big">🎮</div><h3>انتهى الوقت!</h3><p>نتيجتك في «${name}»: <b>${score} نقطة</b></p>${score >= 50 ? "<p class='muted'>+20 نقطة مكافأة فوز 🏆</p>" : "<p class='muted'>حاول مرة أخرى — 50 نقطة تفتح مكافأة الفوز.</p>"}<button class="btn" onclick="renderGames()">ألعاب أخرى</button></div>`);
}
async function startSpeedGame() {
  stopGameTimer();
  const rand = rng((Date.now() % 100000) + 7);
  gameState = { type: "speed", score: 0, time: 60, rand, q: null };
  const q = mcqFrom(poolVocab(), rand); gameState.q = q;
  gameArea(`<div class="timer" id="gameTimer">60 ث</div><p class="quiz-q">${q.prompt}</p>${q.options.map((o) => `<button class="opt" onclick="answerTimed(this,'${esc(o).replace(/'/g, "\\'")}')">${esc(o)}</button>`).join("")}<p class="muted">النقاط: 0</p>`);
  gameState.timer = setInterval(() => { gameState.time--; const t = $("#gameTimer"); if (t) t.textContent = gameState.time + " ث"; if (gameState.time <= 0) endSpeedGame(); }, 1000);
}
async function endSpeedGame() {
  stopGameTimer(); const score = gameState?.score || 0; gameState = null;
  const isBest = score > getSpeedBest();
  if (score > 0) { if (isBest) saveSpeedBest(score); me.speed_wins = (me.speed_wins || 0) + 1; await awardXp(30, "speed"); await logActivity("game", `فاز في تحدي السرعة ⚡ (${score} نقطة)`); await persistMe(); checkBadges(); }
  gameArea(`<div class="center"><div class="big">⚡</div><h3>تحدي السرعة انتهى!</h3><p>نتيجتك: <b>${score} نقطة</b> • +30 نقطة مكافأة ⚡</p>${isBest && score > 0 ? `<p class="muted">🏆 رقم قياسي جديد! أفضل نتيجة لك الآن: <b>${score} نقطة</b></p>` : `<p class="muted">🏆 أفضل نتيجة لك: <b>${getSpeedBest()} نقطة</b></p>`}<button class="btn" onclick="renderGames()">العب مرة أخرى</button></div>`);
}
function startMatching() {
  const rand = rng(Date.now() % 100000);
  const pairs = shuffle(poolVocab(), rand).slice(0, 6);
  gameState = { type: "match", pairs, selEn: null, selAr: null, matched: [], score: 0 };
  renderMatching();
}
function renderMatching() {
  const g = gameState; const rand = rng(42);
  const enList = shuffle(g.pairs, rng(11)), arList = shuffle(g.pairs, rng(23));
  gameArea(`<h3>🧩 طابق كل كلمة بمعناها</h3><p class="muted">اضغط كلمة إنجليزية ثم معناها بالعربي. كل زوج صحيح +5 نقاط.</p>
  <div class="match-grid"><div>${enList.map((w) => `<button class="match-btn ${g.matched.includes(w.en) ? "done" : ""} ${g.selEn === w.en ? "sel" : ""}" onclick="matchPick('en','${esc(w.en)}')" ${g.matched.includes(w.en) ? "disabled" : ""}>${esc(w.en)}</button>`).join("")}</div>
  <div>${arList.map((w) => `<button class="match-btn ${g.matched.includes(w.en) ? "done" : ""} ${g.selAr === w.ar ? "sel" : ""}" onclick="matchPick('ar','${esc(w.ar)}')" ${g.matched.includes(w.en) ? "disabled" : ""}>${esc(w.ar)}</button>`).join("")}</div></div>
  <p class="muted">متطابق: ${g.matched.length}/6 • النقاط: ${g.score}</p>`);
}
async function matchPick(kind, val) {
  const g = gameState; if (!g) return;
  if (kind === "en") g.selEn = val; else g.selAr = val;
  if (g.selEn && g.selAr) {
    const pair = g.pairs.find((p) => p.en === g.selEn);
    if (pair && pair.ar === g.selAr) { g.matched.push(pair.en); g.score += 5; await awardXp(5, "game"); toast("✅ صحيح! +5"); }
    else toast("❌ ليست متطابقة — حاول مرة أخرى");
    g.selEn = null; g.selAr = null;
    if (g.matched.length === 6) { await awardXp(20, "game-win"); await logActivity("game", "أكمل لعبة المطابقة 🧩"); gameArea(`<div class="center"><div class="big">🧩🎉</div><h3>أكملت المطابقة!</h3><p>+20 نقطة مكافأة</p><button class="btn" onclick="renderGames()">ألعاب أخرى</button></div>`); return; }
  }
  renderMatching();
}
function startOrderGame() {
  const rand = rng(Date.now() % 100000);
  const sents = shuffle(poolVocab().filter((w) => w.ex.split(" ").length >= 3), rand).slice(0, 3);
  gameState = { type: "order", sents, idx: 0, picked: [], score: 0 };
  renderOrder();
}
function renderOrder() {
  const g = gameState; const s = g.sents[g.idx];
  const words = shuffle(s.ex.replace(/[.,!?]/g, "").split(" "), rng(hashStr(s.en + g.idx)));
  gameArea(`<h3>🔤 رتّب كلمات الجملة</h3><p class="muted">الجملة بالعربي: ${esc(s.exAr)} — اضغط الكلمات بالترتيب الصحيح.</p>
  <p class="quiz-q">${g.picked.join(" ") || "…"}</p>
  <div>${words.filter((w) => !g.picked.includes(w)).map((w) => `<button class="btn small ghost" onclick="orderPick('${esc(w)}')">${esc(w)}</button>`).join("")}</div>
  <p class="muted">جملة ${g.idx + 1} من 3 • النقاط: ${g.score}</p>`);
}
async function orderPick(word) {
  const g = gameState; g.picked.push(word);
  const s = g.sents[g.idx]; const correctWords = s.ex.replace(/[.,!?]/g, "").split(" ");
  if (g.picked.length === correctWords.length) {
    const ok = g.picked.join(" ") === correctWords.join(" ");
    if (ok) { g.score += 15; await awardXp(15, "game"); toast("✅ جملة صحيحة! +15"); } else toast(`❌ الترتيب الصحيح: ${s.ex}`);
    g.idx++; g.picked = [];
    if (g.idx >= 3) { await logActivity("game", "أكمل لعبة ترتيب الكلمات 🔤"); gameArea(`<div class="center"><div class="big">🔤🎉</div><h3>انتهت اللعبة!</h3><p>نتيجتك: <b>${g.score} نقطة</b></p><button class="btn" onclick="renderGames()">ألعاب أخرى</button></div>`); return; }
  }
  renderOrder();
}

/* ---------- تحدي ضد صديق ---------- */
function getChallenges() { try { return JSON.parse(localStorage.getItem(LS_CH) || "[]"); } catch { return []; } }
function saveChallenges(c) { localStorage.setItem(LS_CH, JSON.stringify(c)); }
async function startVsFriend(friendId, friendName) {
  const ids = await loadFriendIds();
  if (!ids.has(friendId)) return toast("🔒 التحدي للأصدقاء المقبولين فقط — أضف هذا الشخص بالمعرّف أولاً");
  const seed = "vs-" + todayStr() + "-" + me.id + "-" + friendId;
  const ch = { id: "ch-" + Date.now(), from: me.id, fromName: me.username, to: friendId, toName: friendName, seed, status: "pending", fromScore: null, toScore: null, created_at: new Date().toISOString() };
  if (!DEMO) { try { await sb.from("challenges").insert({ from_id: me.id, to_id: friendId, seed, status: "pending" }); } catch {} }
  const list = getChallenges(); list.push(ch); saveChallenges(list);
  await logActivity("challenge", `تحدى ${friendName} في مباراة إنجليزي ⚔️`);
  toast(`⚔️ تم إرسال التحدي إلى ${friendName} — العب الآن!`);
  playVsSeed(seed, ch.id, true);
}
function vsQuestions(seed) {
  const rand = rng(hashStr(seed));
  const pool = shuffle(poolVocab(), rand);
  return pool.slice(0, 5).map((w) => ({ prompt: `ما معنى <b>${esc(w.en)}</b>؟`, options: shuffle([w.ar, ...shuffle(pool.filter((x) => x.en !== w.en), rand).slice(0, 3).map((x) => x.ar)], rand), answer: w.ar }));
}
function playVsSeed(seed, challengeId, isFrom) {
  lessonState = { lesson: { id: "vs", titleAr: "تحدي ضد صديق", titleEn: "Friend Challenge", vocab: [] }, step: 1, qi: 0, correct: 0, questions: vsQuestions(seed), firstTime: false, isVs: true, challengeId, isFrom };
  renderLesson();
}
async function playVsChallenge(id) {
  const ch = getChallenges().find((c) => c.id === id); if (!ch) return toast("التحدي غير موجود");
  playVsSeed(ch.seed, id, false);
}
const _finish2 = finishLesson;
finishLesson = async function () {
  if (lessonState?.isStage) {
    const s = lessonState; const pct = Math.round((s.correct / s.questions.length) * 100);
    const passed = pct >= 60;
    if (passed) {
      const done = doneStages(); if (!done.includes(s.stageNum)) { done.push(s.stageNum); saveDoneStages(done); }
      await awardXp(30, "stage"); await logActivity("lesson_done", `أكمل ${"المرحلة " + s.stageNum} 🪜 (+30 نقطة)`);
      await persistMe(); checkBadges();
      logWeek("stage", 30, 8);
      celebrate();
    }
    view.innerHTML = `<div class="card center"><div class="big">${passed ? "🪜🎉" : "💪"}</div><h2>${passed ? "المرحلة مكتملة!" : "حاول مرة أخرى"}</h2><p>نتيجتك: <b>${s.correct}/${s.questions.length} (${pct}%)</b> — المطلوب 60%.</p>${passed && s.stageNum < 24 ? `<p class="muted">🎉 فتحت المرحلة ${s.stageNum + 1}!</p>` : ""}<button class="btn green" onclick="setNav('stages')">المراحل 🪜</button><button class="btn ghost" onclick="setNav('home')">رجوع للرئيسية</button></div>`;
    return;
  }
  if (lessonState?.isVs) {
    const s = lessonState; const score = s.correct * 20;
    const list = getChallenges(); const ch = list.find((c) => c.id === s.challengeId);
    if (ch) {
      if (s.isFrom) ch.fromScore = score; else ch.toScore = score;
      if (!DEMO) { try { await sb.from("challenges").update({ from_score: ch.fromScore, to_score: ch.toScore, status: (ch.fromScore !== null && ch.toScore !== null) ? "done" : "pending" }).eq("seed", ch.seed); } catch {} }
      if (ch.fromScore !== null && ch.toScore !== null) {
        ch.status = "done";
        const winner = ch.fromScore === ch.toScore ? null : (ch.fromScore > ch.toScore ? ch.fromName : ch.toName);
        if (winner === me.username) { await awardXp(50, "vs-win"); await logActivity("challenge", `فاز على ${s.isFrom ? ch.toName : ch.fromName} في التحدي ⚔️🏆 (+50)`); }
        else if (winner) await logActivity("challenge", `خسر التحدي ضد ${winner} ⚔️`);
        saveChallenges(list);
        view.innerHTML = `<div class="card center"><div class="big">⚔️</div><h2>انتهى التحدي!</h2><p>${esc(ch.fromName)}: <b>${ch.fromScore}</b> — ${esc(ch.toName)}: <b>${ch.toScore}</b></p><p>${winner ? `🏆 الفائز: <b>${esc(winner)}</b>` : "🤝 تعادل!"}</p><button class="btn" onclick="setNav('board')">لوحة الصدارة</button></div>`;
        return;
      }
      saveChallenges(list);
    }
    await awardXp(score / 2, "vs");
    view.innerHTML = `<div class="card center"><div class="big">⚔️</div><h2>لعبت التحدي!</h2><p>نتيجتك: <b>${s.correct}/5 (${score} نقطة)</b></p><p class="muted">بانتظار لعب صديقك — النتيجة النهائية تظهر عندما يلعب هو أيضاً.</p><button class="btn" onclick="setNav('board')">لوحة الصدارة</button></div>`;
    return;
  }
  return _finish2();
};

/* ---------- التشغيل + تنبيهات النشاط الحي ---------- */
let lastSeenActivity = null;
async function pollActivity() {
  if (!me || me.status !== "approved") return;
  const feed = await loadActivity(5);
  if (!feed.length) return;
  const newest = feed[0].created_at;
  if (lastSeenActivity && newest > lastSeenActivity) {
    const fresh = feed.filter((f) => f.created_at > lastSeenActivity && f.user_id !== me.id);
    if (fresh.length) toast(`🔔 ${fresh[0].username}: ${fresh[0].text}`);
    if (nav === "home" || nav === "board") route();
  }
  lastSeenActivity = newest;
}
/* ---------- مكافأة الدخول اليومي: +10 نقاط + قلب ---------- */
function dailyLoginReward() {
  const key = "ea_login_" + todayStr();
  if (localStorage.getItem(key)) return;
  localStorage.setItem(key, "1");
  const hs = refreshHearts();
  const hadLost = hs.lostAt.length > 0;
  if (hadLost) { hs.lostAt.shift(); saveHearts(hs); }
  awardXp(10, "login");
  toast("🎁 مكافأة الدخول اليومي: +10 نقاط" + (hadLost ? " + ❤️ قلب" : ""));
}
/* ---------- تذكير المراجعة في وقتك المعتاد ---------- */
function recordOpenHour() {
  try {
    let hours = JSON.parse(localStorage.getItem("ea_open_hours") || "[]");
    hours.push(new Date().getHours());
    if (hours.length > 30) hours = hours.slice(-30);
    localStorage.setItem("ea_open_hours", JSON.stringify(hours));
  } catch {}
}
function usualHour() {
  try {
    const hours = JSON.parse(localStorage.getItem("ea_open_hours") || "[]");
    if (hours.length < 3) return null;
    const counts = {};
    hours.forEach((h) => { counts[h] = (counts[h] || 0) + 1; });
    let best = null, bestN = 0;
    Object.entries(counts).forEach(([h, n]) => { if (n > bestN) { bestN = n; best = parseInt(h, 10); } });
    return bestN >= 3 ? best : null;
  } catch { return null; }
}
function usualHourCardHTML() {
  const uh = usualHour();
  if (uh === null || new Date().getHours() !== uh || dailyDone()) return "";
  return `<div class="card" style="border-color:var(--amber)"><h3>⏰ وقت مراجعتك المعتاد</h3><p class="muted">عادة تفتح التطبيق في هذه الساعة — راجع كلماتك الصعبة الآن قبل ما يفوت اليوم!</p><button class="btn" onclick="setNav('hard')">📚 راجع كلماتي الصعبة</button></div>`;
}
async function startApp() {
  await loadMe();
  if (me && me.status === "approved") dailyLoginReward();
  lastSeenActivity = new Date().toISOString();
  setInterval(pollActivity, 30000);
  // فتح لوحة الأدمن مباشرة عند الضغط على إشعار طلب انضمام (?admin=1)
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("admin") === "1" && me?.is_admin) {
      history.replaceState(null, "", location.pathname);
      renderAdmin();
    }
  } catch {}
}
window.addEventListener("load", async () => {
  applyTheme(); applyFocus();
  recordOpenHour();
  document.getElementById("headerName").textContent = APP_CONFIG.APP_NAME_EN;
  document.getElementById("drawerLogo").innerHTML = logoHTML();
  initOffline();
  if (getPin() && sessionStorage.getItem("ea_unlocked") !== "1") { renderLockScreen(); return; }
  if (!localStorage.getItem("ea_onboarded")) { renderOnboarding(); return; }
  await startApp();
});
