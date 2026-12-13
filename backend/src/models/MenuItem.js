import mongoose from "mongoose";

const portionSizeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    extraPrice: { type: Number, required: true, default: 0 }
  },
  { _id: false }
);

const addOnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 0 }
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    isVeg: { type: Boolean, default: true },
    image: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
    customizations: {
      portionSizes: { type: [portionSizeSchema], default: [] },
      spiceLevels: {
        type: [String],
        default: [],
        enum: ["Mild", "Medium", "Spicy", "Extra Spicy"]
      },
      addOns: { type: [addOnSchema], default: [] }
    }
  },
  { timestamps: true }
);

export default mongoose.model("MenuItem", menuItemSchema);

