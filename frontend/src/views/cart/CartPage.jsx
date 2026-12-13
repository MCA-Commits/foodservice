import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../models/CartContext";
import { DietaryBadge } from "../shared/DietaryBadge";
import Navbar from "../shared/Navbar";

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    instructions,
    updateInstructions,
    updateQuantity,
    removeItem,
    clearCart,
    syncError,
    totalItems,
    totalPrice,
  } = useCart();

  return (
    <main className="min-h-screen bg-white text-zinc-950">
      <Navbar />
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-orange-500"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
              Your order
            </p>
            <h1 className="mt-1 text-3xl font-black text-zinc-950">Cart</h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="flex items-center gap-2 rounded-xl border border-orange-500 bg-white px-4 py-2 text-sm font-semibold text-orange-600"
            >
              <Trash2 size={16} />
              Clear cart
            </button>
          )}
        </div>

        {syncError && (
          <p
            role="status"
            className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            Cart is saved on this device, but server sync failed: {syncError}
          </p>
        )}

        {items.length === 0 ? (
          <div className="grid min-h-72 place-items-center rounded-xl border border-zinc-200 bg-white text-center">
            <div>
              <ShoppingBag className="mx-auto text-zinc-300" size={48} />
              <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
              <p className="mt-2 text-sm text-zinc-500">
                Add a dish to begin your order.
              </p>
              <button
                type="button"
                onClick={() => navigate("/restaurant/demo")}
                className="mt-5 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white hover:bg-orange-600"
              >
                Browse menu
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
            <div className="space-y-4">
              <div className="space-y-3">
                {items.map((item) => (
                  <article
                    key={`${item.id}-${item.portionSize}-${item.spiceLevel}-${item.addOns.join("-")}`}
                    className="grid grid-cols-[1fr_96px] gap-4 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-[1fr_112px]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <DietaryBadge isVeg={item.isVeg} />
                        <h2 className="truncate font-bold">{item.name}</h2>
                      </div>
                      {item.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-zinc-600">
                          {item.description}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-zinc-500">
                        {[item.portionSize, item.spiceLevel, ...item.addOns]
                          .filter(Boolean)
                          .join(" • ") || "Standard"}
                      </p>
                      <p className="mt-2 font-bold">₹{item.unitPrice}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center rounded-xl border border-orange-500">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item, item.quantity - 1)
                            }
                            className="grid h-9 w-9 place-items-center text-orange-500"
                            aria-label={`Decrease ${item.name}`}
                          >
                            {item.quantity === 1 ? (
                              <Trash2 size={15} />
                            ) : (
                              <Minus size={15} />
                            )}
                          </button>
                          <span className="min-w-7 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item, item.quantity + 1)
                            }
                            className="grid h-9 w-9 place-items-center text-orange-500"
                            aria-label={`Increase ${item.name}`}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item)}
                          className="text-xs font-semibold text-zinc-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-28 w-full rounded-xl object-cover"
                      />
                    )}
                  </article>
                ))}
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <label
                  htmlFor="cart-instructions"
                  className="font-semibold text-zinc-950"
                >
                  Cooking instructions
                </label>
                <p className="mt-1 text-sm text-zinc-500">
                  Let the restaurant know about preferences or utensils.
                </p>
                <textarea
                  id="cart-instructions"
                  value={instructions}
                  onChange={(event) => updateInstructions(event.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Example: Less spicy, no cutlery"
                  className="mt-3 w-full resize-y rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <aside className="h-fit rounded-xl bg-zinc-950 p-5 text-white">
              <h2 className="text-lg font-bold">Bill details</h2>
              <div className="mt-4 flex justify-between text-sm text-zinc-300">
                <span>Items</span>
                <span>{totalItems}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-zinc-700 pt-4 text-lg font-bold">
                <span>Total</span>
                <span>₹{totalPrice}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="mt-5 w-full rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600"
              >
                Proceed to checkout
              </button>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
