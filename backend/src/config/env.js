import "dotenv/config";

export const PORT = Number(process.env.PORT) || 5000;

export const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fsow";

const rawCorsOrigin = (
  process.env.CORS_ORIGIN ||
  process.env.CORS_ORIGINS ||
  "*"
).trim();

export const ALLOWED_ORIGINS =
  rawCorsOrigin === "*"
    ? "*"
    : rawCorsOrigin
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

export const TOKEN_SECRET =
  process.env.AUTH_SECRET || process.env.JWT_SECRET || "fsow-dev-auth-secret";

export const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
