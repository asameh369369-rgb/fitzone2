import { useEffect, useMemo, useState, useCallback } from "react";
import { Player, Offer, Transaction, Notification, AdminSettings } from "./types";
import {
  todayISO,
  addMonths,
  diffDays,
  genCode,
  uid,
  fmtEGP,
} from "./utils/helpers";
import { usePersistedState } from "./hooks/usePersistedState";
import { useToasts } from "./hooks/useToasts";
import { useInstallPrompt } from "./hooks/useInstallPrompt";
import { ToastContainer } from "./components/ToastContainer";
import { LandingPage } from "./components/LandingPage";
import { NewPlayerForm } from "./components/NewPlayerForm";
import { LoginForm } from "./components/LoginForm";
import { PlayerDashboard } from "./components/PlayerDashboard";
import { AdminLogin } from "./components/AdminLogin";
import { AdminDashboard } from "./components/AdminDashboard";

// ===== Seed Data =====
const seedPlayers: Player[] = [
  {
    id: uid(),
    name: "أحمد علي",
    phone: "01001234567",
    email: "ahmed.ali@gmail.com",
    code: "GYM-DEMO-1234",
    startDate: "2025-03-01",
    durationMonths: 1,
    endDate: addMonths("2025-03-01", 1),
    status: "active",
    walletLinked: true,
    instapayLinked: true,
    lastRenewal: "2025-03-01",
    createdAt: "2025-03-01",
  },
  {
    id: uid(),
    name: "سارة محمد",
    phone: "01122334455",
    email: "sara.m@gmail.com",
    code: "GYM-SARA-5678",
    startDate: "2025-02-27",
    durationMonths: 1,
    endDate: addMonths("2025-02-27", 1),
    status: "active",
    walletLinked: false,
    instapayLinked: true,
    createdAt: "2025-02-27",
  },
];

const seedOffers: Offer[] = [
  {
    id: uid(),
    title: "عرض رمضان – ٣ شهور",
    desc: "اشتراك 3 شهور بسعر خاص + 2 جلسة تدريب شخصي مجانا",
    months: 3,
    priceEGP: 1200,
    originalPrice: 1500,
    active: true,
    startsAt: "2025-03-01",
    endsAt: "2025-04-30",
  },
  {
    id: uid(),
    title: "باقة الصيف – ٦ شهور",
    desc: "خصم الصيف الكبير، مع تجميد اسبوعين مجانا",
    months: 6,
    priceEGP: 2100,
    originalPrice: 3000,
    active: true,
    startsAt: "2025-03-15",
    endsAt: "2025-06-30",
  },
  {
    id: uid(),
    title: "عرض السنة الكاملة",
    desc: "اشترك سنة كاملة بخصم 40% + شهرين مجانا",
    months: 12,
    priceEGP: 3500,
    originalPrice: 6000,
    active: true,
    startsAt: "2025-01-01",
    endsAt: "2025-12-31",
  },
];

type AppView = "landing" | "newPlayer" | "login" | "playerDashboard" | "adminLogin" | "adminDashboard";

// Admin credentials
const ADMIN_CREDENTIALS = { username: "admin", password: "admin123" };

// Pricing
const DEFAULT_PRICING = {
  1: 500,
  3: 1200,
  6: 2000,
  12: 3500,
};

interface AppProps {
  onReady?: () => void;
}

