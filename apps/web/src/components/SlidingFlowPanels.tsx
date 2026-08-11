import { useState, useEffect, useRef } from "react";
import ChatWidget, { type ChatMessage } from "./ChatWidget";
import LeadProfilePanel, { type LeadProfileView } from "./LeadProfilePanel";
import FichaCompleta from "./FichaCompleta";
import PlacementTool from "./PlacementTool";
import LeadCard from "./LeadCard";
import styles from "./SlidingFlowPanels.module.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

function getSessionPhone(): string {
  const key = "estudio_digital_session_phone";
  let phone = localStorage.getItem(key);
  if (!phone) {
    phone = "web-" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(key, phone);
  }
  return phone;
}

function fileToBase64(file: File): Promise<{ base64: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve({ base64, mediaType: file.type });
    };
    reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
    reader.readAsDataURL(file);
  });
}

export function splitTextIntoBubbles(text: string): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n+/)
    .map((bloco: string) => bloco.trim())
    .filter((bloco: string) => bloco.length > 0);
}

interface Lead {
  id: string;
  tipo: string;
  status: string;
  ideia?: string;
  localCorpo?: string;
  tamanho?: string;
  estilo?: string;
  faixaOrcamento?: string;
  prioridade: string;
  criadoEm: string;
  contact?: { nome?: string; telefone?: string };
}

interface SlidingFlowPanelsProps {
  profile: LeadProfileView;
  leadId?: string;
  latestIaMessage?: string | string[];
  onProfileUpdate: (p: LeadProfileView) => void;
  onLeadIdUpdate: (id: string | undefined) => void;
  onLatestMessageChange: (msg: string | string[], typing: boolean) => void;
  leads: Lead[];
  loadingLeads: boolean;
  onClearLeads: () => void;
  onRefreshLeads: () => void;
}

