import User from "../models/User.js";
import {
  hashPassword,
  sanitizeUser,
  signToken,
  verifyPassword,
} from "../middleware/authMiddleware.js";

const VALID_ROLES = new Set(["customer", "partner", "admin"]);
const VALID_LABELS = new Set(["Home", "Work", "Other"]);

export async function register(req, res, next) {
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
      return res
        .status(400)
        .json({ error: "Please enter a valid email address." });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res
        .status(400)
        .json({ error: "Enter a valid 10-digit phone number." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters." });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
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
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email });
    if (
      !user ||
      !verifyPassword(password, user.passwordSalt, user.passwordHash)
    ) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    return res.json({
      token: signToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const newPassword = String(req.body.newPassword || "");

    if (!email || !phone || newPassword.length < 6) {
      return res.status(400).json({
        error:
          "Valid email, registered 10-digit phone, and 6+ character password are required.",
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

    return res.json({
      message: "Password updated successfully. You can sign in now.",
    });
  } catch (error) {
    return next(error);
  }
}

export function getCurrentUser(req, res) {
  return res.json({ user: sanitizeUser(req.authUser) });
}

export async function updateProfile(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const avatar = String(req.body.avatar || "").trim();

    if (
      !name ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^\d{10}$/.test(phone)
    ) {
      return res
        .status(400)
        .json({ error: "Provide valid name, email, and 10-digit phone." });
    }

    const duplicate = await User.findOne({
      email,
      _id: { $ne: req.authUser._id },
    }).lean();
    if (duplicate) {
      return res
        .status(409)
        .json({ error: "That email is already used by another account." });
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
}

export async function addAddress(req, res, next) {
  try {
    const label = VALID_LABELS.has(req.body.label) ? req.body.label : "Home";
    const recipient = String(req.body.recipient || req.authUser.name).trim();
    const phone = String(req.body.phone || req.authUser.phone).trim();
    const line1 = String(req.body.line1 || "").trim();
    const city = String(req.body.city || "").trim();
    const pincode = String(req.body.pincode || "").trim();

    if (!line1 || !city || !pincode) {
      return res
        .status(400)
        .json({ error: "Address line, city, and pincode are required." });
    }

    const isDefault =
      Boolean(req.body.isDefault) || req.authUser.addresses.length === 0;
    if (isDefault) {
      req.authUser.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    req.authUser.addresses.push({
      label,
      recipient,
      phone,
      line1,
      city,
      pincode,
      isDefault,
    });
    await req.authUser.save();

    return res.status(201).json({ user: sanitizeUser(req.authUser) });
  } catch (error) {
    return next(error);
  }
}

export async function setDefaultAddress(req, res, next) {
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
}

export async function deleteAddress(req, res, next) {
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
}

export async function toggleWishlist(req, res, next) {
  try {
    const restaurantId = String(req.body.restaurantId || "").trim();
    const name = String(req.body.name || "").trim();
    if (!restaurantId || !name) {
      return res
        .status(400)
        .json({ error: "Restaurant details are required." });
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
}
