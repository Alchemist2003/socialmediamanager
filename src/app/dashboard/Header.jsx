"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function Header({ user }) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    signOut({ callbackUrl: "/auth/signin" });
  };

  return (
    <header
      className="p-4 flex justify-between items-center shadow-sm"
      style={{ background: "#0B0B0F", borderBottom: "1px solid rgba(255, 255, 255, 0.06)" }}
    >
      <h1 className="text-xl font-bold" style={{ color: "#FFFFFF" }}>
        Welcome, {user.name || "User"}
      </h1>
      <button
        onClick={handleLogout}
        className="px-4 py-2 rounded-lg font-semibold transition-all"
        style={{ background: "#673DE6", color: "#FFFFFF", boxShadow: "0 8px 16px rgba(103, 61, 230, 0.25)" }}
        onMouseEnter={(e) => {
          e.target.style.background = "#5A32D1";
          e.target.style.transform = "scale(1.02)";
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "#673DE6";
          e.target.style.transform = "scale(1)";
        }}
      >
        Sign Out
      </button>
    </header>
  );
}