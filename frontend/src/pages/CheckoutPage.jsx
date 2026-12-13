import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const paymentMethods = [
  { id: "upi", Icon: Smartphone, title: "UPI", detail: "Google Pay, PhonePe, Paytm" },
  { id: "card", Icon: CreditCard, title: "Credit / Debit Card", detail: "Visa, Mastercard & RuPay" },
  { id: "netbanking", Icon: Landmark, title: "Net Banking", detail: "All major banks" },
  { id: "cod", Icon: Banknote, title: "Cash on Delivery", detail: "Pay when your order arrives" }
];

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (HTTP ${response.status}).`);
  }
  return data;
}

export default function CheckoutPage() {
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
    totalPrice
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
    fetch(`${API_BASE_URL}/api/addresses`, {
      headers: { "x-user-id": userId },
      signal: controller.signal
    })
      .then(readResponse)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("The address API returned an invalid response.");
        }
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

  const discount = useMemo(() => {
    if (!coupon || totalPrice < (coupon.minimumSubtotal || 0)) return 0;
    const value = coupon.type === "percentage"
      ? Math.round(totalPrice * coupon.value / 100)
      : coupon.value;
    return Math.min(
      coupon.maximumDiscount == null
        ? value
        : Math.min(value, coupon.maximumDiscount),
      totalPrice
    );
  }, [coupon, totalPrice]);
  const deliveryFee = totalPrice > 0 ? 49 : 0;
  const gst = Math.round(totalPrice * 0.05);
  const total = Math.max(0, totalPrice - discount + deliveryFee + gst);

  const applyCoupon = async (event) => {
    event.preventDefault();
    setPromoMessage("");
    setCoupon(null);
    setPromoLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({ code: promoInput.trim() })
      });
      const data = await readResponse(response);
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
      const response = await fetch(`${API_BASE_URL}/api/addresses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify(payload)
      });
      const address = await readResponse(response);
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
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({
          cartId,
          addressId: selectedAddress,
          paymentMethod,
          couponCode: coupon?.code || null
        })
      });
      const order = await readResponse(response);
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

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <Navbar />
      <main className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/cart")}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-orange-500"
        >
          <ArrowLeft size={18} />
          Back to cart
        </button>

        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
              Checkout
            </p>
            <h1 className="mt-1 text-3xl font-black text-zinc-950">
              Complete your order
            </h1>
          </div>
          <div className="hidden items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-sm font-semibold text-zinc-700 sm:flex">
            <ShieldCheck size={17} className="text-orange-500" />
            Secure checkout
          </div>
        </div>

        {pageError && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {pageError}
          </p>
        )}
        {syncError && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            Cart sync needs attention: {syncError}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.8fr)]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
              <SectionHeading
                step="1"
                title="Delivery address"
                subtitle="Where should we deliver your order?"
              />
              {addressesLoading ? (
                <p className="rounded-xl bg-zinc-50 p-4 text-sm text-zinc-500">
                  Loading saved addresses…
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((address) => (
                    <button
                      type="button"
                      key={address._id}
                      aria-pressed={selectedAddress === address._id}
                      onClick={() => setSelectedAddress(address._id)}
                      className={`min-h-32 rounded-xl border p-4 text-left transition ${
                        selectedAddress === address._id
                          ? "border-orange-500 bg-orange-50/60"
                          : "border-zinc-200 bg-white hover:border-orange-300"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-100 text-orange-500">
                          <MapPin size={17} />
                        </span>
                        <strong className="text-sm">{address.label}</strong>
                        {selectedAddress === address._id && (
                          <span className="ml-auto grid h-5 w-5 place-items-center rounded-full bg-orange-500 text-white">
                            <Check size={13} />
                          </span>
                        )}
                      </span>
                      <span className="mt-3 block text-sm font-semibold">
                        {address.recipient}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-zinc-600">
                        {address.line1}
                        {address.line2 && `, ${address.line2}`}
                        <br />
                        {address.city}, {address.state} {address.postalCode}
                        <br />
                        {address.phone}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white p-4 text-sm font-semibold text-zinc-600 transition hover:border-orange-500 hover:text-orange-600"
                  >
                    <span className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-zinc-100">
                      <Plus size={18} />
                    </span>
                    Add new address
                  </button>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
              <SectionHeading
                step="2"
                title="Payment method"
                subtitle="Choose how you'd like to pay"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {paymentMethods.map(({ id, Icon, title, detail }) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={paymentMethod === id}
                    onClick={() => setPaymentMethod(id)}
                    className={`flex min-h-20 items-center gap-3 rounded-xl border p-3 text-left transition ${
                      paymentMethod === id
                        ? "border-orange-500 bg-orange-50/60"
                        : "border-zinc-200 hover:border-orange-300"
                    }`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-zinc-100 text-orange-500">
                      <Icon size={19} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-sm">{title}</strong>
                      <small className="mt-1 block text-xs text-zinc-500">
                        {detail}
                      </small>
                    </span>
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                        paymentMethod === id
                          ? "border-orange-500"
                          : "border-zinc-300"
                      }`}
                    >
                      {paymentMethod === id && (
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <aside className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold">Your cart</h2>
                <p className="text-sm text-zinc-500">
                  {items.reduce((sum, item) => sum + item.quantity, 0)} items
                </p>
              </div>
              <ShoppingBag size={20} className="text-orange-500" />
            </div>

            {items.length > 0 ? (
              <div className="max-h-64 divide-y divide-zinc-100 overflow-y-auto px-5">
                {items.map((item) => (
                  <div
                    key={`${item.id}-${item.portionSize}-${item.spiceLevel}-${item.addOns.join("-")}`}
                    className="flex items-center gap-3 py-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <span className="grid h-12 w-12 place-items-center rounded-lg bg-zinc-100 text-zinc-400">
                        <ShoppingBag size={18} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-zinc-500">
                        {item.quantity} × ₹{item.unitPrice}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {[item.portionSize, item.spiceLevel, ...item.addOns]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <strong className="text-sm">
                      ₹{item.unitPrice * item.quantity}
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-zinc-500">
                Your cart is empty.
              </p>
            )}

            <div className="border-t border-zinc-100 px-5 py-4">
              <label
                htmlFor="checkout-instructions"
                className="text-sm font-semibold"
              >
                Cooking instructions
              </label>
              <textarea
                id="checkout-instructions"
                value={instructions}
                onChange={(event) => updateInstructions(event.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Example: Less spicy, no cutlery"
                className="mt-2 w-full resize-y rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <form
              onSubmit={applyCoupon}
              className="mx-5 mb-2 flex items-center gap-2 rounded-xl border border-zinc-200 p-2"
            >
              <Tag size={17} className="shrink-0 text-orange-500" />
              <input
                value={promoInput}
                onChange={(event) => {
                  setPromoInput(event.target.value);
                  setCoupon(null);
                  setPromoMessage("");
                }}
                aria-label="Promo code"
                placeholder="Enter promo code"
                className="min-w-0 flex-1 py-1 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={promoLoading || !promoInput.trim()}
                className="rounded-lg bg-orange-50 px-3 py-2 text-sm font-bold text-orange-600 hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {promoLoading ? "Checking…" : "Apply"}
              </button>
            </form>
            {promoMessage && (
              <p
                role={coupon && discount > 0 ? "status" : "alert"}
                className={`mx-5 mb-3 text-sm ${
                  coupon && discount > 0 ? "text-green-700" : "text-red-700"
                }`}
              >
                {promoMessage}
              </p>
            )}

            <div className="mx-5 border-t border-zinc-200 py-4">
              <BillRow label="Item subtotal" value={totalPrice} />
              {coupon && (
                <BillRow
                  label="Promo discount"
                  value={-discount}
                  emphasis="text-green-700"
                />
              )}
              <BillRow label="Packaging / delivery fee" value={deliveryFee} />
              <BillRow label="GST (5%)" value={gst} />
              <div className="mt-3 flex justify-between border-t border-dashed border-zinc-300 pt-3 text-base font-bold">
                <span>To pay</span>
                <span>₹{total}</span>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                type="button"
                disabled={!items.length || addressesLoading || !cartReady || placingOrder}
                onClick={placeOrder}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {placingOrder ? "Placing order…" : "Place order"}
                {!placingOrder && (
                  <span className="rounded-lg bg-white/15 px-2 py-1 text-sm">
                    ₹{total}
                  </span>
                )}
              </button>
            </div>
          </aside>
        </div>
      </main>

      {showAddressForm && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowAddressForm(false);
          }}
        >
          <form
            onSubmit={addAddress}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setShowAddressForm(false)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              aria-label="Close address form"
            >
              <X size={18} />
            </button>
            <h2 className="pr-10 text-xl font-bold">Add delivery address</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <AddressField name="label" label="Address label" placeholder="Home / Work" required />
              <AddressField name="recipient" label="Recipient name" required />
              <AddressField name="phone" label="Phone number" type="tel" required />
              <AddressField name="line1" label="Address line 1" required />
              <AddressField name="line2" label="Address line 2" />
              <AddressField name="city" label="City" required />
              <AddressField name="state" label="State" required />
              <AddressField name="postalCode" label="Postal code" required />
            </div>
            <button
              type="submit"
              disabled={addressSaving}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {addressSaving ? "Saving…" : "Save address"}
              {!addressSaving && <ChevronRight size={17} />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SectionHeading({ step, title, subtitle }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-50 text-sm font-bold text-orange-600">
        {step}
      </span>
      <div>
        <h2 className="font-bold text-zinc-950">{title}</h2>
        <p className="text-sm text-zinc-500">{subtitle}</p>
      </div>
    </div>
  );
}

function BillRow({ label, value, emphasis = "text-zinc-700" }) {
  return (
    <div className={`mb-2 flex justify-between text-sm ${emphasis}`}>
      <span>{label}</span>
      <span className="font-semibold">
        {value < 0 ? `− ₹${Math.abs(value)}` : `₹${value}`}
      </span>
    </div>
  );
}

function AddressField({
  name,
  label,
  type = "text",
  placeholder = "",
  required = false
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-zinc-800">
      {label}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="h-11 rounded-xl border border-zinc-300 px-3 font-normal outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
      />
    </label>
  );
}
