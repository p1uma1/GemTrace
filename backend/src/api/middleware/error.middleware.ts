import { Request, Response, NextFunction } from "express";
import { AppError } from "../../domain/errors";
import { ZodError } from "zod";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError || "statusCode" in err || (err as any).statusCode) {
    const statusCode = (err as any).statusCode || 500;
    const code = (err as any).code || "ERROR";
    return res.status(statusCode).json({
      error: { code, message: err.message },
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: err.errors,
      },
    });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Internal server error" },
  });
}
