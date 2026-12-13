import express from "express";
import {
  addAddress,
  deleteAddress,
  getCurrentUser,
  login,
  register,
  resetPassword,
  setDefaultAddress,
  toggleWishlist,
  updateProfile,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/api/auth/register", register);
router.post("/api/auth/login", login);
router.post("/api/auth/reset-password", resetPassword);
router.get("/api/auth/me", requireAuth, getCurrentUser);
router.put("/api/auth/profile", requireAuth, updateProfile);
router.post("/api/auth/addresses", requireAuth, addAddress);
router.patch(
  "/api/auth/addresses/:addressId/default",
  requireAuth,
  setDefaultAddress
);
router.delete(
  "/api/auth/addresses/:addressId",
  requireAuth,
  deleteAddress
);
router.post("/api/auth/wishlist", requireAuth, toggleWishlist);

export default router;
