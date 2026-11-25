import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class NotFoundError extends AppError {
  constructor(message: string = "Resource Not Found", details?: unknown) {
    super(message, HttpStatus.NOT_FOUND, details);
  }
}
