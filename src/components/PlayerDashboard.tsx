import { useState, useEffect, useCallback } from "react";
import { Player, Offer, Notification, Transaction, SubscriptionPricing } from "../types";
import { diffDays, fmtEGP, formatDate, todayISO, formatDateTime } from "../utils/helpers";
import { CameraScanner } from "./CameraScanner";
import { WorkoutNutrition } from "./WorkoutNutrition";
import { islamicQuotes } from "../data";

interface PlayerDashboardProps {
  player: Player;
  offers: Offer[];
  notifications: Notification[];
  transactions: Transaction[];
  adminPhone: string;
  gymName: string;
  pricing: SubscriptionPricing;
  onRenew: (months: number, method: "instapay" | "wallet", amount: number) => void;
  onRegisterOffer: (offer: Offer, method: "instapay" | "wallet") => void;
  onLogout: () => void;
  onMarkNotificationsRead: (playerId: string) => void;
}

const DEFAULT_PRICING: SubscriptionPricing = {
  1: 500,
  3: 1200,
  6: 2000,
  12: 3500,
};

type PlayerTab = "home" | "equipment" | "workouts" | "offers" | "renew" | "notifications" | "profile";

export function PlayerDashboard({
  player,
  offers,
  notifications,
  transactions,
  adminPhone,
  gymName,
  pricing,
  onRenew,
  onRegisterOffer,
  onLogout,
  onMarkNotificationsRead,
}: PlayerDashboardProps) {
  const prices = pricing || DEFAULT_PRICING;
  const [activeTab, setActiveTab] = useState<PlayerTab>("home");
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"instapay" | "wallet">("instapay");
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Rotate quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % islamicQuotes.length);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const nextQuote = useCallback(() => {
    setQuoteIndex((prev) => (prev + 1) % islamicQuotes.length);
  }, []);
  const prevQuote = useCallback(() => {
    setQuoteIndex((prev) => (prev - 1 + islamicQuotes.length) % islamicQuotes.length);
  }, []);

  const today = todayISO();
  const daysRemaining = diffDays(player.endDate, today);
  const totalDays = diffDays(player.endDate, player.startDate);
  const progressPercent = Math.max(0, Math.min(100, (daysRemaining / totalDays) * 100));

  const playerNotifications = notifications.filter(n => n.playerId === player.id).slice(0, 20);
  const unreadCount = playerNotifications.filter(n => !n.read).length;
  const playerTransactions = transactions.filter(t => t.playerId === player.id).slice(0, 10);

  const currentQuote = islamicQuotes[quoteIndex];

  const getStatusColor = () => {
    if (player.status === "expired") return "from-red-500 to-red-600";
    if (player.status === "expiring") return "from-amber-500 to-orange-600";
    return "from-green-500 to-emerald-600";
  };

  const getStatusText = () => {
    if (player.status === "expired") return "منتهي";
    if (player.status === "expiring") return "ينتهي قريباً";
    return "نشط";
  };

  const activeOffers = offers.filter(o => o.active && o.endsAt >= today);

  // Mark notifications as read when visiting notifications tab
  useEffect(() => {
    if (activeTab === "notifications" && unreadCount > 0) {
      onMarkNotificationsRead(player.id);
    }
  }, [activeTab, unreadCount, player.id, onMarkNotificationsRead]);

  // Equipment Scanner View
  if (activeTab === "equipment") {
    return (
      <div>
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 shadow-lg">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab("home")} className="text-gray-400 hover:text-white">→</button>
              <h1 className="text-white font-bold">📷 أجهزة الجيم</h1>
            </div>
            <button onClick={onLogout} className="text-gray-400 hover:text-white transition-colors text-sm">🚪 خروج</button>
          </div>
        </div>
        <CameraScanner />
      </div>
    );
  }

  // Workout & Nutrition View
  if (activeTab === "workouts") {
    return (
      <div>
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 shadow-lg">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveTab("home")} className="text-gray-400 hover:text-white">→</button>
              <h1 className="text-white font-bold">🏋️ تدريبات وتغذية</h1>
            </div>
            <button onClick={onLogout} className="text-gray-400 hover:text-white transition-colors text-sm">🚪 خروج</button>
          </div>
        </div>
        <WorkoutNutrition />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-4 shadow-lg">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
              <span className="text-xl">💪</span>
            </div>
            <div>
              <h1 className="text-white font-bold">{gymName}</h1>
              <p className="text-gray-400 text-sm">أهلاً بك يا {player.name.split(" ")[0]} 👋</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <button
              onClick={() => setActiveTab("notifications")}
              className="relative text-gray-400 hover:text-white transition-colors"
            >
              <span className="text-xl">🔔</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <button onClick={onLogout} className="text-gray-400 hover:text-white transition-colors">🚪 خروج</button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 pb-24">
        {activeTab === "home" && (
          <div className="space-y-6">
            {/* Islamic Quote Banner */}
            <div className="bg-gradient-to-r from-emerald-900/40 to-teal-900/40 rounded-2xl p-5 border border-emerald-500/30 relative">
              <div className="flex items-center justify-between mb-2">
                <span className="text-emerald-400 text-sm font-bold">🕌 اقتباس تحفيزي</span>
                <div className="flex gap-1">
                  <button onClick={prevQuote} className="w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center text-xs">→</button>
                  <button onClick={nextQuote} className="w-7 h-7 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center text-xs">←</button>
                </div>
              </div>
              <p className="text-white text-lg font-bold leading-relaxed mb-2 transition-all duration-500" key={quoteIndex}>
                "{currentQuote.text}"
              </p>
              <p className="text-emerald-400/80 text-sm">{currentQuote.source}</p>
            </div>

            {/* Welcome Card */}
            <div className={`bg-gradient-to-br ${getStatusColor()} rounded-2xl p-6 shadow-xl`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">أهلاً بك يا {player.name}! 🎉</h2>
                  <p className="text-white/80">حالة الاشتراك: <span className="font-bold">{getStatusText()}</span></p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                  player.status === "active" ? "bg-white/20 text-white" :
                  player.status === "expiring" ? "bg-yellow-300 text-yellow-900" :
                  "bg-red-300 text-red-900"
                }`}>
                  {getStatusText()}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-white/80 text-sm mb-2">
                  <span>الأيام المتبقية</span>
                  <span className="font-bold text-white">
                    {daysRemaining > 0 ? `${daysRemaining} يوم` : "انتهى الاشتراك"}
                  </span>
                </div>
                <div className="h-4 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-white/60 text-xs mt-1">
                  <span>{formatDate(player.startDate)}</span>
                  <span>{formatDate(player.endDate)}</span>
                </div>
              </div>

              {/* Subscription Code */}
              <div className="bg-white/10 rounded-xl p-4">
                <div className="text-white/70 text-sm mb-1">كود الاشتراك</div>
                <div className="text-white text-2xl font-mono font-bold tracking-wider" dir="ltr">{player.code}</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setActiveTab("equipment")}
                className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30 hover:border-purple-400 transition-all"
              >
                <span className="text-3xl block mb-2">📷</span>
                <h3 className="text-white font-bold text-sm">الأجهزة بالذكاء الاصطناعي</h3>
                <p className="text-gray-400 text-xs mt-1">صوّر أي جهاز واعرف طريقة استخدامه</p>
              </button>
              <button
                onClick={() => setActiveTab("workouts")}
                className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30 hover:border-blue-400 transition-all"
              >
                <span className="text-3xl block mb-2">🏋️</span>
                <h3 className="text-white font-bold text-sm">تدريبات وتغذية</h3>
                <p className="text-gray-400 text-xs mt-1">برامج AI مخصصة لهدفك</p>
              </button>
            </div>

            {/* Unread Notifications Preview */}
            {unreadCount > 0 && (
              <button
                onClick={() => setActiveTab("notifications")}
                className="w-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl p-4 border border-blue-500/30 hover:border-blue-400 transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <span className="text-2xl">🔔</span>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{unreadCount}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold">لديك {unreadCount} إشعار جديد</div>
                    <div className="text-gray-400 text-xs">اضغط لعرض الإشعارات</div>
                  </div>
                </div>
                <span className="text-gray-400">←</span>
              </button>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="text-gray-400 text-sm mb-1">تاريخ الاشتراك</div>
                <div className="text-white font-bold">{formatDate(player.startDate)}</div>
              </div>
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <div className="text-gray-400 text-sm mb-1">تاريخ الانتهاء</div>
                <div className="text-white font-bold">{formatDate(player.endDate)}</div>
              </div>
            </div>

            {/* Payment Methods & Wallet Info */}
            <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
              <h3 className="text-white font-bold mb-3">💰 الدفع عبر المحفظة الإلكترونية</h3>
              {adminPhone && (
                <div className="p-4 bg-orange-500/10 rounded-xl border border-orange-500/30 mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">📱</span>
                    <span className="text-orange-300 font-bold text-sm">رقم المحفظة للتحويل</span>
                  </div>
                  <div className="bg-white/10 rounded-lg p-3 text-center">
                    <span className="text-white text-xl font-mono font-bold tracking-widest" dir="ltr">{adminPhone}</span>
                  </div>
                  <p className="text-gray-400 text-xs mt-2 text-center">حوّل المبلغ على هذا الرقم وأرسل إيصال التحويل</p>
                </div>
              )}
              <div className="flex gap-4">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${player.instapayLinked ? "bg-blue-500/20 text-blue-300" : "bg-gray-700 text-gray-500"}`}>
                  <span>🏦</span><span>إنستا باي</span>{player.instapayLinked && <span>✓</span>}
                </div>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${player.walletLinked ? "bg-orange-500/20 text-orange-300" : "bg-gray-700 text-gray-500"}`}>
                  <span>📱</span><span>المحفظة</span>{player.walletLinked && <span>✓</span>}
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            {playerTransactions.length > 0 && (
              <div className="bg-white/5 backdrop-blur rounded-xl p-4 border border-white/10">
                <h3 className="text-white font-bold mb-3">آخر المعاملات</h3>
                <div className="space-y-2">
                  {playerTransactions.slice(0, 3).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{tx.type === "renewal" ? "🔄" : tx.type === "offer" ? "🎁" : "✨"}</span>
                        <div>
                          <div className="text-white text-sm">{tx.note}</div>
                          <div className="text-gray-500 text-xs">{formatDateTime(tx.createdAt)}</div>
                        </div>
                      </div>
                      <div className="text-green-400 font-bold">{fmtEGP(tx.amount)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "offers" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">🎁 العروض المتاحة</h2>
            {activeOffers.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📭</span>
                <p className="text-gray-400">لا توجد عروض حالياً</p>
              </div>
            ) : (
              activeOffers.map((offer) => (
                <div key={offer.id} className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur rounded-2xl p-6 border border-purple-500/30">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-white">{offer.title}</h3>
                    <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">عرض خاص</span>
                  </div>
                  <p className="text-gray-300 mb-4">{offer.desc}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      {offer.originalPrice && <span className="text-gray-500 line-through text-sm ml-2">{fmtEGP(offer.originalPrice)}</span>}
                      <span className="text-2xl font-bold text-green-400">{fmtEGP(offer.priceEGP)}</span>
                      <span className="text-gray-400 text-sm mr-2">/ {offer.months} شهور</span>
                    </div>
                    <button onClick={() => setSelectedOffer(offer)} className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:opacity-90 transition-opacity">اشترك الآن</button>
                  </div>
                  <div className="mt-3 text-gray-500 text-sm">ينتهي العرض: {formatDate(offer.endsAt)}</div>
                </div>
              ))
            )}

            {selectedOffer && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full">
                  <h3 className="text-xl font-bold text-white mb-4">تأكيد الاشتراك في العرض</h3>
                  <div className="bg-white/5 rounded-xl p-4 mb-4">
                    <div className="text-white font-bold">{selectedOffer.title}</div>
                    <div className="text-green-400 text-2xl font-bold mt-2">{fmtEGP(selectedOffer.priceEGP)}</div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-gray-300 text-sm mb-2">طريقة الدفع</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setPaymentMethod("instapay")} className={`p-3 rounded-xl border-2 transition-all ${paymentMethod === "instapay" ? "border-blue-500 bg-blue-500/20" : "border-white/20"}`}>
                        <span className="text-2xl">🏦</span>
                        <div className="text-white text-sm mt-1">إنستا باي</div>
                      </button>
                      <button onClick={() => setPaymentMethod("wallet")} className={`p-3 rounded-xl border-2 transition-all ${paymentMethod === "wallet" ? "border-orange-500 bg-orange-500/20" : "border-white/20"}`}>
                        <span className="text-2xl">📱</span>
                        <div className="text-white text-sm mt-1">المحفظة</div>
                      </button>
                    </div>
                  </div>
                  {paymentMethod === "wallet" && adminPhone && (
                    <div className="mb-4 p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
                      <p className="text-orange-300 text-sm mb-1">📱 حوّل على رقم المحفظة:</p>
                      <div className="bg-white/10 rounded-lg p-2 text-center">
                        <span className="text-white text-xl font-mono font-bold" dir="ltr">{adminPhone}</span>
                      </div>
                    </div>
                  )}
                  {paymentMethod === "instapay" && adminPhone && (
                    <div className="mb-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      <p className="text-blue-300 text-sm mb-1">🏦 حوّل عبر إنستا باي على:</p>
                      <div className="bg-white/10 rounded-lg p-2 text-center">
                        <span className="text-white text-xl font-mono font-bold" dir="ltr">{adminPhone}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <button onClick={() => setSelectedOffer(null)} className="flex-1 py-3 bg-gray-700 text-white rounded-xl">إلغاء</button>
                    <button onClick={() => { onRegisterOffer(selectedOffer, paymentMethod); setSelectedOffer(null); }} className="flex-[2] py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl">تأكيد الدفع</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "renew" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">🔄 تجديد الاشتراك</h2>
            <div className="grid grid-cols-2 gap-4">
              {([1, 3, 6, 12] as const).map((months) => (
                <button key={months} onClick={() => onRenew(months, paymentMethod, prices[months])}
                  className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 p-6 rounded-xl border border-blue-500/30 hover:border-blue-400 transition-all">
                  <div className="text-3xl font-bold text-white">{months}</div>
                  <div className="text-gray-300">{months === 1 ? "شهر" : months === 12 ? "سنة" : "شهور"}</div>
                  <div className="text-green-400 font-bold mt-2 text-xl">{fmtEGP(prices[months])}</div>
                </button>
              ))}
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <label className="block text-gray-300 text-sm mb-3">طريقة الدفع</label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setPaymentMethod("instapay")} className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${paymentMethod === "instapay" ? "border-blue-500 bg-blue-500/20" : "border-white/20"}`}>
                  <span className="text-3xl">🏦</span>
                  <div className="text-right"><div className="text-white font-bold">إنستا باي</div><div className="text-gray-400 text-xs">تحويل فوري</div></div>
                </button>
                <button onClick={() => setPaymentMethod("wallet")} className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${paymentMethod === "wallet" ? "border-orange-500 bg-orange-500/20" : "border-white/20"}`}>
                  <span className="text-3xl">📱</span>
                  <div className="text-right"><div className="text-white font-bold">المحفظة</div><div className="text-gray-400 text-xs">فودافون كاش</div></div>
                </button>
              </div>
            </div>
            {paymentMethod === "wallet" && adminPhone && (
              <div className="p-4 bg-orange-500/10 rounded-xl border border-orange-500/20">
                <p className="text-orange-300 mb-2">📱 حوّل على رقم المحفظة:</p>
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <span className="text-white text-2xl font-mono font-bold tracking-widest" dir="ltr">{adminPhone}</span>
                </div>
                <p className="text-gray-400 text-sm mt-2 text-center">وأرسل إيصال التحويل للإدارة</p>
              </div>
            )}
            {paymentMethod === "instapay" && adminPhone && (
              <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <p className="text-blue-300 mb-2">🏦 حوّل عبر إنستا باي على:</p>
                <div className="bg-white/10 rounded-lg p-3 text-center">
                  <span className="text-white text-2xl font-mono font-bold tracking-widest" dir="ltr">{adminPhone}</span>
                </div>
                <p className="text-gray-400 text-sm mt-2 text-center">وأرسل إيصال التحويل للإدارة</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">🔔 الإشعارات</h2>
              {unreadCount > 0 && (
                <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-sm font-bold">
                  {unreadCount} جديد
                </span>
              )}
            </div>
            {playerNotifications.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🔕</span>
                <p className="text-gray-400">لا توجد إشعارات</p>
              </div>
            ) : (
              playerNotifications.map((notif) => (
                <div key={notif.id} className={`bg-white/5 backdrop-blur rounded-xl p-4 border ${!notif.read ? "border-blue-500/50 bg-blue-500/5" : "border-white/10"}`}>
                  <div className="flex items-start gap-3">
                    <span className="text-2xl mt-1">{!notif.read ? "🔵" : "🔘"}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-white font-bold">{notif.title}</h4>
                        <span className="text-gray-500 text-xs">{formatDateTime(notif.sentAt)}</span>
                      </div>
                      <p className="text-gray-300 text-sm whitespace-pre-line leading-relaxed">{notif.body}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-4">👤 الملف الشخصي</h2>
            <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center"><span className="text-4xl">💪</span></div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{player.name}</h3>
                  <p className="text-gray-400">عضو منذ {formatDate(player.createdAt)}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">📱 رقم الموبايل</span>
                  <span className="text-white font-mono" dir="ltr">{player.phone}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">📧 البريد الإلكتروني</span>
                  <span className="text-white font-mono text-sm" dir="ltr">{player.email}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">🔑 كود الاشتراك</span>
                  <span className="text-white font-mono font-bold" dir="ltr">{player.code}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">📅 تاريخ الانتهاء</span>
                  <span className="text-white font-bold">{formatDate(player.endDate)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">⏳ الأيام المتبقية</span>
                  <span className={`font-bold ${daysRemaining > 7 ? "text-green-400" : daysRemaining > 0 ? "text-amber-400" : "text-red-400"}`}>
                    {daysRemaining > 0 ? `${daysRemaining} يوم` : "انتهى"}
                  </span>
                </div>
              </div>
            </div>

            {/* Wallet Payment Info in Profile */}
            {adminPhone && (
              <div className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10">
                <h3 className="text-white font-bold mb-4">💰 معلومات الدفع</h3>
                <div className="p-4 bg-orange-500/10 rounded-xl border border-orange-500/30">
                  <p className="text-orange-300 text-sm mb-2">📱 رقم المحفظة / إنستا باي للتحويل:</p>
                  <div className="bg-white/10 rounded-lg p-3 text-center">
                    <span className="text-white text-2xl font-mono font-bold tracking-widest" dir="ltr">{adminPhone}</span>
                  </div>
                  <p className="text-gray-400 text-xs mt-2 text-center">حوّل المبلغ على هذا الرقم عند التجديد أو الاشتراك في العروض</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-white/10 z-50">
        <div className="max-w-4xl mx-auto flex justify-around">
          {[
            { id: "home" as PlayerTab, icon: "🏠", label: "الرئيسية" },
            { id: "equipment" as PlayerTab, icon: "📷", label: "الأجهزة" },
            { id: "workouts" as PlayerTab, icon: "🏋️", label: "تدريبات" },
            { id: "offers" as PlayerTab, icon: "🎁", label: "العروض" },
            { id: "profile" as PlayerTab, icon: "👤", label: "حسابي" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors relative ${
                activeTab === tab.id ? "text-orange-500" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