export default function App({ onReady }: AppProps) {
  // State
  const [players, setPlayers] = usePersistedState<Player[]>("gym.players", seedPlayers);
  const [offers, setOffers] = usePersistedState<Offer[]>("gym.offers", seedOffers);
  const [transactions, setTransactions] = usePersistedState<Transaction[]>("gym.transactions", []);
  const [notifications, setNotifications] = usePersistedState<Notification[]>("gym.notifications", []);
  const [adminSettings, setAdminSettings] = usePersistedState<AdminSettings>("gym.adminSettings", {
    phone: "01012345678",
    password: "admin123",
    gymName: "FitZone GYM",
    pricing: DEFAULT_PRICING,
  });
  
  const [currentView, setCurrentView] = useState<AppView>("landing");
  const [loggedInPlayerId, setLoggedInPlayerId] = usePersistedState<string | null>("gym.loggedInPlayer", null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = usePersistedState<boolean>("gym.isAdmin", false);
  const [loginError, setLoginError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(true);

  const { toasts, push, dismiss } = useToasts();
  const { isInstallable, isInstalled, isOffline, promptInstall } = useInstallPrompt();

  // Current player
  const currentPlayer = useMemo(
    () => players.find((p) => p.id === loggedInPlayerId) || null,
    [players, loggedInPlayerId]
  );

  // Notify app is ready (remove splash)
  useEffect(() => {
    const timer = setTimeout(() => {
      onReady?.();
    }, 800);
    return () => clearTimeout(timer);
  }, [onReady]);

  // Update player statuses on load
  useEffect(() => {
    const today = todayISO();
    let changed = false;
    const updated = players.map((p) => {
      const daysToEnd = diffDays(p.endDate, today);
      let status: Player["status"] = "active";
      if (daysToEnd < 0) status = "expired";
      else if (daysToEnd <= 3) status = "expiring";
      if (status !== p.status) changed = true;
      return { ...p, status };
    });
    if (changed) setPlayers(updated);

    // Send reminders for expiring subscriptions (saved internally, no external toast)
    updated.forEach((p) => {
      const daysToEnd = diffDays(p.endDate, today);
      if (daysToEnd === 1) {
        const existingNotif = notifications.find(
          (n) => n.playerId === p.id && n.sentAt.startsWith(today) && n.title.includes("تذكير")
        );
        if (!existingNotif) {
          const notif: Notification = {
            id: uid(),
            playerId: p.id,
            type: "in_app",
            title: "تذكير تجديد الاشتراك ⏰",
            body: `مرحباً ${p.name}! اشتراكك ينتهي غداً (${p.endDate}). جدد الآن لتفادي الانقطاع.`,
            sentAt: new Date().toISOString(),
            read: false,
          };
          setNotifications((prev) => [notif, ...prev]);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto redirect based on login state
  useEffect(() => {
    if (isAdminLoggedIn) {
      setCurrentView("adminDashboard");
    } else if (loggedInPlayerId && currentPlayer) {
      setCurrentView("playerDashboard");
    }
  }, [isAdminLoggedIn, loggedInPlayerId, currentPlayer]);

  // ===== Notification Helper (internal only - no external toasts) =====
  const sendNotification = useCallback((playerId: string, title: string, body: string) => {
    const notif: Notification = {
      id: uid(),
      playerId,
      type: "in_app",
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);
  }, [setNotifications]);

  // ===== Broadcast notification to ALL players =====
  const sendNotificationToAll = useCallback((title: string, body: string) => {
    const notifs: Notification[] = players.map((p) => ({
      id: uid(),
      playerId: p.id,
      type: "in_app" as const,
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
    }));
    setNotifications((prev) => [...notifs, ...prev]);
  }, [players, setNotifications]);

  // ===== Actions =====
  const handleNewPlayer = (data: {
    name: string;
    phone: string;
    email: string;
    durationMonths: number;
    paymentMethod: "instapay" | "wallet";
  }) => {
    setIsLoading(true);

    setTimeout(() => {
      const id = uid();
      const code = genCode();
      const startDate = todayISO();
      const endDate = addMonths(startDate, data.durationMonths);
      const amount = adminSettings.pricing[data.durationMonths as keyof typeof adminSettings.pricing] || 500;

      const newPlayer: Player = {
        id,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim().toLowerCase(),
        code,
        startDate,
        durationMonths: data.durationMonths,
        endDate,
        status: "active",
        walletLinked: data.paymentMethod === "wallet",
        instapayLinked: data.paymentMethod === "instapay",
        lastRenewal: startDate,
        createdAt: startDate,
      };

      setPlayers((prev) => [newPlayer, ...prev]);

      const tx: Transaction = {
        id: uid(),
        playerId: id,
        amount,
        method: data.paymentMethod,
        type: "new_subscription",
        createdAt: new Date().toISOString(),
        note: `اشتراك جديد - ${data.durationMonths} ${data.durationMonths === 1 ? "شهر" : "شهور"}`,
      };
      setTransactions((prev) => [tx, ...prev]);

      // Send welcome notification (saved internally)
      const welcomeMsg = `🎉 أهلاً بك في ${adminSettings.gymName} يا ${data.name}!

كود اشتراكك: ${code}

تفاصيل الاشتراك:
📅 تاريخ البداية: ${startDate}
📅 تاريخ الانتهاء: ${endDate}
💰 المبلغ المدفوع: ${fmtEGP(amount)}
💳 طريقة الدفع: ${data.paymentMethod === "instapay" ? "إنستا باي" : "المحفظة الإلكترونية"}

احتفظ بهذا الكود لتسجيل الدخول! 💪`;

      sendNotification(id, `مرحباً بك في ${adminSettings.gymName}! 🎉`, welcomeMsg);

      push({
        title: "تم التسجيل بنجاح! 🎉",
        body: `كود اشتراكك: ${code} — تم إرساله على الإيميل والموبايل`,
        type: "success",
      });

      setLoggedInPlayerId(id);
      setCurrentView("playerDashboard");
      setIsLoading(false);
    }, 2000);
  };

  const handleLogin = (phone: string, code: string) => {
    const player = players.find(
      (p) => p.phone === phone && p.code.toUpperCase() === code.toUpperCase()
    );

    if (player) {
      setLoggedInPlayerId(player.id);
      setLoginError("");
      setCurrentView("playerDashboard");
      push({
        title: `مرحباً ${player.name}! 👋`,
        body: "تم تسجيل الدخول بنجاح",
        type: "success",
      });
    } else {
      setLoginError("رقم الموبايل أو كود الاشتراك غير صحيح");
    }
  };

  const handleAdminLogin = (username: string, password: string): boolean => {
    if (username === ADMIN_CREDENTIALS.username && password === adminSettings.password) {
      setIsAdminLoggedIn(true);
      setCurrentView("adminDashboard");
      return true;
    }
    return false;
  };

  const handleUpdateAdminSettings = (settings: Partial<AdminSettings>) => {
    setAdminSettings((prev) => ({ ...prev, ...settings }));
  };

  const handlePlayerLogout = () => {
    setLoggedInPlayerId(null);
    setCurrentView("landing");
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setCurrentView("landing");
  };

  const handleRenew = (months: number, method: "instapay" | "wallet", amount: number) => {
    if (!currentPlayer) return;

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== currentPlayer.id) return p;
        const baseDate = p.status === "expired" ? todayISO() : p.endDate;
        const newEnd = addMonths(baseDate, months);
        return {
          ...p,
          startDate: p.status === "expired" ? todayISO() : p.startDate,
          durationMonths: p.durationMonths + months,
          endDate: newEnd,
          status: "active" as const,
          lastRenewal: todayISO(),
          walletLinked: method === "wallet" ? true : p.walletLinked,
          instapayLinked: method === "instapay" ? true : p.instapayLinked,
        };
      })
    );

    const tx: Transaction = {
      id: uid(),
      playerId: currentPlayer.id,
      amount,
      method,
      type: "renewal",
      createdAt: new Date().toISOString(),
      note: `تجديد ${months} ${months === 1 ? "شهر" : "شهور"}`,
    };
    setTransactions((prev) => [tx, ...prev]);

    const newEnd = addMonths(
      currentPlayer.status === "expired" ? todayISO() : currentPlayer.endDate,
      months
    );

    sendNotification(
      currentPlayer.id,
      "تم تجديد اشتراكك بنجاح! ✅",
      `تم تجديد اشتراكك في ${adminSettings.gymName} حتى ${newEnd}.\nالمبلغ المدفوع: ${fmtEGP(amount)}\nطريقة الدفع: ${method === "instapay" ? "إنستا باي" : "المحفظة الإلكترونية"}`
    );

    push({
      title: "تم التجديد بنجاح! ✅",
      body: `اشتراكك ممتد حتى ${newEnd}`,
      type: "success",
    });
  };

  const handleRegisterOffer = (offer: Offer, method: "instapay" | "wallet") => {
    if (!currentPlayer) return;

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== currentPlayer.id) return p;
        const baseDate = p.status === "expired" ? todayISO() : p.endDate;
        const newEnd = addMonths(baseDate, offer.months);
        return {
          ...p,
          endDate: newEnd,
          durationMonths: p.durationMonths + offer.months,
          status: "active" as const,
          lastRenewal: todayISO(),
        };
      })
    );

    const tx: Transaction = {
      id: uid(),
      playerId: currentPlayer.id,
      amount: offer.priceEGP,
      method,
      type: "offer",
      createdAt: new Date().toISOString(),
      note: `عرض: ${offer.title}`,
    };
    setTransactions((prev) => [tx, ...prev]);

    const newEnd = addMonths(
      currentPlayer.status === "expired" ? todayISO() : currentPlayer.endDate,
      offer.months
    );

    sendNotification(
      currentPlayer.id,
      `تم الاشتراك في عرض "${offer.title}"! 🎁`,
      `مبروك! تم اشتراكك في العرض وتمديد اشتراكك حتى ${newEnd}.\nالمبلغ المدفوع: ${fmtEGP(offer.priceEGP)}\nطريقة الدفع: ${method === "instapay" ? "إنستا باي" : "المحفظة الإلكترونية"}`
    );

    push({
      title: "تم الاشتراك في العرض! 🎁",
      body: offer.title,
      type: "success",
    });
  };

  // Admin actions
  const handleAddOffer = (offerData: Omit<Offer, "id">) => {
    const newOffer: Offer = {
      id: uid(),
      ...offerData,
    };
    setOffers((prev) => [newOffer, ...prev]);
    push({
      title: "تمت إضافة العرض! ✅",
      body: offerData.title,
      type: "success",
    });
    // Notify all players about new offer
    sendNotificationToAll(
      `🎁 عرض جديد: ${offerData.title}`,
      `${offerData.desc}\n💰 السعر: ${fmtEGP(offerData.priceEGP)} بدلاً من ${offerData.originalPrice ? fmtEGP(offerData.originalPrice) : "—"}\n📅 ينتهي: ${offerData.endsAt}\n\nاشترك الآن من قسم العروض!`
    );
  };

  const handleDeleteOffer = (id: string) => {
    const offer = offers.find(o => o.id === id);
    setOffers((prev) => prev.filter((o) => o.id !== id));
    push({
      title: "تم حذف العرض",
      body: "",
      type: "warning",
    });
    if (offer) {
      sendNotificationToAll(
        "⚠️ تم إزالة عرض",
        `تم إزالة عرض "${offer.title}" من العروض المتاحة.`
      );
    }
  };

  const handleToggleOffer = (id: string) => {
    const offer = offers.find(o => o.id === id);
    setOffers((prev) =>
      prev.map((o) => (o.id === id ? { ...o, active: !o.active } : o))
    );
    if (offer) {
      const newState = !offer.active;
      sendNotificationToAll(
        newState ? `✅ تم تفعيل عرض: ${offer.title}` : `⏸️ تم إيقاف عرض: ${offer.title}`,
        newState
          ? `العرض "${offer.title}" متاح الآن! اشترك من قسم العروض.`
          : `تم إيقاف العرض "${offer.title}" مؤقتاً.`
      );
    }
  };

  const handleDeletePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    push({
      title: "تم حذف اللاعب",
      body: "",
      type: "warning",
    });
  };

  const handleAdminNotifyAll = (title: string, body: string) => {
    sendNotificationToAll(title, body);
    push({
      title: "تم إرسال الإشعار لجميع المشتركين 📢",
      body: title,
      type: "success",
    });
  };

  // ===== Render =====
  return (
    <div dir="rtl" className="min-h-screen bg-slate-900">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />

      {/* Offline Banner */}
      {isOffline && (
        <div className="fixed top-0 left-0 right-0 bg-red-600 text-white text-center py-2 text-sm z-[100] animate-slide-down">
          📡 لا يوجد اتصال بالإنترنت - وضع عدم الاتصال
        </div>
      )}

      {/* PWA Install Banner */}
      {isInstallable && !isInstalled && showInstallBanner && currentView === "landing" && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-orange-500 to-red-600 text-white p-4 z-[90] animate-slide-up shadow-2xl">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📲</span>
              </div>
              <div>
                <h3 className="font-bold text-lg">نزّل التطبيق على جهازك!</h3>
                <p className="text-white/80 text-sm">عشان تقدر تستخدمه في أي وقت حتى من غير نت</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  const accepted = await promptInstall();
                  if (accepted) {
                    setShowInstallBanner(false);
                  }
                }}
                className="px-6 py-3 bg-white text-orange-600 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
              >
                تثبيت ⬇️
              </button>
              <button
                onClick={() => setShowInstallBanner(false)}
                className="text-white/80 hover:text-white text-xl px-2"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Installed indicator */}
      {isInstalled && currentView !== "adminDashboard" && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-[80] opacity-0 hover:opacity-100 transition-opacity">
          <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full border border-green-500/30">
            ✅ التطبيق مثبت
          </span>
        </div>
      )}

      {/* Floating Install Button */}
      {isInstallable && !isInstalled && !showInstallBanner && currentView !== "adminDashboard" && (
        <button
          onClick={async () => {
            const accepted = await promptInstall();
            if (accepted) {
              setShowInstallBanner(false);
            }
          }}
          className="fixed bottom-6 left-6 z-[80] w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-full shadow-2xl shadow-orange-500/30 flex items-center justify-center text-white text-2xl hover:scale-110 transition-transform animate-bounce-slow"
          title="نزّل التطبيق"
        >
          📲
        </button>
      )}

      {currentView === "landing" && (
        <LandingPage
          onNewPlayer={() => setCurrentView("newPlayer")}
          onExistingPlayer={() => setCurrentView("login")}
          onAdminLogin={() => setCurrentView("adminLogin")}
        />
      )}

      {currentView === "newPlayer" && (
        <NewPlayerForm
          onSubmit={handleNewPlayer}
          onBack={() => setCurrentView("landing")}
          isLoading={isLoading}
          pricing={adminSettings.pricing}
          adminPhone={adminSettings.phone}
        />
      )}

      {currentView === "login" && (
        <LoginForm
          onLogin={handleLogin}
          onBack={() => setCurrentView("landing")}
          error={loginError}
        />
      )}

      {currentView === "playerDashboard" && currentPlayer && (
        <PlayerDashboard
          player={currentPlayer}
          offers={offers}
          notifications={notifications}
          transactions={transactions}
          adminPhone={adminSettings.phone}
          gymName={adminSettings.gymName}
          pricing={adminSettings.pricing}
          onRenew={handleRenew}
          onRegisterOffer={handleRegisterOffer}
          onLogout={handlePlayerLogout}
          onMarkNotificationsRead={(playerId: string) => {
            setNotifications((prev) =>
              prev.map((n) => n.playerId === playerId ? { ...n, read: true } : n)
            );
          }}
        />
      )}

      {currentView === "adminLogin" && (
        <AdminLogin
          onLogin={handleAdminLogin}
          onBack={() => setCurrentView("landing")}
        />
      )}

      {currentView === "adminDashboard" && (
        <AdminDashboard
          players={players}
          offers={offers}
          transactions={transactions}
          adminSettings={adminSettings}
          onAddOffer={handleAddOffer}
          onDeleteOffer={handleDeleteOffer}
          onToggleOffer={handleToggleOffer}
          onDeletePlayer={handleDeletePlayer}
          onUpdateAdminSettings={handleUpdateAdminSettings}
          onNotifyAll={handleAdminNotifyAll}
          onLogout={handleAdminLogout}
        />
      )}
    </div>
  );
}
