import express from "express";
import {
  getRestaurantMenu,
  getRestaurants,
} from "../controllers/menuController.js";

const router = express.Router();

router.get("/api/restaurants", getRestaurants);
router.get("/api/restaurants/:id/menu", getRestaurantMenu);

export default router;
