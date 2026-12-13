import { useMemo, useRef, useState } from "react";
import {
  STORAGE_KEY,
  cloneInitialWorkspace,
  loadWorkspace,
  orderStatusLabels,
} from "../models/adminModel";

export function useAdminController() {
  const [workspace, setWorkspace] = useState(loadWorkspace);
  const workspaceRef = useRef(workspace);
  const [portal, setPortal] = useState("partner");
  const [view, setView] = useState("overview");
  const [dishModal, setDishModal] = useState(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [storageError, setStorageError] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [promoForm, setPromoForm] = useState({
    code: "",
    discount: "",
    type: "percentage",
  });
  const [promoError, setPromoError] = useState("");

  const persistWorkspace = (update) => {
    const nextWorkspace =
      typeof update === "function" ? update(workspaceRef.current) : update;
    workspaceRef.current = nextWorkspace;
    setWorkspace(nextWorkspace);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextWorkspace));
      setStorageError("");
    } catch (error) {
      setStorageError(
        `Changes could not be saved in this browser: ${error.message}`
      );
    }
  };

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const selectPortal = (nextPortal) => {
    setPortal(nextPortal);
    setView("overview");
    setMobileSidebarOpen(false);
  };

  const selectView = (nextView, nextPortal = portal) => {
    setPortal(nextPortal);
    setView(nextView);
    setMobileSidebarOpen(false);
  };

  const partnerOrders = useMemo(
    () =>
      workspace.orders.filter(
        (order) => !["delivered", "rejected"].includes(order.status)
      ),
    [workspace.orders]
  );

  const todaySales = useMemo(
    () =>
      workspace.orders
        .filter((order) => order.status !== "rejected")
        .reduce((sum, order) => sum + order.total, 0),
    [workspace.orders]
  );

  const activeRestaurants = useMemo(
    () =>
      workspace.restaurants.filter(
        (restaurant) => restaurant.status === "active"
      ).length,
    [workspace.restaurants]
  );

  const pendingRestaurants = useMemo(
    () =>
      workspace.restaurants.filter(
        (restaurant) => restaurant.status === "pending"
      ).length,
    [workspace.restaurants]
  );

  const filteredMenu = useMemo(
    () =>
      workspace.menu.filter((item) =>
        `${item.name} ${item.category}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [workspace.menu, query]
  );

  const filteredRestaurants = useMemo(
    () =>
      workspace.restaurants.filter((restaurant) =>
        `${restaurant.name} ${restaurant.location} ${restaurant.cuisine}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [workspace.restaurants, query]
  );

  const filteredUsers = useMemo(
    () =>
      workspace.users.filter((user) =>
        `${user.name} ${user.email}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [workspace.users, query]
  );

  const saveDish = (dish) => {
    if (dish.id) {
      persistWorkspace((current) => ({
        ...current,
        menu: current.menu.map((item) =>
          item.id === dish.id ? { ...dish } : item
        ),
      }));
      notify(`${dish.name} updated.`);
    } else {
      persistWorkspace((current) => ({
        ...current,
        menu: [{ ...dish, id: `dish-${Date.now()}` }, ...current.menu],
      }));
      notify(`${dish.name} added to your menu.`);
    }
    setDishModal(null);
  };

  const toggleDishAvailability = (dishId) => {
    const target = workspace.menu.find((item) => item.id === dishId);
    persistWorkspace((current) => ({
      ...current,
      menu: current.menu.map((item) =>
        item.id === dishId ? { ...item, available: !item.available } : item
      ),
    }));
    if (target) {
      notify(
        `${target.name} marked ${target.available ? "out of stock" : "in stock"}.`
      );
    }
  };

  const deleteDish = (dishId) => {
    const dish = workspace.menu.find((item) => item.id === dishId);
    if (!dish) return;
    persistWorkspace((current) => ({
      ...current,
      menu: current.menu.filter((item) => item.id !== dishId),
    }));
    notify(`${dish.name} removed from menu.`);
  };

  const updateOrder = (orderId, status) => {
    persistWorkspace((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      ),
    }));
    notify(
      `Order ${orderId} ${
        status === "rejected"
          ? "rejected"
          : `moved to ${orderStatusLabels[status].toLowerCase()}`
      }.`
    );
  };

  const updateRestaurant = (restaurantId, status) => {
    persistWorkspace((current) => ({
      ...current,
      restaurants: current.restaurants.map((restaurant) =>
        restaurant.id === restaurantId ? { ...restaurant, status } : restaurant
      ),
    }));
    notify(
      `Restaurant ${
        status === "active"
          ? "approved"
          : status === "suspended"
            ? "suspended"
            : "updated"
      }.`
    );
  };

  const removeRestaurant = (restaurantId) => {
    const restaurant = workspace.restaurants.find(
      (item) => item.id === restaurantId
    );
    if (
      !restaurant ||
      !window.confirm(`Remove ${restaurant.name} from the platform?`)
    ) {
      return;
    }
    persistWorkspace((current) => ({
      ...current,
      restaurants: current.restaurants.filter(
        (item) => item.id !== restaurantId
      ),
    }));
    notify(`${restaurant.name} removed.`);
  };

  const updateUser = (userId, status) => {
    persistWorkspace((current) => ({
      ...current,
      users: current.users.map((user) =>
        user.id === userId ? { ...user, status } : user
      ),
    }));
    notify(
      `User account ${status === "active" ? "reactivated" : "suspended"}.`
    );
  };

  const removeUser = (userId) => {
    const user = workspace.users.find((item) => item.id === userId);
    if (
      !user ||
      !window.confirm(`Remove ${user.name}'s account from the platform?`)
    ) {
      return;
    }
    persistWorkspace((current) => ({
      ...current,
      users: current.users.filter((item) => item.id !== userId),
    }));
    notify(`${user.name}'s account removed.`);
  };

  const createPromotion = (event) => {
    event.preventDefault();
    const code = promoForm.code.trim().toUpperCase();
    const discount = Number(promoForm.discount);
    if (
      !/^[A-Z0-9_-]{3,20}$/.test(code) ||
      !Number.isFinite(discount) ||
      discount <= 0 ||
      (promoForm.type === "percentage" && discount > 100)
    ) {
      setPromoError(
        "Use a 3–20 character code and a valid discount (percentage must be 1–100)."
      );
      return;
    }
    if (workspace.promotions.some((promotion) => promotion.code === code)) {
      setPromoError("That promo code already exists.");
      return;
    }
    persistWorkspace((current) => ({
      ...current,
      promotions: [
        {
          id: `promo-${Date.now()}`,
          code,
          discount,
          type: promoForm.type,
          uses: 0,
          active: true,
        },
        ...current.promotions,
      ],
    }));
    setPromoForm({ code: "", discount: "", type: "percentage" });
    setPromoError("");
    notify(`${code} is live across the platform.`);
  };

  const togglePromotion = (promotionId) => {
    persistWorkspace((current) => ({
      ...current,
      promotions: current.promotions.map((promotion) =>
        promotion.id === promotionId
          ? { ...promotion, active: !promotion.active }
          : promotion
      ),
    }));
  };

  const clearWorkspace = () => {
    if (
      !window.confirm(
        "Reset this browser's dashboard data to the original demo workspace?"
      )
    ) {
      return;
    }
    persistWorkspace(cloneInitialWorkspace());
    notify("Demo workspace restored.");
  };

  return {
    workspace,
    portal,
    view,
    dishModal,
    setDishModal,
    query,
    setQuery,
    toast,
    setToast,
    storageError,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    promoForm,
    setPromoForm,
    promoError,
    notify,
    selectPortal,
    selectView,
    partnerOrders,
    todaySales,
    activeRestaurants,
    pendingRestaurants,
    filteredMenu,
    filteredRestaurants,
    filteredUsers,
    saveDish,
    toggleDishAvailability,
    deleteDish,
    updateOrder,
    updateRestaurant,
    removeRestaurant,
    updateUser,
    removeUser,
    createPromotion,
    togglePromotion,
    clearWorkspace,
  };
}
