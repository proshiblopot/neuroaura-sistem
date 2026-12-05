import type { IncomingMessage, ServerResponse } from "node:http";

type VercelRes = ServerResponse & {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
};

function sendJson(res: VercelRes, statusCode: number, data: unknown): void {
  if (typeof res.status === "function" && typeof res.json === "function") {
    res.status(statusCode).json(data);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

export default function handler(_req: IncomingMessage, res: VercelRes) {
  sendJson(res, 200, { status: "ok" });
}
