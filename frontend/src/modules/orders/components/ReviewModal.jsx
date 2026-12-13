import { useEffect, useState } from "react";
import { Lock, Star, X } from "lucide-react";

const QUICK_TAGS = [
  "Fresh & Hot",
  "Great Packaging",
  "Generous Portion",
  "On Time",
  "Polite Delivery",
];

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

function StarSelector({ label, value, onChange }) {
  return (
    <div className="review-rating-block">
      <div className="review-rating-top">
        <label>{label}</label>
        <span className="review-rating-hint">
          {value > 0 ? `${value}/5 • ${RATING_LABELS[value]}` : "Select rating"}
        </span>
      </div>
      <div className="star-row" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => {
          const isActive = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              className={`star-btn ${isActive ? "active" : ""}`}
              onClick={() => onChange(star)}
            >
              <Star
                size={20}
                fill={isActive ? "currentColor" : "none"}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ReviewModal({ order, onClose, onSubmitReview }) {
  const [foodRating, setFoodRating] = useState(
    () => order?.review?.foodRating || 0
  );
  const [deliveryRating, setDeliveryRating] = useState(
    () => order?.review?.deliveryRating || 0
  );
  const [comment, setComment] = useState(() => order?.review?.comment || "");
  const [selectedTags, setSelectedTags] = useState(
    () => order?.review?.tags || []
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!order) return null;

  const isUnlocked = order.status === "delivered";

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isUnlocked) return;

    if (foodRating === 0 || deliveryRating === 0) {
      setError("Please rate both Food Quality and Delivery Experience.");
      return;
    }

    onSubmitReview(order.id, {
      foodRating,
      deliveryRating,
      tags: selectedTags,
      comment: comment.trim(),
      submittedAt: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  };

  return (
    <div
      className="fsow-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div className="fsow-modal" onClick={(e) => e.stopPropagation()}>
        <div className="fsow-modal-header">
          <div>
            <span className="orders-eyebrow">POST-DELIVERY FEEDBACK</span>
            <h3 id="review-modal-title">Rate {order.restaurantName}</h3>
            <p className="fsow-modal-sub">
              Order {order.id} • {order.items.length} items
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close review modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="fsow-modal-body">
            {!isUnlocked ? (
              <div className="review-lock-alert">
                <Lock size={22} style={{ marginBottom: 8, color: "#ff5722" }} />
                <div>
                  <strong>Reviews unlock after delivery</strong>
                </div>
                <p>
                  You can rate food quality and delivery experience once order{" "}
                  <strong>{order.id}</strong> reaches Delivered status.
                </p>
              </div>
            ) : (
              <>
                <StarSelector
                  label="Food Quality"
                  value={foodRating}
                  onChange={(val) => {
                    setFoodRating(val);
                    setError("");
                  }}
                />

                <StarSelector
                  label="Delivery Experience"
                  value={deliveryRating}
                  onChange={(val) => {
                    setDeliveryRating(val);
                    setError("");
                  }}
                />

                <div className="box-heading" style={{ marginTop: 6 }}>
                  What stood out? (Optional)
                </div>
                <div className="review-tags-wrap">
                  {QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`review-tag-chip ${
                        selectedTags.includes(tag) ? "selected" : ""
                      }`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <textarea
                  className="review-textarea"
                  placeholder="Share how the food tasted, packaging quality, or delivery experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />

                {error && <p className="review-error">{error}</p>}
              </>
            )}
          </div>

          <div className="fsow-modal-footer">
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            {isUnlocked && (
              <button type="submit" className="btn-primary">
                <Star size={15} /> Submit Review
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
