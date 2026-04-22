import { useState } from "react";
import { workoutPlans, nutritionPlans } from "../data";

type TabMode = "workouts" | "nutrition" | "tips";

export function WorkoutNutrition() {
  const [activeTab, setActiveTab] = useState<TabMode>("workouts");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [selectedNutrition, setSelectedNutrition] = useState<string | null>(null);

  const selectedWorkout = workoutPlans.find(p => p.id === selectedPlan);
  const selectedNutritionPlan = nutritionPlans.find(p => p.id === selectedNutrition);

  // Tips
  const aiTips = [
    { title: "💧 اشرب ماء كافي", body: "اشرب 3-4 لتر ماء يومياً. الماء مهم لنقل المغذيات وحرق الدهون و إصلاح العضلات." },
    { title: "😴 نام 7-8 ساعات", body: "النوم هو وقت إصلاح العضلات. بدون نوم كافي، لن تحصل على نتائج جيدة مهما تمرنت." },
    { title: "⏰ لا تتجاوز 60 دقيقة", body: "التمرين أكثر من ساعة يرفع الكورتيزول (هرمون تكسير العضلات). خليك مركز وخلّص في 45-60 دقيقة." },
    { title: "📝 سجّل أوزانك", body: "سجّل الأوزان والتكرارات كل تمرين. التقدم التدريجي هو مفتاح النمو العضلي." },
    { title: "🔄 غيّر البرنامج كل 8 أسابيع", body: "الجسم يتكيف مع التمرين. غيّر البرنامج أو الأوزان أو التكرارات كل 6-8 أسابيع." },
    { title: "🥤 بروتين بعد التمرين", body: "اشرب بروتين شيك خلال 30 دقيقة بعد التمرين. هذه هي الفترة الذهبية لامتصاص البروتين." },
    { title: "🧘 إحماء قبل التمرين", body: "5-10 دقائق كارديو خفيف + حركات ديناميكية قبل التمرين. يقلل خطر الإصابة بنسبة 50%." },
    { title: "🍎 كل كل 3 ساعات", body: "وجبات صغيرة كل 3-4 ساعات تحافظ على معدل الحرق وتمنع فقدان العضلات." },
  ];

  // Workout Detail View
  if (selectedPlan && selectedWorkout) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-8">
        <div className="p-4">
          <button
            onClick={() => { setSelectedPlan(null); setSelectedDay(0); }}
            className="text-gray-400 hover:text-white mb-4 flex items-center gap-2"
          >
            <span>→</span> رجوع
          </button>

          <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-5 border border-blue-500/30 mb-6">
            <div className="text-center">
              <span className="text-4xl block mb-2">{selectedWorkout.emoji}</span>
              <h2 className="text-xl font-bold text-white mb-1">{selectedWorkout.name}</h2>
              <p className="text-gray-400 text-sm">{selectedWorkout.goal}</p>
              <div className="flex items-center justify-center gap-3 mt-3">
                <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                  {selectedWorkout.level}
                </span>
                <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                  {selectedWorkout.days.length} أيام
                </span>
              </div>
            </div>
          </div>

          {/* Day Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
            {selectedWorkout.days.map((_, i) => (
              <button
                key={i}
                onClick={() => setSelectedDay(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedDay === i
                    ? "bg-orange-500 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                اليوم {i + 1}
              </button>
            ))}
          </div>

          {/* Day Content */}
          {selectedWorkout.days[selectedDay] && (
            <div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
                <h3 className="text-white font-bold mb-1">
                  {selectedWorkout.days[selectedDay].day}
                </h3>
                <p className="text-orange-400 text-sm">
                  التركيز: {selectedWorkout.days[selectedDay].focus}
                </p>
              </div>

              <div className="space-y-3">
                {selectedWorkout.days[selectedDay].exercises.map((ex, i) => (
                  <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white font-bold text-sm">{ex.name}</h4>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-1 rounded-lg">
                            {ex.sets} مجموعات
                          </span>
                          <span className="bg-green-500/20 text-green-300 text-xs px-2 py-1 rounded-lg">
                            {ex.reps}
                          </span>
                          <span className="bg-purple-500/20 text-purple-300 text-xs px-2 py-1 rounded-lg">
                            {ex.rest} راحة
                          </span>
                        </div>
                        <p className="text-gray-400 text-xs mt-2">💡 {ex.notes}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Nutrition Detail View
  if (selectedNutrition && selectedNutritionPlan) {
    const totalProtein = selectedNutritionPlan.meals.reduce((s, m) => s + m.protein, 0);
    const totalCarbs = selectedNutritionPlan.meals.reduce((s, m) => s + m.carbs, 0);
    const totalFats = selectedNutritionPlan.meals.reduce((s, m) => s + m.fats, 0);

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-8">
        <div className="p-4">
          <button
            onClick={() => setSelectedNutrition(null)}
            className="text-gray-400 hover:text-white mb-4 flex items-center gap-2"
          >
            <span>→</span> رجوع
          </button>

          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-5 border border-green-500/30 mb-6">
            <div className="text-center">
              <span className="text-4xl block mb-2">{selectedNutritionPlan.emoji}</span>
              <h2 className="text-xl font-bold text-white mb-1">{selectedNutritionPlan.name}</h2>
              <p className="text-gray-400 text-sm">{selectedNutritionPlan.goal}</p>
              <div className="bg-white/10 rounded-xl p-3 mt-3">
                <span className="text-3xl font-bold text-green-400">{selectedNutritionPlan.calories}</span>
                <span className="text-gray-300 mr-2">سعرة يومياً</span>
              </div>
            </div>
          </div>

          {/* Macros Summary */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-blue-500/20 rounded-xl p-3 text-center border border-blue-500/30">
              <div className="text-xl font-bold text-blue-400">{totalProtein}g</div>
              <div className="text-gray-400 text-xs">بروتين</div>
            </div>
            <div className="bg-orange-500/20 rounded-xl p-3 text-center border border-orange-500/30">
              <div className="text-xl font-bold text-orange-400">{totalCarbs}g</div>
              <div className="text-gray-400 text-xs">كربوهيدرات</div>
            </div>
            <div className="bg-yellow-500/20 rounded-xl p-3 text-center border border-yellow-500/30">
              <div className="text-xl font-bold text-yellow-400">{totalFats}g</div>
              <div className="text-gray-400 text-xs">دهون</div>
            </div>
          </div>

          {/* Meals */}
          <h3 className="text-white font-bold mb-3">🍽️ الوجبات اليومية</h3>
          <div className="space-y-3">
            {selectedNutritionPlan.meals.map((meal, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-white font-bold">{meal.name}</h4>
                  <span className="text-orange-400 text-sm">🕐 {meal.time}</span>
                </div>
                <div className="space-y-1 mb-3">
                  {meal.items.map((item, j) => (
                    <div key={j} className="flex items-center gap-2">
                      <span className="text-green-400 text-xs">●</span>
                      <span className="text-gray-300 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-2 border-t border-white/5">
                  <span className="bg-blue-500/10 text-blue-300 text-xs px-2 py-1 rounded">
                    P: {meal.protein}g
                  </span>
                  <span className="bg-orange-500/10 text-orange-300 text-xs px-2 py-1 rounded">
                    C: {meal.carbs}g
                  </span>
                  <span className="bg-yellow-500/10 text-yellow-300 text-xs px-2 py-1 rounded">
                    F: {meal.fats}g
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Main View
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-8">
      <div className="p-4">
        <h2 className="text-2xl font-bold text-white mb-4">🏋️ تدريبات وتغذية</h2>

        {/* AI Banner */}
        <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-4 border border-blue-500/30 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <h3 className="text-white font-bold">برامج بالذكاء الاصطناعي</h3>
              <p className="text-gray-400 text-sm">اختر هدفك واحصل على برنامج مخصص!</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: "workouts" as TabMode, label: "🏋️ التدريبات", },
            { id: "nutrition" as TabMode, label: "🥗 التغذية", },
            { id: "tips" as TabMode, label: "💡 نصائح", },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-orange-500 text-white"
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Workouts Tab */}
        {activeTab === "workouts" && (
          <div className="space-y-4">
            {workoutPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className="w-full bg-white/5 rounded-2xl p-5 border border-white/10 hover:border-orange-500/50 transition-all text-right"
              >
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{plan.emoji}</span>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg mb-1">{plan.name}</h3>
                    <p className="text-gray-400 text-sm">{plan.goal}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-1 rounded-full">
                        {plan.level}
                      </span>
                      <span className="bg-purple-500/20 text-purple-300 text-xs px-2 py-1 rounded-full">
                        {plan.days.length} أيام
                      </span>
                    </div>
                  </div>
                  <span className="text-gray-500 text-xl">←</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Nutrition Tab */}
        {activeTab === "nutrition" && (
          <div className="space-y-4">
            {nutritionPlans.map((plan) => (
              <button
                key={plan.id}
                onClick={() => setSelectedNutrition(plan.id)}
                className="w-full bg-white/5 rounded-2xl p-5 border border-white/10 hover:border-green-500/50 transition-all text-right"
              >
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{plan.emoji}</span>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg mb-1">{plan.name}</h3>
                    <p className="text-gray-400 text-sm">{plan.goal}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="bg-green-500/20 text-green-300 text-xs px-2 py-1 rounded-full">
                        {plan.calories} سعرة/يوم
                      </span>
                      <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-1 rounded-full">
                        {plan.meals.length} وجبات
                      </span>
                    </div>
                  </div>
                  <span className="text-gray-500 text-xl">←</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Tips Tab */}
        {activeTab === "tips" && (
          <div className="space-y-3">
            {aiTips.map((tip, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/10">
                <h4 className="text-white font-bold mb-2">{tip.title}</h4>
                <p className="text-gray-300 text-sm leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
