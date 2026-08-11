import { useState, useEffect } from "react";
import styles from "./VirtualAssistantHeader.module.css";

import { splitTextIntoBubbles } from "./SlidingFlowPanels";

interface VirtualAssistantHeaderProps {
  latestIaMessage?: string | string[];
  isTyping?: boolean;
}

export default function VirtualAssistantHeader({
  latestIaMessage = "Oi! Sou a Maya, sua atendente virtual com IA. Como posso te ajudar com sua nova ideia de tatuagem?",
  isTyping = false,
}: VirtualAssistantHeaderProps) {
  const [reaction, setReaction] = useState<"welcome" | "typing" | "speaking" | "thinking">("welcome");

  useEffect(() => {
    if (isTyping) {
      setReaction("typing");
    } else if (latestIaMessage) {
      setReaction("speaking");
    }
  }, [isTyping, latestIaMessage]);

  const getAvatarBadge = () => {
    switch (reaction) {
      case "typing":
        return { emoji: "✍️", status: "Digitando resposta...", color: "#D4FF00" };
      case "thinking":
        return { emoji: "🧠", status: "Analisando visão Qwen...", color: "#a855f7" };
      case "speaking":
        return { emoji: "✨", status: "Atendente Virtual Ativa", color: "#22c55e" };
      default:
        return { emoji: "🎨", status: "IA de Atendimento Pronta", color: "#3b82f6" };
    }
  };

  const badge = getAvatarBadge();

  // Divide a mensagem em balões para cada bloco/parágrafo (exibe todos os balões simultaneamente)
  const messageBlocks: string[] = isTyping
    ? ["Digitando resposta personalizada..."]
    : Array.isArray(latestIaMessage)
    ? latestIaMessage.flatMap((msg) =>
        typeof msg === "string" ? splitTextIntoBubbles(msg) : []
      )
    : typeof latestIaMessage === "string" && latestIaMessage.trim().length > 0
    ? splitTextIntoBubbles(latestIaMessage)
    : ["Oi. vamos iniciar seu atendimento"];

  return (
    <div className={styles.heroBanner}>
      <div className={styles.topInfo}>
        <span className={styles.heroTag}>// ATENDIMENTO & QUALIFICAÇÃO COM IA</span>
        <div className={styles.apiBadge}>
          <span className={styles.apiDot}></span>
          <span>MOTOR: <strong>GEMINI 2.5 + GROQ QWEN VISION</strong></span>
        </div>
      </div>

      <div className={styles.assistantRow}>
        {/* Atendente Virtual Avatar com reações humanizadas */}
        <div className={styles.avatarCard}>
          <div className={`${styles.avatarCircle} ${isTyping ? styles.avatarPulse : ""}`}>
            <div className={styles.avatarFace}>
              <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="22" cy="22" r="20" fill="#1A1A1A" stroke="#222" strokeWidth="2"/>
                <circle cx="22" cy="18" r="8" fill="#D4FF00"/>
                <path d="M10 36C10 30 15 28 22 28C29 28 34 30 34 36" stroke="#D4FF00" strokeWidth="2.5" strokeLinecap="round"/>
                {/* Olhos expressivos */}
                <circle cx="19" cy="17" r="1.5" fill="#000"/>
                <circle cx="25" cy="17" r="1.5" fill="#000"/>
                {/* Sorriso humanizado */}
                <path d="M19 20C20.5 21.5 23.5 21.5 25 20" stroke="#000" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
            <span className={styles.reactionEmoji}>{badge.emoji}</span>
          </div>

          <div className={styles.avatarDetails}>
            <div className={styles.avatarName}>Maya Studio AI</div>
            <div className={styles.avatarStatus} style={{ color: badge.color }}>
              <span className={styles.statusDotSmall} style={{ backgroundColor: badge.color }}></span>
              {badge.status}
            </div>
          </div>
        </div>

        {/* Balões de mensagem resposta da atendente (exibe 1, 2 ou 3 balões) */}
        <div className={styles.speechBalloonContainer}>
          <div className={styles.speechBalloonPointer}></div>
          <div className={styles.speechBalloonsColumn}>
            {messageBlocks.map((block, idx) => (
              <div
                key={idx}
                className={`${styles.speechBalloon} ${isTyping ? styles.balloonTyping : ""}`}
              >
                <div className={styles.balloonHeader}>
                  <span className={styles.balloonSpeaker}>
                    MAYA — ATENDENTE VIRTUAL {messageBlocks.length > 1 ? `[${idx + 1}/${messageBlocks.length}]` : ""}
                  </span>
                  <span className={styles.balloonTime}>Agora</span>
                </div>
                <p className={styles.balloonText}>{block}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
