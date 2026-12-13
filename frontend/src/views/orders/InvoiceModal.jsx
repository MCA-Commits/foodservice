import { useEffect } from "react";
import { Printer, Receipt, X } from "lucide-react";
import {
  ORDER_STATUS_META,
  calculateOrderTotals,
  formatINR,
  getItemLineTotal,
} from "../../models/orderModel";

function InvoiceModal({ order, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!order) return null;

  const totals = calculateOrderTotals(order);
  const statusLabel = ORDER_STATUS_META[order.status]?.label || order.status;

  return (
    <div
      className="fsow-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={onClose}
    >
      <div className="fsow-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fsow-modal-header">
          <div>
            <span className="orders-eyebrow">TAX INVOICE & RECEIPT</span>
            <h3 id="invoice-modal-title">{order.restaurantName}</h3>
            <p className="fsow-modal-sub">
              {order.restaurantArea} • Order {order.id}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close receipt modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="fsow-modal-body">
          <div className="receipt-meta-grid">
            <div>
              <small>Order Status</small>
              <strong>{statusLabel}</strong>
            </div>
            <div>
              <small>Ordered On</small>
              <strong>{order.placedAt}</strong>
            </div>
            <div>
              <small>Payment Mode</small>
              <strong>{order.paymentMethod}</strong>
            </div>
            <div>
              <small>Delivered To</small>
              <strong>{order.deliveryAddress}</strong>
            </div>
          </div>

          <div className="receipt-items-list">
            <div className="box-heading">Itemized Summary</div>
            {order.items.map((item) => {
              const addonSummary = (item.addons || [])
                .map((addon) =>
                  addon.price > 0
                    ? `${addon.name} (+${formatINR(addon.price)})`
                    : addon.name
                )
                .join(", ");

              return (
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
                      {addonSummary ? ` • ${addonSummary}` : ""}
                    </div>
                  </div>
                  <span className="order-item-price">
                    {formatINR(getItemLineTotal(item))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="receipt-bill-rows">
            <div className="receipt-bill-row">
              <span>Item Subtotal</span>
              <span>{formatINR(totals.itemSubtotal)}</span>
            </div>

            {totals.promoDiscount > 0 && (
              <div className="receipt-bill-row discount">
                <span>Promo Code ({order.promoCode || "APPLIED"})</span>
                <span>−{formatINR(totals.promoDiscount)}</span>
              </div>
            )}

            <div className="receipt-bill-row">
              <span>Restaurant Packaging Fee</span>
              <span>{formatINR(totals.packagingFee)}</span>
            </div>

            <div className="receipt-bill-row">
              <span>Delivery Partner Fee</span>
              <span>
                {totals.deliveryFee === 0 ? "FREE" : formatINR(totals.deliveryFee)}
              </span>
            </div>

            <div className="receipt-bill-row">
              <span>GST ({Math.round(totals.gstRate * 100)}%)</span>
              <span>{formatINR(totals.gstAmount)}</span>
            </div>

            <div className="receipt-bill-row receipt-gst-sub">
              <span>• CGST (2.5%)</span>
              <span>{formatINR(totals.cgst)}</span>
            </div>
            <div className="receipt-bill-row receipt-gst-sub">
              <span>• SGST (2.5%)</span>
              <span>{formatINR(totals.sgst)}</span>
            </div>

            <div className="receipt-grand-total">
              <span>Grand Total Paid</span>
              <span>{formatINR(totals.grandTotal)}</span>
            </div>
          </div>
        </div>

        <div className="fsow-modal-footer">
          <button
            type="button"
            className="btn-outline"
            onClick={() => window.print()}
          >
            <Printer size={15} /> Print Receipt
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            <Receipt size={15} /> Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvoiceModal;
