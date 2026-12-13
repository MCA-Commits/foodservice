import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    label: { type: String, required: true, trim: true },
    recipient: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true, default: "" },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const cartItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    isVeg: { type: Boolean, default: true },
    portionSize: { type: String, default: "Regular" },
    spiceLevel: { type: String, default: "" },
    addOns: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    restaurantName: { type: String, default: "" },
    restaurantCuisine: { type: String, default: "" },
    restaurantArea: { type: String, default: "" },
    restaurantImage: { type: String, default: "" }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    cartId: { type: String, required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    instructions: { type: String, default: "" }
  },
  { timestamps: true }
);

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    minimumSubtotal: { type: Number, default: 0, min: 0 },
    maximumDiscount: { type: Number, default: null, min: 0 },
    active: { type: Boolean, default: true },
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    cartId: { type: String, required: true },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ["upi", "card", "netbanking", "cod"],
      required: true
    },
    restaurantName: { type: String, default: "" },
    restaurantCuisine: { type: String, default: "" },
    restaurantArea: { type: String, default: "" },
    restaurantImage: { type: String, default: "" },
    items: { type: [cartItemSchema], required: true },
    instructions: { type: String, default: "" },
    couponCode: { type: String, default: null },
    subtotal: { type: Number, required: true },
    discount: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    gst: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, default: "placed" }
  },
  { timestamps: true }
);

export const Address =
  mongoose.models.Address || mongoose.model("Address", addressSchema);
export const Cart =
  mongoose.models.Cart || mongoose.model("Cart", cartSchema);
export const Coupon =
  mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
export const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);
