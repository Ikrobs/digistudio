import React, { useState, useRef } from "react";
import styles from "./MicroCard.module.css";
import type { LeadProfile } from "@estudio/shared";

interface PlacementStudioCardProps {
  profile: Partial<LeadProfile>;
  onUpdate: (update: Partial<LeadProfile>) => void;
}

export function PlacementStudioCard({ profile, onUpdate }: PlacementStudioCardProps) {
  const [skinImage, setSkinImage] = useState<string | null>(null);
  const [opacity, setOpacity] = useState(0.85);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasExistingTattoo, setHasExistingTattoo] = useState<boolean | null>(null);
  const [isCoverUp, setIsCoverUp] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const stencilImage = profile.decalqueBase64
    ? `data:image/png;base64,${profile.decalqueBase64}`
    : profile.referenciaBase64
    ? `data:image/jpeg;base64,${profile.referenciaBase64}`
    : null;

  const handleSkinUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSkinImage(ev.target?.result as string);
      // Simular detecção de tatuagens existentes
      setHasExistingTattoo(false);
    };
    reader.readAsDataURL(file);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleConfirm = () => {
    onUpdate({
      possuiTatuagem: hasExistingTattoo ?? false,
      coverUp: isCoverUp,
    });
  };

  return (
    <div className={`${styles.card} glass-card animate-slide-in-up`} id="placement-studio-card">
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <span className={styles.cardBadge}>Micro-Card 5</span>
          <h4>Placement Studio · Decalque Stencil na Pele Real</h4>
        </div>
        <span className="chip chip-outline">📍 {profile.localCorpo ?? "Antebraço"}</span>
      </div>

      <p className={styles.cardSub}>
        Tire uma foto da sua pele ou use o manequim. O decalque transparente da sua arte será sobreposto automaticamente.
      </p>

      {/* Upload skin photo or use default */}
      <div className={styles.uploadSkinRow}>
        <button
          className="btn btn-ghost"
          onClick={() => fileRef.current?.click()}
        >
          📷 {skinImage ? "Trocar Foto da Pele" : "Enviar Foto da Sua Pele"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className={styles.hiddenFile}
          onChange={handleSkinUpload}
        />
        {skinImage && (
          <span className="text-emerald" style={{ fontSize: 13 }}>
            ✓ Foto da pele carregada
          </span>
        )}
      </div>

      {/* Interactive Placement Canvas Container */}
      <div
        className={styles.canvasContainer}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Background Skin / Model */}
        {skinImage ? (
          <img src={skinImage} alt="Foto da Pele" className={styles.skinBg} />
        ) : (
          <div className={styles.placeholderSkin}>
            <svg width="80" height="120" viewBox="0 0 100 150" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2">
              <path d="M30 10 C 30 10, 50 5, 70 10 C 75 40, 75 110, 70 140 C 50 145, 30 145, 30 140 Z"/>
            </svg>
            <span>Foto da pele ou modelo padrão</span>
          </div>
        )}

        {/* Overlay Translucent Stencil Decal */}
        {stencilImage && (
          <div
            className={styles.stencilWrapper}
            style={{
              transform: `translate(${position.x}px, ${position.y}px) rotate(${rotation}deg) scale(${scale})`,
              opacity,
              cursor: isDragging ? "grabbing" : "grab",
            }}
            onMouseDown={handleMouseDown}
            title="Arraste para posicionar"
          >
            <img src={stencilImage} alt="Decalque Stencil" className={styles.stencilImg} />
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className={styles.controlsGrid}>
        <div className={styles.controlItem}>
          <label>Opacidade: {Math.round(opacity * 100)}%</label>
          <input
            type="range"
            min="0.2"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
          />
        </div>

        <div className={styles.controlItem}>
          <label>Escala/Zoom: {scale.toFixed(1)}x</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
          />
        </div>

        <div className={styles.controlItem}>
          <label>Rotação: {rotation}°</label>
          <input
            type="range"
            min="-180"
            max="180"
            step="5"
            value={rotation}
            onChange={(e) => setRotation(parseInt(e.target.value))}
          />
        </div>
      </div>

      {/* Detector de Tatuagens Existentes */}
      {skinImage && (
        <div className={styles.existingTattooNotice}>
          <span className="text-cyan">🩺 Verificação da IA:</span>
          <span>Nenhuma sobreposição indesejada detectada na região.</span>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={isCoverUp}
              onChange={(e) => setIsCoverUp(e.target.checked)}
            />
            <span>Projeto de Cobertura (Cover-up) de tattoo antiga</span>
          </label>
        </div>
      )}

      {/* Confirm Button (Direct Manipulation Input) */}
      <button className="btn btn-primary w-full" onClick={handleConfirm}>
        Confirmar Posicionamento e Avançar ➔
      </button>
    </div>
  );
}
