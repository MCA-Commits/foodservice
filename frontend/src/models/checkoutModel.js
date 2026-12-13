import { Banknote, CreditCard, Landmark, Smartphone } from "lucide-react";
import { API_BASE_URL, readApiResponse } from "./apiClient";

export const paymentMethods = [
  { id: "upi", Icon: Smartphone, title: "UPI", detail: "Google Pay, PhonePe, Paytm" },
  { id: "card", Icon: CreditCard, title: "Credit / Debit Card", detail: "Visa, Mastercard & RuPay" },
  { id: "netbanking", Icon: Landmark, title: "Net Banking", detail: "All major banks" },
  { id: "cod", Icon: Banknote, title: "Cash on Delivery", detail: "Pay when your order arrives" },
];

export function calculateCheckoutTotals(totalPrice, coupon) {
  let discount = 0;
  if (coupon && totalPrice >= (coupon.minimumSubtotal || 0)) {
    const value =
      coupon.type === "percentage"
        ? Math.round((totalPrice * coupon.value) / 100)
        : coupon.value;
    discount = Math.min(
      coupon.maximumDiscount == null
        ? value
        : Math.min(value, coupon.maximumDiscount),
      totalPrice
    );
  }
  const deliveryFee = totalPrice > 0 ? 49 : 0;
  const gst = Math.round(totalPrice * 0.05);
  const total = Math.max(0, totalPrice - discount + deliveryFee + gst);

  return { discount, deliveryFee, gst, total };
}

export async function fetchSavedAddresses(userId, signal) {
  const response = await fetch(`${API_BASE_URL}/api/addresses`, {
    headers: { "x-user-id": userId },
    signal,
  });
  const data = await readApiResponse(response, "Unable to load addresses");
  if (!Array.isArray(data)) {
    throw new Error("The address API returned an invalid response.");
  }
  return data;
}

export async function saveDeliveryAddress(userId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/addresses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify(payload),
  });
  return readApiResponse(response, "Could not save address");
}

export async function validatePromoCoupon(userId, code) {
  const response = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify({ code }),
  });
  return readApiResponse(response, "Could not validate promo code");
}

export async function submitCheckoutOrder(userId, payload) {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": userId,
    },
    body: JSON.stringify(payload),
  });
  return readApiResponse(response, "Could not place order");
}
