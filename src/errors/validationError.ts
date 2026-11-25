import { AppError } from "./appError.js";
import { HttpStatus } from "../constants/httpStatusCodes.js";

export interface FieldValidationError {
  field: string;
  message: string;
}

export class ValidationError extends AppError {
  constructor(message: string = "Validation failed", errors?: FieldValidationError[]) {
    super(message, HttpStatus.UNPROCESSABLE_ENTITY, errors);
  }
}
