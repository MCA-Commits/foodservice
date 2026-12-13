import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  History,
  RotateCcw,
  Star,
} from "lucide-react";
import Navbar from "../../../components/Navbar";
import { useCart } from "../../../context/CartContext";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  calculateOrderTotals,
  formatINR,
  getItemLineTotal,
  initialMockOrders,
} from "../mockOrders";
import OrderTracker from "../components/OrderTracker";
import InvoiceModal from "../components/InvoiceModal";
import ReviewModal from "../components/ReviewModal";
import "../orders.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function toDashboardOrder(order) {
  const address = order.address || {};
  const taxableSubtotal = Math.max(0, order.subtotal - order.discount);
  const paymentLabels = {
    upi: "UPI",
    card: "Credit / Debit Card",
    netbanking: "Net Banking",
    cod: "Cash on Delivery"
  };
  const items = (order.items || []).map((item, index) => ({
    id: `${order.orderId}-${item.menuItemId || index}`,
    name: item.name,
    isVeg: item.isVeg,
    quantity: item.quantity,
    portion: item.portionSize || "Regular",
    basePrice: item.price,
    addons: (item.addOns || []).map((name) => ({ name, price: 0 }))
  }));

  return {
    id: order.orderId,
    status: String(order.status || "placed").replace(/-/g, "_").replace(/ /g, "_"),
    etaMinutes: order.status === "preparing" ? 20 : 32,
    placedAt: order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN")
      : "Just now",
    deliveredAt: order.status === "delivered" ? "Delivered" : null,
    restaurantName: order.restaurantName || "FSOW Restaurant",
    restaurantCuisine: order.restaurantCuisine || "",
    restaurantArea: order.restaurantArea || address.city || "",
    restaurantImage: order.restaurantImage || "/images/image-fallback.svg",
    deliveryAddress: [
      address.line1,
      address.line2,
      [address.city, address.state, address.postalCode].filter(Boolean).join(", ")
    ].filter(Boolean).join(", "),
    paymentMethod: paymentLabels[order.paymentMethod] || order.paymentMethod,
    deliveryPartner: null,
    promoCode: order.couponCode || "",
    promoDiscount: order.discount || 0,
    packagingFee: 0,
    deliveryFee: order.deliveryFee || 0,
    gstRate: taxableSubtotal > 0 ? order.gst / taxableSubtotal : 0.05,
    items,
    review: null
  };
}

