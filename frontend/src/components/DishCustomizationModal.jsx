import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { DietaryBadge } from "./DietaryBadge";

export default function DishCustomizationModal({
  dish,
  restaurant,
  onClose,
  onAdd
}) {
  const customizations = dish?.customizations || {};
  const portions = customizations.portionSizes || [];
  const spices = customizations.spiceLevels || [];
  const addOns = customizations.addOns || [];
  const [portion, setPortion] = useState(portions[0] || null);
  const [spiceLevel, setSpiceLevel] = useState(spices[0] || "");
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const unitPrice = useMemo(() => {
    const portionPrice = portion?.extraPrice || 0;
    const addOnPrice = selectedAddOns.reduce((sum, name) => {
      const addOn = addOns.find((item) => item.name === name);
      return sum + (addOn?.price || 0);
    }, 0);
    return dish.price + portionPrice + addOnPrice;
  }, [dish.price, portion, selectedAddOns, addOns]);

  if (!dish) return null;

  const toggleAddOn = (name) => {
    setSelectedAddOns((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    );
  };

  const handleAdd = () => {
    onAdd({
      id: dish._id,
      name: dish.name,
      description: dish.description,
      image: dish.image,
      isVeg: dish.isVeg,
      restaurantName: restaurant?.name || "",
      restaurantCuisine: (restaurant?.cuisine || []).join(" • "),
      restaurantArea: restaurant?.address || "",
      restaurantImage: restaurant?.coverImage || restaurant?.logoImage || "",
      portionSize: portion?.name || "Regular",
      spiceLevel,
      addOns: selectedAddOns,
      quantity,
      unitPrice
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${dish.name}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-zinc-200 bg-white shadow-2xl sm:max-w-lg sm:rounded-xl">
        <div className="relative h-44">
          {dish.image ? (
            <img
              src={dish.image}
              alt=""
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "/images/image-fallback.svg";
              }}
            />
          ) : (
            <div className="h-full bg-zinc-100" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-white p-2 text-zinc-950 shadow-md"
            aria-label="Close customization"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <div className="flex items-center gap-2">
              <DietaryBadge isVeg={dish.isVeg} />
              <h2 className="text-xl font-bold text-zinc-950">{dish.name}</h2>
            </div>
            <p className="mt-1 text-sm text-zinc-600">{dish.description}</p>
          </div>

          {portions.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-semibold text-zinc-950">Portion size</legend>
              <div className="grid grid-cols-3 gap-2">
                {portions.map((item) => (
                  <label
                    key={item.name}
                    className={`cursor-pointer rounded-xl border p-3 text-center text-sm ${
                      portion?.name === item.name
                        ? "border-orange-500 bg-orange-50 font-semibold text-orange-600"
                        : "border-zinc-300 text-zinc-800"
                    }`}
                  >
                    <input
                      type="radio"
                      name="portion"
                      className="sr-only"
                      checked={portion?.name === item.name}
                      onChange={() => setPortion(item)}
                    />
                    <span>{item.name}</span>
                    <span className="mt-1 block text-xs">
                      {item.extraPrice ? `+₹${item.extraPrice}` : "Included"}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {spices.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-semibold text-zinc-950">Spice level</legend>
              <div className="grid grid-cols-3 gap-2">
                {spices.map((level) => (
                  <label
                    key={level}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-center text-sm ${
                      spiceLevel === level
                        ? "border-orange-500 bg-orange-50 font-semibold text-orange-600"
                        : "border-zinc-300 text-zinc-800"
                    }`}
                  >
                    <input
                      type="radio"
                      name="spice"
                      className="sr-only"
                      checked={spiceLevel === level}
                      onChange={() => setSpiceLevel(level)}
                    />
                    {level}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {addOns.length > 0 && (
            <fieldset>
              <legend className="mb-2 font-semibold text-zinc-950">Add-ons</legend>
              <div className="space-y-2">
                {addOns.map((addOn) => (
                  <label
                    key={addOn.name}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-300 px-3 py-3"
                  >
                    <span className="flex items-center gap-3 text-sm text-zinc-800">
                      <input
                        type="checkbox"
                        checked={selectedAddOns.includes(addOn.name)}
                        onChange={() => toggleAddOn(addOn.name)}
                        className="accent-orange-500"
                      />
                      {addOn.name}
                    </span>
                    <span className="text-sm font-semibold text-zinc-950">+₹{addOn.price}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                className="rounded-lg border border-orange-500 p-2 text-orange-500"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="min-w-6 text-center font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => value + 1)}
                className="rounded-lg border border-orange-500 p-2 text-orange-500"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                handleAdd();
                onClose();
              }}
              className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600"
            >
              Add to Cart · ₹{unitPrice * quantity}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

