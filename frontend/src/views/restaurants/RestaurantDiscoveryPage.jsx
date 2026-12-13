import {
  ArrowRight,
  Bike,
  Clock,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  Utensils,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useRestaurantDiscoveryController } from "../../controllers/useRestaurantDiscoveryController";
import "../../App.css";

function RestaurantDiscoveryPage() {
  const {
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
  } = useRestaurantDiscoveryController();

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">🍴</span>
          FSOW<span className="logo-dot">.</span>
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">
            Home
          </a>
          <a href="#categories">Categories</a>
          <a href="#restaurants">Restaurants</a>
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
              <Link to="/login" className="nav-auth-login">
                Login
              </Link>
              <Link to="/register" className="nav-auth-register">
                Register
              </Link>
            </div>
          )}
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-tag">GOOD FOOD, GOOD MOOD ❤️</span>

          <h1>
            Discover food
            <br />
            <span>you&apos;ll love.</span>
          </h1>

          <p>
            Explore amazing restaurants and delicious dishes delivered straight
            to your doorstep.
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
                  behavior: "smooth",
                });
              }}
            />
            <button
              type="button"
              onClick={() =>
                document.getElementById("restaurants")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              Search
            </button>
          </div>

          <div className="hero-features">
            <span>
              <Bike size={17} /> Fast Delivery
            </span>
            <span>
              <Star size={17} /> Top Restaurants
            </span>
            <span>
              <Utensils size={17} /> Fresh Food
            </span>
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

      <section className="section" id="categories">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE BY TASTE</span>
            <h2>What&apos;s on your mind?</h2>
          </div>
          <span className="heading-note">Choose your favourite cuisine</span>
        </div>

        <div className="category-list">
          {categories.map((item) => (
            <button
              type="button"
              key={item.name}
              className={`category-item ${
                category === item.name ? "selected" : ""
              }`}
              onClick={() => {
                setCategory(item.name);
                document.getElementById("restaurants")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              <span className="category-emoji">{item.emoji}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </section>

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

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Sort: Relevance</option>
            <option value="rating">Top Rated</option>
            <option value="delivery">Fast Delivery</option>
          </select>

          <button type="button" className="reset-button" onClick={resetFilters}>
            Reset
          </button>
        </div>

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
                    className={`wishlist-heart-btn ${
                      isWishlisted(restaurant._id) ? "active" : ""
                    }`}
                    aria-label={`Save ${restaurant.name} to wishlist`}
                    onClick={() => handleToggleWishlist(restaurant)}
                  >
                    <Heart
                      size={16}
                      fill={
                        isWishlisted(restaurant._id) ? "currentColor" : "none"
                      }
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
              <button type="button" onClick={resetFilters}>
                Clear Filters <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </section>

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

export default RestaurantDiscoveryPage;
