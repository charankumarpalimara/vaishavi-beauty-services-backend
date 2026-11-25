import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.js";

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();
  const { method, originalUrl } = req;
  const forwarded = req.headers["x-forwarded-for"];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
    ? forwarded.split(",")[0]
    : req.socket?.remoteAddress || "127.0.0.1";

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const { statusCode } = res;
    logger.http(`${method} ${originalUrl} ${statusCode} - ${duration}ms [${clientIp}]`);
  });

  next();
};

export default requestLogger;
