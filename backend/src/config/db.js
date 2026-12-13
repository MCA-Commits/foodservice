import mongoose from "mongoose";
import { MONGODB_URI } from "./env.js";

export async function connectDatabase() {
  await mongoose.connect(MONGODB_URI);
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? "connected" : "disconnected";
}
