import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export class BadRequestError extends AppError {
  constructor(message: string = "Bad Request", details?: unknown) {
    super(message, HttpStatus.BAD_REQUEST, details);
  }
}
