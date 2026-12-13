export const STORAGE_KEY = "fsow.restaurant-admin.workspace.v1";

export const viewLabels = {
  overview: "Overview",
  menu: "Menu management",
  orders: "Orders",
  restaurants: "Restaurants",
  users: "Users",
  promotions: "Promotions",
};

export const orderStatusLabels = {
  placed: "New order",
  preparing: "Preparing",
  out_for_delivery: "On the way",
  delivered: "Delivered",
  rejected: "Rejected",
};

export const formatMoney = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

export const initialWorkspace = {
  menu: [
    {
      id: "dish-1",
      name: "Paneer Tikka Angara",
      category: "Starters",
      price: 279,
      isVeg: true,
      available: true,
      image:
        "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=640&auto=format&fit=crop&q=80",
    },
    {
      id: "dish-2",
      name: "Chicken Dum Biryani",
      category: "Biryani",
      price: 349,
      isVeg: false,
      available: true,
      image:
        "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=640&auto=format&fit=crop&q=80",
    },
    {
      id: "dish-3",
      name: "Dal Makhani",
      category: "Main Course",
      price: 249,
      isVeg: true,
      available: false,
      image:
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=640&auto=format&fit=crop&q=80",
    },
    {
      id: "dish-4",
      name: "Fresh Lime Soda",
      category: "Beverages",
      price: 89,
      isVeg: true,
      available: true,
      image:
        "https://images.unsplash.com/photo-1513558161293-c2b5b6b9b8b2?w=640&auto=format&fit=crop&q=80",
    },
  ],
  orders: [
    {
      id: "FSOW-7842",
      customer: "Ananya Reddy",
      placedAt: "12:42 PM",
      items: "2 items · Chicken Dum Biryani, Lime Soda",
      total: 438,
      status: "placed",
    },
    {
      id: "FSOW-7839",
      customer: "Rahul Mehta",
      placedAt: "12:36 PM",
      items: "1 item · Paneer Tikka Angara",
      total: 279,
      status: "preparing",
    },
    {
      id: "FSOW-7834",
      customer: "Meera Nair",
      placedAt: "12:18 PM",
      items: "2 items · Dal Makhani, Butter Naan",
      total: 367,
      status: "out_for_delivery",
    },
  ],
  restaurants: [
    {
      id: "rest-1",
      name: "Spice Junction",
      cuisine: "North Indian · Biryani",
      location: "Indiranagar, Bengaluru",
      status: "active",
      rating: 4.8,
      orders: 1284,
    },
    {
      id: "rest-2",
      name: "Dosa & Co.",
      cuisine: "South Indian",
      location: "Koramangala, Bengaluru",
      status: "pending",
      rating: 0,
      orders: 0,
    },
    {
      id: "rest-3",
      name: "The Wok House",
      cuisine: "Chinese · Asian",
      location: "Whitefield, Bengaluru",
      status: "active",
      rating: 4.6,
      orders: 842,
    },
    {
      id: "rest-4",
      name: "Little Oven",
      cuisine: "Bakery · Cafe",
      location: "HSR Layout, Bengaluru",
      status: "suspended",
      rating: 4.2,
      orders: 516,
    },
  ],
  users: [
    {
      id: "user-1",
      name: "Ananya Reddy",
      email: "ananya.r@email.com",
      joined: "Dec 02, 2026",
      orders: 18,
      status: "active",
    },
    {
      id: "user-2",
      name: "Rahul Mehta",
      email: "rahul.m@email.com",
      joined: "Nov 21, 2026",
      orders: 11,
      status: "active",
    },
    {
      id: "user-3",
      name: "Meera Nair",
      email: "meera.nair@email.com",
      joined: "Nov 18, 2026",
      orders: 7,
      status: "suspended",
    },
    {
      id: "user-4",
      name: "Kabir Shah",
      email: "kabir.shah@email.com",
      joined: "Nov 06, 2026",
      orders: 24,
      status: "active",
    },
  ],
  promotions: [
    {
      id: "promo-1",
      code: "WELCOME20",
      discount: 20,
      type: "percentage",
      uses: 284,
      active: true,
    },
    {
      id: "promo-2",
      code: "LUNCH50",
      discount: 50,
      type: "fixed",
      uses: 126,
      active: true,
    },
    {
      id: "promo-3",
      code: "WEEKEND15",
      discount: 15,
      type: "percentage",
      uses: 93,
      active: false,
    },
  ],
};

export const cloneInitialWorkspace = () =>
  JSON.parse(JSON.stringify(initialWorkspace));

export function loadWorkspace() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return cloneInitialWorkspace();

  const parsed = JSON.parse(saved);
  if (
    !parsed ||
    !Array.isArray(parsed.menu) ||
    !Array.isArray(parsed.orders) ||
    !Array.isArray(parsed.restaurants) ||
    !Array.isArray(parsed.users) ||
    !Array.isArray(parsed.promotions)
  ) {
    throw new Error(
      "Saved dashboard data is invalid. Clear this workspace data to continue."
    );
  }
  return parsed;
}
