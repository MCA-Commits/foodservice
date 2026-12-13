import express from "express";
import mongoose from "mongoose";
import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";

const router = express.Router();

router.get("/api/restaurants", async (_req, res, next) => {
  try {
    const restaurants = await Restaurant.find({}).sort({ createdAt: -1 }).lean();
    return res.json({ restaurants });
  } catch (error) {
    return next(error);
  }
});

// Returns the restaurant and all available menu items grouped by category.
router.get("/api/restaurants/:id/menu", async (req, res, next) => {
  try {
    let { id } = req.params;
    if (id === "demo") {
      const demoRestaurant = await Restaurant.findOne({}).select("_id").lean();
      if (demoRestaurant) id = demoRestaurant._id.toString();
    }
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid restaurant id" });
    }

    const restaurant = await Restaurant.findById(id).lean();
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const items = await MenuItem.find({
      restaurantId: id,
      isAvailable: true
    }).sort({ category: 1, name: 1 }).lean();

    const groupedMenu = items.reduce((groups, item) => {
      (groups[item.category] ||= []).push(item);
      return groups;
    }, {});

    return res.json({
      restaurant,
      menu: groupedMenu,
      categories: Object.keys(groupedMenu)
    });
  } catch (error) {
    return next(error);
  }
});

export default router;

