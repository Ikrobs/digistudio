import React, { useState } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface DimensionRulerCardProps {
  profile: Partial<LeadProfile>;
  onUpdate: (update: Partial<LeadProfile>) => void;
}

export function DimensionRulerCard({ profile, onUpdate }: DimensionRulerCardProps) {
  const [cm, setCm] = useState(parseInt(profile.tamanho?.replace(/\D/g, "") ?? "15") || 15);

  const getScaleComparison = (val: number) => {
    if (val <= 7) return "🪙 Tamanho de uma moeda / chaveiro";
    if (val <= 14) return "✋ Tamanho aproximado de uma mão fechada";
    if (val <= 25) return "📖 Tamanho aproximado de um livro de bolso";
    return "⚡ Fechamento parcial ou total da região";
  };

  const handleChange = (newVal: number) => {
    setCm(newVal);
    onUpdate({ tamanho: `${newVal} cm` });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="dimension-ruler-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 6</span>
          <h4>Dimension & Scale Ruler · Dimensões em Centímetros</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Ajuste a régua digital para definir o tamanho da arte no seu corpo.
      </p>

      <div className={styles.rulerValue}>
        {cm} cm
      </div>

      <input
        type="range"
        min="5"
        max="40"
        step="1"
        value={cm}
        onChange={(e) => handleChange(parseInt(e.target.value))}
      />

      <div className={styles.rulerScale}>
        <span>5 cm</span>
        <span>20 cm</span>
        <span>40 cm+</span>
      </div>

      <div className={styles.existingTattooNotice}>
        <span className="text-cyan">📏 Escala Comparativa Real:</span>
        <span>{getScaleComparison(cm)}</span>
      </div>
    </div>
  );
}
