import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  History,
  RotateCcw,
  Star,
} from "lucide-react";
import { useOrdersController } from "../../controllers/useOrdersController";
import {
  calculateOrderTotals,
  formatINR,
  getItemLineTotal,
} from "../../models/orderModel";
import Navbar from "../shared/Navbar";
import InvoiceModal from "./InvoiceModal";
import OrderTracker from "./OrderTracker";
import ReviewModal from "./ReviewModal";
import "./orders.css";

function OrdersDashboard({ onBackToHome }) {
  const {
    activeTab,
    setActiveTab,
    activeOrders,
    pastOrders,
    liveOrderCount,
    invoiceOrder,
    setInvoiceOrderId,
    reviewOrder,
    setReviewOrderId,
    toastMessage,
    setToastMessage,
    handleAdvanceStatus,
    handleSubmitReview,
    handleReorder,
    handleBrowseRestaurants,
  } = useOrdersController(onBackToHome);

  return (
    <>
      <Navbar />
      <div className="orders-module">
        <section className="orders-banner">
          <div className="orders-banner-inner">
            <div>
              <span className="orders-eyebrow">
                ORDER TRACKING, HISTORY & REVIEWS
              </span>
              <h1>
                Your <span>FSOW</span> Orders
              </h1>
              <p className="orders-subtitle">
                Track live kitchen &amp; delivery updates in real time, inspect
                itemized GST receipts, reorder favourites, and rate delivered
                meals.
              </p>
            </div>

            <div className="orders-summary-stats">
              <div className="orders-stat-card">
                <span className="orders-stat-value accent">
                  {liveOrderCount}
                </span>
                <span className="orders-stat-label">Active Orders</span>
              </div>
              <div className="orders-stat-card">
                <span className="orders-stat-value">{pastOrders.length}</span>
                <span className="orders-stat-label">Delivered</span>
              </div>
            </div>
          </div>
        </section>

        <section className="orders-workspace">
          <div className="orders-toolbar">
            <div className="orders-tabs" role="tablist" aria-label="Order views">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "active"}
                className={`orders-tab-btn ${
                  activeTab === "active" ? "active" : ""
                }`}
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
                className={`orders-tab-btn ${
                  activeTab === "past" ? "active" : ""
                }`}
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
              onClick={handleBrowseRestaurants}
            >
              <ArrowLeft size={16} /> Browse Restaurants
            </button>
          </div>

          {toastMessage && (
            <div className="orders-toast" role="status">
              <div className="orders-toast-left">
                <CheckCircle2 size={18} />
                <span>{toastMessage}</span>
              </div>
              <button
                type="button"
                className="orders-toast-close"
                onClick={() => setToastMessage("")}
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
                                  ? ` • ${item.addons
                                      .map((a) => a.name)
                                      .join(", ")}`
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
              <p>
                Completed orders will appear here with receipts and review
                options.
              </p>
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
