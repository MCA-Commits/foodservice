import { API_BASE_URL, readApiResponse } from "./apiClient";

export const cuisineIcons = {
  Biryani: "🍛",
  Beverages: "🥤",
  Cafe: "☕",
  Continental: "🍽️",
  Hyderabadi: "🍲",
  Kebabs: "🍢",
  Mughlai: "🍛",
  "North Indian": "🍲",
};

export function deliveryMinutes(restaurant) {
  const times = restaurant.deliveryTime?.match(/\d+/g);
  return times ? Number(times[times.length - 1]) : 60;
}

export async function fetchRestaurants(signal) {
  const response = await fetch(`${API_BASE_URL}/api/restaurants`, { signal });
  const data = await readApiResponse(response, "Unable to load restaurants");
  if (!Array.isArray(data.restaurants)) {
    throw new Error("The restaurant API returned an invalid response.");
  }
  return data.restaurants;
}

export async function fetchRestaurantMenu(id, signal) {
  const response = await fetch(`${API_BASE_URL}/api/restaurants/${id}/menu`, {
    signal,
  });
  return readApiResponse(response, "Unable to load restaurant menu");
}
