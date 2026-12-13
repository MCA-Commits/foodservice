import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../models/AuthContext";
import { CartProvider } from "../models/CartContext";
import RestaurantAdminDashboard from "../views/admin/RestaurantAdminDashboard";
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
} from "../views/auth/AuthPages";
import ProfilePage from "../views/auth/ProfilePage";
import ProtectedRoute from "../views/auth/ProtectedRoute";
import CartPage from "../views/cart/CartPage";
import CheckoutPage from "../views/cart/CheckoutPage";
import OrdersDashboard from "../views/orders/OrdersDashboard";
import RestaurantDiscoveryPage from "../views/restaurants/RestaurantDiscoveryPage";
import RestaurantMenuPage from "../views/restaurants/RestaurantMenuPage";

export default function AppRouter() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RestaurantDiscoveryPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/restaurant/:id" element={<RestaurantMenuPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersDashboard />} />
            <Route
              path="/partner"
              element={
                <ProtectedRoute allowedRoles={["partner", "admin"]}>
                  <RestaurantAdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
