import React from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface AiConceptCardProps {
  profile: Partial<LeadProfile>;
  onUpdate: (update: Partial<LeadProfile>) => void;
}

export function AiConceptCard({ profile, onUpdate }: AiConceptCardProps) {
  const concepts = [
    { title: "Proposta #1: Fase Lunar Botânica", estilo: "Fine Line", desc: "Elementos de astronomia integrados a flores silvestres em traço delicado." },
    { title: "Proposta #2: Lobo Guardião Geométrico", estilo: "Micro-realismo", desc: "Sombreamento foto-realista com linhas geométricas minimalistas." },
    { title: "Proposta #3: Rosa dos Ventos Blackwork", estilo: "Blackwork", desc: "Alto contraste preto com detalhes de navegação retrô." },
  ];

  const handleSelect = (c: typeof concepts[0]) => {
    onUpdate({ ideia: c.title, estilo: c.estilo });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="ai-concept-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 3</span>
          <h4>AI Concept Generator · Rascunhos Exclusivos</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Sintetizamos suas preferências em 3 propostas de conceito exclusivas. Escolha a sua favorita:
      </p>

      <div className={styles.vibeGrid}>
        {concepts.map((c, i) => (
          <div
            key={i}
            className={styles.vibeOption}
            onClick={() => handleSelect(c)}
          >
            <span className={styles.vibeTitle}>{c.title}</span>
            <span className={styles.vibeDesc}>{c.desc}</span>
            <span className="chip chip-outline" style={{ marginTop: 6, width: "fit-content" }}>
              {c.estilo}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
