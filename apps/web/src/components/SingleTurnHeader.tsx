import React from "react";
import styles from "./SingleTurnHeader.module.css";
import type { ChatMessage, LeadProfile } from "@estudio/shared";

interface SingleTurnHeaderProps {
  lastAssistantMessage?: ChatMessage;
  isThinking: boolean;
  isTyping: boolean;
  score: number;
  profile: Partial<LeadProfile>;
  onOpenAuditHistory: () => void;
  onResetSession: () => void;
}

export function SingleTurnHeader({
  lastAssistantMessage,
  isThinking,
  isTyping,
  score,
  profile,
  onOpenAuditHistory,
  onResetSession,
}: SingleTurnHeaderProps) {
  return (
    <header className={`${styles.header} glass-card`} id="single-turn-header">
      <div className={styles.topRow}>
        {/* Agent Info */}
        <div className={styles.agentInfo}>
          <div className={styles.avatar}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
              <circle cx="12" cy="10" r="3"/>
              <path d="M7 20.662A5 5 0 0112 17a5 5 0 015 3.662"/>
            </svg>
            <span className={styles.activeDot} />
          </div>
          <div className={styles.details}>
            <div className={styles.nameRow}>
              <span className={styles.name}>Maya</span>
              <span className={styles.badge}>IA Consultora</span>
            </div>

            {/* Reaction Status Indicator */}
            <div className={styles.statusRow}>
              {isThinking ? (
                <span className={`${styles.statusText} text-cyan`}>
                  <span className="typing-indicator">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </span>
                  💭 Analisando contexto...
                </span>
              ) : isTyping ? (
                <span className={`${styles.statusText} text-violet`}>
                  ✍️ Formulando resposta...
                </span>
              ) : (
                <span className={styles.statusText}>
                  <span className="status-dot" /> Ateliê Aberto · Conectado
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Lead Progress & Actions */}
        <div className={styles.actionsGroup}>
          <div className={styles.scoreContainer} title="Progresso da qualificação da ficha">
            <div className={styles.scoreLabel}>
              <span>Qualificação</span>
              <span className="text-cyan">{score}%</span>
            </div>
            <div className="score-bar-track">
              <div className="score-bar-fill" style={{ width: `${score}%` }} />
            </div>
          </div>

          <button
            className="btn-icon"
            onClick={onOpenAuditHistory}
            title="Ver Histórico Completo de Conversa (Card 0)"
            aria-label="Abrir Histórico Auditável"
            id="open-audit-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
            </svg>
          </button>

          <button
            className="btn-icon"
            onClick={onResetSession}
            title="Nova Consulta / Reiniciar"
            aria-label="Reiniciar Atendimento"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6M1 20v-6h6"/>
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Active Turn Speech Box (Single Turn Display) */}
      <div className={styles.turnSpeechBox}>
        {isThinking ? (
          <p className={styles.turnPlaceholder}>Maya está analisando seus requisitos...</p>
        ) : lastAssistantMessage ? (
          <p className={styles.turnContent}>{lastAssistantMessage.content}</p>
        ) : (
          <p className={styles.turnPlaceholder}>Aguardando sua mensagem para iniciar...</p>
        )}
      </div>

      {/* Active Slots Summary Bar */}
      {(profile.estilo || profile.localCorpo || profile.tamanho || profile.faixaOrcamento) && (
        <div className={styles.slotsRow}>
          {profile.estilo && <span className="chip chip-outline">🎨 {profile.estilo}</span>}
          {profile.localCorpo && <span className="chip chip-outline">📍 {profile.localCorpo}</span>}
          {profile.tamanho && <span className="chip chip-outline">📏 {profile.tamanho}</span>}
          {profile.faixaOrcamento && <span className="chip chip-outline">💰 {profile.faixaOrcamento}</span>}
        </div>
      )}
    </header>
  );
}
