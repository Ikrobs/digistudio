import React, { useEffect, useRef } from "react";
import styles from "./HeroEntrance.module.css";

interface HeroEntranceProps {
  onScrollToChat: () => void;
}

export function HeroEntrance({ onScrollToChat }: HeroEntranceProps) {
  const particles = Array.from({ length: 20 });

  return (
    <section className={styles.hero}>
      {/* Ambient particles */}
      <div className={styles.particles} aria-hidden>
        {particles.map((_, i) => (
          <span key={i} className={styles.particle} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>

      {/* Subtle horizontal line grid */}
      <div className={styles.grid} aria-hidden />

      <div className={styles.content}>
        {/* Status badge */}
        <div className={styles.badge}>
          <span className="status-dot" />
          <span className="text-secondary" style={{ fontSize: 13 }}>Ateliê Aberto · Maya Online</span>
        </div>

        {/* Logo / Brand */}
        <div className={styles.brand}>
          <h1 className={styles.brandName}>
            Estúdio<span className="text-cyan">.</span>Digital
          </h1>
          <p className={styles.tagline}>Arte que faz sentido.</p>
        </div>

        {/* Description */}
        <p className={styles.description}>
          Sua consultoria personalizada de tatuagem com inteligência artificial.<br />
          Descubra seu estilo, visualize na pele e receba seu orçamento.
        </p>

        {/* CTA */}
        <button
          id="hero-start-btn"
          className={`btn btn-primary ${styles.cta}`}
          onClick={onScrollToChat}
          aria-label="Iniciar consultoria com IA"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          Iniciar Consultoria com IA
        </button>

        {/* Scroll indicator */}
        <div className={styles.scrollHint} aria-hidden>
          <span>Role para continuar</span>
          <div className={styles.scrollArrow}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12l7 7 7-7"/>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
