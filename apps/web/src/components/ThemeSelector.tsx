import { useState, useEffect, useRef } from "react";
import styles from "./ThemeSelector.module.css";

export interface ThemeModel {
  id: string;
  name: string;
  desc: string;
  bg: string;
  accent: string;
  tips: string[];
}

export const THEME_MODELS: ThemeModel[] = [
  {
    id: "ink",
    name: "Cyber Lime (Bento Dark)",
    desc: "Moderno escuro com destaques Verde Lima",
    bg: "#080808",
    accent: "#D4FF00",
    tips: [
      "Layout em Grade Bento (Bento Grid): Divisão em compartimentos organizados e modulares.",
      "Alto contraste escuro (#080808) com acento retrô-futurista Verde Lima (#D4FF00).",
      "Ideal para dashboards executivos, painéis de IA e gestão em tempo real.",
      "Transição fluida com tipografia monoespaçada em métricas cruciais."
    ]
  },
  {
    id: "gold",
    name: "Gold Luxury",
    desc: "Estúdio premium com acentos Dourados",
    bg: "#0a0907",
    accent: "#EAB308",
    tips: [
      "Aparência VIP & High-End: Tons de preto fosco com detalhes em dourado refinado.",
      "Excelente para estúdios VIP, tratamento estético de alto padrão e clínicas exclusivas.",
      "Foco em elegância, bordas sutis e cartões com sombras suaves."
    ]
  },
  {
    id: "cyber",
    name: "Cyberpunk Neon",
    desc: "Futurista com Ciano e Roxo elétrico",
    bg: "#080812",
    accent: "#00F0FF",
    tips: [
      "Estilo Neon Vibrante: Ciano elétrico e luzes fluorescentes sobre fundo azul escuro.",
      "Desenvolvido para marcas inovadoras, tecnologia de ponta e estúdios modernos.",
      "Destaque em botões interativos e alertas em tempo real."
    ]
  },
  {
    id: "emerald",
    name: "Emerald Obsidian",
    desc: "Escuro refinado com Verde Esmeralda",
    bg: "#05120e",
    accent: "#10B981",
    tips: [
      "Visual Esmeralda Orgânico: Tons profundos de esmeralda com toques menta.",
      "Perfeito para saúde, bem-estar, procedimentos estéticos biológicos e harmonia.",
      "Gera sensação de calma, segurança e tecnologia limpa."
    ]
  },
  {
    id: "monokai",
    name: "Slate Minimal",
    desc: "Grafite técnico com Laranja Vibrante",
    bg: "#121215",
    accent: "#F97316",
    tips: [
      "Estilo IDE / Técnico Minimalista: Grafite escuro com contrastes Laranja Vivo.",
      "Inspirado em ferramentas de alta performance e ambientes para desenvolvedores.",
      "Máxima nitidez para leitura rápida de cadastros e históricos."
    ]
  },
  {
    id: "light",
    name: "Paper Light",
    desc: "Tema claro editorial quente e limpo",
    bg: "#F5F3EF",
    accent: "#D97706",
    tips: [
      "Editorial Clean & Warm: Fundo em papel suave não-cansativo com detalhes âmbar.",
      "Recomendado para uso diurno prolongado e leitura detalhada de fichas e históricos.",
      "Bordas marcadas com alta legibilidade e contraste WCAG AA."
    ]
  },
];

export default function ThemeSelector() {
  const [currentTheme, setCurrentTheme] = useState<string>(() => {
    return localStorage.getItem("estudio_digital_theme") || "ink";
  });
  const [isOpen, setIsOpen] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem("estudio_digital_theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeModel = THEME_MODELS.find((t) => t.id === currentTheme) || THEME_MODELS[0];

  return (
    <div className={styles.themeSelectorContainer} ref={containerRef}>
      <button
        className={styles.themeBtn}
        onClick={() => setIsOpen((prev) => !prev)}
        title="Escolher modelo de layout e cores da aplicação"
      >
        <span className={styles.themeDot} style={{ background: activeModel.accent, boxShadow: `0 0 8px ${activeModel.accent}` }} />
        <span>TEMA: {activeModel.name.split(" ")[0]}</span>
        <span style={{ fontSize: "10px", opacity: 0.7 }}>▼</span>
      </button>

      {isOpen && (
        <div className={styles.dropdownModal}>
          <div className={styles.headerRow}>
            <div className={styles.modalTitle}>MODELOS DE LAYOUT E CORES</div>
            <button
              className={styles.tipsToggleBtn}
              onClick={() => setShowTips((prev) => !prev)}
            >
              {showTips ? "✖ Voltar" : "💡 Dicas de Estilo"}
            </button>
          </div>

          {!showTips ? (
            THEME_MODELS.map((model) => {
              const isActive = model.id === currentTheme;
              return (
                <button
                  key={model.id}
                  className={`${styles.themeOption} ${isActive ? styles.themeOptionActive : ""}`}
                  onClick={() => {
                    setCurrentTheme(model.id);
                    setIsOpen(false);
                  }}
                >
                  <div className={styles.themeOptionInfo}>
                    <span className={styles.themeName}>{model.name}</span>
                    <span className={styles.themeDesc}>{model.desc}</span>
                  </div>
                  <div className={styles.colorSwatches}>
                    <span className={styles.swatch} style={{ background: model.bg }} />
                    <span className={styles.swatch} style={{ background: model.accent }} />
                  </div>
                </button>
              );
            })
          ) : (
            <div className={styles.tipsContainer}>
              <div className={styles.activeTipsTitle}>
                <span>💡 Guias & Dicas:</span>{" "}
                <strong style={{ color: activeModel.accent }}>{activeModel.name}</strong>
              </div>
              <ul className={styles.tipsList}>
                {activeModel.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
              <div className={styles.bentoNote}>
                <strong>O que é o Estilo Bento Grid?</strong>
                <p>
                  Inspirado na marmita japonesa dividida em compartimentos, o layout Bento organiza
                  informações em cartões independentes, modulares e visualmente limpos sem poluição.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
