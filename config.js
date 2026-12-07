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

  // ===== الاسم والشعار — غيّرهم من هنا فقط، ويتغيرون في كل الواجهة =====
  APP_NAME_EN: "English for Engineers", // الاسم الإنجليزي النهائي
  APP_NAME_AR: "إنجليزي المهندسين",      // الاسم العربي النهائي
  APP_TAGLINE: "تعلّم • نافس • تقدّم",  // الشعار الكتابي تحت الاسم
  // الشعار SVG مدمج في index.html (خوذة مهندس + حرف E + كتاب) — لا يحتاج ملف خارجي
  APP_NAME: "English for Engineers — إنجليزي المهندسين",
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
