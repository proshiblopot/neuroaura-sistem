import type {
  AnalysisResult,
  ProtocolInputs,
  Step1ResponsePayload,
  Step1ValidatedPayload,
} from "../types";
import { AVAILABLE_MODELS, type ModelOption } from "./models";

export { AVAILABLE_MODELS, type ModelOption };

function isValidAnalysisResult(val: unknown): val is AnalysisResult {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  return (
    typeof obj.branch === "string" &&
    typeof obj.methodology === "string" &&
    Boolean(obj.passport && typeof obj.passport === "object") &&
    Array.isArray(obj.level1_details) &&
    Array.isArray(obj.level2_organization) &&
    Array.isArray(obj.criteria_check)
  );
}

function isValidStep1Response(val: unknown): val is Step1ResponsePayload {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  if (obj.status === "UNDETERMINED") {
    return isValidAnalysisResult(obj.result);
  }
  if (obj.status === "CODED" && obj.step1Data && typeof obj.step1Data === "object") {
    const s1 = obj.step1Data as Record<string, unknown>;
    return (
      (s1.branch === "HTP" || s1.branch === "NEA") &&
      Array.isArray(s1.level1_details) &&
      Array.isArray(s1.level2_organization) &&
      Array.isArray(s1.criteria_check)
    );
  }
  return false;
}

async function parseJsonOrThrow(response: Response, fallbackMessage: string): Promise<unknown> {
  const text = await response.text().catch(() => "");
  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      parsed && typeof parsed.error === "string" && parsed.error.trim()
        ? parsed.error.trim()
        : null;
    throw new Error(serverMessage || `${fallbackMessage} (код ${response.status}).`);
  }

  return parsed;
}

export const runStep1Analysis = async (
  base64Image: string,
  inputs: ProtocolInputs,
  selectedModelId: string = "gemini-3.6-flash"
): Promise<Step1ResponsePayload> => {
  const response = await fetch("/api/analyze/step1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      base64Image,
      inputs,
      selectedModelId,
    }),
  });

  const data = await parseJsonOrThrow(
    response,
    "Помилка на Етапі 1 (формальне кодування матриці). Спробуйте ще раз або оберіть іншу модель"
  );

  if (!isValidStep1Response(data)) {
    throw new Error(
      "Сервер повернув неповну структуру даних на Етапі 1. Спробуйте повторити аналіз."
    );
  }

  return data;
};

export const runStep2Analysis = async (
  step1Data: Step1ValidatedPayload,
  inputs: ProtocolInputs,
  selectedModelId: string = "gemini-3.6-flash"
): Promise<AnalysisResult> => {
  const response = await fetch("/api/analyze/step2", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      step1Data,
      inputs,
      selectedModelId,
    }),
  });

  const data = await parseJsonOrThrow(
    response,
    "Помилка на Етапі 2 (побудова інтерпретації). Результати кодування Етапу 1 збережено"
  );

  if (!isValidAnalysisResult(data)) {
    throw new Error(
      "Сервер повернув неповну структуру протоколу на Етапі 2. Спробуйте повторити лише Етап 2."
    );
  }

  return data;
};
