import { Response } from "express";
import { HttpStatus, HttpStatusCode } from "../constants/httpStatusCodes.js";

export interface ApiResponseOptions {
  message?: string;
  count?: number;
  meta?: Record<string, unknown>;
  statusCode?: HttpStatusCode;
}

export interface ApiSuccessPayload<T = unknown> {
  success: true;
  message?: string;
  count?: number;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorPayload {
  success: false;
  message: string;
  error?: {
    code?: string;
    details?: unknown;
  };
}

export class ApiResponse {
  public static success<T>(
    res: Response,
    data: T,
    options: ApiResponseOptions = {}
  ): Response {
    const {
      message,
      count = Array.isArray(data) ? data.length : undefined,
      meta,
      statusCode = HttpStatus.OK,
    } = options;

    const payload: ApiSuccessPayload<T> = {
      success: true,
      ...(message ? { message } : {}),
      ...(count !== undefined ? { count } : {}),
      data,
      ...(meta ? { meta } : {}),
    };

    return res.status(statusCode).json(payload);
  }

  public static created<T>(
    res: Response,
    data: T,
    options: Omit<ApiResponseOptions, "statusCode"> = {}
  ): Response {
    return ApiResponse.success(res, data, {
      ...options,
      statusCode: HttpStatus.CREATED,
    });
  }

  public static noContent(res: Response): Response {
    return res.status(HttpStatus.NO_CONTENT).send();
  }

  public static error(
    res: Response,
    message: string = "An error occurred",
    statusCode: HttpStatusCode = HttpStatus.INTERNAL_SERVER_ERROR,
    details?: unknown
  ): Response {
    const payload: ApiErrorPayload = {
      success: false,
      message,
      ...(details !== undefined ? { error: { details } } : {}),
    };

    return res.status(statusCode).json(payload);
  }
}
