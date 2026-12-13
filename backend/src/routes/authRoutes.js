import crypto from "node:crypto";
import express from "express";
import User from "../models/User.js";

const router = express.Router();
const TOKEN_SECRET =
  process.env.AUTH_SECRET || process.env.JWT_SECRET || "fsow-dev-auth-secret";
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VALID_ROLES = new Set(["customer", "partner", "admin"]);
const VALID_LABELS = new Set(["Home", "Work", "Other"]);

const hashPassword = (password, salt = crypto.randomBytes(16).toString("hex")) => {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
};

const verifyPassword = (password, salt, expectedHash) => {
  const actual = Buffer.from(hashPassword(password, salt).hash, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
};

const signToken = (user) => {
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

const verifyToken = (token) => {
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
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!parsed?.sub || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
};

const sanitizeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar || "",
  addresses: user.addresses || [],
  wishlist: user.wishlist || [],
});

const requireAuth = async (req, res, next) => {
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
};

router.post("/api/auth/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");
    const role = VALID_ROLES.has(req.body.role) ? req.body.role : "customer";

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: "Enter a valid 10-digit phone number." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const { salt, hash } = hashPassword(password);
    const user = await User.create({
      name,
      email,
      phone,
      role,
      passwordHash: hash,
      passwordSalt: salt,
    });

    return res.status(201).json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/api/auth/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    return res.json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/api/auth/reset-password", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const newPassword = String(req.body.newPassword || "");

    if (!email || !phone || newPassword.length < 6) {
      return res.status(400).json({
        error: "Valid email, registered 10-digit phone, and 6+ character password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user || user.phone !== phone) {
      return res.status(404).json({
        error: "No matching account found for that email and phone number.",
      });
    }

    const { salt, hash } = hashPassword(newPassword);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    await user.save();

    return res.json({ message: "Password updated successfully. You can sign in now." });
  } catch (error) {
    return next(error);
  }
});

router.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.authUser) });
});

router.put("/api/auth/profile", requireAuth, async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const avatar = String(req.body.avatar || "").trim();

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: "Provide valid name, email, and 10-digit phone." });
    }

    const duplicate = await User.findOne({
      email,
      _id: { $ne: req.authUser._id },
    }).lean();
    if (duplicate) {
      return res.status(409).json({ error: "That email is already used by another account." });
    }

    req.authUser.name = name;
    req.authUser.email = email;
    req.authUser.phone = phone;
    req.authUser.avatar = avatar;
    await req.authUser.save();

    return res.json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
});

router.post("/api/auth/addresses", requireAuth, async (req, res, next) => {
  try {
    const label = VALID_LABELS.has(req.body.label) ? req.body.label : "Home";
    const recipient = String(req.body.recipient || req.authUser.name).trim();
    const phone = String(req.body.phone || req.authUser.phone).trim();
    const line1 = String(req.body.line1 || "").trim();
    const city = String(req.body.city || "").trim();
    const pincode = String(req.body.pincode || "").trim();

    if (!line1 || !city || !pincode) {
      return res.status(400).json({ error: "Address line, city, and pincode are required." });
    }

    const isDefault = Boolean(req.body.isDefault) || req.authUser.addresses.length === 0;
    if (isDefault) {
      req.authUser.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    req.authUser.addresses.push({ label, recipient, phone, line1, city, pincode, isDefault });
    await req.authUser.save();

    return res.status(201).json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
});

router.patch("/api/auth/addresses/:addressId/default", requireAuth, async (req, res, next) => {
  try {
    const target = req.authUser.addresses.id(req.params.addressId);
    if (!target) {
      return res.status(404).json({ error: "Address not found." });
    }
    req.authUser.addresses.forEach((addr) => {
      addr.isDefault = addr._id.toString() === req.params.addressId;
    });
    await req.authUser.save();
    return res.json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/api/auth/addresses/:addressId", requireAuth, async (req, res, next) => {
  try {
    const target = req.authUser.addresses.id(req.params.addressId);
    if (!target) {
      return res.status(404).json({ error: "Address not found." });
    }
    const wasDefault = target.isDefault;
    target.deleteOne();
    if (wasDefault && req.authUser.addresses.length > 0) {
      req.authUser.addresses[0].isDefault = true;
    }
    await req.authUser.save();
    return res.json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
});

router.post("/api/auth/wishlist", requireAuth, async (req, res, next) => {
  try {
    const restaurantId = String(req.body.restaurantId || "").trim();
    const name = String(req.body.name || "").trim();
    if (!restaurantId || !name) {
      return res.status(400).json({ error: "Restaurant details are required." });
    }

    const index = req.authUser.wishlist.findIndex(
      (item) => item.restaurantId === restaurantId
    );
    if (index >= 0) {
      req.authUser.wishlist.splice(index, 1);
    } else {
      req.authUser.wishlist.push({
        restaurantId,
        name,
        cuisine: Array.isArray(req.body.cuisine) ? req.body.cuisine : [],
        rating: Number(req.body.rating) || 0,
        deliveryTime: String(req.body.deliveryTime || ""),
        address: String(req.body.address || ""),
        coverImage: String(req.body.coverImage || ""),
      });
    }

    await req.authUser.save();
    return res.json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
});

export default router;
