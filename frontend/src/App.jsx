
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Star,
  Clock,
  SlidersHorizontal,
  ArrowRight,
  Utensils,
  Bike,
  Heart
} from "lucide-react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate
} from "react-router-dom";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import RestaurantMenu from "./pages/RestaurantMenu";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage
} from "./modules/auth/AuthPages";
import ProfilePage from "./modules/auth/ProfilePage";
import ProtectedRoute from "./modules/auth/ProtectedRoute";
import OrdersDashboard from "./modules/orders/pages/OrdersDashboard";
import RestaurantAdminDashboard from "./modules/restaurant-admin/RestaurantAdminDashboard";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const cuisineIcons = {
  Biryani: "🍛",
  Beverages: "🥤",
  Cafe: "☕",
  Continental: "🍽️",
  Hyderabadi: "🍲",
  Kebabs: "🍢",
  Mughlai: "🍛",
  "North Indian": "🍲"
};

const deliveryMinutes = (restaurant) => {
  const times = restaurant.deliveryTime?.match(/\d+/g);
  return times ? Number(times[times.length - 1]) : 60;
};

function RestaurantDiscovery() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [restaurantError, setRestaurantError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [maxTime, setMaxTime] = useState("60");
  const [sort, setSort] = useState("relevance");
  const { user, logout, toggleWishlist, isWishlisted } = useAuth();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/restaurants`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unable to load restaurants (HTTP ${response.status}).`);
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.restaurants)) {
          throw new Error("The restaurant API returned an invalid response.");
        }
        setRestaurants(data.restaurants);
      })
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
  const categories = [
    { name: "All", emoji: "🍽️" },
    ...cuisines.map((name) => ({
      name,
      emoji: cuisineIcons[name] || "🍴"
    }))
  ];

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

      const matchesRating =
        restaurant.rating >= Number(minRating);

      const matchesTime =
        deliveryMinutes(restaurant) <= Number(maxTime);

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

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">🍴</span>
          FSOW<span className="logo-dot">.</span>
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">
            Home
          </a>
          <a href="#categories">
            Categories
          </a>
          <a href="#restaurants">
            Restaurants
          </a>
          <button
            type="button"
            className="nav-btn"
            onClick={() => navigate("/orders")}
          >
            My Orders
          </button>
          <Link to="/partner">Partner portal</Link>
        </nav>

        <div className="nav-right">
          <div className="location">
            <MapPin size={17} />
            <span>Bengaluru, India</span>
          </div>

          {user?.name ? (
            <div className="nav-auth">
              <Link to="/profile" className="nav-user-pill">
                Hi, {user.name}
              </Link>
              <button type="button" className="nav-logout-btn" onClick={logout}>
                Sign Out
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="nav-auth-login">Login</Link>
              <Link to="/register" className="nav-auth-register">Register</Link>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">GOOD FOOD, GOOD MOOD ❤️</span>

          <h1>
            Discover food<br />
            <span>you'll love.</span>
          </h1>

          <p>
            Explore amazing restaurants and delicious dishes
            delivered straight to your doorstep.
          </p>

          <div className="search-box">
            <Search size={21} />
            <input
              type="text"
              placeholder="Search restaurants or cuisines..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                document.getElementById("restaurants")?.scrollIntoView({
                  behavior: "smooth"
                });
              }}
            />
            <button onClick={() =>
              document.getElementById("restaurants")?.scrollIntoView({
                behavior: "smooth"
              })
            }>
              Search
            </button>
          </div>

          <div className="hero-features">
            <span><Bike size={17} /> Fast Delivery</span>
            <span><Star size={17} /> Top Restaurants</span>
            <span><Utensils size={17} /> Fresh Food</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/images/spice-junction-banner.jpg"
            alt="Spice Junction restaurant"
          />
          <div className="floating-card">
            <span>⭐ 4.9/5</span>
            <small>Customer Favourite</small>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE BY TASTE</span>
            <h2>What's on your mind?</h2>
          </div>
          <span className="heading-note">Choose your favourite cuisine</span>
        </div>

        <div className="category-list">
          {categories.map((item) => (
            <button
              key={item.name}
              className={`category-item ${
                category === item.name ? "selected" : ""
              }`}
              onClick={() => {
                setCategory(item.name);
                document.getElementById("restaurants")?.scrollIntoView({
                  behavior: "smooth"
                });
              }}
            >
              <span className="category-emoji">{item.emoji}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Restaurants */}
      <section className="section restaurant-section" id="restaurants">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDPICKED FOR YOU</span>
            <h2>Popular Restaurants</h2>
            <p className="section-description">
              Find your next favourite meal.
            </p>
          </div>
          <span className="restaurant-count">
            {filteredRestaurants.length} Restaurants
          </span>
        </div>

        {/* Filters */}
        <div className="filter-panel">
          <div className="filter-title">
            <SlidersHorizontal size={18} />
            <span>Filters</span>
          </div>

          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
          >
            <option value="0">All Ratings</option>
            <option value="4">4.0+ Rating</option>
            <option value="4.5">4.5+ Rating</option>
          </select>

          <select
            value={maxTime}
            onChange={(e) => setMaxTime(e.target.value)}
          >
            <option value="60">Any Delivery Time</option>
            <option value="30">Under 30 Minutes</option>
            <option value="40">Under 40 Minutes</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="rating">Top Rated</option>
            <option value="delivery">Fast Delivery</option>
          </select>

          <button
            className="reset-button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setMinRating("0");
              setMaxTime("60");
              setSort("relevance");
            }}
          >
            Reset
          </button>
        </div>

        {/* Restaurant Cards */}
        <div className="restaurant-grid">
          {loadingRestaurants ? (
            <div className="empty-state">
              <p>Loading restaurants…</p>
            </div>
          ) : restaurantError ? (
            <div className="empty-state">
              <h3>Restaurants could not be loaded</h3>
              <p>{restaurantError}</p>
            </div>
          ) : filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((restaurant) => (
              <article className="restaurant-card" key={restaurant._id}>
                <div className="restaurant-image">
                  <img
                    src={restaurant.coverImage || "/images/image-fallback.svg"}
                    alt={restaurant.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "/images/image-fallback.svg";
                    }}
                  />
                  {restaurant.logoImage && (
                    <img
                      src={restaurant.logoImage}
                      alt={`${restaurant.name} logo`}
                      className="absolute right-3 top-3 h-16 w-16 rounded-lg border border-zinc-200 bg-white p-1 object-contain shadow-sm"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.hidden = true;
                      }}
                    />
                  )}
                  {restaurant.offers?.[0] && (
                    <span className="offer-tag">{restaurant.offers[0]}</span>
                  )}
                  <button
                    type="button"
                    className={`wishlist-heart-btn ${isWishlisted(restaurant._id) ? "active" : ""}`}
                    aria-label={`Save ${restaurant.name} to wishlist`}
                    onClick={() => {
                      if (!user) {
                        navigate("/login");
                        return;
                      }
                      toggleWishlist(restaurant);
                    }}
                  >
                    <Heart
                      size={16}
                      fill={isWishlisted(restaurant._id) ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div className="restaurant-info">
                  <div className="restaurant-title">
                    <h3>{restaurant.name}</h3>
                    <span className="rating">
                      <Star size={14} fill="currentColor" />
                      {restaurant.rating}
                    </span>
                  </div>

                  <p className="cuisine">
                    {(restaurant.cuisine || []).join(" • ")}
                  </p>

                  <div className="restaurant-details">
                    <span>
                      <Clock size={15} /> {restaurant.deliveryTime}
                    </span>
                    <span>
                      <MapPin size={14} /> {restaurant.address}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="view-menu-button"
                    onClick={() => navigate(`/restaurant/${restaurant._id}`)}
                  >
                    Explore menu <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <span>🍽️</span>
              <h3>No restaurants found</h3>
              <p>Try changing your search or filters.</p>
              <button onClick={() => {
                setSearch("");
                setCategory("All");
                setMinRating("0");
                setMaxTime("60");
              }}>
                Clear Filters <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#" className="logo">
          🍴 FSOW<span className="logo-dot">.</span>
        </a>
        <p>Crave It. Order It. Track It.</p>
        <p>© 2026 FSOW - Food Service on the Web</p>
      </footer>

    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RestaurantDiscovery />} />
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
            <Route path="/restaurant/:id" element={<RestaurantMenu />} />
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

export default App;