export default function SlidingFlowPanels({
  profile,
  leadId,
  latestIaMessage,
  onProfileUpdate,
  onLeadIdUpdate,
  onLatestMessageChange,
  leads,
  loadingLeads,
  onClearLeads,
  onRefreshLeads,
}: SlidingFlowPanelsProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "ficha" | "completa" | "placement" | "kanban">("chat");

  // Estado unificado da conversação com persistência no localStorage
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem("estudio_digital_messages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Erro ao carregar mensagens salvas:", e);
    }
    return [{ autor: "ia", conteudo: "Oi. vamos iniciar seu atendimento", isFirstInGroup: true }];
  });

  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<{ base64: string; mediaType: string; previewUrl: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const phone = useRef(getSessionPhone());

  // Persiste as mensagens no localStorage
  useEffect(() => {
    try {
      localStorage.setItem("estudio_digital_messages", JSON.stringify(messages));
    } catch (e) {
      console.error("Erro ao salvar mensagens:", e);
    }
  }, [messages]);

  // Notifica o assistente virtual no topo sobre todas as mensagens da IA do último turno (em balões separados)
  useEffect(() => {
    const reversed = [...messages].reverse();
    const lastUserIdx = reversed.findIndex((m) => m.autor === "cliente");
    const latestIaMsgs = (lastUserIdx === -1 ? reversed : reversed.slice(0, lastUserIdx))
      .filter((m) => m.autor === "ia")
      .reverse();

    if (latestIaMsgs.length > 0) {
      const blocks = latestIaMsgs.flatMap((m) => splitTextIntoBubbles(m.conteudo));
      onLatestMessageChange?.(blocks, isTyping);
    } else if (isTyping) {
      onLatestMessageChange?.(["Digitando resposta personalizada..."], true);
    }
  }, [messages, isTyping, onLatestMessageChange]);

  // Conta quantos campos já foram preenchidos
  const filledCount = Object.values(profile).filter(Boolean).length;

  // Redireciona automaticamente o fluxo para anamnese quando a IA menciona
  useEffect(() => {
    const textToCheck = Array.isArray(latestIaMessage) ? latestIaMessage.join(" ") : latestIaMessage || "";
    if (textToCheck && /anamnese|termo|ficha|declaração|saúde|agendamento/i.test(textToCheck)) {
      setActiveTab("completa");
    }
  }, [latestIaMessage]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const { base64, mediaType } = await fileToBase64(file);
    setPendingImage({ base64, mediaType, previewUrl: URL.createObjectURL(file) });
    e.target.value = "";
  }

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  async function sendMessage(textoOverride?: string) {
    const texto = (textoOverride ?? input).trim();
    if ((!texto && !pendingImage) || loading) return;

    const imagemParaEnviar = pendingImage;

    setMessages((prev: ChatMessage[]) => [
      ...prev,
      {
        autor: "cliente",
        conteudo: texto || "(imagem enviada)",
        imagemUrl: imagemParaEnviar?.previewUrl,
        isFirstInGroup: true,
      },
    ]);
    setInput("");
    setPendingImage(null);
    setLoading(true);
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telefone: phone.current,
          mensagem: texto || "Segue imagem de referência.",
          imagemBase64: imagemParaEnviar?.base64,
          imagemMediaType: imagemParaEnviar?.mediaType,
        }),
      });
      const data = await res.json();

      onProfileUpdate?.(data.profile);
      onLeadIdUpdate?.(data.leadId);

      const blocosDeTexto = splitTextIntoBubbles(data.reply as string);

      setIsTyping(false);

      for (let index = 0; index < blocosDeTexto.length; index++) {
        setIsTyping(true);
        await delay(750);
        setIsTyping(false);

        const novaMensagem: ChatMessage = {
          autor: "ia",
          conteudo: blocosDeTexto[index],
          quickOptions: index === blocosDeTexto.length - 1 ? data.quickOptions ?? [] : [],
          isFirstInGroup: index === 0,
        };

        setMessages((prev: ChatMessage[]) => [...prev, novaMensagem]);
      }
    } catch {
      setIsTyping(false);
      setMessages((prev: ChatMessage[]) => [
        ...prev,
        { autor: "ia", conteudo: "Deu um problema pra conectar com o servidor. Tenta de novo?", isFirstInGroup: true },
      ]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  }

  const getProgressWidth = () => {
    switch (activeTab) {
      case "chat":
        return "20%";
      case "ficha":
        return "40%";
      case "completa":
        return "60%";
      case "placement":
        return "80%";
      case "kanban":
        return "100%";
      default:
        return "20%";
    }
  };

  return (
    <div className={styles.container}>
      {/* Horizontal Slider Navigation Header */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tabBtn} ${activeTab === "chat" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          <span className={styles.tabNumber}>01</span>
          <span className={styles.tabLabel}>Atendimento</span>
        </button>

        <button
          className={`${styles.tabBtn} ${activeTab === "ficha" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("ficha")}
        >
          <span className={styles.tabNumber}>02</span>
          <span className={styles.tabLabel}>Ficha Resumo</span>
          {filledCount > 0 && <span className={styles.badgeCount}>{filledCount}/6</span>}
        </button>

        <button
          className={`${styles.tabBtn} ${activeTab === "completa" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("completa")}
        >
          <span className={styles.tabNumber}>03</span>
          <span className={styles.tabLabel}>Termo & Anamnese</span>
        </button>

        <button
          className={`${styles.tabBtn} ${activeTab === "placement" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("placement")}
        >
          <span className={styles.tabNumber}>04</span>
          <span className={styles.tabLabel}>Local & Decalque</span>
        </button>

        <button
          className={`${styles.tabBtn} ${activeTab === "kanban" ? styles.tabActive : ""}`}
          onClick={() => setActiveTab("kanban")}
        >
          <span className={styles.tabNumber}>05</span>
          <span className={styles.tabLabel}>Fila Kanban</span>
          {leads.length > 0 && <span className={styles.badgeCount}>{leads.length}</span>}
        </button>
      </div>

      {/* Indicador de fluxo de avanço */}
      <div className={styles.flowProgressBar}>
        <div className={styles.flowProgressFill} style={{ width: getProgressWidth() }} />
      </div>

      {/* Área do conteúdo do slider */}
      <div className={styles.panelViewport}>
        {activeTab === "chat" && (
          <div className={styles.slideContent}>
            <ChatWidget
              messages={messages}
              loading={loading}
              isTyping={isTyping}
              onSendMessage={sendMessage}
              phone={phone.current}
            />
          </div>
        )}

        {activeTab === "ficha" && (
          <div className={styles.slideContent}>
            <LeadProfilePanel profile={profile} />
          </div>
        )}

        {activeTab === "completa" && (
          <div className={styles.slideContent}>
            <FichaCompleta leadId={leadId} />
          </div>
        )}

        {activeTab === "placement" && (
          <div className={styles.slideContent}>
            <PlacementTool />
          </div>
        )}

        {activeTab === "kanban" && (
          <div className={styles.slideContent}>
            <div className={styles.kanbanHeader}>
              <div className={styles.kanbanTitleWrapper}>
                <span className={styles.kanbanTag}>// GESTÃO DE LEADS</span>
                <h2 className={styles.kanbanTitle}>Fila de Leads no Estúdio</h2>
              </div>
              <div className={styles.kanbanActions}>
                <button className={styles.clearBtn} onClick={onClearLeads}>
                  Limpar Fila
                </button>
                <button className={styles.refreshBtn} onClick={onRefreshLeads}>
                  Atualizar
                </button>
              </div>
            </div>

            {loadingLeads && <p className={styles.emptyState}>Carregando leads...</p>}
            {!loadingLeads && leads.length === 0 && (
              <p className={styles.emptyState}>Nenhum lead ainda — envie uma mensagem no chat de atendimento.</p>
            )}

            <ul className={styles.leadList}>
              {leads.map((lead) => (
                <LeadCard key={lead.id} lead={lead} onChanged={onRefreshLeads} />
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Caixa de Entrada de Mensagem PERSISTENTE (visível em TODAS as abas) */}
      <div className={styles.persistentFooterInput}>
        {pendingImage && (
          <div className={styles.pendingImageRow}>
            <img src={pendingImage.previewUrl} alt="prévia" className={styles.thumb} />
            <span className={styles.pendingImageLabel}>imagem anexada</span>
            <button className={styles.removeImageBtn} onClick={() => setPendingImage(null)}>
              remover
            </button>
          </div>
        )}

        <div className={styles.inputRow}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileSelect}
          />

          <button
            className={styles.attachBtn}
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            title="Anexar arquivo de imagem de referência"
          >
            📎
          </button>

          <input
            className={styles.textInput}
            value={input}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && sendMessage()}
            placeholder="Digite sua mensagem aqui..."
            disabled={loading}
          />
          <button className={styles.sendBtn} onClick={() => sendMessage()} disabled={loading}>
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}
