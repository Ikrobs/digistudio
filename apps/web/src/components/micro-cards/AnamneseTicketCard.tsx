import React, { useState, useRef } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface AnamneseTicketCardProps {
  profile: Partial<LeadProfile>;
}

export function AnamneseTicketCard({ profile }: AnamneseTicketCardProps) {
  const [is18, setIs18] = useState(true);
  const [noAllergies, setNoAllergies] = useState(true);
  const [noMedication, setNoMedication] = useState(true);
  const [lgpdAccepted, setLgpdAccepted] = useState(true);
  const [isSigned, setIsSigned] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setIsSigned(false);
  };

  const handleDraw = () => {
    setIsSigned(true);
  };

  const handleSendWhatsapp = () => {
    const text = `*NOVA FICHA QUALIFICADA - ESTÚDIO DIGITAL* 🎨\n\n` +
      `📌 *Ideia:* ${profile.ideia ?? "Não informada"}\n` +
      `🎨 *Estilo:* ${profile.estilo ?? "Não informado"}\n` +
      `📍 *Local:* ${profile.localCorpo ?? "Não informado"}\n` +
      `📏 *Tamanho:* ${profile.tamanho ?? "Não informado"}\n` +
      `💰 *Estimativa:* ${profile.faixaOrcamento ?? "A definir"}\n\n` +
      `✅ *Anamnese:* Assinada digitalmente (LGPD OK)\n` +
      `🚀 *Gostaria de agendar meu horário!*`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="anamnese-ticket-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 8</span>
          <h4>Anamnese & Final Ticket · Conexão com o Tatuador</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Responda ao checklist de saúde e assine na tela para gerar seu Ticket Futurista e enviar diretamente ao WhatsApp do tatuador.
      </p>

      {/* Checklist de Saúde */}
      <div className="flex flex-col gap-2">
        <label className="toggle-container checked">
          <input type="checkbox" checked={is18} onChange={(e) => setIs18(e.target.checked)} />
          <span>Declaro ser maior de 18 anos</span>
        </label>
        <label className="toggle-container checked">
          <input type="checkbox" checked={noAllergies} onChange={(e) => setNoAllergies(e.target.checked)} />
          <span>Sem histórico de alergias severas a tintas/pigmentos</span>
        </label>
        <label className="toggle-container checked">
          <input type="checkbox" checked={noMedication} onChange={(e) => setNoMedication(e.target.checked)} />
          <span>Não faço uso de medicamentos anticoagulantes</span>
        </label>
        <label className="toggle-container checked">
          <input type="checkbox" checked={lgpdAccepted} onChange={(e) => setLgpdAccepted(e.target.checked)} />
          <span>Concordo com os termos LGPD para registro da ficha</span>
        </label>
      </div>

      {/* Signature Canvas */}
      <div className="flex flex-col gap-2">
        <div className="justify-between flex items-center">
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Assinatura Digital:</span>
          {isSigned && (
            <button className="btn-ghost" style={{ fontSize: 11, padding: "2px 8px" }} onClick={handleClearSignature}>
              Limpar
            </button>
          )}
        </div>
        <canvas
          ref={canvasRef}
          width={300}
          height={80}
          style={{
            background: "var(--bg-surface)",
            border: "var(--glass-border)",
            borderRadius: "var(--r-md)",
            cursor: "crosshair",
            width: "100%",
          }}
          onMouseDown={handleDraw}
          onTouchStart={handleDraw}
        />
      </div>

      {/* Ticket WhatsApp Action */}
      <button
        className="btn btn-primary w-full"
        onClick={handleSendWhatsapp}
        style={{ padding: "14px", fontSize: 15 }}
        id="send-whatsapp-ticket-btn"
      >
        📱 Enviar Ficha Completa para o WhatsApp do Tatuador ➔
      </button>
    </div>
  );
}
