import type { IncomingMessage, ServerResponse } from "node:http";

type VercelRes = ServerResponse & {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
};

export default function handler(_req: IncomingMessage, res: VercelRes) {
  res.status(200).json({ status: "ok" });
}
