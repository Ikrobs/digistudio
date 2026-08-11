import React, { useState } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface VibeQuizCardProps {
  onUpdate: (update: Partial<LeadProfile>) => void;
}

const VIBES = [
  { id: "delicada", title: "Delicada & Minimalista", desc: "Linhas finas, traços limpos e elegância discreta", estilo: "Fine Line" },
  { id: "marcante", title: "Marcante & Blackwork", desc: "Preto pesado, contraste forte e presença marcante", estilo: "Blackwork" },
  { id: "realismo", title: "Realismo & Sombreamento", desc: "Detalhamento fotográfico em preto e cinza", estilo: "Realismo P&B" },
  { id: "homenagem", title: "Homenagem & Significado", desc: "Símbolo pessoal, data especial ou homenagem", estilo: "Escrita / Símbolo" },
];

export function VibeQuizCard({ onUpdate }: VibeQuizCardProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (vibe: typeof VIBES[0]) => {
    setSelected(vibe.id);
    onUpdate({ estilo: vibe.estilo, tipo: "orcamento" });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="vibe-quiz-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 1</span>
          <h4>Quiz de Vibe & Estilo</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Não sabe por onde começar? Escolha a vibe que mais combina com você para recomendarmos o estilo ideal.
      </p>

      <div className={styles.vibeGrid}>
        {VIBES.map((v) => (
          <div
            key={v.id}
            className={`${styles.vibeOption} ${selected === v.id ? styles.selected : ""}`}
            onClick={() => handleSelect(v)}
          >
            <span className={styles.vibeTitle}>{v.title}</span>
            <span className={styles.vibeDesc}>{v.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
