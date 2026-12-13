import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../models/CartContext";
import {
  calculateCheckoutTotals,
  fetchSavedAddresses,
  saveDeliveryAddress,
  submitCheckoutOrder,
  validatePromoCoupon,
} from "../models/checkoutModel";

export function useCheckoutController() {
  const navigate = useNavigate();
  const {
    items,
    instructions,
    updateInstructions,
    cartId,
    userId,
    cartReady,
    syncError,
    syncCart,
    clearCart,
    totalPrice,
  } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [promoInput, setPromoInput] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchSavedAddresses(userId, controller.signal)
      .then((data) => {
        setAddresses(data);
        setSelectedAddress(
          data.find((address) => address.isDefault)?._id || data[0]?._id || ""
        );
      })
      .catch((error) => {
        if (error.name !== "AbortError") setPageError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setAddressesLoading(false);
      });

    return () => controller.abort();
  }, [userId]);

  const { discount, deliveryFee, gst, total } = useMemo(
    () => calculateCheckoutTotals(totalPrice, coupon),
    [totalPrice, coupon]
  );

  const applyCoupon = async (event) => {
    event.preventDefault();
    setPromoMessage("");
    setCoupon(null);
    setPromoLoading(true);
    try {
      const data = await validatePromoCoupon(userId, promoInput.trim());
      setCoupon(data);
      setPromoMessage(
        totalPrice < (data.minimumSubtotal || 0)
          ? `Add ₹${data.minimumSubtotal - totalPrice} to use this offer.`
          : `${data.code} applied.`
      );
    } catch (error) {
      setPromoMessage(error.message);
    } finally {
      setPromoLoading(false);
    }
  };

  const addAddress = async (event) => {
    event.preventDefault();
    setPageError("");
    setAddressSaving(true);
    const formElement = event.currentTarget;
    const payload = Object.fromEntries(new FormData(formElement).entries());
    payload.isDefault = addresses.length === 0;
    try {
      const address = await saveDeliveryAddress(userId, payload);
      setAddresses((current) => [...current, address]);
      setSelectedAddress(address._id);
      setShowAddressForm(false);
      formElement.reset();
    } catch (error) {
      setPageError(error.message);
    } finally {
      setAddressSaving(false);
    }
  };

  const placeOrder = async () => {
    if (!selectedAddress) {
      setPageError("Select or add a delivery address.");
      return;
    }
    if (!items.length) {
      setPageError("Your cart is empty.");
      return;
    }

    setPageError("");
    setPlacingOrder(true);
    try {
      await syncCart();
      const order = await submitCheckoutOrder(userId, {
        cartId,
        addressId: selectedAddress,
        paymentMethod,
        couponCode: coupon?.code || null,
      });
      if (!order.orderId) {
        throw new Error("The order service did not return an Order ID.");
      }
      clearCart();
      navigate("/orders", { state: { newOrderId: order.orderId } });
    } catch (error) {
      setPageError(error.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  return {
    navigate,
    items,
    instructions,
    updateInstructions,
    cartReady,
    syncError,
    totalPrice,
    addresses,
    selectedAddress,
    setSelectedAddress,
    addressesLoading,
    showAddressForm,
    setShowAddressForm,
    addressSaving,
    paymentMethod,
    setPaymentMethod,
    promoInput,
    setPromoInput,
    coupon,
    setCoupon,
    promoMessage,
    setPromoMessage,
    promoLoading,
    pageError,
    placingOrder,
    discount,
    deliveryFee,
    gst,
    total,
    applyCoupon,
    addAddress,
    placeOrder,
  };
}
