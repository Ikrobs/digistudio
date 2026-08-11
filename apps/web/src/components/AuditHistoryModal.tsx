import React from "react";
import styles from "./AuditHistoryModal.module.css";
import type { ChatMessage, LeadProfile } from "@estudio/shared";

interface AuditHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  profile: Partial<LeadProfile>;
}

export function AuditHistoryModal({
  isOpen,
  onClose,
  messages,
  profile,
}: AuditHistoryModalProps) {
  if (!isOpen) return null;

  const handleDownloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ profile, messages }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `estudio-digital-historico-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className={styles.overlay} onClick={onClose} id="audit-modal-overlay">
      <div className={`${styles.modal} glass-card`} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
            </svg>
            <h3>Card 0 · Histórico Auditável Completo</h3>
          </div>
          <button className="btn-icon" onClick={onClose} title="Fechar modal">
            ✕
          </button>
        </div>

        {/* Lead Summary Bar */}
        <div className={styles.leadSummary}>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Ideia</span>
            <span className={styles.val}>{profile.ideia ?? "Pendente"}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Estilo</span>
            <span className={styles.val}>{profile.estilo ?? "Pendente"}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Local</span>
            <span className={styles.val}>{profile.localCorpo ?? "Pendente"}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Tamanho</span>
            <span className={styles.val}>{profile.tamanho ?? "Pendente"}</span>
          </div>
        </div>

        {/* Message Feed History */}
        <div className={styles.feed}>
          {messages.length === 0 ? (
            <p className={styles.empty}>Nenhuma mensagem registrada na sessão ainda.</p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`${styles.msgBubble} ${m.role === "user" ? styles.userMsg : styles.aiMsg}`}
              >
                <div className={styles.msgMeta}>
                  <span>{m.role === "user" ? "👤 Cliente" : "🤖 Maya (IA)"}</span>
                  <span className={styles.time}>
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className={styles.msgBody}>{m.content}</p>
                {m.imageUrl && (
                  <img src={m.imageUrl} alt="Anexo" className={styles.msgImg} />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className={styles.footerActions}>
          <button className="btn btn-ghost" onClick={handleDownloadJson}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
            </svg>
            Baixar Transcrição (JSON)
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
