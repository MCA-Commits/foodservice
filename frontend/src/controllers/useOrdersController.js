import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../models/CartContext";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_META,
  buildCartItemsFromOrder,
  initialMockOrders,
} from "../models/orderModel";

export function useOrdersController(onBackToHome) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [orders, setOrders] = useState(initialMockOrders);
  const [activeTab, setActiveTab] = useState("active");
  const [sessionCompletedIds, setSessionCompletedIds] = useState([]);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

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
    buildCartItemsFromOrder(sourceOrder).forEach((cartItem) => {
      addItem(cartItem);
    });
    navigate("/cart");
  };

  const handleBrowseRestaurants = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigate("/");
    }
  };

  return {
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
  };
}
