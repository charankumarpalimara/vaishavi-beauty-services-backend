import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class UnauthorizedError extends AppError {
  constructor(message: string = "Authentication required or invalid token", details?: unknown) {
    super(message, HttpStatus.UNAUTHORIZED, details);
  }
}
