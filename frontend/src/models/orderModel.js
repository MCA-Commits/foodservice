export const ORDER_STATUS_FLOW = [
  "placed",
  "preparing",
  "out_for_delivery",
  "delivered",
];

export const ORDER_STATUS_META = {
  placed: {
    key: "placed",
    label: "Order Placed",
    shortLabel: "Placed",
    description: "Restaurant has received your order and is confirming items.",
    defaultEtaMinutes: 32,
  },
  preparing: {
    key: "preparing",
    label: "Preparing Food",
    shortLabel: "Preparing",
    description: "Chef is freshly cooking and packing your meal with care.",
    defaultEtaMinutes: 20,
  },
  out_for_delivery: {
    key: "out_for_delivery",
    label: "Out for Delivery",
    shortLabel: "On the Way",
    description:
      "Delivery partner has picked up your order and is heading to you.",
    defaultEtaMinutes: 9,
  },
  delivered: {
    key: "delivered",
    label: "Delivered",
    shortLabel: "Delivered",
    description: "Order delivered safely. Enjoy your meal!",
    defaultEtaMinutes: 0,
  },
};

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function getItemLineTotal(item) {
  const addonsSum = (item.addons || []).reduce(
    (sum, addon) => sum + (addon.price || 0),
    0
  );
  return (item.basePrice + addonsSum) * item.quantity;
}

export function calculateOrderTotals(order) {
  const itemSubtotal = (order.items || []).reduce(
    (sum, item) => sum + getItemLineTotal(item),
    0
  );
  const promoDiscount = Math.min(order.promoDiscount || 0, itemSubtotal);
  const taxableFoodTotal = Math.max(0, itemSubtotal - promoDiscount);
  const packagingFee = order.packagingFee || 0;
  const deliveryFee = order.deliveryFee || 0;
  const gstRate = order.gstRate ?? 0.05;
  const gstAmount = Math.round(taxableFoodTotal * gstRate);
  const cgst = Number((gstAmount / 2).toFixed(2));
  const sgst = Number((gstAmount - cgst).toFixed(2));
  const grandTotal =
    taxableFoodTotal + packagingFee + deliveryFee + gstAmount;

  return {
    itemSubtotal,
    promoDiscount,
    taxableFoodTotal,
    packagingFee,
    deliveryFee,
    gstRate,
    gstAmount,
    cgst,
    sgst,
    grandTotal,
  };
}

export function buildCartItemsFromOrder(sourceOrder) {
  return (sourceOrder.items || []).map((item) => {
    const addonsList = item.addons || [];
    const addonsTotal = addonsList.reduce(
      (sum, addon) => sum + (addon.price || 0),
      0
    );

    return {
      id: item.id,
      name: item.name,
      image: item.image || sourceOrder.restaurantImage,
      isVeg: Boolean(item.isVeg),
      restaurantName: sourceOrder.restaurantName || "",
      restaurantCuisine: sourceOrder.restaurantCuisine || "",
      restaurantArea: sourceOrder.restaurantArea || "",
      restaurantImage: sourceOrder.restaurantImage || "",
      portionSize: item.portion || "Regular",
      spiceLevel: item.spiceLevel || "",
      addOns: addonsList.map((addon) => addon.name),
      quantity: item.quantity,
      unitPrice: item.basePrice + addonsTotal,
    };
  });
}

