import React, { useState } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface VisualPortfolioCardProps {
  onUpdate: (update: Partial<LeadProfile>) => void;
}

const ITEMS = [
  { id: "1", title: "Leão Realista P&B", estilo: "Realismo P&B", img: "https://images.unsplash.com/photo-1562962230-16e4623d36e6?w=400&q=80" },
  { id: "2", title: "Floral Fine Line", estilo: "Fine Line", img: "https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?w=400&q=80" },
  { id: "3", title: "Bússola Blackwork", estilo: "Blackwork", img: "https://images.unsplash.com/photo-1611501275019-9b5cda994e8d?w=400&q=80" },
];

export function VisualPortfolioCard({ onUpdate }: VisualPortfolioCardProps) {
  const [likes, setLikes] = useState<string[]>([]);

  const handleLike = (item: typeof ITEMS[0]) => {
    setLikes((prev) => [...prev, item.id]);
    onUpdate({ estilo: item.estilo, ideia: item.title });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="visual-portfolio-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 2</span>
          <h4>Visual Portfolio Match · Tinder Moodboard</h4>
        </div>
      </div>

      <p className={styles.cardSub}>
        Avalie as obras do acervo do ateliê. Clique em ❤️ nas que chamarem sua atenção para calibrarmos seu gosto.
      </p>

      <div className={styles.portfolioGrid}>
        {ITEMS.map((item) => {
          const isLiked = likes.includes(item.id);
          return (
            <div key={item.id} className={styles.portfolioCard}>
              <img src={item.img} alt={item.title} className={styles.portfolioImg} />
              <div className={styles.portfolioActions}>
                <button
                  className={`btn-icon ${isLiked ? styles.liked : ""}`}
                  onClick={() => handleLike(item)}
                  title="Gostei dessa referência"
                >
                  {isLiked ? "❤️" : "🤍"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
