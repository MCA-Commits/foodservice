import "dotenv/config";
import mongoose from "mongoose";
import Restaurant from "./models/Restaurant.js";
import MenuItem from "./models/MenuItem.js";

await mongoose.connect(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fsow"
);

await Promise.all([Restaurant.deleteMany({}), MenuItem.deleteMany({})]);

const restaurant = await Restaurant.create({
  name: "Spice Junction",
  description: "A modern neighborhood kitchen for bold Indian flavours.",
  cuisine: ["North Indian", "Chinese", "Biryani"],
  address: "42 MG Road, Bengaluru",
  coverImage:
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
  rating: 4.6,
  deliveryTime: "25-30 min",
  offers: ["30% off up to ₹75", "Free delivery above ₹299"]
});

const commonCustomizations = {
  portionSizes: [
    { name: "Regular", extraPrice: 0 },
    { name: "Medium", extraPrice: 40 },
    { name: "Large", extraPrice: 80 }
  ],
  spiceLevels: ["Mild", "Medium", "Spicy"],
  addOns: [
    { name: "Extra Cheese", price: 35 },
    { name: "Extra Sauce", price: 20 }
  ]
};

await MenuItem.insertMany([
  {
    restaurantId: restaurant._id,
    name: "Crispy Corn",
    description: "Sweet corn tossed with peppers and chef's spices.",
    price: 189,
    category: "Starters",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1547592180-85f173990554",
    customizations: commonCustomizations
  },
  {
    restaurantId: restaurant._id,
    name: "Paneer Tikka",
    description: "Chargrilled paneer with onion, capsicum and mint chutney.",
    price: 279,
    category: "Starters",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8",
    customizations: commonCustomizations
  },
  {
    restaurantId: restaurant._id,
    name: "Butter Chicken",
    description: "Tender chicken in a rich tomato and butter gravy.",
    price: 349,
    category: "Main Course",
    isVeg: false,
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
    customizations: commonCustomizations
  },
  {
    restaurantId: restaurant._id,
    name: "Masala Lemonade",
    description: "Chilled lemon soda with cumin and mint.",
    price: 99,
    category: "Beverages",
    isVeg: true,
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e",
    customizations: { portionSizes: [], spiceLevels: [], addOns: [] }
  }
]);

console.log(`Seeded restaurant ${restaurant._id}`);
await mongoose.disconnect();

