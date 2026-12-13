import express from "express";
import cors from "cors";
import { ALLOWED_ORIGINS, PORT } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { seedDefaultCoupons } from "./controllers/checkoutController.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";

const app = express();

app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());
app.use(healthRoutes);
app.use(menuRoutes);
app.use(checkoutRoutes);
app.use(authRoutes);
app.use(errorHandler);

async function start() {
  await connectDatabase();
  await seedDefaultCoupons();
  app.listen(PORT, () => {
    console.log(`FSOW API listening on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
