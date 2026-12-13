import express from "express";
import {
  createAddress,
  createOrder,
  getAddresses,
  getCart,
  getOrders,
  updateCart,
  validateCoupon,
} from "../controllers/checkoutController.js";

const router = express.Router();

router.get("/api/cart/:cartId", getCart);
router.put("/api/cart/:cartId", updateCart);
router.get("/api/addresses", getAddresses);
router.post("/api/addresses", createAddress);
router.post("/api/coupons/validate", validateCoupon);
router.get("/api/orders", getOrders);
router.post("/api/orders", createOrder);

export default router;
