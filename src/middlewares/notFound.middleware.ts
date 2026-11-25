import { Request, Response, NextFunction } from "express";
import { NotFoundError } from "../errors/notFoundError.js";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(new NotFoundError(`Resource not found: ${req.method} ${req.originalUrl}`));
};

export default notFoundHandler;
