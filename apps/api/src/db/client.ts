import * as PrismaModule from "@prisma/client";

const PrismaClientClass = (PrismaModule as any).PrismaClient;

// Guard against missing DATABASE_URL or database connection failures in ephemeral containers.
let realPrisma: any = null;
try {
  if (process.env.DATABASE_URL && PrismaClientClass) {
    realPrisma = new PrismaClientClass();
  }
} catch (e) {
  console.warn("[AI Studio] Database connection not initialized. Using in-memory store.");
}

// In-memory data store for fallback
class InMemoryStore {
  contacts = new Map<string, any>();
  conversations = new Map<string, any>();
  messages: any[] = [];
  leads = new Map<string, any>();
  appointments: any[] = [];
  consentForms: any[] = [];

  constructor() {
    // Seed an initial demo lead so the UI displays sample data immediately
    const contactId = "demo_contact_1";
    const convId = "demo_conv_1";
    const leadId = "demo_lead_1";

    this.contacts.set(contactId, {
      id: contactId,
      telefone: "11999998888",
      nome: "Mariana Silva",
      endereco: "São Paulo - SP",
      criadoEm: new Date(),
    });

    this.conversations.set(convId, {
      id: convId,
      contactId,
      canal: "web",
      status: "em_andamento",
      criadoEm: new Date(),
      atualizadoEm: new Date(),
    });

    this.leads.set(leadId, {
      id: leadId,
      contactId,
      conversationId: convId,
      tipo: "orcamento",
      ideia: "Ramo botânico de lavandas com traços finos",
      localCorpo: "Antebraço (interno)",
      tamanho: "médio (12cm)",
      estilo: "fine line, botânico",
      faixaOrcamento: "R$ 600 - R$ 900",
      prioridade: "alta",
      status: "aguardando",
      score: 80,
      criadoEm: new Date(),
      atualizadoEm: new Date(),
      contact: { nome: "Mariana Silva", telefone: "11999998888" },
    });
  }

  // Helper methods to mimic Prisma Client interface
  contact = {
    upsert: async ({ where, update, create }: any) => {
      let existing = Array.from(this.contacts.values()).find(
        (c) => c.telefone === where.telefone
      );
      if (existing) {
        if (update.nome) existing.nome = update.nome;
        return existing;
      } else {
        const newContact = {
          id: `contact_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          telefone: create.telefone,
          nome: create.nome,
          criadoEm: new Date(),
        };
        this.contacts.set(newContact.id, newContact);
        return newContact;
      }
    },
    update: async ({ where, data }: any) => {
      const c = this.contacts.get(where.id);
      if (c) {
        Object.assign(c, data);
        return c;
      }
      return null;
    },
  };

  conversation = {
    findFirst: async ({ where }: any) => {
      return Array.from(this.conversations.values()).find(
        (c) => c.contactId === where.contactId && c.status === (where.status ?? "em_andamento")
      ) ?? null;
    },
    create: async ({ data }: any) => {
      const conv = {
        id: `conv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...data,
        criadoEm: new Date(),
        atualizadoEm: new Date(),
      };
      this.conversations.set(conv.id, conv);
      return conv;
    },
  };

  message = {
    create: async ({ data }: any) => {
      const msg = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...data,
        criadoEm: new Date(),
      };
      this.messages.push(msg);
      return msg;
    },
    findMany: async ({ where }: any) => {
      return this.messages.filter((m) => m.conversationId === where.conversationId);
    },
  };

  lead = {
    findFirst: async ({ where }: any) => {
      return Array.from(this.leads.values()).find(
        (l) => l.conversationId === where.conversationId
      ) ?? null;
    },
    findUnique: async ({ where }: any) => {
      const lead = this.leads.get(where.id);
      if (!lead) return null;
      const contact = this.contacts.get(lead.contactId);
      const conv = this.conversations.get(lead.conversationId);
      const messages = conv ? this.messages.filter((m) => m.conversationId === conv.id) : [];
      return {
        ...lead,
        contact: contact ?? lead.contact,
        conversation: conv ? { ...conv, messages } : { messages: [] },
      };
    },
    findMany: async () => {
      return Array.from(this.leads.values()).map((lead) => {
        const contact = this.contacts.get(lead.contactId);
        return {
          ...lead,
          contact: contact ?? lead.contact,
        };
      });
    },
    create: async ({ data }: any) => {
      const lead = {
        id: `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        status: "aguardando",
        prioridade: "normal",
        score: 50,
        ...data,
        criadoEm: new Date(),
        atualizadoEm: new Date(),
      };
      const contact = this.contacts.get(lead.contactId);
      if (contact) lead.contact = contact;
      this.leads.set(lead.id, lead);
      return lead;
    },
    update: async ({ where, data }: any) => {
      const lead = this.leads.get(where.id);
      if (lead) {
        Object.assign(lead, data, { atualizadoEm: new Date() });
        const contact = this.contacts.get(lead.contactId);
        if (contact) lead.contact = contact;
        return lead;
      }
      return null;
    },
    deleteMany: async () => {
      const count = this.leads.size;
      this.leads.clear();
      return { count };
    },
  };

  appointment = {
    create: async ({ data }: any) => {
      const appt = {
        id: `appt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...data,
        criadoEm: new Date(),
      };
      this.appointments.push(appt);
      return appt;
    },
  };

  consentForm = {
    findMany: async ({ where }: any) => {
      return this.consentForms.filter((c) => c.contactId === where.contactId);
    },
    create: async ({ data }: any) => {
      const cf = {
        id: `cf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...data,
        criadoEm: new Date(),
      };
      this.consentForms.push(cf);
      return cf;
    },
  };
}

const inMemoryStore = new InMemoryStore();

// Export a proxy object that routes queries to realPrisma if available, else inMemoryStore
export const prisma: any = new Proxy(
  {},
  {
    get: (_target, prop: string) => {
      if (realPrisma) {
        return realPrisma[prop];
      }
      return (inMemoryStore as any)[prop] ?? (() => null);
    },
  }
);
