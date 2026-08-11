import React from "react";
import type { MicroCardType, LeadProfile } from "@estudio/shared";
import { VibeQuizCard } from "./VibeQuizCard.tsx";
import { VisualPortfolioCard } from "./VisualPortfolioCard.tsx";
import { AiConceptCard } from "./AiConceptCard.tsx";
import { BodyAnatomyCard } from "./BodyAnatomyCard.tsx";
import { PlacementStudioCard } from "./PlacementStudioCard.tsx";
import { DimensionRulerCard } from "./DimensionRulerCard.tsx";
import { EstimateQuoteCard } from "./EstimateQuoteCard.tsx";
import { AnamneseTicketCard } from "./AnamneseTicketCard.tsx";

interface MicroCardStageProps {
  activeCard: MicroCardType;
  profile: Partial<LeadProfile>;
  onUpdateProfile: (update: Partial<LeadProfile>) => void;
  onSelectCard: (card: MicroCardType) => void;
}

export function MicroCardStage({
  activeCard,
  profile,
  onUpdateProfile,
  onSelectCard,
}: MicroCardStageProps) {
  return (
    <main className="w-full flex-col flex items-center justify-center relative" id="micro-card-stage">
      {/* Navigation Pills Bar (Quick Switcher) */}
      <div
        className="flex gap-2 justify-center overflow-hidden"
        style={{ marginBottom: 16, flexWrap: "wrap", maxWidth: 680 }}
      >
        <button
          className={`chip ${activeCard === "vibe_quiz" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("vibe_quiz")}
        >
          🔮 Quiz Vibe
        </button>
        <button
          className={`chip ${activeCard === "visual_portfolio" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("visual_portfolio")}
        >
          🖼️ Moodboard
        </button>
        <button
          className={`chip ${activeCard === "ai_concept" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("ai_concept")}
        >
          ✨ Conceito IA
        </button>
        <button
          className={`chip ${activeCard === "body_anatomy" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("body_anatomy")}
        >
          📍 Local
        </button>
        <button
          className={`chip ${activeCard === "placement_studio" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("placement_studio")}
        >
          📐 Decalque Pele
        </button>
        <button
          className={`chip ${activeCard === "dimension_ruler" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("dimension_ruler")}
        >
          📏 Régua cm
        </button>
        <button
          className={`chip ${activeCard === "estimate_quote" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("estimate_quote")}
        >
          💰 Orçamento
        </button>
        <button
          className={`chip ${activeCard === "anamnese_ticket" ? "active" : "chip-outline"}`}
          onClick={() => onSelectCard("anamnese_ticket")}
        >
          🎟️ Ticket WhatsApp
        </button>
      </div>

      {/* Render Active Micro-Card */}
      {activeCard === "vibe_quiz" && (
        <VibeQuizCard onUpdate={onUpdateProfile} />
      )}

      {activeCard === "visual_portfolio" && (
        <VisualPortfolioCard onUpdate={onUpdateProfile} />
      )}

      {activeCard === "ai_concept" && (
        <AiConceptCard profile={profile} onUpdate={onUpdateProfile} />
      )}

      {activeCard === "body_anatomy" && (
        <BodyAnatomyCard profile={profile} onUpdate={onUpdateProfile} />
      )}

      {activeCard === "placement_studio" && (
        <PlacementStudioCard profile={profile} onUpdate={onUpdateProfile} />
      )}

      {activeCard === "dimension_ruler" && (
        <DimensionRulerCard profile={profile} onUpdate={onUpdateProfile} />
      )}

      {activeCard === "estimate_quote" && (
        <EstimateQuoteCard profile={profile} onUpdate={onUpdateProfile} />
      )}

      {activeCard === "anamnese_ticket" && (
        <AnamneseTicketCard profile={profile} />
      )}

      {activeCard === "none" && (
        <div
          className="glass-card flex-col flex items-center justify-center text-center p-8 gap-3"
          style={{ width: "100%", maxWidth: 540, minHeight: 220 }}
        >
          <div style={{ fontSize: 32 }}>🔮</div>
          <h4 style={{ fontSize: 16 }}>Pronto para Iniciar sua Consultoria</h4>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 360 }}>
            Envie uma mensagem ou foto no rodapé abaixo. A assistente Maya ativará a ferramenta ideal no momento exato!
          </p>
        </div>
      )}
    </main>
  );
}
