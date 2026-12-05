import type { IncomingMessage, ServerResponse } from "node:http";
import { ApiError, runStep2Interpretation } from "../../server/analyzeService.js";

type VercelReq = IncomingMessage & {
  method?: string;
  body?: unknown;
};

type VercelRes = ServerResponse & {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
};

function getSafeErrorStatus(statusCode: number): number {
  if (statusCode === 400 || statusCode === 404 || statusCode === 413 || statusCode === 429) {
    return statusCode;
  }
  return 500;
}

function sendJson(res: VercelRes, statusCode: number, data: unknown): void {
  if (typeof res.status === "function" && typeof res.json === "function") {
    res.status(statusCode).json(data);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === "object" ? (raw as Record<string, unknown>) : {};
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method Not Allowed" });
    return;
  }

  try {
    const { inputs, selectedModelId, step1Data } = parseBody(req.body);
    const result = await runStep2Interpretation({ inputs, selectedModelId, step1Data });
    sendJson(res, 200, result);
  } catch (err) {
    if (err instanceof ApiError) {
      sendJson(res, getSafeErrorStatus(err.statusCode), { error: err.message });
      return;
    }
    console.error("[NeuroAura Vercel] Unexpected error in /api/analyze/step2:", err);
    sendJson(res, 500, {
      error: "Внутрішня помилка сервера під час виконання Етапу 2 аналізу.",
    });
  }
}
