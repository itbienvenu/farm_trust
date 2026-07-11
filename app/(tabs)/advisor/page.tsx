"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFarmStore } from "@/store/farm-store";
import { useLanguage } from "@/lib/i18n-context";
import { AppHeader } from "@/components/AppHeader";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { UpgradeModal } from "@/components/UpgradeModal";
import { getFarmDataJson } from "@/lib/credit-score";
import { fetchAdvisorResponse } from "@/lib/gemini-client";
import { Send, Mic } from "lucide-react";

const STARTER_KEYS = [
  "advisor.starter1",
  "advisor.starter2",
  "advisor.starter3",
  "advisor.starter4",
] as const;

export default function AdvisorPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const profile = useFarmStore((s) => s.profile);
  const crops = useFarmStore((s) => s.crops);
  const harvests = useFarmStore((s) => s.harvests);
  const sales = useFarmStore((s) => s.sales);
  const expenses = useFarmStore((s) => s.expenses);
  const chatMessages = useFarmStore((s) => s.chatMessages);
  const addChatMessage = useFarmStore((s) => s.addChatMessage);
  const canAskAdvisor = useFarmStore((s) => s.canAskAdvisor);
  const incrementAdvisorQuestions = useFarmStore((s) => s.incrementAdvisorQuestions);
  const subscriptionTier = useFarmStore((s) => s.subscriptionTier);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (!profile) {
    router.replace("/onboarding");
    return null;
  }

  const sendMessage = async (question: string) => {
    if (!question.trim() || loading) return;

    if (!canAskAdvisor()) {
      setShowUpgrade(true);
      return;
    }

    addChatMessage({ role: "user", content: question });
    setInput("");
    setLoading(true);

    if (subscriptionTier === "basic") {
      incrementAdvisorQuestions();
    }

    const farmData = getFarmDataJson(profile, crops, harvests, sales, expenses);
    const response = await fetchAdvisorResponse(farmData, question, language);

    addChatMessage({ role: "assistant", content: response });
    setLoading(false);
  };

  const handleVoice = () => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(t("advisor.voiceUnsupported"));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "rw" ? "rw-RW" : "en-US";
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] flex-col">
      <AppHeader title={t("advisor.title")} />
      <p className="px-4 text-sm text-forest/60">{t("advisor.subtitle")}</p>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {chatMessages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {STARTER_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => sendMessage(t(key))}
                className="min-h-touch rounded-full border border-forest/20 bg-white px-4 py-2 text-sm text-forest"
              >
                {t(key)}
              </button>
            ))}
          </div>
        )}

        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-forest text-white"
                  : "border border-forest/10 bg-white text-forest"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-forest/60">
            <LoadingSpinner className="h-4 w-4" />
            {t("advisor.thinking")}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-forest/10 bg-white p-4">
        <div className="flex gap-2">
          <button
            onClick={handleVoice}
            className="flex min-h-touch min-w-touch items-center justify-center rounded-xl border border-forest/20 text-forest"
            aria-label={t("advisor.voice")}
          >
            <Mic size={20} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            placeholder={t("advisor.placeholder")}
            className="min-h-touch flex-1 rounded-xl border border-forest/20 px-4"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="flex min-h-touch min-w-touch items-center justify-center rounded-xl bg-forest text-white disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        feature="advisor"
      />
    </div>
  );
}
