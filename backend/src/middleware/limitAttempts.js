import { rateLimit } from "express-rate-limit";

export const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { error: "Prea multe încercări greșite. Încearcă din nou peste 15 minute" },
});
