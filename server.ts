import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  ApiError,
  runStep1Coding,
  runStep2Interpretation,
} from "./server/analyzeService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getSafeErrorStatus(statusCode: number): number {
  // Avoid 403/502/503/504 so upstream proxies never replace JSON error bodies with HTML pages
  if (statusCode === 400 || statusCode === 404 || statusCode === 413 || statusCode === 429) {
    return statusCode;
  }
  return 500;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "25mb" }));

  // Never publicly expose chat attachments stored by AI Studio under public/assets/aistudio/
  app.use("/assets/aistudio", (_req, res) => {
    res.status(404).end();
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Stateless Step 1: Image identification + Levels 1–3 formal coding
  app.post("/api/analyze/step1", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const { base64Image, inputs, selectedModelId } = req.body ?? {};
      const payload = await runStep1Coding({ base64Image, inputs, selectedModelId });
      res.json(payload);
    } catch (err) {
      if (err instanceof ApiError) {
        res.status(getSafeErrorStatus(err.statusCode)).json({ error: err.message });
        return;
      }
      console.error("[NeuroAura Server] Unexpected error in /api/analyze/step1:", err);
      res.status(500).json({
        error: "Внутрішня помилка сервера під час виконання Етапу 1 аналізу.",
      });
    }
  });

  // Stateless Step 2: Psychological & cognitive interpretation strictly from validated Step 1 JSON
  app.post("/api/analyze/step2", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const { inputs, selectedModelId, step1Data } = req.body ?? {};
      const result = await runStep2Interpretation({
        inputs,
        selectedModelId,
        step1Data,
      });
      res.json(result);
    } catch (err) {
      if (err instanceof ApiError) {
        res.status(getSafeErrorStatus(err.statusCode)).json({ error: err.message });
        return;
      }
      console.error("[NeuroAura Server] Unexpected error in /api/analyze/step2:", err);
      res.status(500).json({
        error: "Внутрішня помилка сервера під час виконання Етапу 2 аналізу.",
      });
    }
  });

  app.use(
    (
      err: { type?: string; status?: number },
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err?.type === "entity.too.large" || err?.status === 413) {
        res.status(413).json({
          error:
            "Файл зображення завеликий для передачі. Зменште розмір файлу (до 15 МБ) і спробуйте ще раз.",
        });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const httpServer = app.listen(PORT, "0.0.0.0", () => {
    console.log(`NeuroAura server running on http://0.0.0.0:${PORT}`);
  });
  httpServer.requestTimeout = 0;
  httpServer.headersTimeout = 0;
  httpServer.keepAliveTimeout = 650000;
}

startServer();
