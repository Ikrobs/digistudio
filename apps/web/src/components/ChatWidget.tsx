import React, { useRef, useEffect } from "react";
import styles from "./ChatWidget.module.css";

export interface ChatMessage {
  autor: "cliente" | "ia";
  conteudo: string;
  imagemUrl?: string;
  quickOptions?: string[];
  isFirstInGroup?: boolean;
}

interface ChatWidgetProps {
  messages: ChatMessage[];
  loading: boolean;
  isTyping: boolean;
  onSendMessage: (textoOverride?: string) => void;
  phone: string;
}

export default function ChatWidget({
  messages,
  loading,
  isTyping,
  onSendMessage,
  phone,
}: ChatWidgetProps) {
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isTyping]);

  const lastIndex = messages.length - 1;

  return (
    <div className={styles.widget}>
      <h2 className={styles.title}>Atendimento — teste ao vivo</h2>
      <div className={styles.sessionLabel}>Sessão: {phone}</div>

      <div className={styles.messages} ref={messagesContainerRef}>
        {messages.map((m: ChatMessage, i: number) => {
          const isCliente = m.autor === "cliente";
          return (
            <div
              key={i}
              className={`${styles.messageRow} ${isCliente ? styles.rowCliente : styles.rowIa} ${
                m.isFirstInGroup ? styles.newGroup : ""
              }`}
            >
              <div className={`${styles.bubble} ${isCliente ? styles.bubbleCliente : styles.bubbleIa}`}>
                {m.imagemUrl && <img src={m.imagemUrl} alt="referência enviada" className={styles.thumb} />}
                {m.conteudo}
              </div>

              {m.autor === "ia" && i === lastIndex && !loading && m.quickOptions && m.quickOptions.length > 0 && (
                <div className={styles.quickReplies}>
                  {m.quickOptions.map((opt: string) => (
                    <button key={opt} className={styles.quickChip} onClick={() => onSendMessage(opt)}>
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {isTyping && <div className={styles.typing}>digitando…</div>}
      </div>
    </div>
  );
}
