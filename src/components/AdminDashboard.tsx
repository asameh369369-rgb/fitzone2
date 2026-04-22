import { useState } from "react";
import { Player, Offer, Transaction, AdminSettings } from "../types";
import { diffDays, fmtEGP, formatDate, todayISO, formatDateTime } from "../utils/helpers";

interface AdminDashboardProps {
  players: Player[];
  offers: Offer[];
  transactions: Transaction[];
  adminSettings: AdminSettings;
  onAddOffer: (offer: Omit<Offer, "id">) => void;
  onDeleteOffer: (id: string) => void;
  onToggleOffer: (id: string) => void;
  onDeletePlayer: (id: string) => void;
  onUpdateAdminSettings: (settings: Partial<AdminSettings>) => void;
  onNotifyAll: (title: string, body: string) => void;
  onLogout: () => void;
}

export function AdminDashboard({
  players,
  offers,
  transactions,
  adminSettings,
  onAddOffer,
  onDeleteOffer,
  onToggleOffer,
  onDeletePlayer,
  onUpdateAdminSettings,
  onNotifyAll,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "players" | "offers" | "transactions" | "settings">("overview");
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Settings state
  const [editPhone, setEditPhone] = useState(adminSettings.phone);
  const [editGymName, setEditGymName] = useState(adminSettings.gymName);
  const [editPricing, setEditPricing] = useState(adminSettings.pricing);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // New Offer Form
  const [newOffer, setNewOffer] = useState({
    title: "",
    desc: "",
    months: 3,
    priceEGP: 1000,
    originalPrice: 1500,
    startsAt: todayISO(),
    endsAt: "",
  });

  const today = todayISO();
  const activePlayers = players.filter((p) => p.status === "active").length;
  const expiringPlayers = players.filter((p) => p.status === "expiring").length;
  const expiredPlayers = players.filter((p) => p.status === "expired").length;

  const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
  const monthlyRevenue = transactions
    .filter((t) => t.createdAt.startsWith(today.slice(0, 7)))
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredPlayers = players.filter(
    (p) =>
      p.name.includes(searchQuery) ||
      p.phone.includes(searchQuery) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddOffer = () => {
    if (!newOffer.title || !newOffer.desc || !newOffer.endsAt) {
      alert("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    onAddOffer({
      title: newOffer.title,
      desc: newOffer.desc,
      months: newOffer.months,
      priceEGP: newOffer.priceEGP,
      originalPrice: newOffer.originalPrice,
      startsAt: newOffer.startsAt,
      endsAt: newOffer.endsAt,
      active: true,
    });
    setNewOffer({ title: "", desc: "", months: 3, priceEGP: 1000, originalPrice: 1500, startsAt: todayISO(), endsAt: "" });
    setShowAddOffer(false);
  };

  const handleSavePhone = () => {
    const oldPhone = adminSettings.phone;
    const oldName = adminSettings.gymName;
    onUpdateAdminSettings({ phone: editPhone, gymName: editGymName });
    setSuccessMsg("تم حفظ الإعدادات بنجاح ✅");
    setTimeout(() => setSuccessMsg(""), 3000);
    // Notify players if phone changed
    if (oldPhone !== editPhone) {
      onNotifyAll(
        "📱 تم تحديث بيانات الدفع",
        `تم تحديث رقم المحفظة للتحويل.\nالرقم الجديد: ${editPhone}\nيرجى استخدام الرقم الجديد عند الدفع.`
      );
    }
    if (oldName !== editGymName) {
      onNotifyAll(
        "🏪 تحديث اسم الجيم",
        `تم تغيير اسم الجيم إلى "${editGymName}"`
      );
    }
  };

  const handleSavePricing = () => {
    const oldPricing = adminSettings.pricing;
    onUpdateAdminSettings({ pricing: editPricing });
    setSuccessMsg("تم حفظ الأسعار بنجاح ✅");
    setTimeout(() => setSuccessMsg(""), 3000);
    // Notify players about price change
    const changes: string[] = [];
    if (oldPricing[1] !== editPricing[1]) changes.push(`شهر: ${editPricing[1]} ج.م`);
    if (oldPricing[3] !== editPricing[3]) changes.push(`3 شهور: ${editPricing[3]} ج.م`);
    if (oldPricing[6] !== editPricing[6]) changes.push(`6 شهور: ${editPricing[6]} ج.م`);
    if (oldPricing[12] !== editPricing[12]) changes.push(`سنة: ${editPricing[12]} ج.م`);
    if (changes.length > 0) {
      onNotifyAll(
        "💰 تحديث أسعار الاشتراكات",
        `تم تحديث أسعار الاشتراكات:\n${changes.join("\n")}\n\nتصفح العروض والعروض المتاحة الآن!`
      );
    }
  };

  const handleChangePassword = () => {
    setPasswordError("");
    if (currentPassword !== adminSettings.password) {
      setPasswordError("كلمة المرور الحالية غير صحيحة");
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError("كلمة المرور الجديدة يجب أن تكون 4 أحرف على الأقل");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("كلمة المرور الجديدة غير متطابقة");
      return;
    }
    onUpdateAdminSettings({ password: newPassword });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccessMsg("تم تغيير كلمة المرور بنجاح ✅");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <span className="text-xl">💪</span>
            </div>
            <div>
              <h1 className="text-white font-bold">{adminSettings.gymName}</h1>
              <p className="text-gray-500 text-sm">لوحة تحكم المسؤول</p>
            </div>
          </div>
          <button onClick={onLogout} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">
            🚪 خروج
          </button>
        </div>
      </div>

      {/* Success Message */}
      {successMsg && (
        <div className="bg-green-500/20 text-green-400 text-center py-3 text-sm border-b border-green-500/30 animate-pulse">
          {successMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-slate-800/50 border-b border-white/10 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {[
              { id: "overview", label: "نظرة عامة", icon: "📊" },
              { id: "players", label: "اللاعبين", icon: "👥" },
              { id: "offers", label: "العروض", icon: "🎁" },
              { id: "transactions", label: "المعاملات", icon: "💳" },
              { id: "settings", label: "الإعدادات", icon: "⚙️" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-5 py-3 font-medium transition-colors whitespace-nowrap text-sm ${
                  activeTab === tab.id
                    ? "text-orange-500 border-b-2 border-orange-500"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-6 border border-green-500/30">
                <div className="text-3xl mb-2">👥</div>
                <div className="text-3xl font-bold text-white">{activePlayers}</div>
                <div className="text-green-400">مشتركين نشطين</div>
              </div>
              <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl p-6 border border-amber-500/30">
                <div className="text-3xl mb-2">⚠️</div>
                <div className="text-3xl font-bold text-white">{expiringPlayers}</div>
                <div className="text-amber-400">ينتهي قريباً</div>
              </div>
              <div className="bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-xl p-6 border border-red-500/30">
                <div className="text-3xl mb-2">❌</div>
                <div className="text-3xl font-bold text-white">{expiredPlayers}</div>
                <div className="text-red-400">اشتراك منتهي</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl p-6 border border-blue-500/30">
                <div className="text-3xl mb-2">💰</div>
                <div className="text-3xl font-bold text-white">{fmtEGP(monthlyRevenue)}</div>
                <div className="text-blue-400">إيرادات الشهر</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-white font-bold mb-4">📈 ملخص الإيرادات</h3>
                <div className="space-y-3">
                  <div className="flex justify-between"><span className="text-gray-400">إجمالي الإيرادات</span><span className="text-white font-bold">{fmtEGP(totalRevenue)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">إيرادات هذا الشهر</span><span className="text-green-400 font-bold">{fmtEGP(monthlyRevenue)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">عدد المعاملات</span><span className="text-white">{transactions.length}</span></div>
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-white font-bold mb-4">🎯 العروض النشطة</h3>
                <div className="space-y-3">
                  {offers.filter((o) => o.active).length === 0 ? (
                    <p className="text-gray-500">لا توجد عروض نشطة</p>
                  ) : (
                    offers.filter((o) => o.active).slice(0, 3).map((offer) => (
                      <div key={offer.id} className="flex justify-between items-center">
                        <span className="text-white">{offer.title}</span>
                        <span className="text-green-400">{fmtEGP(offer.priceEGP)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Wallet Info Card */}
            <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl p-6 border border-orange-500/30">
              <h3 className="text-white font-bold mb-3">📱 رقم المحفظة / إنستا باي</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">الرقم اللي بيظهر للمشتركين عند الدفع:</p>
                  <p className="text-orange-300 text-2xl font-mono font-bold mt-1" dir="ltr">{adminSettings.phone}</p>
                </div>
                <button
                  onClick={() => setActiveTab("settings")}
                  className="px-4 py-2 bg-orange-500/20 text-orange-300 rounded-lg hover:bg-orange-500/30 transition-colors text-sm"
                >
                  ⚙️ تعديل
                </button>
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold mb-4">👤 آخر المشتركين</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-gray-400 text-sm">
                      <th className="text-right pb-3">الاسم</th>
                      <th className="text-right pb-3">الموبايل</th>
                      <th className="text-right pb-3">الكود</th>
                      <th className="text-right pb-3">الحالة</th>
                      <th className="text-right pb-3">ينتهي</th>
                    </tr>
                  </thead>
                  <tbody className="text-white">
                    {players.slice(0, 5).map((player) => (
                      <tr key={player.id} className="border-t border-white/5">
                        <td className="py-3">{player.name}</td>
                        <td className="py-3 font-mono" dir="ltr">{player.phone}</td>
                        <td className="py-3 font-mono text-sm" dir="ltr">{player.code}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${player.status === "active" ? "bg-green-500/20 text-green-400" : player.status === "expiring" ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400"}`}>
                            {player.status === "active" ? "نشط" : player.status === "expiring" ? "قريب" : "منتهي"}
                          </span>
                        </td>
                        <td className="py-3 text-gray-400">{formatDate(player.endDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "players" && (
          <div className="space-y-4">
            <div className="flex gap-4">
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث بالاسم أو الموبايل أو الكود..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none" />
            </div>
            <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white/5">
                    <tr className="text-gray-400 text-sm">
                      <th className="text-right p-4">الاسم</th>
                      <th className="text-right p-4">الموبايل</th>
                      <th className="text-right p-4">الإيميل</th>
                      <th className="text-right p-4">الكود</th>
                      <th className="text-right p-4">الحالة</th>
                      <th className="text-right p-4">تاريخ الانتهاء</th>
                      <th className="text-right p-4">المتبقي</th>
                      <th className="text-right p-4">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="text-white">
                    {filteredPlayers.map((player) => {
                      const daysLeft = diffDays(player.endDate, today);
                      return (
                        <tr key={player.id} className="border-t border-white/5 hover:bg-white/5">
                          <td className="p-4 font-bold">{player.name}</td>
                          <td className="p-4 font-mono" dir="ltr">{player.phone}</td>
                          <td className="p-4 font-mono text-sm text-gray-400" dir="ltr">{player.email}</td>
                          <td className="p-4"><code className="bg-slate-700 px-2 py-1 rounded text-sm">{player.code}</code></td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${player.status === "active" ? "bg-green-500/20 text-green-400" : player.status === "expiring" ? "bg-amber-500/20 text-amber-400" : "bg-red-500/20 text-red-400"}`}>
                              {player.status === "active" ? "نشط" : player.status === "expiring" ? "ينتهي قريباً" : "منتهي"}
                            </span>
                          </td>
                          <td className="p-4 text-gray-400">{formatDate(player.endDate)}</td>
                          <td className="p-4">
                            <span className={daysLeft > 7 ? "text-green-400" : daysLeft > 0 ? "text-amber-400" : "text-red-400"}>
                              {daysLeft > 0 ? `${daysLeft} يوم` : "انتهى"}
                            </span>
                          </td>
                          <td className="p-4">
                            <button onClick={() => { if (confirm(`هل أنت متأكد من حذف ${player.name}؟`)) onDeletePlayer(player.id); }}
                              className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm">🗑️ حذف</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "offers" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button onClick={() => setShowAddOffer(true)} className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity">➕ إضافة عرض جديد</button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {offers.map((offer) => (
                <div key={offer.id} className={`rounded-xl p-6 border ${offer.active ? "bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30" : "bg-white/5 border-white/10 opacity-60"}`}>
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-white">{offer.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${offer.active ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>{offer.active ? "نشط" : "متوقف"}</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">{offer.desc}</p>
                  <div className="flex items-baseline gap-2 mb-4">
                    {offer.originalPrice && <span className="text-gray-500 line-through">{fmtEGP(offer.originalPrice)}</span>}
                    <span className="text-2xl font-bold text-green-400">{fmtEGP(offer.priceEGP)}</span>
                    <span className="text-gray-400 text-sm">/ {offer.months} شهور</span>
                  </div>
                  <div className="text-gray-500 text-sm mb-4">{formatDate(offer.startsAt)} - {formatDate(offer.endsAt)}</div>
                  <div className="flex gap-2">
                    <button onClick={() => onToggleOffer(offer.id)} className={`flex-1 py-2 rounded-lg transition-colors ${offer.active ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30" : "bg-green-500/20 text-green-400 hover:bg-green-500/30"}`}>{offer.active ? "⏸️ إيقاف" : "▶️ تفعيل"}</button>
                    <button onClick={() => { if (confirm("هل أنت متأكد من حذف هذا العرض؟")) onDeleteOffer(offer.id); }} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">🗑️</button>
                  </div>
                </div>
              ))}
            </div>

            {showAddOffer && (
              <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                <div className="bg-slate-800 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                  <h3 className="text-xl font-bold text-white mb-6">➕ إضافة عرض جديد</h3>
                  <div className="space-y-4">
                    <div><label className="block text-gray-300 text-sm mb-2">عنوان العرض</label><input type="text" value={newOffer.title} onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })} placeholder="عرض رمضان المميز" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500" /></div>
                    <div><label className="block text-gray-300 text-sm mb-2">وصف العرض</label><textarea value={newOffer.desc} onChange={(e) => setNewOffer({ ...newOffer, desc: e.target.value })} placeholder="اشترك الآن واحصل على خصم 30%" rows={3} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 resize-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-gray-300 text-sm mb-2">المدة (شهور)</label><input type="number" value={newOffer.months} onChange={(e) => setNewOffer({ ...newOffer, months: parseInt(e.target.value) || 1 })} min={1} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" /></div>
                      <div><label className="block text-gray-300 text-sm mb-2">السعر (ج.م)</label><input type="number" value={newOffer.priceEGP} onChange={(e) => setNewOffer({ ...newOffer, priceEGP: parseInt(e.target.value) || 0 })} min={0} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" /></div>
                    </div>
                    <div><label className="block text-gray-300 text-sm mb-2">السعر الأصلي قبل الخصم</label><input type="number" value={newOffer.originalPrice} onChange={(e) => setNewOffer({ ...newOffer, originalPrice: parseInt(e.target.value) || 0 })} min={0} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-gray-300 text-sm mb-2">تاريخ البداية</label><input type="date" value={newOffer.startsAt} onChange={(e) => setNewOffer({ ...newOffer, startsAt: e.target.value })} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" /></div>
                      <div><label className="block text-gray-300 text-sm mb-2">تاريخ النهاية</label><input type="date" value={newOffer.endsAt} onChange={(e) => setNewOffer({ ...newOffer, endsAt: e.target.value })} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white" /></div>
                    </div>
                    <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/20">
                      <p className="text-blue-300 text-sm">📢 هيتبعت إشعار فوري لكل المشتركين لما تضيف العرض</p>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setShowAddOffer(false)} className="flex-1 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600">إلغاء</button>
                    <button onClick={handleAddOffer} className="flex-[2] py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl">✓ إضافة العرض</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "transactions" && (
          <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-white font-bold text-lg">💳 جميع المعاملات</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr className="text-gray-400 text-sm">
                    <th className="text-right p-4">اللاعب</th>
                    <th className="text-right p-4">النوع</th>
                    <th className="text-right p-4">المبلغ</th>
                    <th className="text-right p-4">طريقة الدفع</th>
                    <th className="text-right p-4">التاريخ</th>
                    <th className="text-right p-4">ملاحظة</th>
                  </tr>
                </thead>
                <tbody className="text-white">
                  {transactions.map((tx) => {
                    const player = players.find(p => p.id === tx.playerId);
                    return (
                      <tr key={tx.id} className="border-t border-white/5 hover:bg-white/5">
                        <td className="p-4 font-bold">{player?.name || "غير معروف"}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            tx.type === "new_subscription" ? "bg-green-500/20 text-green-400" :
                            tx.type === "renewal" ? "bg-blue-500/20 text-blue-400" :
                            "bg-purple-500/20 text-purple-400"
                          }`}>
                            {tx.type === "new_subscription" ? "اشتراك جديد" : tx.type === "renewal" ? "تجديد" : "عرض"}
                          </span>
                        </td>
                        <td className="p-4 text-green-400 font-bold">{fmtEGP(tx.amount)}</td>
                        <td className="p-4">
                          <span className="text-gray-400">{tx.method === "instapay" ? "🏦 إنستا باي" : "📱 المحفظة"}</span>
                        </td>
                        <td className="p-4 text-gray-400 text-sm">{formatDateTime(tx.createdAt)}</td>
                        <td className="p-4 text-gray-500 text-sm">{tx.note || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-6 max-w-2xl">
            {/* Gym Name & Phone */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold text-lg mb-2">🏪 معلومات الجيم والمحفظة</h3>
              <p className="text-gray-500 text-sm mb-6">رقم المحفظة ده هو اللي هيظهر للمشتركين لما يدفعوا - أي تغيير هيتبعت كإشعار لكل المشتركين</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">اسم الجيم</label>
                  <input
                    type="text"
                    value={editGymName}
                    onChange={(e) => setEditGymName(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">📱 رقم المحفظة / إنستا باي (يظهر للمشتركين عند الدفع)</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none font-mono text-xl text-center"
                    dir="ltr"
                  />
                  <p className="text-gray-500 text-xs mt-2">⚠️ لو غيرت الرقم، هيتبعت إشعار فوري لكل المشتركين بالرقم الجديد</p>
                </div>

                {/* Preview */}
                <div className="p-4 bg-orange-500/10 rounded-xl border border-orange-500/30">
                  <p className="text-orange-300 text-sm mb-2">📱 شكل الرقم للمشتركين:</p>
                  <div className="bg-white/10 rounded-lg p-3 text-center">
                    <span className="text-white text-2xl font-mono font-bold tracking-widest" dir="ltr">{editPhone || "—"}</span>
                  </div>
                </div>

                <button
                  onClick={handleSavePhone}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
                >
                  💾 حفظ الإعدادات
                </button>
              </div>
            </div>

            {/* Subscription Pricing */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold text-lg mb-2">💰 أسعار الاشتراكات</h3>
              <p className="text-gray-500 text-sm mb-6">حدد أسعار الاشتراك - أي تغيير هيتبعت كإشعار فوري لكل المشتركين</p>
              <div className="space-y-4">
                {/* 1 Month */}
                <div className="bg-green-500/10 rounded-xl p-5 border border-green-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🥉</span>
                      <div>
                        <div className="text-white font-bold text-lg">شهر واحد</div>
                        <div className="text-gray-400 text-sm">اشتراك لمدة شهر</div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-gray-400 text-xs mb-1">السعر (ج.م)</div>
                      <div className="flex items-center gap-2">
                        <input type="number" value={editPricing[1]} onChange={(e) => setEditPricing(p => ({ ...p, 1: parseInt(e.target.value) || 0 }))} min={0} step={50} className="w-32 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-center text-lg font-bold focus:border-orange-500 focus:outline-none" dir="ltr" />
                        <span className="text-gray-400">ج.م</span>
                      </div>
                    </div>
                  </div>
                  {editPricing[1] !== adminSettings.pricing[1] && (
                    <div className="text-amber-400 text-xs mt-2">⚠️ تم التعديل (القديم: {adminSettings.pricing[1]} ج.م)</div>
                  )}
                </div>
                {/* 3 Months */}
                <div className="bg-blue-500/10 rounded-xl p-5 border border-blue-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🥈</span>
                      <div>
                        <div className="text-white font-bold text-lg">٣ شهور</div>
                        <div className="text-gray-400 text-sm">اشتراك لمدة 3 شهور</div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-gray-400 text-xs mb-1">السعر (ج.م)</div>
                      <div className="flex items-center gap-2">
                        <input type="number" value={editPricing[3]} onChange={(e) => setEditPricing(p => ({ ...p, 3: parseInt(e.target.value) || 0 }))} min={0} step={50} className="w-32 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-center text-lg font-bold focus:border-orange-500 focus:outline-none" dir="ltr" />
                        <span className="text-gray-400">ج.م</span>
                      </div>
                    </div>
                  </div>
                  {editPricing[3] !== adminSettings.pricing[3] && (
                    <div className="text-amber-400 text-xs mt-2">⚠️ تم التعديل (القديم: {adminSettings.pricing[3]} ج.م)</div>
                  )}
                </div>
                {/* 6 Months */}
                <div className="bg-purple-500/10 rounded-xl p-5 border border-purple-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🥇</span>
                      <div>
                        <div className="text-white font-bold text-lg">٦ شهور</div>
                        <div className="text-gray-400 text-sm">اشتراك لمدة 6 شهور</div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-gray-400 text-xs mb-1">السعر (ج.م)</div>
                      <div className="flex items-center gap-2">
                        <input type="number" value={editPricing[6]} onChange={(e) => setEditPricing(p => ({ ...p, 6: parseInt(e.target.value) || 0 }))} min={0} step={50} className="w-32 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-center text-lg font-bold focus:border-orange-500 focus:outline-none" dir="ltr" />
                        <span className="text-gray-400">ج.م</span>
                      </div>
                    </div>
                  </div>
                  {editPricing[6] !== adminSettings.pricing[6] && (
                    <div className="text-amber-400 text-xs mt-2">⚠️ تم التعديل (القديم: {adminSettings.pricing[6]} ج.م)</div>
                  )}
                </div>
                {/* 12 Months */}
                <div className="bg-amber-500/10 rounded-xl p-5 border border-amber-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">👑</span>
                      <div>
                        <div className="text-white font-bold text-lg">سنة كاملة</div>
                        <div className="text-gray-400 text-sm">اشتراك لمدة سنة</div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-gray-400 text-xs mb-1">السعر (ج.م)</div>
                      <div className="flex items-center gap-2">
                        <input type="number" value={editPricing[12]} onChange={(e) => setEditPricing(p => ({ ...p, 12: parseInt(e.target.value) || 0 }))} min={0} step={50} className="w-32 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-center text-lg font-bold focus:border-orange-500 focus:outline-none" dir="ltr" />
                        <span className="text-gray-400">ج.م</span>
                      </div>
                    </div>
                  </div>
                  {editPricing[12] !== adminSettings.pricing[12] && (
                    <div className="text-amber-400 text-xs mt-2">⚠️ تم التعديل (القديم: {adminSettings.pricing[12]} ج.م)</div>
                  )}
                </div>

                {/* Price per month comparison */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h4 className="text-gray-300 text-sm font-bold mb-3">📊 مقارنة السعر لكل شهر</h4>
                  <div className="space-y-2">
                    {([1, 3, 6, 12] as const).map((m) => {
                      const total = editPricing[m];
                      const perMonth = Math.round(total / m);
                      const saving = m > 1 ? Math.round((1 - perMonth / editPricing[1]) * 100) : 0;
                      return (
                        <div key={m} className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">{m === 1 ? "شهر" : m === 12 ? "سنة" : `${m} شهور`}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-white">{perMonth} ج.م/شهر</span>
                            {saving > 0 && (
                              <span className="text-green-400 text-xs bg-green-500/20 px-2 py-0.5 rounded-full">
                                وفّر {saving}%
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/20">
                  <p className="text-blue-300 text-sm">📢 أي تغيير في الأسعار هيتبعت كإشعار فوري لكل المشتركين</p>
                </div>

                <button
                  onClick={handleSavePricing}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity text-lg"
                >
                  💾 حفظ الأسعار الجديدة
                </button>
              </div>
            </div>

            {/* Change Password */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold text-lg mb-6">🔒 تغيير كلمة المرور</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm mb-2">كلمة المرور الحالية</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(""); }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">كلمة المرور الجديدة</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setPasswordError(""); }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 text-sm mb-2">تأكيد كلمة المرور الجديدة</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setPasswordError(""); }}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                    dir="ltr"
                  />
                </div>

                {passwordError && (
                  <div className="bg-red-500/10 text-red-400 p-3 rounded-lg text-sm border border-red-500/20">
                    ⚠️ {passwordError}
                  </div>
                )}

                <button
                  onClick={handleChangePassword}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity"
                >
                  🔑 تغيير كلمة المرور
                </button>
              </div>
            </div>

            {/* Current Settings Info */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-bold text-lg mb-4">📋 معلومات الحساب</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">اسم المستخدم</span>
                  <span className="text-white font-mono">admin</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">كلمة المرور</span>
                  <span className="text-white font-mono">{"•".repeat(adminSettings.password.length)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <span className="text-orange-300">📱 رقم المحفظة / إنستا باي</span>
                  <span className="text-white font-mono font-bold text-lg" dir="ltr">{adminSettings.phone}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">اسم الجيم</span>
                  <span className="text-white">{adminSettings.gymName}</span>
                </div>
                <div className="border-t border-white/10 my-2"></div>
                <h4 className="text-gray-300 text-sm font-bold">💰 الأسعار الحالية</h4>
                <div className="grid grid-cols-2 gap-2">
                  {([1, 3, 6, 12] as const).map((m) => (
                    <div key={m} className="flex justify-between items-center p-2 bg-white/5 rounded-lg text-sm">
                      <span className="text-gray-400">{m === 1 ? "شهر" : m === 12 ? "سنة" : `${m} شهور`}</span>
                      <span className="text-green-400 font-bold">{adminSettings.pricing[m]} ج.م</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/10 my-2"></div>
                <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">👥 عدد المشتركين</span>
                  <span className="text-white font-bold">{players.length}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
