interface LandingPageProps {
  onNewPlayer: () => void;
  onExistingPlayer: () => void;
  onAdminLogin: () => void;
}

export function LandingPage({
  onNewPlayer,
  onExistingPlayer,
  onAdminLogin,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-8 animate-bounce-slow">
          <div className="w-32 h-32 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/30">
            <span className="text-6xl">💪</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-black text-white text-center mb-4">
          <span className="bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
            FitZone GYM
          </span>
        </h1>
        <p className="text-xl text-gray-300 text-center mb-12 max-w-md">
          نظام إدارة الاشتراكات الذكي - سجل الآن واحصل على كود اشتراكك الفوري
        </p>

        {/* Action Cards */}
        <div className="grid md:grid-cols-2 gap-6 w-full max-w-2xl px-4">
          {/* New Player Card */}
          <button
            onClick={onNewPlayer}
            className="group bg-gradient-to-br from-green-500 to-emerald-600 p-8 rounded-2xl shadow-xl hover:shadow-green-500/30 hover:scale-105 transition-all duration-300 text-right"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-4xl">🆕</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">لاعب جديد</h2>
                <p className="text-green-100">سجل اشتراكك الأول</p>
              </div>
            </div>
            <ul className="text-green-100 text-sm space-y-2 mr-4">
              <li>✓ احصل على كود اشتراك فوري</li>
              <li>✓ استلم الكود على الموبايل والإيميل</li>
              <li>✓ اشترك في العروض الحصرية</li>
            </ul>
          </button>

          {/* Existing Player Card */}
          <button
            onClick={onExistingPlayer}
            className="group bg-gradient-to-br from-blue-500 to-indigo-600 p-8 rounded-2xl shadow-xl hover:shadow-blue-500/30 hover:scale-105 transition-all duration-300 text-right"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="text-4xl">👤</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">لاعب مسجل</h2>
                <p className="text-blue-100">تسجيل الدخول</p>
              </div>
            </div>
            <ul className="text-blue-100 text-sm space-y-2 mr-4">
              <li>✓ تابع حالة اشتراكك</li>
              <li>✓ جدد اشتراكك بضغطة</li>
              <li>✓ اطلع على العروض الجديدة</li>
            </ul>
          </button>
        </div>

        {/* Features */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl">
          <div className="text-center">
            <div className="text-4xl mb-2">🤖</div>
            <p className="text-gray-400 text-sm">ذكاء اصطناعي</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-2">🏋️</div>
            <p className="text-gray-400 text-sm">تمارين وتغذية</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-2">📷</div>
            <p className="text-gray-400 text-sm">تعرف على الأجهزة</p>
          </div>
        </div>
      </div>

      {/* Admin Link */}
      <div className="p-4 text-center">
        <button
          onClick={onAdminLogin}
          className="text-gray-500 hover:text-gray-300 text-sm transition-colors"
        >
          🔐 دخول المسؤول
        </button>
      </div>
    </div>
  );
}
