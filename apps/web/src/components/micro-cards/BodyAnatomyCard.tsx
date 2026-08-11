import React, { useState } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface BodyAnatomyCardProps {
  profile: Partial<LeadProfile>;
  onUpdate: (update: Partial<LeadProfile>) => void;
}

const REGIONS = [
  { id: "Antebraço Interno", name: "Antebraço Interno", dor: "2/5 🔥 (Suave)", h: "2h a 4h" },
  { id: "Ombro / Bíceps", name: "Ombro / Bíceps", dor: "2/5 🔥 (Tranquilo)", h: "3h a 5h" },
  { id: "Panturrilha", name: "Panturrilha", dor: "3/5 🔥 (Moderada)", h: "2h a 4h" },
  { id: "Costela / Flanco", name: "Costela", dor: "5/5 🔥 (Intensa)", h: "3h a 6h" },
  { id: "Costas Inteira", name: "Costas", dor: "3/5 🔥 (Moderada)", h: "6h a 12h" },
  { id: "Tornozelo", name: "Tornozelo", dor: "4/5 🔥 (Sensível)", h: "1h a 3h" },
];

export function BodyAnatomyCard({ profile, onUpdate }: BodyAnatomyCardProps) {
  const [selected, setSelected] = useState<string | null>(profile.localCorpo ?? null);

  const handleSelect = (r: typeof REGIONS[0]) => {
    setSelected(r.id);
    onUpdate({ localCorpo: r.name });
  };

  const activeRegion = REGIONS.find((r) => r.id === selected);

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="body-anatomy-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 4</span>
          <h4>Body Anatomy Selector · Escolha do Local</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Clique na região corporal onde deseja tatuar para calcularmos o indicador de dor e a escala anatômica.
      </p>

      <div className={styles.anatomyGrid}>
        {REGIONS.map((r) => (
          <div
            key={r.id}
            className={`${styles.anatomyChip} ${selected === r.id ? styles.selected : ""}`}
            onClick={() => handleSelect(r)}
          >
            {r.name}
          </div>
        ))}
      </div>

      {activeRegion && (
        <div className={styles.existingTattooNotice}>
          <span className="text-cyan">📊 Análise Anatômica:</span>
          <span>Nível de Desconforto/Dor: <strong>{activeRegion.dor}</strong></span>
          <span>Estimativa de Cadeira: <strong>{activeRegion.h}</strong></span>
        </div>
      )}
    </div>
  );
}
