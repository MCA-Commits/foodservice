import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../models/CartContext";
import { fetchRestaurantMenu } from "../models/restaurantModel";

export function useRestaurantMenuController() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, addItem, updateQuantity, totalItems, totalPrice } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState({});
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState("all");
  const [activeCategory, setActiveCategory] = useState("");
  const [selectedDish, setSelectedDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchRestaurantMenu(id, controller.signal)
      .then((data) => {
        if (!active) return;
        setRestaurant(data.restaurant);
        setMenu(data.menu);
        setCategories(data.categories);
        setActiveCategory(data.categories[0] || "");
        setError("");
      })
      .catch((requestError) => {
        if (!active || requestError.name === "AbortError") return;
        setError(requestError.message || "Unable to load this restaurant menu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  const filteredMenu = useMemo(() => {
    const query = search.trim().toLowerCase();
    return Object.fromEntries(
      Object.entries(menu).map(([category, dishes]) => [
        category,
        dishes.filter(
          (dish) =>
            (dietaryFilter === "all" ||
              (dietaryFilter === "veg"
                ? dish.isVeg === true
                : dish.isVeg === false)) &&
            (!query ||
              dish.name.toLowerCase().includes(query) ||
              dish.description?.toLowerCase().includes(query))
        ),
      ])
    );
  }, [menu, search, dietaryFilter]);

  const quickJump = (category) => {
    setActiveCategory(category);
    document
      .getElementById(`category-${category.replace(/\s+/g, "-")}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const getDishCartItem = (dish) =>
    items.find(
      (item) =>
        item.id === dish._id &&
        item.portionSize === "Regular" &&
        item.spiceLevel === "" &&
        item.addOns.length === 0
    );

  const addBaseDish = (dish) => {
    addItem({
      id: dish._id,
      name: dish.name,
      description: dish.description,
      image: dish.image,
      isVeg: dish.isVeg,
      restaurantName: restaurant.name,
      restaurantCuisine: (restaurant.cuisine || []).join(" • "),
      restaurantArea: restaurant.address || "",
      restaurantImage: restaurant.coverImage || restaurant.logoImage || "",
      portionSize: "Regular",
      spiceLevel: "",
      addOns: [],
      quantity: 1,
      unitPrice: dish.price,
    });
  };

  const addCustomizedDish = (configuredItem) => {
    addItem({
      ...configuredItem,
      restaurantName: restaurant.name,
      restaurantCuisine: (restaurant.cuisine || []).join(" • "),
      restaurantArea: restaurant.address || "",
      restaurantImage: restaurant.coverImage || restaurant.logoImage || "",
    });
    setSelectedDish(null);
  };

  return {
    navigate,
    restaurant,
    categories,
    filteredMenu,
    search,
    setSearch,
    dietaryFilter,
    setDietaryFilter,
    activeCategory,
    selectedDish,
    setSelectedDish,
    loading,
    error,
    totalItems,
    totalPrice,
    quickJump,
    getDishCartItem,
    addBaseDish,
    addCustomizedDish,
    updateQuantity,
  };
}
