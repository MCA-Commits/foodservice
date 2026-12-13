import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Heart,
  Home as HomeIcon,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../context/AuthContext";
import "./auth.css";

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200",
];

const LABEL_ICONS = {
  Home: HomeIcon,
  Work: Briefcase,
  Other: MapPin,
};

const ROLE_LABELS = {
  customer: "Customer",
  partner: "Restaurant Partner",
  admin: "Administrator",
};

export default function ProfilePage() {
  const {
    user,
    logout,
    updateProfile,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    toggleWishlist,
  } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("profile");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [profileStatus, setProfileStatus] = useState({ type: "", text: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrLabel, setAddrLabel] = useState("Home");
  const [recipient, setRecipient] = useState(user?.name || "");
  const [addrPhone, setAddrPhone] = useState(user?.phone || "");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [pincode, setPincode] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [addrStatus, setAddrStatus] = useState({ type: "", text: "" });

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setProfileStatus({ type: "", text: "" });
    setSavingProfile(true);
    try {
      await updateProfile({ name, email, phone, avatar });
      setProfileStatus({ type: "success", text: "Profile updated successfully." });
    } catch (error) {
      setProfileStatus({ type: "error", text: error.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddressAdd = async (event) => {
    event.preventDefault();
    setAddrStatus({ type: "", text: "" });
    if (!line1.trim() || !city.trim() || !pincode.trim()) {
      setAddrStatus({ type: "error", text: "Enter street address, city, and pincode." });
      return;
    }
    try {
      await addAddress({
        label: addrLabel,
        recipient: recipient || user.name,
        phone: addrPhone || user.phone,
        line1,
        city,
        pincode,
        isDefault,
      });
      setLine1("");
      setPincode("");
      setIsDefault(false);
      setAddrStatus({ type: "success", text: `${addrLabel} address saved.` });
    } catch (error) {
      setAddrStatus({ type: "error", text: error.message });
    }
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="fsow-profile-shell">
      <Navbar />

      <main className="fsow-profile-container">
        <section className="fsow-profile-hero">
          <div className="fsow-profile-identity">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="fsow-avatar-img" />
            ) : (
              <div className="fsow-avatar-fallback">{initials}</div>
            )}
            <div>
              <span className="fsow-role-badge">
                <ShieldCheck size={14} />
                {ROLE_LABELS[user?.role] || "Customer"}
              </span>
              <h1>{user?.name}</h1>
              <p>
                {user?.email} • {user?.phone}
              </p>
            </div>
          </div>

          <div className="fsow-profile-hero-actions">
            {(user?.role === "partner" || user?.role === "admin") && (
              <Link to="/partner" className="fsow-btn-primary">
                Open Partner Portal
              </Link>
            )}
            <button
              type="button"
              className="fsow-btn-outline"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </section>

        <div className="fsow-profile-tabs" role="tablist">
          <button
            type="button"
            className={tab === "profile" ? "active" : ""}
            onClick={() => setTab("profile")}
          >
            <User size={16} />
            Profile Settings
          </button>
          <button
            type="button"
            className={tab === "addresses" ? "active" : ""}
            onClick={() => setTab("addresses")}
          >
            <MapPin size={16} />
            Saved Addresses ({user?.addresses?.length || 0})
          </button>
          <button
            type="button"
            className={tab === "wishlist" ? "active" : ""}
            onClick={() => setTab("wishlist")}
          >
            <Heart size={16} />
            Favourite Restaurants ({user?.wishlist?.length || 0})
          </button>
        </div>

        {tab === "profile" && (
          <section className="fsow-profile-card">
            <h2>Edit Profile</h2>
            <p className="fsow-card-sub">
              Keep your contact details and profile avatar up to date.
            </p>

            <form className="fsow-profile-form" onSubmit={handleProfileSave}>
              <div className="fsow-field">
                <span className="fsow-field-label">Choose a quick avatar or paste URL</span>
                <div className="fsow-avatar-presets">
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`fsow-preset-btn ${avatar === preset ? "active" : ""}`}
                      onClick={() => setAvatar(preset)}
                    >
                      <img src={preset} alt="Avatar option" />
                    </button>
                  ))}
                  <button
                    type="button"
                    className="fsow-btn-ghost"
                    onClick={() => setAvatar("")}
                  >
                    Use Initials
                  </button>
                </div>
              </div>

              <div className="fsow-field-grid">
                <div className="fsow-field">
                  <label htmlFor="profile-name">Full name</label>
                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="fsow-field">
                  <label htmlFor="profile-phone">Phone number</label>
                  <input
                    id="profile-phone"
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="fsow-field-grid">
                <div className="fsow-field">
                  <label htmlFor="profile-email">Email address</label>
                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="fsow-field">
                  <label htmlFor="profile-avatar">Avatar image URL</label>
                  <input
                    id="profile-avatar"
                    type="url"
                    placeholder="https://..."
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                  />
                </div>
              </div>

              {profileStatus.text && (
                <p className={`fsow-alert ${profileStatus.type}`}>{profileStatus.text}</p>
              )}

              <button type="submit" className="fsow-btn-primary" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </section>
        )}

        {tab === "addresses" && (
          <section className="fsow-address-layout">
            <div className="fsow-profile-card">
              <h2>Add Delivery Address</h2>
              <p className="fsow-card-sub">Save Home, Work, or Other delivery locations.</p>

              <form className="fsow-profile-form" onSubmit={handleAddressAdd}>
                <div className="fsow-role-grid">
                  {["Home", "Work", "Other"].map((label) => {
                    const Icon = LABEL_ICONS[label];
                    return (
                      <button
                        key={label}
                        type="button"
                        className={`fsow-role-chip ${addrLabel === label ? "active" : ""}`}
                        onClick={() => setAddrLabel(label)}
                      >
                        <Icon size={15} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="fsow-field-grid">
                  <div className="fsow-field">
                    <label htmlFor="addr-recipient">Recipient name</label>
                    <input
                      id="addr-recipient"
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      required
                    />
                  </div>
                  <div className="fsow-field">
                    <label htmlFor="addr-phone">Contact phone</label>
                    <input
                      id="addr-phone"
                      type="tel"
                      maxLength={10}
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="fsow-field">
                  <label htmlFor="addr-line1">Flat / Street / Landmark</label>
                  <input
                    id="addr-line1"
                    type="text"
                    placeholder="e.g., 42, Indiranagar 100 Feet Road"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    required
                  />
                </div>

                <div className="fsow-field-grid">
                  <div className="fsow-field">
                    <label htmlFor="addr-city">City</label>
                    <input
                      id="addr-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="fsow-field">
                    <label htmlFor="addr-pincode">Pincode</label>
                    <input
                      id="addr-pincode"
                      type="text"
                      maxLength={6}
                      placeholder="560038"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <label className="fsow-checkbox-row">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                  />
                  <span>Set as default delivery address</span>
                </label>

                {addrStatus.text && (
                  <p className={`fsow-alert ${addrStatus.type}`}>{addrStatus.text}</p>
                )}

                <button type="submit" className="fsow-btn-primary">
                  <Plus size={16} />
                  Save Address
                </button>
              </form>
            </div>

            <div className="fsow-profile-card">
              <h2>Your Saved Addresses</h2>
              {user?.addresses?.length ? (
                <div className="fsow-saved-list">
                  {user.addresses.map((addr) => {
                    const Icon = LABEL_ICONS[addr.label] || MapPin;
                    return (
                      <article
                        key={addr._id}
                        className={`fsow-address-item ${addr.isDefault ? "default" : ""}`}
                      >
                        <div className="fsow-address-top">
                          <span className="fsow-address-tag">
                            <Icon size={14} />
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="fsow-default-pill">
                              <CheckCircle2 size={13} />
                              Default
                            </span>
                          )}
                        </div>
                        <strong>{addr.recipient}</strong>
                        <p>
                          {addr.line1}, {addr.city} - {addr.pincode}
                        </p>
                        <small>Phone: {addr.phone}</small>
                        <div className="fsow-address-actions">
                          {!addr.isDefault && (
                            <button
                              type="button"
                              className="fsow-btn-outline"
                              onClick={() => setDefaultAddress(addr._id)}
                            >
                              Make Default
                            </button>
                          )}
                          <button
                            type="button"
                            className="fsow-btn-danger"
                            onClick={() => deleteAddress(addr._id)}
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="fsow-empty-note">
                  No delivery addresses saved yet. Add your Home or Work address on the left.
                </p>
              )}
            </div>
          </section>
        )}

        {tab === "wishlist" && (
          <section className="fsow-profile-card">
            <h2>Favourite Restaurants</h2>
            <p className="fsow-card-sub">
              Tap the heart icon on any restaurant card on Home to save it here.
            </p>

            {user?.wishlist?.length ? (
              <div className="fsow-wishlist-grid">
                {user.wishlist.map((item) => (
                  <article key={item.restaurantId} className="fsow-wishlist-card">
                    {item.coverImage && (
                      <img src={item.coverImage} alt={item.name} className="fsow-wishlist-img" />
                    )}
                    <div className="fsow-wishlist-body">
                      <div className="fsow-wishlist-head">
                        <h3>{item.name}</h3>
                        <span className="fsow-rating-pill">
                          <Star size={13} fill="currentColor" />
                          {item.rating || "4.5"}
                        </span>
                      </div>
                      <p>{(item.cuisine || []).join(" • ")}</p>
                      <small>{item.address || item.deliveryTime}</small>
                      <div className="fsow-address-actions">
                        <Link
                          to={`/restaurant/${item.restaurantId}`}
                          className="fsow-btn-primary"
                        >
                          View Menu
                        </Link>
                        <button
                          type="button"
                          className="fsow-btn-danger"
                          onClick={() => toggleWishlist(item)}
                        >
                          <Heart size={14} fill="currentColor" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="fsow-empty-wishlist">
                <p>You have not saved any favourite restaurants yet.</p>
                <Link to="/" className="fsow-btn-primary">
                  Explore Restaurants
                </Link>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
