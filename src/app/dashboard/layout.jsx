"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const { status, data: session } = useSession();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Prefer NextAuth session only
    if (status === "loading") return; // wait until session resolves

    if (status === "authenticated" && session?.user) {
      const sessionUser = {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      };
      setUser(sessionUser);
      // Ensure legacy APIs get a JWT token when logging in via Google/NextAuth
      const ensureJwt = async () => {
        const existing = localStorage.getItem("token");
        if (existing) return;
        try {
          const res = await fetch("/api/auth/session-token");
          if (res.ok) {
            const data = await res.json();
            if (data?.token) {
              localStorage.setItem("token", data.token);
              localStorage.setItem("user", JSON.stringify(data.user));
            }
          }
        } catch {}
      };
      ensureJwt();
      setLoading(false);
      return;
    }

    router.replace("/auth/signin");
    setLoading(false);
  }, [status, session, router]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-cyan-400">
        Loading...
      </div>
    );
  if (!user)
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        Redirecting to Sign In...
      </div>
    );

  return (
    <div
      className="min-h-screen flex relative"
      style={{ background: "#F5F5F7", fontFamily: "'Inter', 'Poppins', 'Montserrat', sans-serif" }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header user={user} />
        <main className="flex-1 p-6">{children}</main>
        <Footer />
      </div>

      {/* 🧩 Global modal portal target (for modals like Validate Logo) */}
      <div id="modal-root" className="absolute inset-0 pointer-events-none z-[100]" />
    </div>
  );
}