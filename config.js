// ============================================================
//  إعدادات التطبيق — English Learning App (10 users + Supabase)
//  ⚠️ لا تكتب أي كلمة سر هنا. هذه المفاتيح العامة فقط (anon key)
//  وهي آمنة للنشر في الواجهة، لأن الحماية الحقيقية في RLS.
// ============================================================

const APP_CONFIG = {
  // 1) بعد ما تعمل مشروع Supabase المجاني (شوف SETUP.md)
  //    الصق هنا رابط المشروع والمفتاح العام anon / publishable:
  SUPABASE_URL: "https://vgtmrosmiecqzgrwvnnh.supabase.co",  // مشروع أواب: english-for-engineers
  SUPABASE_ANON_KEY: "sb_publishable_S_Zz166MR0mahnnnmlkLgA_rbVOOqxt",     // المفتاح العام Publishable — وليس service_role أبداً

  // مفتاح VAPID العام للإشعارات الفورية (Web Push) — عام بالتصميم وآمن للنشر.
  // المفتاح الخاص لا يوجد هنا أبداً — موجود فقط في أسرار دالة Supabase (PUSH-SECRETS.md).
  VAPID_PUBLIC_KEY: "BAY_wNdI3val_eZ9ASewD6XwA5C2D0JtfhKlBNqsppW3kJc7_PonBSxbXdvzVua_1u2lU9fHyczKGAV6UZraTeY",

  // ===== الاسم والشعار — غيّرهم من هنا فقط، ويتغيرون في كل الواجهة =====
  APP_NAME_EN: "ENGLISH PRIME", // الاسم الإنجليزي النهائي
  APP_NAME_AR: "ENGLISH PRIME",      // الاسم العربي النهائي (اسم العلامة نفسه)
  APP_TAGLINE: "GLOBAL MASTERY",  // الشعار الكتابي تحت الاسم
  // الشعار: logo-inner.png (الإطار + EP + التاج، بخلفية شفافة خارج الإطار) للواجهة والشاشة الافتتاحية؛ و icon-192.png و icon-512.png (المربع الكامل) لأيقونة التثبيت
  APP_NAME: "ENGLISH PRIME — Global Mastery",
  MAX_USERS: 10,          // الحد الأقصى: 10 أشخاص معتمدين
  DAILY_XP_BONUS: 50,     // نقاط تحدي اليوم
  LESSON_XP: 100,         // نقاط إكمال درس (تُحسب من الإجابات الصحيحة أيضاً)
  XP_PER_CORRECT: 10,
};

// هل تم ضبط Supabase فعلاً؟ لو لا، التطبيق يشتغل في "وضع التجربة"
// على نفس التلفون فقط — والمزامنة بين التلفونات تتفعّل بعد لصق المفاتيح.
const IS_SUPABASE_CONFIGURED =
  APP_CONFIG.SUPABASE_URL &&
  !APP_CONFIG.SUPABASE_URL.includes("YOUR-PROJECT") &&
  APP_CONFIG.SUPABASE_ANON_KEY &&
  !APP_CONFIG.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
