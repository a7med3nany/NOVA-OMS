// ========================================
// NOVA OMS - Configuration
// Version: 2.0 (Firebase Edition)
// ========================================

const CONFIG = {
    // === هوية العميل ===
    CLIENT_NAME: 'NOVA',
    CLIENT_TAGLINE: 'Born to Shine',
    CLIENT_LOGO: 'logo.png',

    // === الألوان ===
    COLORS: {
        PRIMARY: '#C9A84C',        // ذهبي
        PRIMARY_DARK: '#A88B3D',   // ذهبي غامق
        PRIMARY_LIGHT: '#E8D5A3',  // ذهبي فاتح
        SECONDARY: '#4A0E2E',      // نبيتي
        SECONDARY_DARK: '#2D081C', // نبيتي غامق
        ACCENT: '#E8D5A3',         // ذهبي فاتح (highlight)
        BACKGROUND: '#0D0208',     // خلفية داكنة (نبيتي غامق جداً)
        BACKGROUND_LIGHT: '#1A0A12', // خلفية فاتحة شوية
        SURFACE: '#2D1420',        // سطح الكروت
        TEXT_PRIMARY: '#F5F0E8',   // نص أبيض كريمي
        TEXT_SECONDARY: '#C9A84C', // نص ذهبي
        TEXT_MUTED: '#8B7355',     // نص باهت
        SUCCESS: '#28A745',
        WARNING: '#FFC107',
        DANGER: '#DC3545',
        INFO: '#17A2B8',
        BORDER: '#3D1F2E',         // حدود
    },

    // === Firebase ===
    FIREBASE_CONFIG: {
        apiKey: "AIzaSyAFS7k92fVA73kWrEVodPnuVzk3JAU_y8M",
        authDomain: "orooj-oms.firebaseapp.com",
        projectId: "orooj-oms",
        storageBucket: "orooj-oms.firebasestorage.app",
        messagingSenderId: "196032930147",
        appId: "1:196032930147:web:1cf28fdd2a90a260c57356",
        measurementId: "G-STY62B0GQ0"
    },

    COLLECTION_NAME: 'Nova-OMS',

    // === كلمة المرور ===
    ACCESS_PASSWORD: 'NOVA2026',
    REQUIRE_PASSWORD: true,

    // === حالات الأوردر ===
    ORDER_STATUS: [
        'جديد',
        'جارى المراجعة',
        'جارى التجهيز',
        'تم الشحن',
        'تم التسليم',
        'ملغى',
        'مرتجع'
    ],

    // === المحافظات ===
    GOVERNORATES: [
        'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية',
        'القليوبية', 'البحيرة', 'الغربية', 'المنوفية', 'كفر الشيخ',
        'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'المنيا',
        'بني سويف', 'الفيوم', 'أسيوط', 'سوهاج', 'قنا',
        'أسوان', 'الأقصر', 'البحر الأحمر', 'الوادي الجديد', 'مطروح',
        'شمال سيناء', 'جنوب سيناء'
    ],

    // === شركات الشحن (قابلة للتغيير) ===
    SHIPPING_COMPANIES: [
        'أرامكس',
        'فيدكس',
        'سمسا',
        'DHL',
        'البريد المصري',
        'أخرى'
    ],

    // === طرق الدفع ===
    PAYMENT_METHODS: [
        'كاش عند الاستلام',
        'تحويل بنكي',
        'فودافون كاش',
        'فيزا',
        'إنستا باي',
        'محفظة إلكترونية'
    ],

    // === مصادر الأوردر ===
    ORDER_SOURCES: [
        'فيسبوك',
        'إنستجرام',
        'تيك توك',
        'واتساب',
        'الموقع الإلكتروني',
        'مكالمة هاتفية',
        'عميل سابق',
        'أخرى'
    ],

    // === التحقق ===
    VALIDATION: {
        PHONE_MIN_LENGTH: 11,
        PHONE_MAX_LENGTH: 11,
        NAME_MIN_LENGTH: 3,
        NAME_MAX_LENGTH: 100,
        ADDRESS_MIN_LENGTH: 10,
        ADDRESS_MAX_LENGTH: 500
    }
};

Object.freeze(CONFIG);
