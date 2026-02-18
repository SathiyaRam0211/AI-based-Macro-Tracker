import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import { supabase } from "@/lib/supabase";

const nav = [
  { to: "/", label: "Dashboard" },
  { to: "/analytics", label: "Analytics" },
  { to: "/friends", label: "Friends" },
];

export function Header() {
  const location = useLocation();
  const { user, profile } = useAuthStore();

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur border-b border-white/5">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-display font-semibold text-lg text-white">
          Macro Tracker
        </Link>
        <nav className="flex items-center gap-1">
          {nav.map(({ to, label }) => (
            <Link key={to} to={to}>
              <span
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === to
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-accent-primary flex items-center justify-center text-white text-sm font-medium">
              {(profile?.display_name ?? user?.email ?? "?")[0].toUpperCase()}
            </div>
          )}
          <span className="text-sm text-gray-400 hidden sm:block max-w-[120px] truncate">
            {profile?.display_name ?? user?.email ?? ""}
          </span>
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => supabase.auth.signOut()}
            className="text-sm text-gray-400 hover:text-white px-2 py-1 rounded"
          >
            Sign out
          </motion.button>
        </div>
      </div>
    </header>
  );
}
