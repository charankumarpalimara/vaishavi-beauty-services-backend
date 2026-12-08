import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.js";

const SENSITIVE_KEYS = new Set([
  "password",
  "currentPassword",
  "newPassword",
  "oldPassword",
]);

function sanitizeForLog(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(sanitizeForLog);

  const sanitized: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(key)) {
      sanitized[key] = "***";
    } else if (typeof val === "object" && val !== null) {
      sanitized[key] = sanitizeForLog(val);
    } else {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

function formatBodyPreview(payload: unknown, maxLength = 2000): string {
  if (payload === undefined || payload === null) return "";
  try {
    const raw =
      typeof payload === "string"
        ? payload
        : JSON.stringify(sanitizeForLog(payload));
    if (!raw) return "";
    return raw.length > maxLength
      ? `${raw.slice(0, maxLength)}... [truncated ${raw.length - maxLength} chars]`
      : raw;
  } catch {
    return "[unserializable payload]";
  }
}

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const startTime = Date.now();
  const { method, originalUrl } = req;
  const forwarded = req.headers["x-forwarded-for"];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
    ? forwarded.split(",")[0]
    : req.socket?.remoteAddress || "127.0.0.1";

  const hasBody =
    req.body &&
    typeof req.body === "object" &&
    Object.keys(req.body as Record<string, unknown>).length > 0;
  const reqBodyStr = hasBody ? ` | Body: ${formatBodyPreview(req.body, 1000)}` : "";
  logger.http(`➡️  [REQ] ${method} ${originalUrl} [${clientIp}]${reqBodyStr}`);

  let capturedBody: unknown;
  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  res.json = ((body: unknown) => {
    capturedBody = body;
    return originalJson(body);
  }) as Response["json"];

  res.send = ((body: unknown) => {
    if (capturedBody === undefined) {
      capturedBody = body;
    }
    return originalSend(body);
  }) as Response["send"];

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const { statusCode } = res;
    const resPreview = formatBodyPreview(capturedBody);
    const prefix = statusCode >= 400 ? "❌ [RES]" : "⬅️  [RES]";
    logger.http(
      `${prefix} ${method} ${originalUrl} (${statusCode}) - ${duration}ms [${clientIp}]${
        resPreview ? `\n📄 [RESPONSE]: ${resPreview}` : ""
      }`
    );
  });

  next();
};

export default requestLogger;
