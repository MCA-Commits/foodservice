import { createContext, useCallback, useContext, useEffect, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const USERS_KEY = "fsowUsers";
const SESSION_KEY = "fsowSession";
const TOKEN_KEY = "fsowAuthToken";
const PASSWORD_ITERATIONS = 120000;

const AuthContext = createContext(null);

const bytesToHex = (bytes) =>
  Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");

const hexToBytes = (hex) =>
  new Uint8Array((hex.match(/.{2}/g) || []).map((byte) => Number.parseInt(byte, 16)));

async function hashLocalPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password support is unavailable in this browser context.");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(salt),
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256
  );
  return bytesToHex(hash);
}

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function sanitizeLocalUser(user) {
  return {
    id: user.id || user.email,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role || "customer",
    avatar: user.avatar || "",
    addresses: Array.isArray(user.addresses) ? user.addresses : [],
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
  };
}

function persistSession(user, token) {
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [loading, setLoading] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    return Boolean(saved && saved !== "local-demo-token");
  });

  const updateAuthState = useCallback((nextUser, nextToken) => {
    const normalized = nextUser ? sanitizeLocalUser(nextUser) : null;
    setUser(normalized);
    setToken(nextToken || "");
    persistSession(normalized, nextToken || "");
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (!savedToken || savedToken === "local-demo-token") {
      return;
    }

    let active = true;
    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${savedToken}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Session expired");
        return res.json();
      })
      .then((data) => {
        if (active && data.user) {
          updateAuthState(data.user, savedToken);
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof TypeError) {
          setLoading(false);
          return;
        }
        updateAuthState(null, "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [updateAuthState]);

  const register = useCallback(
    async ({ name, email, phone, password, role = "customer" }) => {
      const normalizedEmail = email.trim().toLowerCase();
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email: normalizedEmail, phone, password, role }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed.");
        updateAuthState(data.user, data.token);
        return data.user;
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        const users = readLocalUsers();
        if (users.some((saved) => saved.email === normalizedEmail)) {
          throw new Error("An account with this email already exists.");
        }
        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const passwordHash = await hashLocalPassword(password, salt);
        const created = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: normalizedEmail,
          phone: phone.trim(),
          role,
          avatar: "",
          salt,
          passwordHash,
          addresses: [],
          wishlist: [],
        };
        users.push(created);
        writeLocalUsers(users);
        const safeUser = sanitizeLocalUser(created);
        updateAuthState(safeUser, "local-demo-token");
        return safeUser;
      }
    },
    [updateAuthState]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Sign in failed.");
        updateAuthState(data.user, data.token);
        return data.user;
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        const users = readLocalUsers();
        const found = users.find((saved) => saved.email === normalizedEmail);
        if (!found || (await hashLocalPassword(password, found.salt)) !== found.passwordHash) {
          throw new Error("Email or password is incorrect.");
        }
        const safeUser = sanitizeLocalUser(found);
        updateAuthState(safeUser, "local-demo-token");
        return safeUser;
      }
    },
    [updateAuthState]
  );

  const resetPassword = useCallback(async ({ email, phone, newPassword }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          phone: normalizedPhone,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not reset password.");
      return data.message;
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      const users = readLocalUsers();
      const target = users.find((saved) => saved.email === normalizedEmail);
      if (!target || target.phone !== normalizedPhone) {
        throw new Error("No matching account found for that email and phone number.");
      }
      const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
      target.salt = salt;
      target.passwordHash = await hashLocalPassword(newPassword, salt);
      writeLocalUsers(users);
      return "Password updated successfully. You can sign in now.";
    }
  }, []);

  const logout = useCallback(() => {
    updateAuthState(null, "");
  }, [updateAuthState]);

  const mutateLocalUser = useCallback(
    (updater) => {
      if (!user) throw new Error("Please sign in first.");
      const users = readLocalUsers();
      const idx = users.findIndex((saved) => saved.email === user.email);
      const base = idx >= 0 ? users[idx] : { ...user };
      const updated = updater({
        ...base,
        addresses: Array.isArray(base.addresses) ? [...base.addresses] : [],
        wishlist: Array.isArray(base.wishlist) ? [...base.wishlist] : [],
      });
      if (idx >= 0) {
        users[idx] = updated;
      } else {
        users.push(updated);
      }
      writeLocalUsers(users);
      const safe = sanitizeLocalUser(updated);
      updateAuthState(safe, token || "local-demo-token");
      return safe;
    },
    [token, updateAuthState, user]
  );

  const updateProfile = useCallback(
    async ({ name, email, phone, avatar }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (token && token !== "local-demo-token") {
        try {
          const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, email: cleanEmail, phone, avatar }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not update profile.");
          updateAuthState(data.user, token);
          return data.user;
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
        }
      }
      return mutateLocalUser((draft) => ({
        ...draft,
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        avatar: avatar.trim(),
      }));
    },
    [mutateLocalUser, token, updateAuthState]
  );

  const addAddress = useCallback(
    async (addressInput) => {
      if (token && token !== "local-demo-token") {
        try {
          const res = await fetch(`${API_BASE_URL}/api/auth/addresses`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(addressInput),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not save address.");
          updateAuthState(data.user, token);
          return data.user;
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
        }
      }
      return mutateLocalUser((draft) => {
        const nextAddresses = draft.addresses.map((addr) =>
          addressInput.isDefault || draft.addresses.length === 0
            ? { ...addr, isDefault: false }
            : addr
        );
        nextAddresses.push({
          _id: crypto.randomUUID(),
          label: addressInput.label || "Home",
          recipient: addressInput.recipient || draft.name,
          phone: addressInput.phone || draft.phone,
          line1: addressInput.line1.trim(),
          city: addressInput.city.trim(),
          pincode: addressInput.pincode.trim(),
          isDefault: Boolean(addressInput.isDefault) || draft.addresses.length === 0,
        });
        return { ...draft, addresses: nextAddresses };
      });
    },
    [mutateLocalUser, token, updateAuthState]
  );

  const setDefaultAddress = useCallback(
    async (addressId) => {
      if (token && token !== "local-demo-token") {
        try {
          const res = await fetch(
            `${API_BASE_URL}/api/auth/addresses/${addressId}/default`,
            {
              method: "PATCH",
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not update default address.");
          updateAuthState(data.user, token);
          return data.user;
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
        }
      }
      return mutateLocalUser((draft) => ({
        ...draft,
        addresses: draft.addresses.map((addr) => ({
          ...addr,
          isDefault: addr._id === addressId,
        })),
      }));
    },
    [mutateLocalUser, token, updateAuthState]
  );

  const deleteAddress = useCallback(
    async (addressId) => {
      if (token && token !== "local-demo-token") {
        try {
          const res = await fetch(`${API_BASE_URL}/api/auth/addresses/${addressId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not delete address.");
          updateAuthState(data.user, token);
          return data.user;
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
        }
      }
      return mutateLocalUser((draft) => {
        const remaining = draft.addresses.filter((addr) => addr._id !== addressId);
        if (remaining.length > 0 && !remaining.some((addr) => addr.isDefault)) {
          remaining[0] = { ...remaining[0], isDefault: true };
        }
        return { ...draft, addresses: remaining };
      });
    },
    [mutateLocalUser, token, updateAuthState]
  );

  const toggleWishlist = useCallback(
    async (restaurant) => {
      const restaurantId = String(restaurant.restaurantId || restaurant._id);
      const payload = {
        restaurantId,
        name: restaurant.name,
        cuisine: restaurant.cuisine || [],
        rating: restaurant.rating || 0,
        deliveryTime: restaurant.deliveryTime || "",
        address: restaurant.address || "",
        coverImage: restaurant.coverImage || "",
      };

      if (token && token !== "local-demo-token") {
        try {
          const res = await fetch(`${API_BASE_URL}/api/auth/wishlist`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Could not update wishlist.");
          updateAuthState(data.user, token);
          return data.user;
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
        }
      }
      return mutateLocalUser((draft) => {
        const exists = draft.wishlist.some(
          (item) => item.restaurantId === restaurantId
        );
        const nextWishlist = exists
          ? draft.wishlist.filter((item) => item.restaurantId !== restaurantId)
          : [...draft.wishlist, payload];
        return { ...draft, wishlist: nextWishlist };
      });
    },
    [mutateLocalUser, token, updateAuthState]
  );

  const isWishlisted = useCallback(
    (restaurantId) =>
      Boolean(
        user?.wishlist?.some((item) => item.restaurantId === String(restaurantId))
      ),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        resetPassword,
        logout,
        updateProfile,
        addAddress,
        setDefaultAddress,
        deleteAddress,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
