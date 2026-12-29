import { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { getApiErrorMessage } from "../services/api";
import { careerService } from "../services/careerService";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  sourceLabel?: string;
}

const QUICK_PROMPTS = [
  "What are my biggest skill gaps?",
  "Am I ready for placement?",
  "What should I study next in my roadmap?",
];

export default function CareerAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! I am your Skillora Career Assistant. Ask me about your skill gaps, target role requirements, learning roadmap, or placement readiness.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await careerService.askAssistant(text.trim());
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          sourceLabel: res.source_label,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: getApiErrorMessage(err, "Unable to reach career assistant."),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="AI Career Assistant">
      <div className="max-w-4xl mx-auto space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bot className="text-indigo-600" /> AI Career Assistant
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Interactive guidance grounded in your real assessment scores, skill gaps, and target role.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[520px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {m.sourceLabel && (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 mb-1">
                      <Sparkles size={12} /> {m.sourceLabel}
                    </div>
                  )}
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500">Thinking...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-slate-200 p-3 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your skill gaps, roadmap, or placement readiness..."
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
