import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../models/AuthContext";
import {
  cuisineIcons,
  deliveryMinutes,
  fetchRestaurants,
} from "../models/restaurantModel";

export function useRestaurantDiscoveryController() {
  const navigate = useNavigate();
  const { user, logout, toggleWishlist, isWishlisted } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [restaurantError, setRestaurantError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [maxTime, setMaxTime] = useState("60");
  const [sort, setSort] = useState("relevance");

  useEffect(() => {
    const controller = new AbortController();
    fetchRestaurants(controller.signal)
      .then((data) => setRestaurants(data))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setRestaurantError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingRestaurants(false);
        }
      });

    return () => controller.abort();
  }, []);

  const cuisines = useMemo(
    () =>
      [...new Set(restaurants.flatMap((restaurant) => restaurant.cuisine || []))]
        .sort((first, second) => first.localeCompare(second)),
    [restaurants]
  );

  const categories = useMemo(
    () => [
      { name: "All", emoji: "🍽️" },
      ...cuisines.map((name) => ({
        name,
        emoji: cuisineIcons[name] || "🍴",
      })),
    ],
    [cuisines]
  );

  const filteredRestaurants = useMemo(() => {
    const result = restaurants.filter((restaurant) => {
      const restaurantCuisines = restaurant.cuisine || [];
      const matchesSearch =
        restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
        restaurantCuisines.some((cuisine) =>
          cuisine.toLowerCase().includes(search.toLowerCase())
        ) ||
        restaurant.description?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || restaurantCuisines.includes(category);
      const matchesRating = restaurant.rating >= Number(minRating);
      const matchesTime = deliveryMinutes(restaurant) <= Number(maxTime);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesRating &&
        matchesTime
      );
    });

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "delivery") {
      result.sort((a, b) => deliveryMinutes(a) - deliveryMinutes(b));
    }

    return result;
  }, [restaurants, search, category, minRating, maxTime, sort]);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setMinRating("0");
    setMaxTime("60");
    setSort("relevance");
  };

  const handleToggleWishlist = (restaurant) => {
    if (!user) {
      navigate("/login");
      return;
    }
    toggleWishlist(restaurant);
  };

  return {
    navigate,
    user,
    logout,
    isWishlisted,
    handleToggleWishlist,
    loadingRestaurants,
    restaurantError,
    search,
    setSearch,
    category,
    setCategory,
    minRating,
    setMinRating,
    maxTime,
    setMaxTime,
    sort,
    setSort,
    categories,
    filteredRestaurants,
    resetFilters,
  };
}
