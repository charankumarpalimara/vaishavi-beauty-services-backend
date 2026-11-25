import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class InternalServerError extends AppError {
  constructor(message: string = "Internal Server Error", details?: unknown) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, details, false);
  }
}
