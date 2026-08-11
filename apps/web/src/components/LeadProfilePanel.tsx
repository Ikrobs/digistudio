import { useRef } from "react";
import styles from "./LeadProfilePanel.module.css";

export interface LeadProfileView {
  nome?: string | null;
  ideia?: string | null;
  localCorpo?: string | null;
  tamanho?: string | null;
  estilo?: string | null;
  faixaOrcamento?: string | null;
}

const FIELD_LABELS: { key: keyof LeadProfileView; label: string }[] = [
  { key: "nome", label: "Nome" },
  { key: "ideia", label: "Ideia" },
  { key: "localCorpo", label: "Local do Corpo" },
  { key: "tamanho", label: "Tamanho" },
  { key: "estilo", label: "Estilo" },
  { key: "faixaOrcamento", label: "Faixa de valor" },
];

interface LeadProfilePanelProps {
  profile: LeadProfileView;
  onPhotoCaptured?: (file: File) => void;
}

export default function LeadProfilePanel({ profile, onPhotoCaptured }: LeadProfilePanelProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeaderRow}>
        <h3 className={styles.title}>Ficha Sendo Preenchida</h3>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && onPhotoCaptured) onPhotoCaptured(file);
          }}
        />
      </div>

      <div className={styles.fieldGrid}>
        {FIELD_LABELS.map(({ key, label }) => {
          const value = profile[key];
          const filled = Boolean(value);
          const isLocal = key === "localCorpo";

          return (
            <div key={key} className={`${styles.field} ${filled ? styles.fieldFilled : styles.fieldEmpty}`}>
              <div className={styles.labelCol}>
                <span className={styles.fieldLabel}>{label}</span>
                {isLocal && (
                  <button
                    className={styles.cameraBtnInline}
                    onClick={() => cameraInputRef.current?.click()}
                    title="Tirar foto do local do corpo com a câmera"
                  >
                    📷 Tirar Foto do Local
                  </button>
                )}
              </div>
              <span className={`${styles.fieldValue} ${!filled ? styles.fieldValueEmpty : ""}`}>
                {value || "aguardando"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
