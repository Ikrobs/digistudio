import React from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface EstimateQuoteCardProps {
  profile: Partial<LeadProfile>;
  onUpdate: (update: Partial<LeadProfile>) => void;
}

export function EstimateQuoteCard({ profile, onUpdate }: EstimateQuoteCardProps) {
  const cm = parseInt(profile.tamanho?.replace(/\D/g, "") ?? "15") || 15;
  const minVal = Math.round((cm * 50) / 50) * 50;
  const maxVal = Math.round((cm * 75) / 50) * 50;
  const faixaText = `R$ ${minVal.toLocaleString("pt-BR")} — R$ ${maxVal.toLocaleString("pt-BR")}`;

  const handleConfirm = () => {
    onUpdate({ faixaOrcamento: faixaText, score: 85 });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="estimate-quote-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 7</span>
          <h4>Instant Estimate & Value · Orçamento Estimado</h4>
        </div>
      </div>

      <div className={styles.quoteGauge}>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Estimativa Personalizada</span>
        <div className={styles.quoteAmount}>{faixaText}</div>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          Em até 10x de R$ {Math.round(maxVal / 10)},00 no cartão ou com 5% de desconto no Pix.
        </span>
      </div>

      <div className={styles.existingTattooNotice}>
        <span className="text-cyan">✨ O que está incluso na sua sessão:</span>
        <span>✅ Arte Exclusiva Desenhada pelo Tatuador</span>
        <span>✅ Materiais 100% Descartáveis e Estéreis</span>
        <span>✅ Kit de Cuidados Pós-Tattoo & Pomada Cicatrizante</span>
        <span>✅ Garantia de Retoque Grátis (até 60 dias)</span>
      </div>

      <button className="btn btn-primary w-full" onClick={handleConfirm}>
        Aceitar Orçamento e Prosseguir para Agendamento ➔
      </button>
    </div>
  );
}
