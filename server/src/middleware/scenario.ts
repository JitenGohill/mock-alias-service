import type { Request, Response, NextFunction } from "express";
import type { ScenarioState, AliasApiError } from "../types.js";

// Global scenario state
let scenario: ScenarioState = {
  mode: "happy",
  delayMs: 0,
};

export function getScenario(): ScenarioState {
  return { ...scenario };
}

export function setScenario(state: Partial<ScenarioState>): ScenarioState {
  scenario = {
    mode: state.mode ?? scenario.mode,
    delayMs: state.delayMs ?? (state.mode === "slow" ? 3000 : 0),
  };
  return { ...scenario };
}

export function resetScenario(): ScenarioState {
  scenario = { mode: "happy", delayMs: 0 };
  return { ...scenario };
}

/**
 * Middleware that applies the current scenario to incoming API requests.
 * Skips scenario routes themselves (/__scenario, /__reset, etc.)
 * and skips the storefront UI routes.
 */
export function scenarioMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Don't apply scenarios to control endpoints or UI
  if (req.path.startsWith("/__") || !req.path.startsWith("/api/")) {
    next();
    return;
  }

  const current = getScenario();

  switch (current.mode) {
    case "rate_limited": {
      const error: AliasApiError = {
        code: 429,
        message: "Rate limit exceeded. Please retry after a few seconds.",
      };
      res.status(429).json(error);
      return;
    }

    case "server_error": {
      const error: AliasApiError = {
        code: 500,
        message: "Internal server error",
      };
      res.status(500).json(error);
      return;
    }

    case "slow": {
      setTimeout(() => next(), current.delayMs);
      return;
    }

    case "not_found": {
      const error: AliasApiError = {
        code: 404,
        message: "Resource not found",
      };
      res.status(404).json(error);
      return;
    }

    case "happy":
    default:
      next();
      return;
  }
}
