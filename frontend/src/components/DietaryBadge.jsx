export function DietaryBadge({ isVeg, size = "md" }) {
  const sizeClasses =
    size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const innerSize =
    size === "sm" ? "h-1.5 w-1.5" : "h-2.5 w-2.5";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border ${sizeClasses} ${
        isVeg ? "border-green-700" : "border-[#8B1A1A]"
      }`}
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
    >
      {isVeg ? (
        <span
          className={`rounded-full bg-green-700 ${innerSize}`}
        />
      ) : (
        <span
          className={`block bg-[#8B1A1A] ${innerSize}`}
          style={{ clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }}
        />
      )}
    </span>
  );
}

