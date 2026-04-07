import { useState, useRef, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import { Mic, MicOff, Volume2, Sparkles, Languages, RotateCcw, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const VoiceAssistant = () => {
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string; lang: "ta" | "en" }[]>([]);
  const [lang, setLang] = useState<"ta-IN" | "en-US">("ta-IN");
  const [inputText, setInputText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const processInput = async (transcript: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    
    const userRoleText = { role: "user" as const, text: transcript, lang: lang === "ta-IN" ? "ta" as const : "en" as const };
    const currentMessages = [...messages, userRoleText];
    setMessages(currentMessages);
    
    try {
        const historyPayload = messages.map(m => ({ role: m.role, text: m.text }));
        // Hit Backend LLM Context Memory
        const intentData = await api.getVoiceIntent(transcript, lang, historyPayload);
        console.log("Backend Conversational Response:", intentData);
        
        const responseText = intentData.text || (lang === "ta-IN" ? "மன்னிக்கவும் அமைப்பில் பிழை." : "System error.");
        
        setMessages([...currentMessages, { role: "ai", text: responseText, lang: lang === "ta-IN" ? "ta" : "en" }]);
        speak(responseText);
    } catch (e) {
        console.error("Chat Process Error:", e);
    }
    
    setIsProcessing(false);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!inputText.trim() || isProcessing || listening) return;
      const t = inputText;
      setInputText("");
      processInput(t);
  };

  const startListening = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const errorMsg = "Speech recognition not supported in this browser. Try Chrome.";
      setMessages((m) => [...m, { role: "ai", text: errorMsg, lang: "en" }]);
      return;
    }

    // Force Microphone Permission Check & Hardware Wake-up
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Clean up the stream immediately to avoid keeping the mic 'busy'
      stream.getTracks().forEach(track => track.stop());
    } catch (e) {
      console.error("Mic Permission Denied:", e);
      const permMsg = lang === "ta-IN" 
        ? "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அமைப்புகளில் சரிபார்க்கவும்." 
        : "Microphone access denied. Please check your browser settings.";
      setMessages((m) => [...m, { role: "ai", text: permMsg, lang: lang === "ta-IN" ? "ta" : "en" }]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.continuous = false; // Ensure it stops after one phrase to avoid 'understanding' issues
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = async (event: any) => {
      if (isProcessing) return;
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        await processInput(transcript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setListening(false);
      
      let errorText = "";
      if (event.error === "not-allowed") {
        errorText = lang === "ta-IN" ? "மைக்ரோஃபோன் அனுமதி இல்லை." : "Microphone permission blocked.";
      } else if (event.error === "no-speech") {
        errorText = lang === "ta-IN" ? "சத்தம் எதுவும் கேட்கவில்லை. மீண்டும் பேசவும்." : "No speech detected. Please try speaking again.";
      } else if (event.error === "network") {
        errorText = lang === "ta-IN" ? "இணைய இணைப்பு பிழை." : "Network error. Please check your connection.";
      } else {
        errorText = lang === "ta-IN" ? "தவறு நிகழ்ந்தது. மீண்டும் முயற்சிக்கவும்." : "Something went wrong. Please try again.";
      }
      
      setMessages((m) => [...m, { role: "ai", text: errorText, lang: lang === "ta-IN" ? "ta" : "en" }]);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Recognition Start Error:", e);
      setListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const isTamilText = (text: string) => {
    return /[\u0b80-\u0bff]/.test(text);
  };

  const speak = (text: string) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    // Guaranteed Universal Tamil Audio using Suraksha Cloud Engine
    if (isTamilText(text)) {
      try {
        const audioUrl = `http://localhost:8000/tts?text=${encodeURIComponent(text)}&lang=ta`;
        const audio = new Audio(audioUrl);
        audio.play().catch(e => console.error("Audio playback blocked", e));
        return;
      } catch (e) {
        console.error("Tamil TTS Error:", e);
      }
    }

    // Default Web Speech API for English or other languages
    const utterance = new SpeechSynthesisUtterance(text);
    const textLang = isTamilText(text) ? "ta-IN" : "en-US";
    utterance.lang = textLang;
    
    // Find a voice that matches the language
    const voices = window.speechSynthesis.getVoices();
    
    // Try to find an exact match for the language code
    let voice = voices.find(v => v.lang === textLang);
    
    // Fallback: look for any voice that contains the language code (e.g., "ta" or "en")
    if (!voice) {
      const langCode = lang.split('-')[0].toLowerCase();
      voice = voices.find(v => v.lang.toLowerCase().startsWith(langCode) || v.name.toLowerCase().includes(langCode));
    }

    // Special case for Tamil on some browsers where it might be named differently
    if (!voice && textLang === "ta-IN") {
      voice = voices.find(v => v.name.toLowerCase().includes("tamil") || v.lang.startsWith("ta"));
    }

    if (voice) {
      utterance.voice = voice;
    }

    // Adjust rate and pitch for better clarity
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  };

  // Pre-load voices (needed for some browsers)
  useEffect(() => {
    const loadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <AppHeader title="Talk with Suraksha AI" />
      
      <div className="flex-1 mx-auto w-full max-w-2xl p-4 flex flex-col h-[calc(100vh-80px)]">
        {/* Language Toggle */}
        <div className="flex justify-between items-center mb-4">
          <Badge variant="outline" className="bg-white border-slate-200 text-slate-500 flex gap-1.5 px-3 py-1">
            <Languages className="h-3.5 w-3.5" />
            {lang === "ta-IN" ? "தமிழ்" : "English"}
          </Badge>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLang(prev => prev === "ta-IN" ? "en-US" : "ta-IN")}
            className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold"
          >
            Switch to {lang === "ta-IN" ? "English" : "தமிழ்"}
          </Button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-hide">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in fade-in duration-700">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-rose-500 to-orange-400 flex items-center justify-center shadow-xl shadow-rose-100">
                <Sparkles className="h-12 w-12 text-white animate-pulse" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-800 tracking-tight">
                  {lang === "ta-IN" ? "வணக்கம்! நான் சரக்ஷா AI" : "Hello! I'm Suraksha AI"}
                </h2>
                <p className="text-slate-500 text-sm font-medium max-w-xs mx-auto">
                  {lang === "ta-IN" 
                    ? "கீழே உள்ள மைக் பொத்தானை அழுத்தி என்னிடம் பேசுங்கள்." 
                    : "Tap the microphone below and speak to me about your health."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                {["Headache", "Nutrition", "Periods", "Emergency"].map(topic => (
                  <div key={topic} className="bg-white border border-slate-100 rounded-xl p-3 text-xs font-bold text-slate-500 shadow-sm">
                    Try: "{topic}"
                  </div>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className="flex flex-col space-y-1 max-w-[85%]">
                <div
                  className={`rounded-2xl px-5 py-3 text-sm font-medium leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-rose-500 to-rose-600 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm"
                  }`}
                >
                  {m.text}
                  {m.role === "ai" && (
                    <button 
                      onClick={() => speak(m.text)} 
                      className="ml-3 inline-flex items-center text-rose-500 hover:text-rose-600 transition-colors"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${m.role === "user" ? "text-right" : "text-left"}`}>
                  {m.role === "user" ? (lang === "ta-IN" ? "நீங்கள்" : "You") : "Suraksha AI"}
                </span>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Footer with Unified Input Controls */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl shadow-slate-200/50 border border-slate-50 flex flex-col items-center space-y-4">
          
          {(listening || isProcessing) && (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                {[1, 2, 3].map(i => (
                  <div key={i} className={`h-1.5 w-1.5 rounded-full ${isProcessing ? 'bg-indigo-500' : 'bg-rose-500'} animate-bounce`} style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
              <span className={`text-xs font-bold ${isProcessing ? 'text-indigo-500' : 'text-rose-500'} uppercase tracking-widest`}>
                {isProcessing 
                  ? (lang === "ta-IN" ? "சிந்திக்கிறது..." : "Analyzing Context...")
                  : (lang === "ta-IN" ? "கேட்கிறேன்..." : "Listening...")}
              </span>
            </div>
          )}
          
          <div className="w-full flex items-center gap-3">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => {setMessages([]); window.speechSynthesis.cancel();}} 
              disabled={isProcessing || listening}
              className="rounded-full h-12 w-12 shrink-0 border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>

            <form onSubmit={handleTextSubmit} className="flex-1 flex gap-2">
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    disabled={isProcessing || listening}
                    placeholder={lang === "ta-IN" ? "இங்கே தட்டச்சு செய்யவும்..." : "Type a health query..."}
                    className="flex-1 rounded-full border border-slate-200 px-5 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-slate-50 disabled:opacity-50"
                />
                <Button 
                    type="submit" 
                    disabled={isProcessing || listening || !inputText.trim()}
                    className="rounded-full h-12 w-12 shrink-0 bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
                >
                    <Send className="h-4 w-4" />
                </Button>
            </form>

            <button
              onClick={listening ? stopListening : startListening}
              disabled={isProcessing}
              className={`relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-xl disabled:opacity-50 ${
                listening
                  ? "bg-rose-50 text-rose-500 border-2 border-rose-500"
                  : "bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:scale-105 shadow-rose-200"
              }`}
            >
              {listening ? (
                <MicOff className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <Mic className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
              {listening && (
                <div className="absolute inset-0 rounded-full border-4 border-rose-500/20 animate-ping" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
