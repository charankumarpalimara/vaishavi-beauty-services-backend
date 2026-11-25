import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class ConflictError extends AppError {
  constructor(message: string = "Conflict with current state", details?: unknown) {
    super(message, HttpStatus.CONFLICT, details);
  }
}
