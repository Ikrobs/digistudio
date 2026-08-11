import React, { useState, useRef } from "react";
import { useChat } from "./hooks/useChat.ts";
import { HeroEntrance } from "./components/HeroEntrance.tsx";
import { OnboardingBox } from "./components/OnboardingBox.tsx";
import { SingleTurnHeader } from "./components/SingleTurnHeader.tsx";
import { EphemeralFooter } from "./components/EphemeralFooter.tsx";
import { AuditHistoryModal } from "./components/AuditHistoryModal.tsx";
import { MicroCardStage } from "./components/micro-cards/MicroCardStage.tsx";
import type { MicroCardType } from "@estudio/shared";

export default function App() {
  const {
    messages,
    isThinking,
    isTyping,
    activeCard,
    phase,
    profile,
    score,
    sendMessage,
    sendImage,
    updateProfileFromCard,
    clearSession,
  } = useChat();

  const [overrideCard, setOverrideCard] = useState<MicroCardType | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const chatSectionRef = useRef<HTMLDivElement>(null);

  const currentCard = overrideCard ?? activeCard;
  const lastAssistantMsg = messages.filter((m) => m.role === "assistant").at(-1);

  const handleScrollToChat = () => {
    chatSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectCard = (card: MicroCardType) => {
    setOverrideCard(card);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Ambient Orbs Background */}
      <div className="ambient-bg" aria-hidden>
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
      </div>

      {/* 🏙️ ATO 1: Hero Entrance (Fachada Virtual do Ateliê) */}
      <HeroEntrance onScrollToChat={handleScrollToChat} />

      {/* 💬 ATO 2 & 3: Chat Workspace & Micro-Cards Stage */}
      <section
        ref={chatSectionRef}
        id="chat-workspace-section"
        style={{
          minHeight: "100dvh",
          scrollSnapAlign: "start",
          padding: "24px 16px 100px 16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        {/* Onboarding Box (Exibido antes da 1ª mensagem) */}
        {phase === "onboarding" && (
          <div className="w-full flex justify-center items-center" style={{ minHeight: "70vh" }}>
            <OnboardingBox
              onSend={sendMessage}
              onImageSend={sendImage}
              isActive={false}
            />
          </div>
        )}

        {/* Interface Dividida (Header + Palco + Rodapé) pós-onboarding */}
        {phase !== "onboarding" && (
          <>
            {/* 🤖 Cabeçalho de Turno Único da IA (Maya) */}
            <SingleTurnHeader
              lastAssistantMessage={lastAssistantMsg}
              isThinking={isThinking}
              isTyping={isTyping}
              score={score}
              profile={profile}
              onOpenAuditHistory={() => setIsAuditModalOpen(true)}
              onResetSession={clearSession}
            />

            {/* 🎴 Palco Central dos Micro-Cards Minimalistas */}
            <MicroCardStage
              activeCard={currentCard}
              profile={profile}
              onUpdateProfile={updateProfileFromCard}
              onSelectCard={handleSelectCard}
            />

            {/* ⌨️ Rodapé Flutuante Efêmero */}
            <EphemeralFooter
              onSend={sendMessage}
              onImageSend={sendImage}
              isDisabled={isThinking}
            />
          </>
        )}
      </section>

      {/* 📄 Card 0: Modal Auditável do Histórico Completo */}
      <AuditHistoryModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        messages={messages}
        profile={profile}
      />
    </div>
  );
}
