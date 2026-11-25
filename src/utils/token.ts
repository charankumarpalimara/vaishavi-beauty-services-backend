import jwt from "jsonwebtoken";
import config from "../config/env.config.js";
import { AuthUserPayload } from "../types/auth.types.js";
import { UnauthorizedError } from "../errors/unauthorizedError.js";

export const generateToken = (payload: AuthUserPayload): string => {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
};

export const verifyAuthToken = (token: string): AuthUserPayload => {
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as AuthUserPayload;
    return decoded;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Token verification failed";
    throw new UnauthorizedError(`Invalid or expired token: ${errorMsg}`);
  }
};
