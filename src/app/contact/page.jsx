"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { N8N_WEBHOOKS } from "@/config/n8n";
import { useRouter } from "next/navigation";


export default function ContactPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponseMsg("");

    try {
        await axios.post(N8N_WEBHOOKS.NEXT_PUBLIC_N8N_CONTACT_URL, {
          Name: form.name,
          email: form.email,
          subject: form.subject,
          message: form.message,
        }
      );

      setResponseMsg("✅ Message sent successfully — please wait for our reply.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("❌ Error submitting contact form:", err);
      setResponseMsg("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
      setTimeout(() => setResponseMsg(""), 4000);
    }
  };

  return (
    <div className="relative min-h-screen font-sans text-slate-900 flex flex-col" style={{ backgroundImage: "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)" }}>

      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 border-b border-white/10 backdrop-blur-xl bg-[#0B0B0F]/70">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2"
          >
            <Image src="/logo.png" alt="Logo" width={28} height={28} className="rounded" />
            <div className="text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">SocialManager</div>
          </motion.div>
{/* 
          <div className="flex items-center gap-3">
            <a
              href="/auth/signin"
              className="px-4 py-2 text-sm rounded-xl border border-white/40 text-white font-semibold transition"
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              Sign In
            </a>
            <a
              href="/auth/signup"
              className="px-4 py-2 text-sm rounded-xl font-semibold text-white transition"
              style={{ background: "#673DE6", boxShadow: "0 12px 24px rgba(103,61,230,0.25)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#5A32D1")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#673DE6")}
            >
              Sign Up
            </a>
          </div> */}
        </div>
      </header>
      

      {/* Contact Form */}
      <div className="flex items-center justify-center min-h-screen px-4 pt-24 flex-1 w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <div className="rounded-3xl bg-white/90 backdrop-blur shadow-[0_10px_40px_rgba(2,6,23,0.15)] ring-1 ring-slate-200 p-8 md:p-10">
              <h1 className="text-3xl font-extrabold text-slate-900 text-center mb-6">
              Contact Us
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-slate-700 mb-2 text-sm">Name</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.33 0-8 2.17-8 5v1h16v-1c0-2.83-3.67-5-8-5Z" fill="#64748B"/></svg>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Your name"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-2 text-sm">Email</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#64748B"/></svg>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="your@email.com"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-2 text-sm">Subject</label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" fill="#64748B"/></svg>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    placeholder="Subject"
                    className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-2 text-sm">Message</label>
                <div className="rounded-xl border border-slate-300 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-400">
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows="4"
                    placeholder="Write your message here..."
                    className="w-full bg-transparent outline-none text-slate-900 placeholder-slate-400 resize-none"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full mt-1 px-6 py-2 rounded-full text-white text-sm font-semibold transition-all shadow"
                style={{ background: "#673DE6" }}
                whileHover={{ scale: loading ? 1 : 1.03 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
              >
                {loading ? "Sending..." : "Send Message"}
              </motion.button>
            </form>

            <AnimatePresence>
              {responseMsg && (
                <motion.p
                  key="response"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.3 }}
                  className="text-center mt-5 text-sm text-slate-600"
                >
                  {responseMsg}
                </motion.p>
              )}
            </AnimatePresence>
  
          </div>
<button
  onClick={() => router.push("/dashboard/")}
  className="absolute top-20 right-6 z-50 text-2xl font-bold bg-black hover:bg-neutral-900 transition rounded-full w-8 h-8 flex items-center justify-center shadow-md"
  aria-label="Close contact form"
>
  <span className="text-white">×</span>
</button>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="py-8 border-t border-white/10 text-center mt-auto" style={{ background: "#0B0B0F", color: "#FFFFFF" }}>
        © {new Date().getFullYear()} SocialManager. All rights reserved.
      </footer>
    </div>
  );
}