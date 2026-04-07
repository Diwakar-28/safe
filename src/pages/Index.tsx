import { useNavigate } from "react-router-dom";
import { 
  Heart, 
  Shield, 
  Mic, 
  Apple, 
  MessageCircle, 
  Activity, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  FileText
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const features = [
  { 
    icon: <Activity className="h-6 w-6" />, 
    label: "Check Health", 
    desc: "AI health risk analysis", 
    path: "/health-check", 
    color: "from-rose-500 to-orange-400",
    lightColor: "bg-rose-50 text-rose-600"
  },
  { 
    icon: <FileText className="h-6 w-6" />, 
    label: "Medical Report", 
    desc: "AI medical record analysis", 
    path: "/medical-report", 
    color: "from-indigo-500 to-purple-500",
    lightColor: "bg-indigo-50 text-indigo-600"
  },
  { 
    icon: <AlertCircle className="h-6 w-6" />, 
    label: "Emergency Help", 
    desc: "One-tap safety alert", 
    path: "/emergency", 
    color: "from-red-600 to-rose-600",
    lightColor: "bg-red-50 text-red-600"
  },
  { 
    icon: <Mic className="h-6 w-6" />, 
    label: "Talk with Suraksha AI", 
    desc: "Bilingual voice assistant", 
    path: "/voice", 
    color: "from-rose-500 to-orange-400",
    lightColor: "bg-rose-50 text-rose-600"
  },
  { 
    icon: <Apple className="h-6 w-6" />, 
    label: "Nutrition Tips", 
    desc: "Smart food suggestions", 
    path: "/nutrition", 
    color: "from-emerald-500 to-teal-500",
    lightColor: "bg-emerald-50 text-emerald-600"
  },
  { 
    icon: <MessageCircle className="h-6 w-6" />, 
    label: "Ask Suraksha AI", 
    desc: "Health Q&A chat", 
    path: "/chat", 
    color: "from-pink-500 to-rose-500",
    lightColor: "bg-pink-50 text-pink-600"
  },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 via-rose-600 to-orange-500 px-6 pt-16 pb-24 text-white">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 h-64 w-64 rounded-full bg-orange-400/20 blur-3xl" />
        
        <div className="mx-auto max-w-2xl relative z-10">
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl mb-4">
            Suraksha AI <Sparkles className="inline-block h-8 w-8 text-orange-200" />
          </h1>
          <p className="text-lg text-rose-50 font-medium leading-relaxed max-w-lg">
            Your personal health companion. Get instant risk detection, emergency help, and expert guidance in Tamil.
          </p>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="mx-auto max-w-2xl px-5 -mt-12 relative z-20">
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((f, idx) => (
            <Card 
              key={f.path}
              className={`border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-300/50 transition-all cursor-pointer group ${idx === 0 ? 'sm:col-span-2' : ''}`}
              onClick={() => navigate(f.path)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} text-white shadow-lg shadow-rose-200/20 group-hover:scale-110 transition-transform`}>
                      {f.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">{f.label}</h3>
                      <p className="text-sm text-slate-500 font-medium">{f.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-rose-500 group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center space-y-4">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2">
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
            Built for rural women's health
          </p>
          <div className="flex justify-center gap-6">
            <div className="text-center">
              <p className="text-xl font-bold text-slate-800">100%</p>
              <p className="text-xs text-slate-500">Secure</p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-xl font-bold text-slate-800">24/7</p>
              <p className="text-xs text-slate-500">Available</p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-xl font-bold text-slate-800">Tamil</p>
              <p className="text-xs text-slate-500">Support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
