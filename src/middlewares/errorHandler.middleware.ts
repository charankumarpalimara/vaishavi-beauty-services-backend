import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";
import config from "../config/env.config.js";
import logger from "../utils/logger.js";

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  let details: unknown = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err.name === "SyntaxError" && "body" in err) {
    statusCode = HttpStatus.BAD_REQUEST;
    message = "Malformed JSON payload in request body";
  } else {
    // Non-operational or unexpected error
    logger.error(`Unhandled Exception at ${req.method} ${req.originalUrl}:`, err);
  }

  const responsePayload = {
    success: false,
    message,
    ...(details !== undefined ? { details } : {}),
    ...(config.isDevelopment ? { stack: err.stack } : {}),
  };

  res.status(statusCode).json(responsePayload);
};

export default errorHandler;
