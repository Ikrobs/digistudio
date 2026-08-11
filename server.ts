import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyExpress from "@fastify/express";
import staticFiles from "@fastify/static";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

// Routes
import { chatRoutes } from "./apps/api/src/routes/chat.js";
import { leadsRoutes } from "./apps/api/src/routes/leads.js";
import { imagesRoutes } from "./apps/api/src/routes/images.js";
import { webhookRoutes } from "./apps/api/src/routes/webhook.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";

async function startServer() {
  const app = Fastify({
    logger: { level: "info" },
    bodyLimit: 10 * 1024 * 1024, // 10MB para uploads de imagem
  });

  // CORS & Express Adapter para Vite Dev Middleware
  await app.register(cors, { origin: true, credentials: true });
  await app.register(fastifyExpress);

  // Health check
  app.get("/health", async () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
    ai_provider: process.env.AI_PROVIDER ?? "gemini",
  }));

  // API Routes
  await app.register(chatRoutes, { prefix: "/api" });
  await app.register(leadsRoutes, { prefix: "/api" });
  await app.register(imagesRoutes, { prefix: "/api" });
  await app.register(webhookRoutes, { prefix: "/api" });

  // Frontend Vite Dev Server ou Static Files
  if (!isProd) {
    const vite = await createViteServer({
      root: path.resolve(__dirname, "apps/web"),
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "apps/web/dist");
    await app.register(staticFiles, { root: distPath, prefix: "/" });
    app.setNotFoundHandler((_req, reply) => reply.sendFile("index.html"));
  }

  const port = Number(process.env.PORT ?? 3000);
  await app.listen({ port, host: "0.0.0.0" });
  console.log(`\n🌌 Estúdio Digital rodando em http://localhost:${port}\n`);
}

startServer().catch((err) => {
  console.error(err);
  process.exit(1);
});
