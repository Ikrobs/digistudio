import React, { useState, useRef, useEffect } from "react";
import styles from "./OnboardingBox.module.css";

interface OnboardingBoxProps {
  onSend: (text: string) => void;
  onImageSend: (base64: string) => void;
  isActive: boolean; // true = already in chat mode (phase = active)
}

const WELCOME = "Olá! Sou a Maya, consultora digital do Estúdio. 🖤\nConte sua ideia, envie uma referência ou me diga onde quer tatuar — eu cuido do resto.";

export function OnboardingBox({ onSend, onImageSend, isActive }: OnboardingBoxProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isActive) {
      setTimeout(() => inputRef.current?.focus(), 600);
    }
  }, [isActive]);

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = (ev.target?.result as string).split(",")[1];
      if (base64) onImageSend(base64);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className={`${styles.box} glass-card`} id="onboarding-box">
      {/* Avatar & Welcome */}
      <div className={styles.welcome}>
        <div className={styles.avatar} aria-label="Maya AI Avatar">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
            <circle cx="12" cy="10" r="3"/>
            <path d="M7 20.662A5 5 0 0112 17a5 5 0 015 3.662"/>
          </svg>
          <span className={styles.avatarDot} />
        </div>
        <div className={styles.welcomeText}>
          <span className={styles.name}>Maya</span>
          <p className={styles.message}>{WELCOME}</p>
        </div>
      </div>

      {/* Input area */}
      <div className={styles.inputArea}>
        <textarea
          ref={inputRef}
          id="onboarding-input"
          className={styles.textarea}
          placeholder="Descreva sua ideia ou envie uma referência..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          aria-label="Campo de mensagem"
        />

        <div className={styles.actions}>
          {/* Upload imagem */}
          <button
            className="btn-icon"
            onClick={() => fileRef.current?.click()}
            title="Enviar imagem de referência"
            aria-label="Enviar imagem de referência"
            id="upload-image-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="3"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <path d="M21 15l-5-5L5 21"/>
            </svg>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className={styles.hiddenFile}
            onChange={handleFileChange}
            aria-hidden
          />

          {/* Enviar */}
          <button
            id="onboarding-send-btn"
            className={`btn btn-primary ${styles.sendBtn}`}
            onClick={handleSend}
            disabled={!text.trim()}
            aria-label="Enviar mensagem"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 2L11 13M22 2L15 22 11 13 2 9l20-7z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
