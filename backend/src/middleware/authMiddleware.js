import crypto from "node:crypto";
import { TOKEN_SECRET, TOKEN_TTL_MS } from "../config/env.js";
import User from "../models/User.js";

export const hashPassword = (
  password,
  salt = crypto.randomBytes(16).toString("hex")
) => {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
};

export const verifyPassword = (password, salt, expectedHash) => {
  const actual = Buffer.from(hashPassword(password, salt).hash, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
};

export const signToken = (user) => {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user._id.toString(),
      role: user.role,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
};

export const verifyToken = (token) => {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expectedSig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  const actualBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    actualBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(actualBuf, expectedBuf)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (!parsed?.sub || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const sanitizeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar || "",
  addresses: user.addresses || [],
  wishlist: user.wishlist || [],
});

export const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    const claims = verifyToken(token);
    if (!claims) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = await User.findById(claims.sub);
    if (!user) {
      return res.status(401).json({ error: "Account not found" });
    }
    req.authUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
};
