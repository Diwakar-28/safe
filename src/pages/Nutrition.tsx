import React, { useState } from "react";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Apple, Leaf, Utensils, Lightbulb, ChevronRight, Heart, Activity, Sparkles, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askNutrition } from "@/lib/api";

// Simple Baby icon component since it might not be in lucide-react version
const Baby = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M9 12h.01" /><path d="M15 12h.01" /><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5" /><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1" />
  </svg>
);

const nutritionMap: Record<string, { foods: string[]; tip: string; icon: React.ReactNode; color: string }> = {
  "Anemia / Low Iron": {
    foods: ["🥬 Drumstick leaves", "🥚 Eggs", "🫘 Lentils (Dal)", "🍌 Banana", "🥜 Jaggery & groundnuts"],
    tip: "Iron-rich foods help increase hemoglobin. Pair with vitamin C (lemon) for better absorption.",
    icon: <Heart className="h-5 w-5" />,
    color: "rose"
  },
  "Weakness / Fatigue": {
    foods: ["🍚 Rice with ghee", "🥛 Milk & ragi porridge", "🍌 Banana", "🥜 Peanuts", "🫘 Sprouted lentils"],
    tip: "Carbs + protein combinations restore energy. Eat small meals throughout the day.",
    icon: <Utensils className="h-5 w-5" />,
    color: "orange"
  },
  "Irregular Periods": {
    foods: ["🍍 Papaya (unripe)", "🫚 Ginger tea", "🥬 Fenugreek seeds", "🫘 Sesame seeds", "🥕 Carrots"],
    tip: "Warm foods and seeds help regulate cycles. Avoid cold drinks and processed food.",
    icon: <Leaf className="h-5 w-5" />,
    color: "pink"
  },
  "Bone / Joint Pain": {
    foods: ["🥛 Milk & curd", "🐟 Small fish (with bones)", "🥬 Moringa leaves", "🥚 Eggs", "☀️ Sunlight (Vitamin D)"],
    tip: "Calcium + Vitamin D are essential. Spend 15 minutes in morning sunlight daily.",
    icon: <Activity className="h-5 w-5" />,
    color: "blue"
  },
  "Pregnancy Support": {
    foods: ["🥬 Spinach & greens", "🥚 Eggs", "🫘 Lentils", "🍌 Banana", "🥜 Almonds & dates"],
    tip: "Folate, iron, and protein are crucial. Eat 5-6 small meals. Stay well hydrated.",
    icon: <Baby className="h-5 w-5" />,
    color: "purple"
  },
  "General Wellness": {
    foods: ["🍚 Brown rice", "🥬 Seasonal greens", "🫘 Mixed dal", "🍋 Lemon water", "🥜 Mixed nuts"],
    tip: "A balanced plate: half veggies, quarter grains, quarter protein. Drink 8 glasses of water.",
    icon: <Apple className="h-5 w-5" />,
    color: "emerald"
  },
};

const conditions = Object.keys(nutritionMap);

const Nutrition = () => {
  const [selected, setSelected] = useState<string | null>(null);
  
  const [customQuery, setCustomQuery] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [customAnswer, setCustomAnswer] = useState<string | null>(null);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    setAskLoading(true);
    setCustomAnswer(null);
    try {
        const advice = await askNutrition(customQuery);
        setCustomAnswer(advice);
    } catch {
        setCustomAnswer("System temporarily offline. Please try again.");
    }
    setAskLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <AppHeader title="Nutrition Tips" />
      
      <div className="mx-auto max-w-2xl px-4 py-8 space-y-8">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-800">Smart Food Suggestions</h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">
            Select a health concern to see which local foods can help you feel better and stay strong.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {conditions.map((c) => (
            <button
              key={c}
              onClick={() => setSelected(c)}
              className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border-2 transition-all group ${
                selected === c
                  ? "bg-white border-rose-500 shadow-lg shadow-rose-100 ring-1 ring-rose-500/20"
                  : "bg-white border-transparent hover:border-slate-200 shadow-sm"
              }`}
            >
              <div className={`h-12 w-12 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${
                selected === c ? "bg-rose-500 text-white" : "bg-slate-100 text-slate-500"
              }`}>
                {nutritionMap[c].icon}
              </div>
              <span className={`text-[11px] font-bold text-center uppercase tracking-wider ${
                selected === c ? "text-rose-600" : "text-slate-500"
              }`}>
                {c}
              </span>
            </button>
          ))}
        </div>

        {selected && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-rose-500 to-orange-400 text-white p-6">
                <div className="flex items-center gap-3">
                  <Utensils className="h-6 w-6" />
                  <div>
                    <CardTitle className="text-xl">Recommended Foods</CardTitle>
                    <CardDescription className="text-rose-100">Local & nutritious choices for {selected}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {nutritionMap[selected].foods.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:bg-white hover:border-rose-200 transition-all">
                      <div className="h-2 w-2 rounded-full bg-rose-400 group-hover:scale-125 transition-transform" />
                      <span className="text-sm font-semibold text-slate-700">{f}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none bg-orange-50/50 border border-orange-100 shadow-sm overflow-hidden">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                    <Lightbulb className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-orange-800 uppercase tracking-wider">Health Tip</h4>
                    <p className="text-sm text-orange-700 font-medium leading-relaxed">
                      {nutritionMap[selected].tip}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setSelected(null)}
              variant="ghost"
              className="w-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 py-6 rounded-2xl"
            >
              Clear Selection
            </Button>
          </div>
        )}

        {/* Custom Generative AI Query Block */}
        <div className="mt-12">
            <Card className="border-none shadow-xl shadow-rose-100/50 overflow-hidden bg-gradient-to-br from-white to-rose-50/50">
                <CardHeader className="pb-4 border-b border-rose-100/50">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-rose-500" />
                        <div>
                            <CardTitle className="text-lg text-slate-800">Ask Custom Question</CardTitle>
                            <CardDescription>Get dynamic AI dietary advice for any query</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleAsk} className="flex gap-2">
                        <input
                            type="text"
                            placeholder="e.g., What should I eat for high blood pressure?"
                            className="flex-1 rounded-xl border border-rose-100 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-white shadow-inner"
                            value={customQuery}
                            onChange={(e) => setCustomQuery(e.target.value)}
                            disabled={askLoading}
                        />
                        <Button type="submit" disabled={askLoading || !customQuery.trim()} className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 active:scale-95 transition-all text-white rounded-xl px-5 h-12 shadow-lg shadow-rose-200/50">
                            {askLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </Button>
                    </form>
                    
                    {customAnswer && (
                        <div className="mt-6 p-5 rounded-2xl bg-white border border-rose-100 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 bg-rose-50 rounded-full text-rose-600 shrink-0">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Suraksha Generative AI Diagnostics</h4>
                                    <p className="text-sm font-medium leading-relaxed text-slate-700 whitespace-pre-wrap">{customAnswer}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
};

export default Nutrition;
