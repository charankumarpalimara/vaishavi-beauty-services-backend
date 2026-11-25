import { Request, Response, NextFunction } from "express";
import { verifyAuthToken } from "../utils/token.js";
import { UnauthorizedError } from "../errors/unauthorizedError.js";
import { ForbiddenError } from "../errors/forbiddenError.js";

export const authenticateToken = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(new UnauthorizedError("Authorization header is missing. Token required (Bearer <token>)"));
  }

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
    return next(new UnauthorizedError("Invalid Authorization format. Expected 'Bearer <token>'"));
  }

  const token = parts[1];
  try {
    const userPayload = verifyAuthToken(token);
    req.user = userPayload;
    next();
  } catch (err) {
    next(err);
  }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    return next(new UnauthorizedError("Authentication required before permission check"));
  }

  if (req.user.role !== "admin") {
    return next(
      new ForbiddenError("Access forbidden: Administrator privileges required for this route")
    );
  }

  next();
};

export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next();
  }

  const parts = authHeader.split(" ");
  if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
    try {
      req.user = verifyAuthToken(parts[1]);
    } catch {
      // Token is invalid/expired, but optional, so proceed without req.user
    }
  }

  next();
};
