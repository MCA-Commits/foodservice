import {
  ClipboardList,
  Home,
  LogOut,
  ShoppingBag,
  User,
  Utensils,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../models/AuthContext";
import { useCart } from "../../models/CartContext";

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isOrdersPage = pathname === "/orders";
  const isProfilePage = pathname === "/profile";

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2"
          aria-label="FSOW home"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white">
            <Utensils size={19} strokeWidth={2.5} />
          </span>
          <span className="text-xl font-black tracking-tight text-zinc-950">
            FSOW
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="grid h-11 w-11 place-items-center rounded-xl border border-zinc-200 text-zinc-950 transition hover:border-orange-500 hover:text-orange-500"
            aria-label="Go to home"
          >
            <Home size={19} />
          </button>
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className={`flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition ${
              isOrdersPage
                ? "border-orange-500 bg-orange-50 text-orange-600"
                : "border-zinc-200 bg-white text-zinc-950 hover:border-orange-500 hover:text-orange-500"
            }`}
          >
            <ClipboardList size={18} />
            <span>My Orders</span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="flex h-11 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <ShoppingBag size={18} />
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>
          {user ? (
            <>
              <Link
                to="/profile"
                className={`flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition ${
                  isProfilePage
                    ? "border-orange-500 bg-orange-50 text-orange-600"
                    : "border-zinc-200 bg-white text-zinc-950 hover:border-orange-500 hover:text-orange-500"
                }`}
              >
                <User size={17} />
                <span>{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="grid h-11 w-11 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:border-orange-500 hover:text-orange-500"
                aria-label="Sign out"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex h-11 items-center rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-semibold text-zinc-950 transition hover:border-orange-500 hover:text-orange-500"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="flex h-11 items-center rounded-xl bg-orange-500 px-3.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
