import { randomUUID } from "node:crypto";
import express from "express";
import mongoose from "mongoose";
import { Address, Cart, Coupon, Order } from "../models/Checkout.js";

const router = express.Router();
const paymentMethods = new Set(["upi", "card", "netbanking", "cod"]);

function calculateBill(items, coupon = null) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  let discount = 0;
  if (coupon && subtotal >= (coupon.minimumSubtotal || 0)) {
    discount = coupon.type === "percentage"
      ? Math.round(subtotal * coupon.value / 100)
      : coupon.value;
    if (coupon.maximumDiscount != null) {
      discount = Math.min(discount, coupon.maximumDiscount);
    }
  }
  const deliveryFee = subtotal > 0 ? 49 : 0;
  const gst = Math.round(subtotal * 0.05);
  return {
    subtotal,
    discount: Math.min(discount, subtotal),
    deliveryFee,
    gst,
    total: Math.max(0, subtotal - discount + deliveryFee + gst)
  };
}

function findActiveCoupon(code) {
  const now = new Date();
  return Coupon.findOne({
    code: String(code || "").trim().toUpperCase(),
    active: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }] }
    ]
  }).lean();
}

export async function seedDefaultCoupons() {
  await Promise.all([
    Coupon.updateOne(
      { code: "FSOW50" },
      {
        $setOnInsert: {
          code: "FSOW50",
          type: "fixed",
          value: 50,
          minimumSubtotal: 0,
          active: true
        }
      },
      { upsert: true }
    ),
    Coupon.updateOne(
      { code: "WELCOME20" },
      {
        $setOnInsert: {
          code: "WELCOME20",
          type: "percentage",
          value: 20,
          minimumSubtotal: 0,
          active: true
        }
      },
      { upsert: true }
    )
  ]);
}

router.get("/api/cart/:cartId", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ cartId: req.params.cartId }).lean();
    return res.json(
      cart || { cartId: req.params.cartId, items: [], instructions: "" }
    );
  } catch (error) {
    return next(error);
  }
});

router.put("/api/cart/:cartId", async (req, res, next) => {
  try {
    const { items, instructions = "" } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: "Cart items must be an array." });
    }
    const cart = await Cart.findOneAndUpdate(
      { cartId: req.params.cartId },
      { $set: { items, instructions } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return res.json(cart);
  } catch (error) {
    return next(error);
  }
});

router.get("/api/addresses", async (req, res, next) => {
  try {
    const userId = req.header("x-user-id");
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }
    const addresses = await Address.find({ userId })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
    return res.json(addresses);
  } catch (error) {
    return next(error);
  }
});

router.post("/api/addresses", async (req, res, next) => {
  try {
    const userId = req.header("x-user-id");
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }
    const address = await Address.create({ ...req.body, userId });
    return res.status(201).json(address);
  } catch (error) {
    return next(error);
  }
});

router.post("/api/coupons/validate", async (req, res, next) => {
  try {
    const code = String(req.body.code || "").trim();
    if (!code) {
      return res.status(400).json({ message: "Enter a promo code." });
    }
    const coupon = await findActiveCoupon(code);
    if (!coupon) {
      return res.status(404).json({
        message: "This promo code is invalid or inactive."
      });
    }
    return res.json(coupon);
  } catch (error) {
    return next(error);
  }
});

router.get("/api/orders", async (req, res, next) => {
  try {
    const userId = req.header("x-user-id");
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." });
    }
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate("address")
      .lean();
    return res.json(orders);
  } catch (error) {
    return next(error);
  }
});

router.post("/api/orders", async (req, res, next) => {
  try {
    const userId = req.header("x-user-id");
    const { cartId, addressId, paymentMethod, couponCode } = req.body;
    if (!userId || !cartId || !addressId || !paymentMethod) {
      return res.status(400).json({
        message: "User, cart, address and payment method are required."
      });
    }
    if (!paymentMethods.has(paymentMethod)) {
      return res.status(400).json({ message: "Choose a valid payment method." });
    }

    const cart = await Cart.findOne({ cartId }).lean();
    if (!cart?.items?.length) {
      return res.status(400).json({ message: "Your cart is empty." });
    }
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(404).json({ message: "Delivery address not found." });
    }
    const address = await Address.findOne({ _id: addressId, userId }).lean();
    if (!address) {
      return res.status(404).json({ message: "Delivery address not found." });
    }

    let coupon = null;
    if (couponCode) {
      coupon = await findActiveCoupon(couponCode);
      if (!coupon) {
        return res.status(400).json({
          message: "The selected promo code is no longer active."
        });
      }
    }
    const bill = calculateBill(cart.items, coupon);
    const restaurant = cart.items[0];
    const order = await Order.create({
      orderId: `FSOW-${randomUUID().toUpperCase()}`,
      userId,
      cartId,
      address: address._id,
      paymentMethod,
      restaurantName: restaurant.restaurantName,
      restaurantCuisine: restaurant.restaurantCuisine,
      restaurantArea: restaurant.restaurantArea,
      restaurantImage: restaurant.restaurantImage,
      items: cart.items,
      instructions: cart.instructions,
      couponCode: coupon?.code || null,
      ...bill
    });
    await Cart.updateOne({ cartId }, { $set: { items: [], instructions: "" } });
    return res.status(201).json(order);
  } catch (error) {
    return next(error);
  }
});

export default router;