export const initialMockOrders = [
  {
    id: "FSOW-8492",
    status: "out_for_delivery",
    etaMinutes: 9,
    placedAt: "Today, 12:18 PM",
    deliveredAt: null,
    restaurantName: "Paradise Biryani",
    restaurantCuisine: "Biryani • Mughlai",
    restaurantArea: "Nungambakkam, Chennai",
    restaurantImage:
      "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700",
    deliveryAddress: "Flat 4B, Coral Residency, T. Nagar, Chennai - 600017",
    paymentMethod: "UPI (GPay ••••4821)",
    deliveryPartner: {
      name: "Karthik Raja",
      vehicle: "TN-09-CR-4182",
      phone: "+91 98402 71834",
      rating: 4.9,
    },
    promoCode: "BIRYANI150",
    promoDiscount: 150,
    packagingFee: 25,
    deliveryFee: 35,
    gstRate: 0.05,
    items: [
      {
        id: "pb-1",
        name: "Hyderabadi Chicken Dum Biryani",
        isVeg: false,
        quantity: 1,
        portion: "Full (Serves 2)",
        basePrice: 340,
        addons: [
          { name: "Extra Mirchi Ka Salan", price: 35 },
          { name: "Double Masala", price: 45 },
        ],
      },
      {
        id: "pb-2",
        name: "Chicken 65 Starter",
        isVeg: false,
        quantity: 1,
        portion: "Regular (8 pcs)",
        basePrice: 240,
        addons: [{ name: "Extra Onion & Lemon", price: 0 }],
      },
      {
        id: "pb-3",
        name: "Double Ka Meetha",
        isVeg: true,
        quantity: 2,
        portion: "Single Cup",
        basePrice: 95,
        addons: [],
      },
    ],
    review: null,
  },
  {
    id: "FSOW-8487",
    status: "preparing",
    etaMinutes: 21,
    placedAt: "Today, 12:12 PM",
    deliveredAt: null,
    restaurantName: "Annapoorna Restaurant",
    restaurantCuisine: "South Indian • Pure Veg",
    restaurantArea: "T. Nagar, Chennai",
    restaurantImage:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700",
    deliveryAddress: "Flat 4B, Coral Residency, T. Nagar, Chennai - 600017",
    paymentMethod: "HDFC Credit Card ••••9014",
    deliveryPartner: {
      name: "Arun Kumar",
      vehicle: "TN-01-AQ-9320",
      phone: "+91 97908 32011",
      rating: 4.8,
    },
    promoCode: "SOUTH10",
    promoDiscount: 56,
    packagingFee: 20,
    deliveryFee: 0,
    gstRate: 0.05,
    items: [
      {
        id: "an-1",
        name: "Ghee Roast Masala Dosa",
        isVeg: true,
        quantity: 2,
        portion: "Regular",
        basePrice: 125,
        addons: [
          { name: "Extra Ghee", price: 25 },
          { name: "Podi & Chutney Pack", price: 20 },
        ],
      },
      {
        id: "an-2",
        name: "Mini Idli Sambar Dip",
        isVeg: true,
        quantity: 1,
        portion: "12 pcs",
        basePrice: 110,
        addons: [],
      },
      {
        id: "an-3",
        name: "Madras Filter Coffee",
        isVeg: true,
        quantity: 2,
        portion: "150 ml Flask",
        basePrice: 55,
        addons: [{ name: "Less Sugar", price: 0 }],
      },
    ],
    review: null,
  },
  {
    id: "FSOW-8481",
    status: "placed",
    etaMinutes: 32,
    placedAt: "Today, 12:28 PM",
    deliveredAt: null,
    restaurantName: "Pizza Paradise",
    restaurantCuisine: "Pizza • Italian",
    restaurantArea: "Adyar, Chennai",
    restaurantImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700",
    deliveryAddress: "Flat 4B, Coral Residency, T. Nagar, Chennai - 600017",
    paymentMethod: "UPI (PhonePe ••••1109)",
    deliveryPartner: null,
    promoCode: "FREEDEL",
    promoDiscount: 40,
    packagingFee: 30,
    deliveryFee: 0,
    gstRate: 0.05,
    items: [
      {
        id: "pp-1",
        name: "Paneer Tikka Makhani Pizza",
        isVeg: true,
        quantity: 1,
        portion: "Medium (10 inch)",
        basePrice: 389,
        addons: [
          { name: "Cheese Burst Crust", price: 90 },
          { name: "Jalapenos & Olives", price: 45 },
        ],
      },
      {
        id: "pp-2",
        name: "Stuffed Garlic Breadsticks",
        isVeg: true,
        quantity: 1,
        portion: "6 pcs",
        basePrice: 149,
        addons: [{ name: "Cheesy Dip", price: 30 }],
      },
    ],
    review: null,
  },
  {
    id: "FSOW-8319",
    status: "delivered",
    etaMinutes: 0,
    placedAt: "Yesterday, 08:15 PM",
    deliveredAt: "Yesterday, 08:52 PM",
    restaurantName: "Chinese Wok",
    restaurantCuisine: "Chinese • Asian",
    restaurantArea: "Velachery, Chennai",
    restaurantImage:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700",
    deliveryAddress: "Flat 4B, Coral Residency, T. Nagar, Chennai - 600017",
    paymentMethod: "Cash on Delivery",
    deliveryPartner: {
      name: "Suresh Babu",
      vehicle: "TN-07-BX-6411",
      phone: "+91 98415 55209",
      rating: 4.7,
    },
    promoCode: "WOK100",
    promoDiscount: 100,
    packagingFee: 25,
    deliveryFee: 30,
    gstRate: 0.05,
    items: [
      {
        id: "cw-1",
        name: "Schezwan Veg Hakka Noodles",
        isVeg: true,
        quantity: 1,
        portion: "Full Bowl",
        basePrice: 210,
        addons: [
          { name: "Extra Burnt Garlic", price: 25 },
          { name: "Crispy Noodles Topping", price: 20 },
        ],
      },
      {
        id: "cw-2",
        name: "Chilli Paneer Dry",
        isVeg: true,
        quantity: 1,
        portion: "8 pcs",
        basePrice: 235,
        addons: [],
      },
      {
        id: "cw-3",
        name: "Iced Peach Tea",
        isVeg: true,
        quantity: 1,
        portion: "300 ml",
        basePrice: 80,
        addons: [],
      },
    ],
    review: null,
  },
  {
    id: "FSOW-8204",
    status: "delivered",
    etaMinutes: 0,
    placedAt: "10 Dec 2026, 09:10 PM",
    deliveredAt: "10 Dec 2026, 09:34 PM",
    restaurantName: "Cream Stone",
    restaurantCuisine: "Desserts • Ice Cream",
    restaurantArea: "Anna Nagar, Chennai",
    restaurantImage:
      "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700",
    deliveryAddress: "Flat 4B, Coral Residency, T. Nagar, Chennai - 600017",
    paymentMethod: "UPI (GPay ••••4821)",
    deliveryPartner: {
      name: "Vignesh M",
      vehicle: "TN-10-KL-2094",
      phone: "+91 99401 88321",
      rating: 4.9,
    },
    promoCode: "SWEET50",
    promoDiscount: 50,
    packagingFee: 20,
    deliveryFee: 25,
    gstRate: 0.05,
    items: [
      {
        id: "cs-1",
        name: "Willy Wonka Belgian Chocolate",
        isVeg: true,
        quantity: 1,
        portion: "Regular Scoop (120g)",
        basePrice: 185,
        addons: [
          { name: "Roasted Almonds", price: 35 },
          { name: "Waffle Cone", price: 25 },
        ],
      },
      {
        id: "cs-2",
        name: "Nutella Brownie Fudge",
        isVeg: true,
        quantity: 1,
        portion: "Jar",
        basePrice: 220,
        addons: [{ name: "Hot Chocolate Fudge", price: 30 }],
      },
    ],
    review: {
      foodRating: 5,
      deliveryRating: 5,
      comment:
        "Ice cream arrived rock solid in an insulated pack! Loved the roasted almonds.",
      tags: ["Fresh & Hot", "Great Packaging", "On Time"],
      submittedAt: "10 Dec 2026, 09:42 PM",
    },
  },
];
