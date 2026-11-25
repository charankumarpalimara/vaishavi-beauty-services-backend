import { Request, Response, NextFunction, RequestHandler } from "express";
import { ValidationError, FieldValidationError } from "../errors/validationError.js";

export type ValidationTarget = "body" | "query" | "params";
export type ValidatorFn<T> = (data: unknown) => { errors?: FieldValidationError[]; value?: T };

export const validate = <T>(
  validator: ValidatorFn<T>,
  target: ValidationTarget = "body"
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { errors, value } = validator(req[target]);

    if (errors && errors.length > 0) {
      return next(new ValidationError("Request validation failed", errors));
    }

    if (value !== undefined) {
      req[target] = value;
    }

    next();
  };
};

export default validate;
