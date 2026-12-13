import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home",
    },
    recipient: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const wishlistItemSchema = new mongoose.Schema(
  {
    restaurantId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    cuisine: [{ type: String, trim: true }],
    rating: { type: Number, default: 0 },
    deliveryTime: { type: String, default: "" },
    address: { type: String, default: "" },
    coverImage: { type: String, default: "" },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["customer", "partner", "admin"],
      default: "customer",
    },
    avatar: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true },
    addresses: [addressSchema],
    wishlist: [wishlistItemSchema],
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
