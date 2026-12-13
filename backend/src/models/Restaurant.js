import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    cuisine: [{ type: String, trim: true }],
    address: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    deliveryTime: { type: String, default: "" },
    offers: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

export default mongoose.model("Restaurant", restaurantSchema);

