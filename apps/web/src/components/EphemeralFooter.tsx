import React, { useState, useRef } from "react";
import styles from "./EphemeralFooter.module.css";

interface EphemeralFooterProps {
  onSend: (text: string) => void;
  onImageSend: (base64: string) => void;
  isDisabled: boolean;
}

export function EphemeralFooter({ onSend, onImageSend, isDisabled }: EphemeralFooterProps) {
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (!text.trim() || isDisabled) return;
    onSend(text.trim());
    setText(""); // Limpeza instantânea (Turn-based ephemeral input)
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

  const toggleVoiceRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      onSend("🎙️ [Áudio de voz enviado: Gostaria de uma tatuagem realista no antebraço]");
    } else {
      setIsRecording(true);
    }
  };

  return (
    <footer className={`${styles.footerContainer}`} id="ephemeral-footer">
      <div className={`${styles.footerBox} glass-card`}>
        {/* Attachment button */}
        <button
          className="btn-icon"
          onClick={() => fileRef.current?.click()}
          title="Anexar imagem de referência"
          disabled={isDisabled}
          id="footer-attach-btn"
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
        />

        {/* Text Input */}
        <input
          type="text"
          className={styles.input}
          placeholder={isRecording ? "🔴 Gravando áudio..." : "Envie sua mensagem ou ideia..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          disabled={isDisabled || isRecording}
          id="footer-input"
        />

        {/* Voice recording button */}
        <button
          className={`btn-icon ${isRecording ? styles.recording : ""}`}
          onClick={toggleVoiceRecording}
          title={isRecording ? "Parar e enviar áudio" : "Enviar mensagem de voz"}
          disabled={isDisabled}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
            <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/>
          </svg>
        </button>

        {/* Send Button */}
        <button
          className={`btn btn-primary ${styles.sendBtn}`}
          onClick={handleSend}
          disabled={!text.trim() || isDisabled}
          id="footer-send-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 2L11 13M22 2L15 22 11 13 2 9l20-7z"/>
          </svg>
        </button>
      </div>
    </footer>
  );
}
