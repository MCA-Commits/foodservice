import { useEffect, useState } from "react";
import {
  Bike,
  Check,
  ChefHat,
  Clock,
  FastForward,
  FileText,
  MapPin,
  PackageCheck,
  Phone,
  Receipt,
  Star,
} from "lucide-react";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  calculateOrderTotals,
  formatINR,
  getItemLineTotal,
} from "../mockOrders";

const STEP_ICONS = {
  placed: Receipt,
  preparing: ChefHat,
  out_for_delivery: Bike,
  delivered: PackageCheck,
};

function formatCountdown(totalSeconds) {
  if (totalSeconds <= 0) return "Arrived";
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

function EtaCountdown({ etaMinutes, isDelivered, deliveredAt }) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    isDelivered ? 0 : (etaMinutes || 0) * 60
  );

  // Live 1-second ETA countdown for active orders
  useEffect(() => {
    if (isDelivered) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isDelivered]);

  return (
    <div className="tracker-eta-time">
      {isDelivered
        ? `Delivered ${deliveredAt || "just now"}`
        : `${formatCountdown(secondsLeft)} remaining`}
    </div>
  );
}

function OrderTracker({ order, onAdvanceStatus, onOpenInvoice, onOpenReview }) {
  const isDelivered = order.status === "delivered";

  const currentStepIndex = ORDER_STATUS_FLOW.indexOf(order.status);
  const statusMeta = ORDER_STATUS_META[order.status];
  const nextStatusKey =
    currentStepIndex < ORDER_STATUS_FLOW.length - 1
      ? ORDER_STATUS_FLOW[currentStepIndex + 1]
      : null;
  const totals = calculateOrderTotals(order);

  return (
    <article className="order-card" aria-label={`Live tracker for ${order.id}`}>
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
              <span>{order.restaurantArea}</span>
              <span>• Placed {order.placedAt}</span>
            </div>
          </div>
        </div>

        <div className="order-header-right">
          <div className="order-total-chip">
            <small>{order.items.length} items</small>
            <strong>{formatINR(totals.grandTotal)}</strong>
          </div>
          <span className={`status-badge ${order.status}`}>
            {statusMeta.label}
          </span>
        </div>
      </div>

      <div className="tracker-body">
        {/* Live ETA Banner + Simulation Trigger */}
        <div className="tracker-top-row">
          <div className="tracker-eta-box">
            <div className={`tracker-eta-icon ${isDelivered ? "delivered" : ""}`}>
              {isDelivered ? <PackageCheck size={22} /> : <Clock size={22} />}
            </div>
            <div>
              <span className={`tracker-eta-label ${isDelivered ? "delivered" : ""}`}>
                {isDelivered ? "Order Completed" : "Estimated Arrival"}
              </span>
              <EtaCountdown
                key={`${order.id}-${order.status}`}
                etaMinutes={order.etaMinutes}
                isDelivered={isDelivered}
                deliveredAt={order.deliveredAt}
              />
              <p className="tracker-status-desc">{statusMeta.description}</p>
            </div>
          </div>

          <button
            type="button"
            className="simulate-btn"
            disabled={!nextStatusKey}
            onClick={() => onAdvanceStatus(order.id)}
          >
            <FastForward size={16} />
            {nextStatusKey
              ? `Simulate: ${ORDER_STATUS_META[nextStatusKey].shortLabel}`
              : "Delivered"}
          </button>
        </div>

        {/* 4-Step Live Status Pipeline */}
        <div className="pipeline-steps" role="list" aria-label="Order progress">
          {ORDER_STATUS_FLOW.map((stepKey, idx) => {
            const StepIcon = STEP_ICONS[stepKey];
            const isCompleted =
              idx < currentStepIndex ||
              (isDelivered && idx === currentStepIndex);
            const isCurrent = !isDelivered && idx === currentStepIndex;

            let stepStateLabel = "Pending";
            if (isCompleted) stepStateLabel = "Completed";
            if (isCurrent) stepStateLabel = "In Progress";

            return (
              <div
                key={stepKey}
                role="listitem"
                className={`pipeline-step ${isCompleted ? "completed" : ""} ${
                  isCurrent ? "current" : ""
                }`}
              >
                <div className="pipeline-node">
                  {isCompleted ? <Check size={17} /> : <StepIcon size={17} />}
                </div>
                <div className="pipeline-step-title">
                  {ORDER_STATUS_META[stepKey].label}
                </div>
                <div className="pipeline-step-state">{stepStateLabel}</div>
              </div>
            );
          })}
        </div>

        {/* Items & Delivery Details */}
        <div className="tracker-details-grid">
          <div className="order-items-box">
            <div className="box-heading">Order Items & Customizations</div>
            {order.items.map((item) => {
              const customList = [
                item.portion,
                ...(item.addons || []).map((a) =>
                  a.price > 0 ? `${a.name} (+${formatINR(a.price)})` : a.name
                ),
              ].filter(Boolean);

              return (
                <div className="order-item-row" key={item.id}>
                  <div>
                    <div className="order-item-name">
                      <span
                        className={`veg-indicator ${
                          item.isVeg ? "veg" : "non-veg"
                        }`}
                        title={item.isVeg ? "Veg" : "Non-Veg"}
                      />
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                    </div>
                    {customList.length > 0 && (
                      <div className="order-item-custom">
                        {customList.join(" • ")}
                      </div>
                    )}
                  </div>
                  <span className="order-item-price">
                    {formatINR(getItemLineTotal(item))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="order-delivery-box">
            <div className="box-heading">Delivery Details</div>
            <div className="delivery-meta-line">
              <MapPin size={16} />
              <span>{order.deliveryAddress}</span>
            </div>
            {order.deliveryPartner ? (
              <div className="delivery-meta-line">
                <Bike size={16} />
                <span>
                  <strong>{order.deliveryPartner.name}</strong> (★{" "}
                  {order.deliveryPartner.rating}) •{" "}
                  {order.deliveryPartner.vehicle}
                </span>
              </div>
            ) : (
              <div className="delivery-meta-line">
                <Bike size={16} />
                <span>Assigning nearest delivery partner...</span>
              </div>
            )}
            {order.deliveryPartner?.phone && (
              <div className="delivery-meta-line">
                <Phone size={16} />
                <span>{order.deliveryPartner.phone}</span>
              </div>
            )}
          </div>
        </div>

        <div className="tracker-footer-actions">
          <span className="order-submeta">
            Paid via <strong>{order.paymentMethod}</strong>
          </span>

          <div className="order-header-right">
            <button
              type="button"
              className="btn-outline"
              onClick={() => onOpenInvoice(order)}
            >
              <FileText size={15} /> View Receipt
            </button>

            {isDelivered && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenReview(order)}
              >
                <Star size={15} />
                {order.review ? "Edit Review" : "Rate & Review"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default OrderTracker;
