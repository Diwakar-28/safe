import { useState, useRef, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import { Send, Loader2, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

const Chat = () => {
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "Hi! I'm Suraksha AI 💜 Ask me anything about women's health, nutrition, or emergencies. I am fully conversational!" },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || isProcessing) return;
    const userMsg = input.trim();
    setInput("");
    setIsProcessing(true);
    
    // Optimistic UI Update
    const currentMessages = [...messages, { role: "user" as const, text: userMsg }];
    setMessages(currentMessages);
    
    try {
        const historyPayload = currentMessages.map(m => ({ role: m.role, text: m.text }));
        
        // Connect to the Generative LLM & Crisis Protocol
        const intentData = await api.getVoiceIntent(userMsg, "en-US", historyPayload);
        
        const responseText = intentData.text || "I'm sorry, I am currently offline.";
        setMessages([...currentMessages, { role: "ai", text: responseText }]);
    } catch (err) {
        setMessages([...currentMessages, { role: "ai", text: "My neural engine is offline right now. Please reboot the backend." }]);
    }
    
    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader title="💬 Ask Suraksha AI" />
      <div className="flex-1 overflow-y-auto p-5 mx-auto w-full max-w-md space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className="flex flex-col space-y-1 max-w-[85%]">
              <div
                className={`rounded-2xl px-5 py-3 text-sm font-medium leading-relaxed shadow-sm ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-br-sm"
                    : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm"
                }`}
              >
                {m.text}
              </div>
              <span className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest ${m.role === "user" ? "text-right" : "text-left"}`}>
                  {m.role === "user" ? "You" : "Suraksha Engine"}
              </span>
            </div>
          </div>
        ))}
        {isProcessing && (
            <div className={`flex justify-start animate-in fade-in duration-300`}>
              <div className="flex flex-col space-y-1">
                <div className="rounded-2xl px-5 py-3 text-sm font-medium bg-white text-slate-800 border border-slate-100 rounded-bl-sm flex gap-2 items-center">
                    <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                    <span className="text-slate-500 text-xs tracking-wider uppercase">Processing...</span>
                </div>
              </div>
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border bg-background p-4">
        <div className="mx-auto flex max-w-md gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask Suraksha AI anything..."
            disabled={isProcessing}
            className="flex-1 rounded-xl border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 shadow-inner"
          />
          <button
            onClick={send}
            disabled={isProcessing || !input.trim()}
            className="rounded-xl bg-slate-800 px-5 text-white hover:bg-slate-700 transition-colors disabled:opacity-50 flex items-center justify-center shadow-md"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
