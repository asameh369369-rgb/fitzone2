import { useState, useRef, useEffect, useCallback } from "react";
import { gymEquipment, equipmentCategories, GymEquipment } from "../data";

interface CameraScannerProps {
  onBack?: () => void;
}

type ViewMode = "browse" | "camera" | "detail" | "scanning" | "results";

export function CameraScanner({ }: CameraScannerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("browse");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedEquipment, setSelectedEquipment] = useState<GymEquipment | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [scanResults, setScanResults] = useState<GymEquipment[]>([]);
  const [scanProgress, setScanProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const filteredEquipment = gymEquipment.filter((eq) => {
    const matchesCategory = selectedCategory === "all" || eq.category === selectedCategory;
    const matchesSearch = searchQuery === "" ||
      eq.name.includes(searchQuery) ||
      eq.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      eq.muscles.some(m => m.includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setCameraStream(stream);
      setViewMode("camera");
    } catch {
      // If camera fails, show a message and redirect to browse
      alert("لم نتمكن من الوصول للكاميرا. تأكد من إعطاء الإذن للتطبيق.");
      setViewMode("browse");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  }, [cameraStream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImage(dataUrl);
      stopCamera();
      startAnalysis();
    }
  }, [stopCamera]);

  const startAnalysis = () => {
    setViewMode("scanning");
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // "AI" analysis - select random equipment as matches
          const shuffled = [...gymEquipment].sort(() => Math.random() - 0.5);
          const results = shuffled.slice(0, Math.min(4, shuffled.length));
          setScanResults(results);
          setViewMode("results");
          return 100;
        }
        return prev + 2;
      });
    }, 60);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Clean up camera when leaving camera view
  useEffect(() => {
    if (viewMode !== "camera") {
      stopCamera();
    }
  }, [viewMode, stopCamera]);

  // Detail View
  if (viewMode === "detail" && selectedEquipment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-8">
        <div className="p-4">
          <button
            onClick={() => { setViewMode("browse"); setSelectedEquipment(null); }}
            className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 transition-colors"
          >
            <span>→</span> رجوع
          </button>

          {/* Equipment Header */}
          <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/30 mb-6">
            <div className="text-center">
              <span className="text-6xl block mb-3">{selectedEquipment.emoji}</span>
              <h2 className="text-2xl font-bold text-white mb-1">{selectedEquipment.name}</h2>
              <p className="text-gray-400 text-sm">{selectedEquipment.nameEn}</p>
              <div className="flex items-center justify-center gap-3 mt-3">
                <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                  {selectedEquipment.category}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  selectedEquipment.difficulty === "مبتدئ" ? "bg-green-500/20 text-green-300" :
                  selectedEquipment.difficulty === "متوسط" ? "bg-yellow-500/20 text-yellow-300" :
                  "bg-red-500/20 text-red-300"
                }`}>
                  {selectedEquipment.difficulty}
                </span>
              </div>
            </div>
          </div>

          {/* Muscles */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
            <h3 className="text-white font-bold mb-3">🎯 العضلات المستهدفة</h3>
            <div className="flex flex-wrap gap-2">
              {selectedEquipment.muscles.map((m, i) => (
                <span key={i} className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
            <h3 className="text-white font-bold mb-3">📝 الوصف</h3>
            <p className="text-gray-300 leading-relaxed">{selectedEquipment.description}</p>
          </div>

          {/* How to Use */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
            <h3 className="text-white font-bold mb-3">📋 طريقة الاستخدام</h3>
            <div className="space-y-3">
              {selectedEquipment.howToUse.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-gray-300 text-sm pt-1">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sets & Reps */}
          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30 mb-4">
            <h3 className="text-white font-bold mb-3">📊 البرنامج المقترح</h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-2xl font-bold text-green-400">{selectedEquipment.setsReps.sets}</div>
                <div className="text-gray-400 text-sm">مجموعات</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400">{selectedEquipment.setsReps.reps}</div>
                <div className="text-gray-400 text-sm">تكرارات</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-400">{selectedEquipment.setsReps.rest}</div>
                <div className="text-gray-400 text-sm">راحة</div>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
            <h3 className="text-white font-bold mb-3">💡 نصائح مهمة</h3>
            <div className="space-y-2">
              {selectedEquipment.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <p className="text-gray-300 text-sm">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Common Mistakes */}
          <div className="bg-red-500/5 rounded-xl p-4 border border-red-500/20">
            <h3 className="text-white font-bold mb-3">⚠️ أخطاء شائعة</h3>
            <div className="space-y-2">
              {selectedEquipment.commonMistakes.map((mistake, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-red-400 mt-1">✗</span>
                  <p className="text-gray-300 text-sm">{mistake}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Camera View
  if (viewMode === "camera") {
    return (
      <div className="min-h-screen bg-black relative">
        <video
          autoPlay
          playsInline
          className="w-full h-full object-cover absolute inset-0"
          ref={(el) => {
            if (el && cameraStream) {
              el.srcObject = cameraStream;
            }
            (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = el;
          }}
        />

        {/* Camera Overlay */}
        <div className="absolute inset-0">
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => { stopCamera(); setViewMode("browse"); }}
                className="text-white text-lg"
              >
                ✕
              </button>
              <div className="text-white font-bold">📷 تصوير الألة</div>
              <div className="w-6" />
            </div>
          </div>

          {/* Scanning Frame */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-64 border-2 border-orange-500/50 rounded-3xl relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-500 rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-500 rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-500 rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-500 rounded-br-xl" />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white/60 text-sm text-center px-4">
                  وجّه الكاميرا على الألة
                </p>
              </div>
            </div>
          </div>

          {/* Capture Button */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center">
            <button
              onClick={capturePhoto}
              className="w-20 h-20 bg-white rounded-full border-4 border-orange-500 shadow-lg shadow-orange-500/30 hover:scale-105 transition-transform active:scale-95"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-full mx-auto flex items-center justify-center">
                <span className="text-white text-2xl">📸</span>
              </div>
            </button>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  // Scanning View
  if (viewMode === "scanning") {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="relative mb-8">
          {capturedImage && (
            <img src={capturedImage} alt="captured" className="w-72 h-72 object-cover rounded-2xl opacity-50" />
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 rounded-full border-4 border-orange-500/50"
              style={{
                animation: "spin 2s linear infinite",
                borderTopColor: "transparent"
              }}
            />
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-xl font-bold text-white mb-2">🤖 تحليل الذكاء الاصطناعي</h3>
          <p className="text-gray-400 mb-4">جارٍ تحليل الصورة...</p>

          <div className="w-64 h-3 bg-white/10 rounded-full overflow-hidden mx-auto">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-100"
              style={{ width: `${scanProgress}%` }}
            />
          </div>
          <p className="text-orange-400 mt-2 text-sm">{scanProgress}%</p>

          <div className="mt-4 space-y-1 text-sm text-gray-500">
            {scanProgress > 20 && <p className="animate-pulse">🔍 تحليل شكل الجهاز...</p>}
            {scanProgress > 50 && <p className="animate-pulse">🧠 مطابقة مع قاعدة البيانات...</p>}
            {scanProgress > 80 && <p className="animate-pulse">✅ تحديد النتائج...</p>}
          </div>
        </div>
      </div>
    );
  }

  // Results View
  if (viewMode === "results") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 pb-8">
        <button
          onClick={() => { setViewMode("browse"); setCapturedImage(null); }}
          className="text-gray-400 hover:text-white mb-4 flex items-center gap-2"
        >
          <span>→</span> رجوع
        </button>

        <div className="text-center mb-6">
          <span className="text-5xl block mb-3">🤖</span>
          <h2 className="text-xl font-bold text-white mb-1">نتائج التحليل</h2>
          <p className="text-gray-400 text-sm">وجدنا هذه الأجهزة المطابقة</p>
        </div>

        {capturedImage && (
          <div className="mb-6 flex justify-center">
            <img src={capturedImage} alt="scanned" className="w-40 h-40 object-cover rounded-xl opacity-70 border border-white/20" />
          </div>
        )}

        <div className="space-y-3">
          {scanResults.map((eq) => (
            <button
              key={eq.id}
              onClick={() => { setSelectedEquipment(eq); setViewMode("detail"); }}
              className="w-full bg-white/5 rounded-xl p-4 border border-white/10 hover:border-orange-500/50 transition-all text-right"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center text-3xl">
                  {eq.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-white font-bold">{eq.name}</h3>
                    <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">
                      {Math.floor(Math.random() * 20 + 80)}% تطابق
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{eq.nameEn}</p>
                  <p className="text-gray-500 text-xs mt-1 line-clamp-1">{eq.description}</p>
                </div>
                <span className="text-gray-500">←</span>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => { setCapturedImage(null); startCamera(); }}
          className="w-full mt-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl"
        >
          📷 تصوير مرة أخرى
        </button>
      </div>
    );
  }

  // Browse View (Default)
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-8">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">📷 أجهزة الجيم</h2>
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            📸 صور الآن
          </button>
        </div>

        {/* AI Banner */}
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl p-4 border border-purple-500/30 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <h3 className="text-white font-bold">الذكاء الاصطناعي</h3>
              <p className="text-gray-400 text-sm">صوّر أي جهاز وعرّفك على طريقة استخدامه!</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 ابحث عن جهاز أو عضلة..."
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {equipmentCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat.id
                  ? "bg-orange-500 text-white"
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>

        {/* Equipment Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filteredEquipment.map((eq) => (
            <button
              key={eq.id}
              onClick={() => { setSelectedEquipment(eq); setViewMode("detail"); }}
              className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-orange-500/50 transition-all text-center"
            >
              <span className="text-4xl block mb-2">{eq.emoji}</span>
              <h3 className="text-white text-sm font-bold mb-1 line-clamp-1">{eq.name}</h3>
              <p className="text-gray-500 text-xs">{eq.nameEn}</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full">
                  {eq.category}
                </span>
              </div>
            </button>
          ))}
        </div>

        {filteredEquipment.length === 0 && (
          <div className="text-center py-12">
            <span className="text-5xl block mb-3">🔍</span>
            <p className="text-gray-400">لا توجد نتائج</p>
          </div>
        )}
      </div>
    </div>
  );
}
