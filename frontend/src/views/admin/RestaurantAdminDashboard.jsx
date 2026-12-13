import { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgePercent,
  Bell,
  Bike,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Tag,
  TrendingUp,
  Utensils,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAdminController } from "../../controllers/useAdminController";
import {
  formatMoney,
  orderStatusLabels,
  viewLabels,
} from "../../models/adminModel";
import "./restaurant-admin.css";

function StatCard({ icon: Icon, label, value, change, tone = "orange" }) {
  return (
    <article className="ra-stat-card">
      <div className={`ra-stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div className="ra-stat-label">{label}</div>
      <div className="ra-stat-value">{value}</div>
      <div className="ra-stat-change">
        <span>
          <ArrowUpRight size={14} /> {change}
        </span>
        <span>vs last month</span>
      </div>
    </article>
  );
}

function EmptyState({ title, description, action }) {
  return (
    <div className="ra-empty">
      <span className="ra-empty-icon">
        <Utensils size={23} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function MenuItemModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(
    item || {
      name: "",
      category: "Starters",
      price: "",
      isVeg: true,
      available: true,
      image: "",
    }
  );
  const [formError, setFormError] = useState("");

  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    const price = Number(form.price);
    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setFormError("Add a dish name, category, and a price greater than zero.");
      return;
    }
    onSave({
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      price,
    });
  };

  return (
    <div
      className="ra-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="ra-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ra-dish-title"
      >
        <div className="ra-modal-heading">
          <div>
            <span className="ra-eyebrow">YOUR MENU</span>
            <h2 id="ra-dish-title">{item ? "Edit dish" : "Add a new dish"}</h2>
          </div>
          <button
            type="button"
            className="ra-icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>
        <form className="ra-form" onSubmit={submit}>
          <label>
            Dish name
            <input
              autoFocus
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="e.g. Paneer Tikka"
            />
          </label>
          <div className="ra-form-row">
            <label>
              Category
              <input
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                placeholder="e.g. Starters"
              />
            </label>
            <label>
              Price (₹)
              <input
                type="number"
                min="1"
                step="1"
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="249"
              />
            </label>
          </div>
          <label>
            Image URL
            <input
              type="url"
              value={form.image}
              onChange={(event) => update("image", event.target.value)}
              placeholder="https://..."
            />
          </label>
          <div className="ra-form-row ra-form-options">
            <label className="ra-choice">
              <span>Food type</span>
              <button
                type="button"
                className={`ra-toggle ${form.isVeg ? "on" : ""}`}
                onClick={() => update("isVeg", !form.isVeg)}
                role="switch"
                aria-checked={form.isVeg}
              >
                <span />
              </button>
              <span>{form.isVeg ? "Vegetarian" : "Non-vegetarian"}</span>
            </label>
            <label className="ra-choice">
              <span>Availability</span>
              <button
                type="button"
                className={`ra-toggle ${form.available ? "on" : ""}`}
                onClick={() => update("available", !form.available)}
                role="switch"
                aria-checked={form.available}
              >
                <span />
              </button>
              <span>{form.available ? "In stock" : "Out of stock"}</span>
            </label>
          </div>
          {formError && (
            <p className="ra-form-error" role="alert">
              {formError}
            </p>
          )}
          <div className="ra-modal-actions">
            <button
              type="button"
              className="ra-button ra-button-quiet"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="ra-button ra-button-primary">
              {item ? "Save changes" : "Add dish"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function RestaurantAdminDashboard() {
  const {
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
    updateOrder,
    updateRestaurant,
    removeRestaurant,
    updateUser,
    removeUser,
    createPromotion,
    togglePromotion,
    clearWorkspace,
  } = useAdminController();

  const isAdmin = portal === "admin";
  const selectedView =
    view === "overview"
      ? isAdmin
        ? "Platform overview"
        : "Partner overview"
      : viewLabels[view];

  const renderOrderActions = (order) => {
    if (order.status === "placed") {
      return (
        <div className="ra-row-actions">
          <button
            type="button"
            className="ra-button ra-button-primary ra-button-small"
            onClick={() => updateOrder(order.id, "preparing")}
          >
            <Check size={14} /> Accept
          </button>
          <button
            type="button"
            className="ra-button ra-button-danger ra-button-small"
            onClick={() => updateOrder(order.id, "rejected")}
          >
            Reject
          </button>
        </div>
      );
    }
    if (order.status === "preparing") {
      return (
        <button
          type="button"
          className="ra-button ra-button-outline ra-button-small"
          onClick={() => updateOrder(order.id, "out_for_delivery")}
        >
          <Bike size={14} /> Dispatch
        </button>
      );
    }
    if (order.status === "out_for_delivery") {
      return (
        <button
          type="button"
          className="ra-button ra-button-outline ra-button-small"
          onClick={() => updateOrder(order.id, "delivered")}
        >
          <Check size={14} /> Mark delivered
        </button>
      );
    }
    return (
      <span className="ra-complete-label">
        <Check size={14} /> {orderStatusLabels[order.status]}
      </span>
    );
  };

  const renderOrderCards = (orders) =>
    orders.length ? (
      <div className="ra-order-list">
        {orders.map((order) => (
          <article className="ra-order-card" key={order.id}>
            <div className="ra-order-top">
              <div>
                <span className="ra-order-id">{order.id}</span>
                <span className="ra-order-time">
                  <Clock3 size={13} /> {order.placedAt}
                </span>
              </div>
              <span className={`ra-status-pill ${order.status}`}>
                {orderStatusLabels[order.status]}
              </span>
            </div>
            <div className="ra-order-customer">
              <span className="ra-avatar ra-avatar-small">
                {order.customer
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <strong>{order.customer}</strong>
                <span>{order.items}</span>
              </div>
            </div>
            <div className="ra-order-bottom">
              <strong>{formatMoney(order.total)}</strong>
              {renderOrderActions(order)}
            </div>
          </article>
        ))}
      </div>
    ) : (
      <EmptyState
        title="All caught up!"
        description="New orders will show up here as soon as customers place them."
      />
    );

  const renderPartnerOverview = () => (
    <>
      <div className="ra-stat-grid">
        <StatCard
          icon={Wallet}
          label="Today's sales"
          value={formatMoney(todaySales)}
          change="+12.8%"
        />
        <StatCard
          icon={ClipboardList}
          label="Orders today"
          value={workspace.orders.length}
          change="+8.2%"
          tone="blue"
        />
        <StatCard
          icon={Utensils}
          label="Menu items"
          value={workspace.menu.length}
          change={`${workspace.menu.filter((item) => item.available).length} in stock`}
          tone="green"
        />
        <StatCard
          icon={Activity}
          label="Average rating"
          value="4.8"
          change="+0.2"
          tone="purple"
        />
      </div>
      <section className="ra-panel">
        <div className="ra-panel-heading">
          <div>
            <span className="ra-eyebrow">LIVE QUEUE</span>
            <h2>
              Incoming orders{" "}
              <span className="ra-count">{partnerOrders.length}</span>
            </h2>
          </div>
          <button
            type="button"
            className="ra-link-button"
            onClick={() => selectView("orders", "partner")}
          >
            View all <ChevronRight size={16} />
          </button>
        </div>
        {renderOrderCards(partnerOrders.slice(0, 2))}
      </section>
      <section className="ra-panel ra-menu-preview">
        <div className="ra-panel-heading">
          <div>
            <span className="ra-eyebrow">YOUR BESTSELLERS</span>
            <h2>Popular menu items</h2>
          </div>
          <button
            type="button"
            className="ra-link-button"
            onClick={() => selectView("menu", "partner")}
          >
            Manage menu <ChevronRight size={16} />
          </button>
        </div>
        <div className="ra-bestseller-list">
          {workspace.menu.slice(0, 3).map((item, index) => (
            <div className="ra-bestseller-row" key={item.id}>
              <span className="ra-rank">0{index + 1}</span>
              <div className={`ra-food-dot ${item.isVeg ? "veg" : "nonveg"}`} />
              <strong>{item.name}</strong>
              <span>{item.category}</span>
              <b>{formatMoney(item.price)}</b>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const renderAdminOverview = () => (
    <>
      <div className="ra-stat-grid">
        <StatCard
          icon={ClipboardList}
          label="Total orders"
          value="24,680"
          change="+18.6%"
        />
        <StatCard
          icon={Wallet}
          label="Platform revenue"
          value="₹18.42L"
          change="+14.2%"
          tone="green"
        />
        <StatCard
          icon={Store}
          label="Active restaurants"
          value={activeRestaurants}
          change={`${pendingRestaurants} awaiting review`}
          tone="blue"
        />
        <StatCard
          icon={Users}
          label="Registered users"
          value="8,492"
          change="+9.4%"
          tone="purple"
        />
      </div>
      <div className="ra-admin-grid">
        <section className="ra-panel ra-revenue-panel">
          <div className="ra-panel-heading">
            <div>
              <span className="ra-eyebrow">PLATFORM ACTIVITY</span>
              <h2>Revenue overview</h2>
            </div>
            <button type="button" className="ra-select-button">
              This week <ChevronDown size={14} />
            </button>
          </div>
          <div className="ra-chart-summary">
            <strong>₹4,82,560</strong>
            <span className="ra-positive">
              <ArrowUpRight size={14} /> 16.8%
            </span>
            <small>vs previous week</small>
          </div>
          <div className="ra-chart" aria-label="Weekly platform revenue bar chart">
            {[46, 61, 52, 79, 58, 91, 72].map((height, index) => (
              <div className="ra-chart-column" key={index}>
                <span
                  style={{ height: `${height}%` }}
                  className={index === 5 ? "highlight" : ""}
                />
                <small>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="ra-panel ra-approval-panel">
          <div className="ra-panel-heading">
            <div>
              <span className="ra-eyebrow">NEEDS YOUR ATTENTION</span>
              <h2>Restaurant approvals</h2>
            </div>
            <span className="ra-pending-count">{pendingRestaurants} pending</span>
          </div>
          {workspace.restaurants.filter((restaurant) => restaurant.status === "pending")
            .length ? (
            workspace.restaurants
              .filter((restaurant) => restaurant.status === "pending")
              .map((restaurant) => (
                <div className="ra-approval-row" key={restaurant.id}>
                  <span className="ra-restaurant-avatar">
                    <Store size={18} />
                  </span>
                  <div>
                    <strong>{restaurant.name}</strong>
                    <span>{restaurant.location}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Approve ${restaurant.name}`}
                    className="ra-approve-icon"
                    onClick={() => updateRestaurant(restaurant.id, "active")}
                  >
                    <Check size={16} />
                  </button>
                </div>
              ))
          ) : (
            <p className="ra-small-note">No restaurant approvals waiting.</p>
          )}
          <button
            type="button"
            className="ra-link-button ra-approval-link"
            onClick={() => selectView("restaurants", "admin")}
          >
            Manage restaurants <ChevronRight size={16} />
          </button>
        </section>
      </div>
      <section className="ra-panel">
        <div className="ra-panel-heading">
          <div>
            <span className="ra-eyebrow">PLATFORM-WIDE</span>
            <h2>Promo codes</h2>
          </div>
          <button
            type="button"
            className="ra-link-button"
            onClick={() => selectView("promotions", "admin")}
          >
            Manage promotions <ChevronRight size={16} />
          </button>
        </div>
        <div className="ra-promo-strip">
          {workspace.promotions.slice(0, 3).map((promotion) => (
            <div className="ra-promo-chip" key={promotion.id}>
              <span className="ra-promo-icon">
                <Tag size={16} />
              </span>
              <div>
                <strong>{promotion.code}</strong>
                <span>
                  {promotion.type === "percentage"
                    ? `${promotion.discount}% off`
                    : `${formatMoney(promotion.discount)} off`}
                </span>
              </div>
              <span
                className={`ra-status-pill ${
                  promotion.active ? "active" : "inactive"
                }`}
              >
                {promotion.active ? "Active" : "Paused"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const renderMenu = () => (
    <section className="ra-panel">
      <div className="ra-panel-heading ra-menu-heading">
        <div>
          <span className="ra-eyebrow">SPICE JUNCTION · MENU</span>
          <h2>
            Menu items <span className="ra-count">{workspace.menu.length}</span>
          </h2>
          <p>Keep your dishes fresh, accurate, and ready to order.</p>
        </div>
        <button
          type="button"
          className="ra-button ra-button-primary"
          onClick={() => setDishModal({ mode: "new" })}
        >
          <Plus size={17} /> Add new dish
        </button>
      </div>
      <div className="ra-table-toolbar">
        <label className="ra-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu..."
          />
        </label>
        <span className="ra-availability-summary">
          <span className="ra-online-dot" />{" "}
          {workspace.menu.filter((item) => item.available).length} items available
        </span>
      </div>
      <div className="ra-table-wrap">
        <table className="ra-table">
          <thead>
            <tr>
              <th>Dish</th>
              <th>Category</th>
              <th>Price</th>
              <th>Availability</th>
              <th>
                <span className="ra-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredMenu.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="ra-dish-cell">
                    <img
                      src={item.image || "/images/image-fallback.svg"}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.src = "/images/image-fallback.svg";
                      }}
                    />
                    <span
                      className={`ra-food-dot ${item.isVeg ? "veg" : "nonveg"}`}
                    />
                    <strong>{item.name}</strong>
                  </div>
                </td>
                <td>{item.category}</td>
                <td className="ra-table-price">{formatMoney(item.price)}</td>
                <td>
                  <button
                    type="button"
                    className={`ra-stock-toggle ${
                      item.available ? "available" : ""
                    }`}
                    onClick={() => toggleDishAvailability(item.id)}
                  >
                    <span /> {item.available ? "In stock" : "Out of stock"}
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="ra-edit-button"
                    onClick={() => setDishModal(item)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredMenu.length && (
          <EmptyState
            title="No dishes found"
            description="Try another search or add a new dish."
          />
        )}
      </div>
    </section>
  );

  const renderOrders = () => (
    <section className="ra-panel">
      <div className="ra-panel-heading">
        <div>
          <span className="ra-eyebrow">SPICE JUNCTION · LIVE QUEUE</span>
          <h2>
            Order management{" "}
            <span className="ra-count">{partnerOrders.length} active</span>
          </h2>
          <p>Accept incoming orders and keep each customer updated.</p>
        </div>
        <span className="ra-live-badge">
          <span /> Live
        </span>
      </div>
      {renderOrderCards(workspace.orders)}
    </section>
  );

  const renderRestaurants = () => (
    <section className="ra-panel">
      <div className="ra-panel-heading ra-menu-heading">
        <div>
          <span className="ra-eyebrow">PLATFORM DIRECTORY</span>
          <h2>
            Restaurant management{" "}
            <span className="ra-count">{workspace.restaurants.length}</span>
          </h2>
          <p>Review partner applications and manage listing access.</p>
        </div>
        <label className="ra-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a restaurant..."
          />
        </label>
      </div>
      <div className="ra-table-wrap">
        <table className="ra-table ra-restaurants-table">
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>Location</th>
              <th>Rating</th>
              <th>Orders</th>
              <th>Status</th>
              <th>
                <span className="ra-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredRestaurants.map((restaurant) => (
              <tr key={restaurant.id}>
                <td>
                  <div className="ra-restaurant-cell">
                    <span className="ra-restaurant-avatar">
                      <Store size={17} />
                    </span>
                    <span>
                      <strong>{restaurant.name}</strong>
                      <small>{restaurant.cuisine}</small>
                    </span>
                  </div>
                </td>
                <td>{restaurant.location}</td>
                <td>{restaurant.rating ? `★ ${restaurant.rating}` : "—"}</td>
                <td>{restaurant.orders.toLocaleString("en-IN")}</td>
                <td>
                  <span className={`ra-status-pill ${restaurant.status}`}>
                    {restaurant.status}
                  </span>
                </td>
                <td>
                  <div className="ra-row-actions">
                    {restaurant.status === "pending" && (
                      <button
                        type="button"
                        className="ra-button ra-button-primary ra-button-small"
                        onClick={() => updateRestaurant(restaurant.id, "active")}
                      >
                        Approve
                      </button>
                    )}
                    {restaurant.status === "active" && (
                      <button
                        type="button"
                        className="ra-edit-button"
                        onClick={() =>
                          updateRestaurant(restaurant.id, "suspended")
                        }
                      >
                        Suspend
                      </button>
                    )}
                    {restaurant.status === "suspended" && (
                      <button
                        type="button"
                        className="ra-edit-button"
                        onClick={() => updateRestaurant(restaurant.id, "active")}
                      >
                        Reactivate
                      </button>
                    )}
                    <button
                      type="button"
                      className="ra-remove-button"
                      onClick={() => removeRestaurant(restaurant.id)}
                      aria-label={`Remove ${restaurant.name}`}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredRestaurants.length && (
          <EmptyState
            title="No restaurants found"
            description="Try adjusting your search."
          />
        )}
      </div>
    </section>
  );

  const renderUsers = () => (
    <section className="ra-panel">
      <div className="ra-panel-heading ra-menu-heading">
        <div>
          <span className="ra-eyebrow">CUSTOMER DIRECTORY</span>
          <h2>
            User accounts{" "}
            <span className="ra-count">{workspace.users.length}</span>
          </h2>
          <p>Review customer activity and manage platform access.</p>
        </div>
        <label className="ra-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a user..."
          />
        </label>
      </div>
      <div className="ra-table-wrap">
        <table className="ra-table ra-users-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Joined</th>
              <th>Orders</th>
              <th>Status</th>
              <th>
                <span className="ra-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="ra-restaurant-cell">
                    <span className="ra-avatar">
                      {user.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <span>
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </span>
                  </div>
                </td>
                <td>{user.joined}</td>
                <td>{user.orders}</td>
                <td>
                  <span className={`ra-status-pill ${user.status}`}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <div className="ra-row-actions">
                    <button
                      type="button"
                      className="ra-edit-button"
                      onClick={() =>
                        updateUser(
                          user.id,
                          user.status === "active" ? "suspended" : "active"
                        )
                      }
                    >
                      {user.status === "active" ? "Suspend" : "Reactivate"}
                    </button>
                    <button
                      type="button"
                      className="ra-remove-button"
                      onClick={() => removeUser(user.id)}
                      aria-label={`Remove ${user.name}`}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredUsers.length && (
          <EmptyState
            title="No users found"
            description="Try adjusting your search."
          />
        )}
      </div>
    </section>
  );

  const renderPromotions = () => (
    <div className="ra-promotions-layout">
      <section className="ra-panel">
        <div className="ra-panel-heading">
          <div>
            <span className="ra-eyebrow">ACTIVE CAMPAIGNS</span>
            <h2>Platform promo codes</h2>
            <p>Manage discounts available to every customer.</p>
          </div>
        </div>
        <div className="ra-promotion-list">
          {workspace.promotions.map((promotion) => (
            <article className="ra-promotion-card" key={promotion.id}>
              <span className="ra-promotion-icon">
                <BadgePercent size={21} />
              </span>
              <div className="ra-promotion-info">
                <strong>{promotion.code}</strong>
                <span>
                  {promotion.type === "percentage"
                    ? `${promotion.discount}% off`
                    : `${formatMoney(promotion.discount)} off`}{" "}
                  · {promotion.uses} redemptions
                </span>
              </div>
              <button
                type="button"
                className={`ra-toggle ${promotion.active ? "on" : ""}`}
                onClick={() => togglePromotion(promotion.id)}
                role="switch"
                aria-checked={promotion.active}
                aria-label={`${promotion.active ? "Pause" : "Activate"} ${
                  promotion.code
                }`}
              >
                <span />
              </button>
            </article>
          ))}
        </div>
      </section>
      <section className="ra-panel ra-create-promo">
        <div className="ra-panel-heading">
          <div>
            <span className="ra-eyebrow">GROW YOUR COMMUNITY</span>
            <h2>Create a promo</h2>
            <p>Launch a new offer across the platform.</p>
          </div>
        </div>
        <form className="ra-form" onSubmit={createPromotion}>
          <label>
            Promo code
            <input
              value={promoForm.code}
              onChange={(event) =>
                setPromoForm((current) => ({
                  ...current,
                  code: event.target.value,
                }))
              }
              placeholder="e.g. FIRSTORDER"
            />
          </label>
          <div className="ra-form-row">
            <label>
              Discount value
              <input
                type="number"
                min="1"
                value={promoForm.discount}
                onChange={(event) =>
                  setPromoForm((current) => ({
                    ...current,
                    discount: event.target.value,
                  }))
                }
                placeholder="20"
              />
            </label>
            <label>
              Discount type
              <select
                value={promoForm.type}
                onChange={(event) =>
                  setPromoForm((current) => ({
                    ...current,
                    type: event.target.value,
                  }))
                }
              >
                <option value="percentage">Percent off</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </label>
          </div>
          {promoError && (
            <p className="ra-form-error" role="alert">
              {promoError}
            </p>
          )}
          <button
            type="submit"
            className="ra-button ra-button-primary ra-full-button"
          >
            <Plus size={16} /> Create promo code
          </button>
        </form>
      </section>
    </div>
  );

  const renderContent = () => {
    if (view === "menu") return renderMenu();
    if (view === "orders") return renderOrders();
    if (view === "restaurants") return renderRestaurants();
    if (view === "users") return renderUsers();
    if (view === "promotions") return renderPromotions();
    return isAdmin ? renderAdminOverview() : renderPartnerOverview();
  };

  return (
    <div className="ra-app">
      <aside className={`ra-sidebar ${mobileSidebarOpen ? "open" : ""}`}>
        <div className="ra-brand">
          <span className="ra-brand-mark">
            <Utensils size={20} />
          </span>
          <span>
            FSOW<span className="ra-brand-dot">.</span>
            <small>PARTNER PORTAL</small>
          </span>
          <button
            type="button"
            className="ra-close-sidebar"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>
        <button
          type="button"
          className="ra-restaurant-switcher"
          onClick={() => selectPortal(isAdmin ? "partner" : "admin")}
        >
          <span className="ra-restaurant-logo">
            <Store size={18} />
          </span>
          <span>
            <strong>{isAdmin ? "FSOW Platform" : "Spice Junction"}</strong>
            <small>{isAdmin ? "Administrator" : "Restaurant partner"}</small>
          </span>
          <ChevronDown size={15} />
        </button>
        <span className="ra-nav-label">WORKSPACE</span>
        <nav className="ra-side-nav" aria-label="Dashboard sections">
          <button
            type="button"
            className={view === "overview" ? "active" : ""}
            onClick={() => selectView("overview")}
          >
            <LayoutDashboard size={18} /> Overview
          </button>
          {isAdmin ? (
            <>
              <button
                type="button"
                className={view === "restaurants" ? "active" : ""}
                onClick={() => selectView("restaurants")}
              >
                <Store size={18} /> Restaurants
                {pendingRestaurants > 0 && (
                  <span className="ra-nav-count">{pendingRestaurants}</span>
                )}
              </button>
              <button
                type="button"
                className={view === "promotions" ? "active" : ""}
                onClick={() => selectView("promotions")}
              >
                <BadgePercent size={18} /> Promo codes
              </button>
              <button
                type="button"
                className={view === "users" ? "active" : ""}
                onClick={() => selectView("users")}
              >
                <Users size={18} /> Users
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={view === "orders" ? "active" : ""}
                onClick={() => selectView("orders")}
              >
                <ClipboardList size={18} /> Orders
                {partnerOrders.length > 0 && (
                  <span className="ra-nav-count">{partnerOrders.length}</span>
                )}
              </button>
              <button
                type="button"
                className={view === "menu" ? "active" : ""}
                onClick={() => selectView("menu")}
              >
                <MenuIcon size={18} /> Menu management
              </button>
            </>
          )}
        </nav>
        <div className="ra-sidebar-bottom">
          <span className="ra-nav-label">SUPPORT</span>
          <button
            type="button"
            onClick={() => notify("Contact partners@fsow.in for support.")}
          >
            <CircleHelp size={18} /> Help center
          </button>
          <button
            type="button"
            onClick={() => notify("Workspace settings are up to date.")}
          >
            <Settings size={18} /> Settings
          </button>
          <div className="ra-user-profile">
            <span className="ra-avatar">{isAdmin ? "AD" : "SJ"}</span>
            <span>
              <strong>{isAdmin ? "Alex Morgan" : "Arjun Sharma"}</strong>
              <small>{isAdmin ? "Platform admin" : "Restaurant owner"}</small>
            </span>
            <button
              type="button"
              className="ra-profile-menu"
              onClick={clearWorkspace}
              aria-label="Reset demo data"
              title="Reset demo data"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobileSidebarOpen && (
        <button
          className="ra-sidebar-scrim"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      <main className="ra-main">
        <header className="ra-topbar">
          <button
            type="button"
            className="ra-mobile-menu"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <MenuIcon size={21} />
          </button>
          <div className="ra-breadcrumb">
            <span>FSOW</span>
            <ChevronRight size={14} />
            <strong>{selectedView}</strong>
          </div>
          <div className="ra-topbar-actions">
            <span className="ra-open-status">
              <span /> {isAdmin ? "Platform live" : "Restaurant open"}
            </span>
            <button
              type="button"
              className="ra-icon-button ra-notification"
              onClick={() =>
                notify(
                  isAdmin
                    ? `${pendingRestaurants} restaurant application${
                        pendingRestaurants === 1 ? "" : "s"
                      } need review.`
                    : `${partnerOrders.length} active order${
                        partnerOrders.length === 1 ? "" : "s"
                      } in your queue.`
                )
              }
              aria-label="Notifications"
            >
              <Bell size={18} />
              <i />
            </button>
            <span className="ra-topbar-divider" />
            <span className="ra-avatar">{isAdmin ? "AD" : "SJ"}</span>
            <span className="ra-topbar-user">
              <strong>{isAdmin ? "Alex Morgan" : "Arjun Sharma"}</strong>
              <small>{isAdmin ? "Administrator" : "Owner"}</small>
            </span>
            <button
              type="button"
              className="ra-profile-chevron"
              onClick={() =>
                notify(
                  isAdmin
                    ? "Signed in as platform administrator."
                    : "Signed in as restaurant owner."
                )
              }
              aria-label="Account options"
            >
              <MoreHorizontal size={19} />
            </button>
          </div>
        </header>
        <div className="ra-page">
          <div className="ra-page-heading">
            <div>
              <span className="ra-eyebrow">
                {isAdmin
                  ? "FSOW CONTROL CENTER"
                  : "SPICE JUNCTION · INDIRANAGAR"}
              </span>
              <h1>
                {view === "overview"
                  ? isAdmin
                    ? "Good afternoon, Alex"
                    : "Good afternoon, Arjun"
                  : selectedView}
                <span className="ra-wave">
                  {view === "overview" ? " ✨" : ""}
                </span>
              </h1>
              <p>
                {view === "overview"
                  ? isAdmin
                    ? "Here’s what’s happening across your food community today."
                    : "Here’s what’s happening at your restaurant today."
                  : isAdmin
                    ? "Keep the FSOW experience running smoothly for everyone."
                    : "Manage your menu and keep every order moving."}
              </p>
            </div>
            <div className="ra-heading-tools">
              <span className="ra-date-chip">
                <Clock3 size={15} /> Sunday, Dec 13
              </span>
              {view !== "overview" && (
                <button
                  type="button"
                  className="ra-icon-button"
                  onClick={() => notify("Everything is up to date.")}
                  aria-label="Refresh"
                >
                  <TrendingUp size={18} />
                </button>
              )}
            </div>
          </div>
          {storageError && (
            <div className="ra-alert" role="alert">
              <ShieldCheck size={17} /> {storageError}
            </div>
          )}
          {renderContent()}
          <footer className="ra-footer">
            <span>© 2026 FSOW · Crave it. Order it. Track it.</span>
            <span>
              <ShieldCheck size={14} /> Secure partner workspace
            </span>
          </footer>
        </div>
      </main>
      {dishModal && (
        <MenuItemModal
          item={dishModal.id ? dishModal : null}
          onClose={() => setDishModal(null)}
          onSave={saveDish}
        />
      )}
      {toast && (
        <div className="ra-toast" role="status">
          <Check size={17} /> {toast}
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default RestaurantAdminDashboard;