function OrdersDashboard({ onBackToHome }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, userId } = useCart();
  const [orders, setOrders] = useState(initialMockOrders);
  const [activeTab, setActiveTab] = useState("active");
  const [sessionCompletedIds, setSessionCompletedIds] = useState([]);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [dismissedOrderId, setDismissedOrderId] = useState("");
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/api/orders`, {
      headers: { "x-user-id": userId },
      signal: controller.signal
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || `Unable to load orders (HTTP ${response.status}).`);
        }
        return data;
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The orders API returned an invalid response.");
        }
        const serverOrders = data.map(toDashboardOrder);
        const serverOrderIds = new Set(serverOrders.map((order) => order.id));
        setOrders((current) => [
          ...serverOrders.map((order) => ({
            ...order,
            review: current.find((saved) => saved.id === order.id)?.review || null
          })),
          ...current.filter((order) => !serverOrderIds.has(order.id))
        ]);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setOrdersError(error.message);
      });

    return () => controller.abort();
  }, [userId]);

  const displayedToastMessage = toastMessage ||
    (location.state?.newOrderId !== dismissedOrderId
      ? location.state?.newOrderId
        ? `Order ${location.state.newOrderId} placed successfully.`
        : ""
      : "");

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status !== "delivered" ||
          sessionCompletedIds.includes(order.id)
      ),
    [orders, sessionCompletedIds]
  );

  const pastOrders = useMemo(
    () => orders.filter((order) => order.status === "delivered"),
    [orders]
  );

  const liveOrderCount = useMemo(
    () => orders.filter((order) => order.status !== "delivered").length,
    [orders]
  );

  const invoiceOrder = useMemo(
    () => orders.find((order) => order.id === invoiceOrderId) || null,
    [orders, invoiceOrderId]
  );

  const reviewOrder = useMemo(
    () => orders.find((order) => order.id === reviewOrderId) || null,
    [orders, reviewOrderId]
  );

  const handleAdvanceStatus = (orderId) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.id !== orderId) return order;
        const idx = ORDER_STATUS_FLOW.indexOf(order.status);
        if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) return order;

        const nextStatus = ORDER_STATUS_FLOW[idx + 1];
        const nextMeta = ORDER_STATUS_META[nextStatus];
        const isNowDelivered = nextStatus === "delivered";

        if (isNowDelivered) {
          setSessionCompletedIds((prevIds) =>
            prevIds.includes(orderId) ? prevIds : [...prevIds, orderId]
          );
          setToastMessage(
            `Order ${orderId} from ${order.restaurantName} is delivered! Rate & Review is now unlocked.`
          );
        }

        return {
          ...order,
          status: nextStatus,
          etaMinutes: nextMeta.defaultEtaMinutes,
          deliveredAt: isNowDelivered ? "Just now" : order.deliveredAt,
          deliveryPartner:
            order.deliveryPartner ||
            (nextStatus !== "placed"
              ? {
                  name: "Prakash N",
                  vehicle: "TN-09-FS-5104",
                  phone: "+91 98409 44120",
                  rating: 4.8,
                }
              : null),
        };
      })
    );
  };

  const handleSubmitReview = (orderId, reviewData) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId ? { ...order, review: reviewData } : order
      )
    );
    setReviewOrderId(null);
    setToastMessage(`Thanks for reviewing order ${orderId}!`);
  };

  const handleReorder = (sourceOrder) => {
    (sourceOrder.items || []).forEach((item) => {
      const addonsList = item.addons || [];
      const addonsTotal = addonsList.reduce(
        (sum, addon) => sum + (addon.price || 0),
        0
      );

      addItem({
        id: item.id,
        name: item.name,
        image: item.image || sourceOrder.restaurantImage,
        restaurantName: sourceOrder.restaurantName,
        restaurantCuisine: sourceOrder.restaurantCuisine,
        restaurantArea: sourceOrder.restaurantArea,
        restaurantImage: sourceOrder.restaurantImage,
        isVeg: Boolean(item.isVeg),
        portionSize: item.portion || "Regular",
        spiceLevel: item.spiceLevel || "",
        addOns: addonsList.map((addon) => addon.name),
        quantity: item.quantity,
        unitPrice: item.basePrice + addonsTotal,
      });
    });

    navigate("/cart");
  };

  return (
    <>
      <Navbar />
      <div className="orders-module">
      {/* Banner */}
      <section className="orders-banner">
        <div className="orders-banner-inner">
          <div>
            <span className="orders-eyebrow">ORDER TRACKING, HISTORY & REVIEWS</span>
            <h1>
              Your <span>FSOW</span> Orders
            </h1>
            <p className="orders-subtitle">
              Track live kitchen &amp; delivery updates in real time, inspect
              itemized GST receipts, reorder favourites, and rate delivered meals.
            </p>
          </div>

          <div className="orders-summary-stats">
            <div className="orders-stat-card">
              <span className="orders-stat-value accent">{liveOrderCount}</span>
              <span className="orders-stat-label">Active Orders</span>
            </div>
            <div className="orders-stat-card">
              <span className="orders-stat-value">{pastOrders.length}</span>
              <span className="orders-stat-label">Delivered</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Orders Content */}
      <section className="orders-workspace">
        <div className="orders-toolbar">
          <div className="orders-tabs" role="tablist" aria-label="Order views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "active"}
              className={`orders-tab-btn ${activeTab === "active" ? "active" : ""}`}
              onClick={() => setActiveTab("active")}
            >
              <Clock size={16} />
              Active Orders
              <span className="orders-tab-count">{activeOrders.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "past"}
              className={`orders-tab-btn ${activeTab === "past" ? "active" : ""}`}
              onClick={() => setActiveTab("past")}
            >
              <History size={16} />
              Past Orders
              <span className="orders-tab-count">{pastOrders.length}</span>
            </button>
          </div>

          <button
            type="button"
            className="orders-back-btn"
            onClick={() => (onBackToHome ? onBackToHome() : navigate("/"))}
          >
            <ArrowLeft size={16} /> Browse Restaurants
          </button>
        </div>

        {ordersError && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            Saved orders could not be refreshed: {ordersError}
          </p>
        )}

        {displayedToastMessage && (
          <div className="orders-toast" role="status">
            <div className="orders-toast-left">
              <CheckCircle2 size={18} />
              <span>{displayedToastMessage}</span>
            </div>
            <button
              type="button"
              className="orders-toast-close"
              onClick={() => {
                setToastMessage("");
                if (location.state?.newOrderId) {
                  setDismissedOrderId(location.state.newOrderId);
                }
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === "active" ? (
          activeOrders.length > 0 ? (
            <div className="active-orders-stack">
              {activeOrders.map((order) => (
                <OrderTracker
                  key={order.id}
                  order={order}
                  onAdvanceStatus={handleAdvanceStatus}
                  onOpenInvoice={(target) => setInvoiceOrderId(target.id)}
                  onOpenReview={(target) => setReviewOrderId(target.id)}
                />
              ))}
            </div>
          ) : (
            <div className="orders-empty">
              <span className="orders-empty-emoji">🛵</span>
              <h3>No active orders right now</h3>
              <p>
                Reorder one of your past favourites or browse restaurants for
                something fresh.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveTab("past")}
              >
                <History size={16} /> View Past Orders
              </button>
            </div>
          )
        ) : pastOrders.length > 0 ? (
          <div className="past-orders-grid">
            {pastOrders.map((order) => {
              const totals = calculateOrderTotals(order);
              const canReview = order.status === "delivered";

              return (
                <article className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div className="order-restaurant-meta">
                      <img
                        src={order.restaurantImage}
                        alt={order.restaurantName}
                        className="order-restaurant-thumb"
                      />
                      <div>
                        <h3>{order.restaurantName}</h3>
                        <div className="order-submeta">
                          <span className="order-id-pill">{order.id}</span>
                          <span>{order.deliveredAt || order.placedAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="order-header-right">
                      <div className="order-total-chip">
                        <small>Total Paid</small>
                        <strong>{formatINR(totals.grandTotal)}</strong>
                      </div>
                      <span className={`status-badge ${order.status}`}>
                        Delivered
                      </span>
                    </div>
                  </div>

                  <div className="past-card-body">
                    <div className="past-items-summary">
                      {order.items.map((item) => (
                        <div className="order-item-row" key={item.id}>
                          <div>
                            <div className="order-item-name">
                              <span
                                className={`veg-indicator ${
                                  item.isVeg ? "veg" : "non-veg"
                                }`}
                              />
                              <span>
                                {item.quantity} × {item.name}
                              </span>
                            </div>
                            <div className="order-item-custom">
                              {item.portion}
                              {item.addons?.length > 0
                                ? ` • ${item.addons.map((a) => a.name).join(", ")}`
                                : ""}
                            </div>
                          </div>
                          <span className="order-item-price">
                            {formatINR(getItemLineTotal(item))}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.review && (
                      <div className="past-review-preview">
                        <div className="past-review-ratings">
                          <span className="rating-pill">
                            <Star size={12} fill="currentColor" />
                            Food {order.review.foodRating}/5
                          </span>
                          <span className="rating-pill">
                            <Star size={12} fill="currentColor" />
                            Delivery {order.review.deliveryRating}/5
                          </span>
                          <span>Reviewed {order.review.submittedAt}</span>
                        </div>
                        {order.review.comment && (
                          <p className="past-review-comment">
                            “{order.review.comment}”
                          </p>
                        )}
                      </div>
                    )}

                    <div className="past-card-actions">
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setInvoiceOrderId(order.id)}
                      >
                        <FileText size={15} /> View Receipt
                      </button>

                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={!canReview}
                        onClick={() => setReviewOrderId(order.id)}
                      >
                        <Star size={15} />
                        {order.review ? "Edit Review" : "Rate & Review"}
                      </button>

                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleReorder(order)}
                      >
                        <RotateCcw size={15} /> Reorder
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="orders-empty">
            <span className="orders-empty-emoji">🧾</span>
            <h3>No past orders yet</h3>
            <p>Completed orders will appear here with receipts and review options.</p>
          </div>
        )}
      </section>

      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          onClose={() => setInvoiceOrderId(null)}
        />
      )}

      {reviewOrder && (
        <ReviewModal
          key={reviewOrder.id}
          order={reviewOrder}
          onClose={() => setReviewOrderId(null)}
          onSubmitReview={handleSubmitReview}
        />
      )}
      </div>
    </>
  );
}

export default OrdersDashboard;
