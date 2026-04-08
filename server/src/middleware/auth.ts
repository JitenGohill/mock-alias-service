import type { Request, Response, NextFunction } from "express";

/**
 * Mock auth middleware — accepts any Bearer token or API key.
 * Logs the token for debugging but does not reject requests.
 * In a real scenario controller, you could toggle this to reject.
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.warn(`[auth] No Authorization header on ${req.method} ${req.path}`);
  }

  next();
}
