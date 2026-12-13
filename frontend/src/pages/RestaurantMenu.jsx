import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Clock3, MapPin, Minus, Plus, Search, ShoppingBag, Star } from "lucide-react";
import DishCustomizationModal from "../components/DishCustomizationModal";
import { DietaryBadge } from "../components/DietaryBadge";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function RestaurantMenu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState({});
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [dietaryFilter, setDietaryFilter] = useState("all");
  const [activeCategory, setActiveCategory] = useState("");
  const [selectedDish, setSelectedDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { items, addItem, updateQuantity, totalItems, totalPrice } = useCart();
  const fallbackImage = "/images/image-fallback.svg";
  const fallbackRestaurantImage = "/images/image-fallback.svg";

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetch(`${API_BASE_URL}/api/restaurants/${id}/menu`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.error || `Unable to load restaurant menu (HTTP ${response.status}).`
          );
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        setRestaurant(data.restaurant);
        setMenu(data.menu);
        setCategories(data.categories);
        setActiveCategory(data.categories[0] || "");
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.message || "Unable to load this restaurant menu.");
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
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
        )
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
      unitPrice: dish.price
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-white p-6">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-64 rounded-xl bg-zinc-100" />
          <div className="mt-6 h-12 rounded-xl bg-zinc-100" />
          <div className="mt-6 h-40 rounded-xl bg-zinc-100" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-white p-6">
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-zinc-950">{error}</p>
          <p className="mt-2 text-sm text-zinc-600">
            Run the Python seed and confirm MongoDB is available.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white pb-28 text-zinc-950">
      <Navbar />

      <header className="mx-auto w-full max-w-[1280px] px-4 pt-4 sm:px-6">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          {restaurant.coverImage && (
            <img
              src={restaurant.coverImage}
              alt=""
              className="h-44 w-full object-cover sm:h-52 lg:h-60"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = fallbackRestaurantImage;
              }}
            />
          )}
          <div className="p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-3">
                  {restaurant.logoImage && (
                    <img
                      src={restaurant.logoImage}
                      alt={`${restaurant.name} logo`}
                      className="h-12 w-12 rounded-lg border border-zinc-200 bg-white p-1 object-contain"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.hidden = true;
                      }}
                    />
                  )}
                  <h1 className="text-3xl font-bold text-zinc-950">
                    {restaurant.name}
                  </h1>
                </div>
                <p className="mt-2 text-sm text-zinc-600">
                  {restaurant.cuisine?.join(" • ")}
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm text-zinc-600">
                  <MapPin size={15} /> {restaurant.address}
                </p>
              </div>
              <div className="flex gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-zinc-950 px-3 py-2 text-sm font-bold text-white">
                  <Star size={15} fill="currentColor" /> {restaurant.rating}
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-800">
                  <Clock3 size={15} /> {restaurant.deliveryTime}
                </div>
              </div>
            </div>

            {restaurant.offers?.length > 0 && (
              <div className="mt-5 flex gap-3 overflow-x-auto">
                {restaurant.offers.map((offer) => (
                  <div
                    key={offer}
                    className="min-w-fit rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700"
                  >
                    {offer}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="sticky top-16 z-30 mt-0 border-y border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto w-full max-w-[1280px] space-y-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => quickJump(category)}
                className={`relative shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeCategory === category
                    ? "border border-zinc-950 bg-zinc-950 text-white"
                    : "border border-zinc-300 bg-white text-zinc-800 hover:border-orange-500"
                }`}
              >
                {activeCategory === category && (
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-orange-500" />
                )}
                {category}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-zinc-300 px-3">
              <Search size={16} className="shrink-0 text-zinc-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search dishes"
                className="w-full min-w-0 py-2 text-sm outline-none"
              />
            </label>
            <div
              role="group"
              aria-label="Filter dishes by dietary preference"
              className="flex w-full items-center gap-1 rounded-xl border border-zinc-300 bg-white p-1 sm:w-auto"
            >
              <button
                type="button"
                onClick={() => setDietaryFilter("all")}
                aria-pressed={dietaryFilter === "all"}
                className={`flex-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold sm:flex-none sm:px-3 sm:text-sm ${
                  dietaryFilter === "all"
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-700 hover:text-orange-600"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setDietaryFilter("veg")}
                aria-pressed={dietaryFilter === "veg"}
                className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold sm:flex-none sm:gap-2 sm:px-3 sm:text-sm ${
                  dietaryFilter === "veg"
                    ? "border border-green-600 bg-green-50 text-green-800"
                    : "text-zinc-700 hover:text-green-700"
                }`}
              >
                <DietaryBadge isVeg size="sm" />
                Veg Only
              </button>
              <button
                type="button"
                onClick={() => setDietaryFilter("nonveg")}
                aria-pressed={dietaryFilter === "nonveg"}
                className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold sm:flex-none sm:gap-2 sm:px-3 sm:text-sm ${
                  dietaryFilter === "nonveg"
                    ? "border border-red-600 bg-red-50 text-red-800"
                    : "text-zinc-700 hover:text-red-700"
                }`}
              >
                <DietaryBadge isVeg={false} size="sm" />
                Non-Veg Only
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
        {categories.map((category) => {
          const dishes = filteredMenu[category] || [];
          if (dishes.length === 0) return null;
          return (
            <section
              key={category}
              id={`category-${category.replace(/\s+/g, "-")}`}
              className="scroll-mt-64 py-8 sm:scroll-mt-48"
            >
              <h2 className="mb-4 text-2xl font-bold text-zinc-950">
                {category}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {dishes.map((dish) => (
                  <article
                    key={dish._id}
                    className="grid grid-cols-[minmax(0,1fr)_112px] gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:grid-cols-[minmax(0,1fr)_132px] sm:gap-4 sm:p-4"
                  >
                    <div className="min-w-0">
                      <div className="mb-2 flex items-center gap-2">
                        <DietaryBadge isVeg={dish.isVeg} />
                        <h3 className="min-w-0 text-sm font-bold leading-snug text-zinc-950 sm:text-base">
                          {dish.name}
                        </h3>
                      </div>
                      <p className="mt-1 text-sm font-bold text-zinc-950">
                        ₹{dish.price}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-zinc-600">
                        {dish.description}
                      </p>
                      {(() => {
                        const cartItem = getDishCartItem(dish);
                        if (!cartItem) {
                          return (
                            <button
                              type="button"
                              onClick={() =>
                                dish.customizations?.portionSizes?.length ||
                                dish.customizations?.spiceLevels?.length ||
                                dish.customizations?.addOns?.length
                                  ? setSelectedDish(dish)
                                  : addBaseDish(dish)
                              }
                              className="mt-4 rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                            >
                              Add
                            </button>
                          );
                        }
                        return (
                          <div className="mt-4 inline-flex items-center rounded-xl border border-orange-500 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(cartItem, cartItem.quantity - 1)
                              }
                              className="grid h-9 w-9 place-items-center text-orange-600"
                              aria-label={`Decrease ${dish.name}`}
                            >
                              <Minus size={15} />
                            </button>
                            <span className="min-w-7 text-center text-sm font-bold text-zinc-950">
                              {cartItem.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(cartItem, cartItem.quantity + 1)
                              }
                              className="grid h-9 w-9 place-items-center text-orange-600"
                              aria-label={`Increase ${dish.name}`}
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                    {dish.image && (
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-28 w-full rounded-xl object-cover sm:h-32"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallbackImage;
                        }}
                      />
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </section>

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4">
          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="mx-auto flex w-full max-w-3xl items-center justify-between rounded-xl bg-zinc-950 px-5 py-4 text-white shadow-xl"
          >
            <span className="flex items-center gap-2 font-bold">
              <ShoppingBag size={20} />
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
            <span className="rounded-xl bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600">
              View Cart <span aria-hidden="true">→</span> · ₹{totalPrice}
            </span>
          </button>
        </div>
      )}

      {selectedDish && (
        <DishCustomizationModal
          dish={selectedDish}
          restaurant={restaurant}
          onClose={() => setSelectedDish(null)}
          onAdd={addItem}
        />
      )}
    </main>
  );
}

