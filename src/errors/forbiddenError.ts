import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class ForbiddenError extends AppError {
  constructor(message: string = "Access forbidden. Insufficient permissions", details?: unknown) {
    super(message, HttpStatus.FORBIDDEN, details);
  }
}
