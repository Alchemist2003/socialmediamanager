// src/app/auth/signin/page.jsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { signIn } from "next-auth/react";

export default function SigninPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Keep existing token flow for APIs
      const res = await fetch("/api/auth/credentials-signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Also create a NextAuth session so header shows correct name
      await signIn("credentials", {
        email,
        password,
        redirect: true,
        callbackUrl: "/dashboard",
      });
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen font-sans flex flex-col"
      style={{
        backgroundImage:
          "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)",
      }}
    >
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 border-b border-white/10 backdrop-blur-xl bg-[#0B0B0F]/70">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2"
          >
            <Image
              src="/logo.png"
              alt="Logo"
              width={28}
              height={28}
              className="rounded"
            />
            <div className="text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
              SocialManager
            </div>
          </motion.div>

          <div className="flex items-center gap-3">
            <a
              href="/auth/signin"
              className="px-4 py-2 text-sm rounded-xl border border-white/40 text-white font-semibold transition"
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.12)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              Sign In
            </a>
            <a
              href="/auth/signup"
              className="px-4 py-2 text-sm rounded-xl font-semibold text-white transition"
              style={{
                background: "#673DE6",
                boxShadow: "0 12px 24px rgba(103,61,230,0.25)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#5A32D1")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "#673DE6")
              }
            >
              Sign Up
            </a>
          </div>
        </div>
      </header>

      {/* Two-column layout */}
      <div className="mx-auto max-w-5xl px-4 pt-24 flex-1 w-full">
        <div className="rounded-3xl bg-white/90 backdrop-blur shadow-[0_10px_40px_rgba(2,6,23,0.15)] ring-1 ring-slate-200 overflow-hidden">
          <div className="grid md:grid-cols-2 items-stretch">
            {/* Left: Sign-in */}
            <div className="p-8 md:p-10 flex items-center justify-center">
              <motion.div
                className="w-full max-w-md"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-xl font-extrabold text-slate-900 mb-6 text-center tracking-wide">
                  Sign In
                </h2>

                {error && (
                  <p className="text-red-600 text-center mb-4 font-medium">
                    {error}
                  </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-slate-700 mb-2 text-sm">
                      Username
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 2.17-8 5v1h16v-1c0-2.83-3.67-5-8-5Z"
                          fill="#64748B"
                        />
                      </svg>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="username"
                        className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-2 text-sm">
                      Password
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M17 9h-1V7a4 4 0 1 0-8 0v2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-6 8v-3h2v3Zm3-8H10V7a2 2 0 1 1 4 0Z"
                          fill="#64748B"
                        />
                      </svg>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="password"
                        className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400"
                        required
                      />
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    className="mx-auto block mt-1 px-6 py-2 rounded-full text-white text-sm font-semibold transition-all shadow"
                    style={{ background: "#673DE6" }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </motion.button>
                  <div className="relative text-center py-2">
                    <span className="text-xs text-slate-500">or</span>
                  </div>
                  <div className="space-y-2">
                    <motion.button
                      type="button"
                      onClick={() =>
                        signIn("google", {
                          callbackUrl: "/dashboard",
                          prompt: "select_account",
                        })
                      }
                      className="w-full py-2 rounded-full bg-white text-slate-900 border border-slate-300 font-medium hover:bg-slate-50 transition flex items-center justify-center gap-2 text-sm"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M12 20.5c4.694 0 8.5-3.806 8.5-8.5 0-.528-.053-1.043-.152-1.54H12v3.04h4.85c-.21 1.13-.86 2.086-1.83 2.726v2.26h2.97C16.44 20.02 14.36 20.5 12 20.5c-4.694 0-8.5-3.806-8.5-8.5S7.306 3.5 12 3.5c2.089 0 3.99.742 5.482 1.978l2.07-2.07C17.757 1.622 14.994.5 12 .5 5.648.5.5 5.648.5 12S5.648 23.5 12 23.5s11.5-5.148 11.5-11.5c0-.82-.098-1.618-.282-2.382H12v3.882h4.85A5.997 5.997 0 0 1 12 18a6 6 0 0 1-6-6"
                          fill="#4285F4"
                        />
                      </svg>
                      Login with Google
                    </motion.button>
                  </div>

                  <p className="text-slate-600 mt-6 text-center">
                    Don&apos;t have an account?{" "}
                    <a
                      href="/auth/signup"
                      className="font-medium hover:underline"
                      style={{ color: "#673DE6" }}
                    >
                      Sign Up
                    </a>
                  </p>
                </form>
              </motion.div>
            </div>

            {/* Right: Illustration image */}
            <div className="hidden md:block">
              <div
                className="h-full w-full bg-center bg-cover"
                style={{ backgroundImage: "url('/auth-bg.png')" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="py-8 border-t border-white/10 text-center mt-auto"
        style={{ background: "#0B0B0F", color: "#FFFFFF" }}
      >
        © {new Date().getFullYear()} SocialManager. All rights reserved.
      </footer>
    </div>
  );
}
