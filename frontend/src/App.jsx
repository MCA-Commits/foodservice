
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Star,
  Clock,
  SlidersHorizontal,
  ArrowRight,
  Utensils,
  Leaf,
  Bike
} from "lucide-react";
import "./App.css";

const restaurants = [
  {
    id: 1,
    name: "Paradise Biryani",
    cuisine: "Biryani",
    type: "Non-Veg",
    rating: 4.8,
    price: 350,
    time: 25,
    image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700",
    offer: "20% OFF"
  },
  {
    id: 2,
    name: "Pizza Paradise",
    cuisine: "Pizza",
    type: "Veg",
    rating: 4.5,
    price: 450,
    time: 30,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700",
    offer: "FREE DELIVERY"
  },
  {
    id: 3,
    name: "Annapoorna Restaurant",
    cuisine: "South Indian",
    type: "Veg",
    rating: 4.7,
    price: 200,
    time: 20,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700",
    offer: "15% OFF"
  },
  {
    id: 4,
    name: "Burger King",
    cuisine: "Burger",
    type: "Non-Veg",
    rating: 4.3,
    price: 300,
    time: 35,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",
    offer: "10% OFF"
  },
  {
    id: 5,
    name: "Chinese Wok",
    cuisine: "Chinese",
    type: "Veg",
    rating: 4.2,
    price: 250,
    time: 40,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700",
    offer: "SPECIAL DEAL"
  },
  {
    id: 6,
    name: "Cream Stone",
    cuisine: "Desserts",
    type: "Veg",
    rating: 4.6,
    price: 180,
    time: 20,
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700",
    offer: "BUY 1 GET 1"
  }
];

const categories = [
  { name: "All", emoji: "🍽️" },
  { name: "Biryani", emoji: "🍛" },
  { name: "Pizza", emoji: "🍕" },
  { name: "South Indian", emoji: "🥞" },
  { name: "Burger", emoji: "🍔" },
  { name: "Chinese", emoji: "🥡" },
  { name: "Desserts", emoji: "🍨" }
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [foodType, setFoodType] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [maxTime, setMaxTime] = useState("60");
  const [sort, setSort] = useState("relevance");
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem("fsowSession");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    try {
      localStorage.removeItem("fsowSession");
    } catch {
      // Ignore storage error
    }
    setSession(null);
  };

  const filteredRestaurants = useMemo(() => {
    let result = restaurants.filter((restaurant) => {
      const matchesSearch =
        restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
        restaurant.cuisine.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || restaurant.cuisine === category;

      const matchesType =
        foodType === "All" || restaurant.type === foodType;

      const matchesRating =
        restaurant.rating >= Number(minRating);

      const matchesTime =
        restaurant.time <= Number(maxTime);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesType &&
        matchesRating &&
        matchesTime
      );
    });

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "delivery") {
      result.sort((a, b) => a.time - b.time);
    } else if (sort === "price") {
      result.sort((a, b) => a.price - b.price);
    }

    return result;
  }, [search, category, foodType, minRating, maxTime, sort]);

  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">🍴</span>
          FSOW<span className="logo-dot">.</span>
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#categories">Categories</a>
          <a href="#restaurants">Restaurants</a>
        </nav>

        <div className="nav-right">
          <div className="location">
            <MapPin size={17} />
            <span>Chennai, India</span>
          </div>

          {session?.name ? (
            <div className="nav-auth">
              <span className="nav-user-pill">Hi, {session.name}</span>
              <button type="button" className="nav-logout-btn" onClick={handleLogout}>
                Sign Out
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <a href="/login.html" className="nav-auth-login">Login</a>
              <a href="/register.html" className="nav-auth-register">Register</a>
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
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900"
            alt="Delicious food spread"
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
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
          >
            <option value="All">All Food</option>
            <option value="Veg">Pure Veg</option>
            <option value="Non-Veg">Non-Veg</option>
          </select>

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
            <option value="price">Cost: Low to High</option>
          </select>

          <button
            className="reset-button"
            onClick={() => {
              setSearch("");
              setCategory("All");
              setFoodType("All");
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
          {filteredRestaurants.length > 0 ? (
            filteredRestaurants.map((restaurant) => (
              <article className="restaurant-card" key={restaurant.id}>
                <div className="restaurant-image">
                  <img src={restaurant.image} alt={restaurant.name} />
                  <span className="offer-tag">{restaurant.offer}</span>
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
                    {restaurant.cuisine} • {restaurant.type}
                  </p>

                  <div className="restaurant-details">
                    <span>
                      <Clock size={15} /> {restaurant.time} mins
                    </span>
                    <span>₹{restaurant.price} for two</span>
                  </div>

                  <div className="delivery-label">
                    <Leaf size={14} />
                    Freshly prepared
                  </div>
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
                setFoodType("All");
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

export default App;
