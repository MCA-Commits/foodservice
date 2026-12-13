import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = (configuredItem) => {
    setItems((current) => {
      const key = JSON.stringify({
        id: configuredItem.id,
        portionSize: configuredItem.portionSize,
        spiceLevel: configuredItem.spiceLevel,
        addOns: configuredItem.addOns
      });
      const index = current.findIndex(
        (item) =>
          JSON.stringify({
            id: item.id,
            portionSize: item.portionSize,
            spiceLevel: item.spiceLevel,
            addOns: item.addOns
          }) === key
      );

      if (index >= 0) {
        return current.map((item, itemIndex) =>
          itemIndex === index
            ? { ...item, quantity: item.quantity + configuredItem.quantity }
            : item
        );
      }
      return [...current, configuredItem];
    });
  };

  const updateQuantity = (configuredItem, quantity) => {
    setItems((current) =>
      current
        .map((item) =>
          item.id === configuredItem.id &&
          item.portionSize === configuredItem.portionSize &&
          item.spiceLevel === configuredItem.spiceLevel &&
          JSON.stringify(item.addOns) === JSON.stringify(configuredItem.addOns)
            ? { ...item, quantity }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    return { items, addItem, updateQuantity, clearCart, totalItems, totalPrice };
  }, [items]);

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}

