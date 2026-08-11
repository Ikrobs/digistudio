import { useState, useCallback, useRef } from "react";
import type { ChatMessage, LeadProfile, MicroCardType, SessionPhase } from "@estudio/shared";
import { inferActiveCard } from "@estudio/shared";

const API = "/api";

interface UseChatReturn {
  messages: ChatMessage[];
  isThinking: boolean;
  isTyping: boolean;
  activeCard: MicroCardType;
  phase: SessionPhase;
  profile: Partial<LeadProfile>;
  score: number;
  sessionId: string;
  sendMessage: (text: string) => Promise<void>;
  sendImage: (base64: string) => Promise<void>;
  updateProfileFromCard: (update: Partial<LeadProfile>) => void;
  clearSession: () => Promise<void>;
}

export function useChat(): UseChatReturn {
  const sessionId = useRef(`web-${Date.now()}`).current;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [activeCard, setActiveCard] = useState<MicroCardType>("none");
  const [phase, setPhase] = useState<SessionPhase>("onboarding");
  const [profile, setProfile] = useState<Partial<LeadProfile>>({});
  const [score, setScore] = useState(0);

  const addMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      type: "text",
      content: text,
      timestamp: new Date(),
    };
    addMessage(userMsg);
    if (phase === "onboarding") setPhase("active");

    setIsThinking(true);

    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: text }),
      });

      const data = await res.json();
      setIsThinking(false);
      setIsTyping(true);

      // Simular typing delay proporcional ao tamanho da resposta
      const typingDelay = Math.min(data.text.length * 12, 2000);
      await new Promise((r) => setTimeout(r, typingDelay));
      setIsTyping(false);

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        type: "text",
        content: data.text,
        timestamp: new Date(),
      };
      addMessage(aiMsg);

      if (data.profileUpdate) {
        setProfile((prev) => {
          const merged = { ...prev, ...data.profileUpdate };
          return merged;
        });
      }
      if (data.score !== undefined) setScore(data.score);
      if (data.activeCard && data.activeCard !== "none") {
        setActiveCard(data.activeCard as MicroCardType);
      }
    } catch {
      setIsThinking(false);
      setIsTyping(false);
    }
  }, [sessionId, phase]);

  const sendImage = useCallback(async (base64: string) => {
    const userMsg: ChatMessage = {
      id: `u-img-${Date.now()}`,
      role: "user",
      type: "image",
      content: "Imagem de referência enviada",
      imageUrl: `data:image/jpeg;base64,${base64}`,
      timestamp: new Date(),
    };
    addMessage(userMsg);
    if (phase === "onboarding") setPhase("active");
    setIsThinking(true);

    try {
      const res = await fetch(`${API}/images/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, sessionId }),
      });

      const data = await res.json();
      setIsThinking(false);
      setIsTyping(true);

      if (data.analysis?.decricao_natural) {
        await new Promise((r) => setTimeout(r, 1200));
        setIsTyping(false);
        const aiMsg: ChatMessage = {
          id: `a-img-${Date.now()}`,
          role: "assistant",
          type: "text",
          content: data.analysis.descricao_natural as string ?? "Que referência incrível! Vou analisar os detalhes para você.",
          timestamp: new Date(),
        };
        addMessage(aiMsg);
      } else {
        setIsTyping(false);
        const aiMsg: ChatMessage = {
          id: `a-img-${Date.now()}`,
          role: "assistant",
          type: "text",
          content: "Que escolha incrível! Analisei o desenho — vou mostrar o decalque para você posicionar na pele.",
          timestamp: new Date(),
        };
        addMessage(aiMsg);
      }

      if (data.analysis?.estilo_identificado) {
        setProfile((prev) => ({
          ...prev,
          estilo: data.analysis.estilo_identificado as string,
          ideia: data.analysis.elemento_principal as string,
          decalqueBase64: data.decalqueBase64,
          referenciaBase64: base64,
        }));
      }

      setActiveCard("placement_studio");
    } catch {
      setIsThinking(false);
      setIsTyping(false);
    }
  }, [sessionId, phase]);

  const updateProfileFromCard = useCallback((update: Partial<LeadProfile>) => {
    setProfile((prev) => {
      const merged = { ...prev, ...update };
      const newCard = inferActiveCard(merged);
      if (newCard !== "none") setActiveCard(newCard);
      return merged;
    });

    // Sincronizar com o backend
    fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, profileUpdate: update }),
    }).catch(() => {});
  }, [sessionId]);

  const clearSession = useCallback(async () => {
    await fetch(`${API}/chat/${sessionId}`, { method: "DELETE" });
    setMessages([]);
    setPhase("onboarding");
    setProfile({});
    setScore(0);
    setActiveCard("none");
  }, [sessionId]);

  return {
    messages,
    isThinking,
    isTyping,
    activeCard,
    phase,
    profile,
    score,
    sessionId,
    sendMessage,
    sendImage,
    updateProfileFromCard,
    clearSession,
  };
}
