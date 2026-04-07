import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Info, Activity, ClipboardList, Send, Loader2 } from "lucide-react";
import { predictSymptomCategory, getRiskFromCategory } from "@/lib/ml";
import { api } from "@/lib/api";

const symptomsList = [
  "Fatigue", "Headache", "Irregular periods", "Heavy bleeding",
  "Abdominal pain", "Dizziness", "Nausea", "Joint pain",
  "Fever", "Weight loss", "Swelling", "Back pain",
];

interface Result {
  level: "Low" | "Medium" | "High";
  message: string;
  tips: string[];
  category?: string;
}

const riskStyles = {
  Low: {
    bg: "bg-green-50 border-green-200",
    text: "text-green-800",
    icon: <CheckCircle2 className="h-8 w-8 text-green-600" />,
    badge: "bg-green-100 text-green-800 border-green-200"
  },
  Medium: {
    bg: "bg-yellow-50 border-yellow-200",
    text: "text-yellow-800",
    icon: <Info className="h-8 w-8 text-yellow-600" />,
    badge: "bg-yellow-100 text-yellow-800 border-yellow-200"
  },
  High: {
    bg: "bg-red-50 border-red-200",
    text: "text-red-800",
    icon: <AlertCircle className="h-8 w-8 text-red-600" />,
    badge: "bg-red-100 text-red-800 border-red-200"
  }
};

const HealthCheck = () => {
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const toggle = (s: string) =>
    setSelected((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const handleSubmit = async () => {
    if (!age || !weight) return;
    setIsAnalyzing(true);

    try {
      // 1. Call Backend PubMedBERT API
      const assessment = await api.assessHealth(description, Number(age), Number(weight), selected);
      
      // 2. Local Fallback / Enhancement logic
      const count = selected.length;
      const hasSevere = selected.some((s) =>
        ["Heavy bleeding", "Fever", "Abdominal pain", "Dizziness"].includes(s)
      );

      let finalLevel: "Low" | "Medium" | "High" = assessment.risk_level as any;
      
      // Safety overrides
      if (count >= 4 || (hasSevere && count >= 2)) {
        finalLevel = "High";
      } else if (count >= 2 || hasSevere) {
        if (finalLevel === "Low") finalLevel = "Medium";
      }

      const results: Record<string, Result> = {
        High: {
          level: "High",
          message: assessment.summary || "Multiple concerning symptoms detected. Please consult a doctor soon.",
          tips: ["Visit a nearby health center", "Stay hydrated", "Avoid heavy work", "Keep a symptom diary"],
          category: assessment.category,
        },
        Medium: {
          level: "Medium",
          message: assessment.summary || "Some symptoms need attention. Monitor closely and consult if they persist.",
          tips: ["Rest adequately", "Eat nutritious food", "Track your symptoms", "Consult if worsening"],
          category: assessment.category,
        },
        Low: {
          level: "Low",
          message: assessment.summary || "You seem generally healthy! Keep maintaining good habits.",
          tips: ["Stay active", "Eat balanced meals", "Get regular checkups", "Stay hydrated"],
          category: assessment.category,
        },
      };

      setResult(results[finalLevel]);
    } catch (error) {
      console.error("Assessment failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <AppHeader title="Health Risk Checker" />
      
      <div className="mx-auto max-w-2xl px-4 py-8">
        {!result ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-rose-500 to-orange-400 text-white p-6">
                <div className="flex items-center gap-3">
                  <Activity className="h-6 w-6" />
                  <div>
                    <CardTitle className="text-xl">Personal Information</CardTitle>
                    <CardDescription className="text-rose-100">Help us understand your context</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                      Age <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                      Weight (kg) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="e.g. 55"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl shadow-slate-200/50">
              <CardHeader className="p-6 pb-0">
                <div className="flex items-center gap-3">
                  <ClipboardList className="h-6 w-6 text-rose-500" />
                  <div>
                    <CardTitle className="text-xl text-slate-800">Describe Your Problem</CardTitle>
                    <CardDescription>Tell us what's happening in your own words</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-3">
                  <Textarea
                    placeholder="Describe your symptoms here... (e.g., 'I've been feeling very tired and having irregular cycles lately')"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[120px] rounded-xl border-slate-200 focus:ring-rose-500/20 focus:border-rose-500 resize-none"
                  />
                  <p className="text-xs text-slate-500 italic flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Our ML model will analyze your description to provide better insights.
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-semibold text-slate-700">Quick Select Symptoms</label>
                  <div className="flex flex-wrap gap-2">
                    {symptomsList.map((s) => (
                      <button
                        key={s}
                        onClick={() => toggle(s)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-all border ${
                          selected.includes(s)
                            ? "bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200"
                            : "bg-white text-slate-600 border-slate-200 hover:border-rose-300 hover:bg-rose-50"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleSubmit}
              disabled={!age || !weight}
              className="w-full rounded-2xl py-8 text-lg font-bold bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:from-rose-600 hover:to-orange-600 shadow-xl shadow-rose-200 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              <Send className="mr-2 h-5 w-5" />
              Analyze My Health
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <Card className={`border-2 ${riskStyles[result.level].bg} shadow-lg overflow-hidden`}>
              <CardContent className="p-8 text-center space-y-4">
                <div className="flex justify-center">{riskStyles[result.level].icon}</div>
                <div>
                  <Badge className={`mb-2 px-3 py-1 ${riskStyles[result.level].badge}`} variant="outline">
                    {result.level} Risk Level
                  </Badge>
                  <h2 className={`text-3xl font-black ${riskStyles[result.level].text}`}>
                    {result.level} Risk
                  </h2>
                </div>
                <p className="text-slate-600 max-w-sm mx-auto leading-relaxed">
                  {result.message}
                </p>
                {result.category && (
                  <div className="pt-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">ML Insights</span>
                    <p className="text-sm font-medium text-slate-700">Detected Category: <span className="text-rose-500">{result.category}</span></p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl shadow-slate-200/50">
              <CardHeader className="p-6 border-b border-slate-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Recommended Next Steps
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.tips.map((t, i) => (
                    <li key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 text-sm text-slate-700 border border-slate-100">
                      <div className="h-2 w-2 rounded-full bg-rose-400" />
                      {t}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                onClick={() => { setResult(null); setSelected([]); setAge(""); setWeight(""); setDescription(""); }}
                variant="outline"
                className="flex-1 rounded-2xl py-6 border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Start Over
              </Button>
              <Button
                className="flex-1 rounded-2xl py-6 bg-slate-900 text-white hover:bg-slate-800"
              >
                Save Result
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HealthCheck;
