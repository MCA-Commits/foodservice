import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const CartContext = createContext(null);
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const CART_STORAGE_KEY = "fsow-cart";

function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function getOrCreateId(key) {
  let id = localStorage.getItem(key);
  if (!id) {
    id = createId();
    localStorage.setItem(key, id);
  }
  return id;
}

function readStoredCart() {
  const savedCart = localStorage.getItem(CART_STORAGE_KEY);
  if (!savedCart) return { items: [], instructions: "" };

  try {
    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart.items)) {
      throw new TypeError("Saved cart items are invalid.");
    }
    return {
      items: parsedCart.items,
      instructions: typeof parsedCart.instructions === "string"
        ? parsedCart.instructions
        : ""
    };
  } catch (error) {
    console.error("Could not restore the saved cart.", error);
    return { items: [], instructions: "" };
  }
}

function fromApiItem(item) {
  return {
    id: item.menuItemId,
    name: item.name,
    description: item.description || "",
    image: item.image || "",
    isVeg: item.isVeg !== false,
    portionSize: item.portionSize || "Regular",
    spiceLevel: item.spiceLevel || "",
    addOns: Array.isArray(item.addOns) ? item.addOns : [],
    quantity: item.quantity,
    unitPrice: item.price,
    restaurantName: item.restaurantName || "",
    restaurantCuisine: item.restaurantCuisine || "",
    restaurantArea: item.restaurantArea || "",
    restaurantImage: item.restaurantImage || ""
  };
}

function toApiItem(item) {
  return {
    menuItemId: item.id,
    name: item.name,
    description: item.description || "",
    image: item.image || "",
    isVeg: item.isVeg !== false,
    portionSize: item.portionSize || "Regular",
    spiceLevel: item.spiceLevel || "",
    addOns: Array.isArray(item.addOns) ? item.addOns : [],
    quantity: item.quantity,
    price: item.unitPrice,
    restaurantName: item.restaurantName || "",
    restaurantCuisine: item.restaurantCuisine || "",
    restaurantArea: item.restaurantArea || "",
    restaurantImage: item.restaurantImage || ""
  };
}

function sameConfiguration(first, second) {
  return first.id === second.id &&
    first.portionSize === second.portionSize &&
    first.spiceLevel === second.spiceLevel &&
    JSON.stringify(first.addOns) === JSON.stringify(second.addOns);
}

async function checkResponse(response) {
  if (response.ok) return;
  const data = await response.json().catch(() => ({}));
  throw new Error(data.message || `Cart request failed (HTTP ${response.status}).`);
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(readStoredCart);
  const [cartId] = useState(() => getOrCreateId("fsow-cart-id"));
  const [userId] = useState(() => getOrCreateId("fsow-user-id"));
  const [cartReady, setCartReady] = useState(false);
  const [syncError, setSyncError] = useState("");
  const cartRef = useRef(cart);
  const cartEditedRef = useRef(false);

  const commitCart = useCallback((update) => {
    const nextCart = update(cartRef.current);
    cartRef.current = nextCart;
    cartEditedRef.current = true;
    setCart(nextCart);
  }, []);

  const syncCart = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/api/cart/${cartId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({
        items: cartRef.current.items.map(toApiItem),
        instructions: cartRef.current.instructions
      })
    });
    await checkResponse(response);
    setSyncError("");
  }, [cartId, userId]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch(`${API_BASE_URL}/api/cart/${cartId}`, {
      headers: { "x-user-id": userId },
      signal: controller.signal
    })
      .then(async (response) => {
        await checkResponse(response);
        return response.json();
      })
      .then((serverCart) => {
        if (!active) return;
        const savedCart = readStoredCart();
        const remote = {
          items: (serverCart.items || []).map(fromApiItem),
          instructions: serverCart.instructions || ""
        };
        const remoteHasContent = remote.items.length > 0 || remote.instructions;
        const savedHasContent = savedCart.items.length > 0 || savedCart.instructions;
        const nextCart = cartEditedRef.current
          ? cartRef.current
          : remoteHasContent || !savedHasContent
            ? remote
            : savedCart;
        cartRef.current = nextCart;
        setCart(nextCart);
      })
      .catch((error) => {
        if (active && error.name !== "AbortError") {
          setSyncError(error.message);
        }
      })
      .finally(() => {
        if (active) setCartReady(true);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [cartId, userId]);

  useEffect(() => {
    if (!cartReady) return undefined;

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the cart on this device.", error);
      window.setTimeout(
        () => setSyncError("Could not save the cart on this device."),
        0
      );
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      fetch(`${API_BASE_URL}/api/cart/${cartId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          items: cart.items.map(toApiItem),
          instructions: cart.instructions
        }),
        signal: controller.signal
      })
        .then(checkResponse)
        .then(() => setSyncError(""))
        .catch((error) => {
          if (error.name !== "AbortError") setSyncError(error.message);
        });
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [cart, cartId, cartReady, userId]);

  const addItem = useCallback((configuredItem) => {
    commitCart((current) => {
      const existing = current.items.find((item) =>
        sameConfiguration(item, configuredItem)
      );
      if (existing) {
        return {
          ...current,
          items: current.items.map((item) =>
            sameConfiguration(item, configuredItem)
              ? { ...item, quantity: item.quantity + configuredItem.quantity }
              : item
          )
        };
      }
      return { ...current, items: [...current.items, configuredItem] };
    });
  }, [commitCart]);

  const updateQuantity = useCallback((configuredItem, quantity) => {
    commitCart((current) => ({
      ...current,
      items: current.items
        .map((item) =>
          sameConfiguration(item, configuredItem) ? { ...item, quantity } : item
        )
        .filter((item) => item.quantity > 0)
    }));
  }, [commitCart]);

  const removeItem = useCallback((configuredItem) => {
    commitCart((current) => ({
      ...current,
      items: current.items.filter(
        (item) => !sameConfiguration(item, configuredItem)
      )
    }));
  }, [commitCart]);

  const clearCart = useCallback(() => {
    commitCart(() => ({ items: [], instructions: "" }));
  }, [commitCart]);

  const updateInstructions = useCallback((instructions) => {
    commitCart((current) => ({ ...current, instructions }));
  }, [commitCart]);

  const value = useMemo(() => {
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    return {
      items: cart.items,
      instructions: cart.instructions,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      updateInstructions,
      syncCart,
      cartId,
      userId,
      cartReady,
      syncError,
      totalItems,
      totalPrice
    };
  }, [
    cart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    updateInstructions,
    syncCart,
    cartId,
    userId,
    cartReady,
    syncError
  ]);

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
