"use client";

import { useState } from "react";
import {
  FaRegEdit,
  FaRegListAlt,
  FaHistory,
  FaTrashAlt,
  FaHome,
  FaCog,
} from "react-icons/fa";
import { MdSupervisorAccount } from "react-icons/md";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import axios from "axios";
import { createPortal } from "react-dom"; // ✅ important import
import { N8N_WEBHOOKS } from "@/config/n8n";

export default function Sidebar() {
  const pathname = usePathname();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [imageURL, setImageURL] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  const menu = [
    { name: "Dashboard Home", icon: <FaHome />, href: "/dashboard" },
    { name: "Generate Post", icon: <FaRegEdit />, href: "/dashboard/generatepost" },
    { name: "Review Posts", icon: <FaRegListAlt />, href: "/dashboard/reviewposts" },
    { name: "Schedule Posts", icon: <FaRegListAlt />, href: "/dashboard/schedulepost" },
    { name: "Post History", icon: <FaHistory />, href: "/dashboard/posthistory" },
    { name: "Rejected Posts", icon: <FaTrashAlt />, href: "/dashboard/rejectedposts" },
    { name: "Manage Accounts", icon: <MdSupervisorAccount />, href: "/dashboard/manageaccounts" },
  ];

  // 🧠 Validate logo handler
  const handleValidate = async () => {
    if (!imageURL.trim()) return;
    setLoading(true);
    setValidationResult(null);
    try {
      const res = await axios.post(
        `${N8N_WEBHOOKS.NEXT_PUBLIC_N8N_VALIDATE_LOGO_URL}?imageURL=${encodeURIComponent(
          imageURL
        )}`
      );
      setValidationResult(res.data[0]?.output);
    } catch (err) {
      console.error("❌ Logo validation failed:", err);
      setValidationResult({
        is_valid: false,
        reasons: ["Failed to reach validation service. Try again later."],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside
      className="w-60 flex flex-col py-6 shadow-sm"
      style={{ background: "#FFFFFF", borderRight: "1px solid #E0E2E7", borderRadius: "0 12px 12px 0" }}
    >
      {/* 🧠 Brand Title */}
      <h2 className="text-2xl font-bold px-6 mb-8" style={{ color: "#1E1E1E" }}>
        SocialManager
      </h2>

      {/* 📋 Main Navigation */}
      <nav className="flex-1">
        {menu.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-3 px-6 py-3 mb-1 font-medium transition-all ${
              pathname === item.href
                ? "border-l-4"
                : "hover:bg-[#F0EEFF]"
            }`}
            style={{
              background: pathname === item.href ? "rgba(103, 61, 230, 0.12)" : "transparent",
              color: pathname === item.href ? "#673DE6" : "#1E1E1E",
              borderLeftColor: pathname === item.href ? "#673DE6" : "transparent",
              borderRadius: "12px"
            }}
            onMouseEnter={(e) => {
              if (pathname !== item.href) {
                e.currentTarget.style.background = "rgba(103, 61, 230, 0.08)";
              }
            }}
            onMouseLeave={(e) => {
              if (pathname !== item.href) {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            <span style={{ color: pathname === item.href ? "#673DE6" : "#6C6C6C" }}>{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}

        {/* ⚙️ Settings Dropdown */}
        <div className="px-6 mt-2">
          <button
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            className={`w-full flex items-center justify-between gap-2 px-6 py-3 font-medium transition-all ${
              pathname.includes("/dashboard/contact")
                ? "border-l-4"
                : "hover:bg-[#F0EEFF]"
            }`}
            style={{
              background: pathname.includes("/dashboard/contact") ? "rgba(103, 61, 230, 0.12)" : "transparent",
              color: pathname.includes("/dashboard/contact") ? "#673DE6" : "#1E1E1E",
              borderLeftColor: pathname.includes("/dashboard/contact") ? "#673DE6" : "transparent",
              borderRadius: "12px"
            }}
            onMouseEnter={(e) => {
              if (!pathname.includes("/dashboard/contact")) {
                e.currentTarget.style.background = "rgba(103, 61, 230, 0.08)";
              }
            }}
            onMouseLeave={(e) => {
              if (!pathname.includes("/dashboard/contact")) {
                e.currentTarget.style.background = "transparent";
              }
            }}
          >
            <div className="flex items-center gap-3">
              <span style={{ color: pathname.includes("/dashboard/contact") ? "#673DE6" : "#6C6C6C" }}><FaCog /></span>
              <span>Settings</span>
            </div>
            <span style={{ color: "#6C6C6C" }}>{isSettingsOpen ? <FiChevronDown /> : <FiChevronRight />}</span>
          </button>

          {/* ▼ Dropdown Items */}
          {isSettingsOpen && (
            <div className="mt-1 ml-6 flex flex-col gap-1">
              <Link
                href="/contact"
                className="block px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: pathname === "/dashboard/contact" ? "rgba(103, 61, 230, 0.12)" : "transparent",
                  color: pathname === "/dashboard/contact" ? "#673DE6" : "#1E1E1E",
                  borderRadius: "10px"
                }}
                onMouseEnter={(e) => {
                  if (pathname !== "/dashboard/contact") {
                    e.currentTarget.style.background = "rgba(103, 61, 230, 0.08)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (pathname !== "/dashboard/contact") {
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                📨 Contact Us
              </Link>

              <button
                onClick={() => setShowValidateModal(true)}
                className="block text-left px-3 py-2 rounded-lg text-sm font-medium transition"
                style={{ color: "#1E1E1E" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(103, 61, 230, 0.08)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              >
                🧩 Validate Logo
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* 🧩 Validate Logo Modal rendered via Portal */}
      {typeof window !== "undefined" &&
        showValidateModal &&
        createPortal(
          <AnimatePresence>
            <>
              {/* Backdrop */}
              <motion.div
                className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowValidateModal(false)}
              />

              {/* Centered Modal */}
              <motion.div
                className="fixed z-[130] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-xl rounded-2xl shadow-xl p-8 pointer-events-auto"
                style={{ background: "#FFFFFF", border: "1px solid #E0E2E7", color: "#1E1E1E" }}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
              >
                <h2 className="text-2xl font-bold text-center mb-6" style={{ color: "#1E1E1E" }}>
                  Validate Logo
                </h2>

                {/* Preview */}
                {imageURL && (
                  <div className="flex justify-center mb-5">
                    <img
                      src={imageURL}
                      alt="Logo Preview"
                      className="w-32 h-32 object-contain rounded-xl border shadow-md"
                      style={{ borderColor: "#E0E2E7", background: "#FFFFFF" }}
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Paste your logo image URL here..."
                  value={imageURL}
                  onChange={(e) => setImageURL(e.target.value)}
                  className="w-full p-3 mb-4 rounded-xl border outline-none transition"
                  style={{ background: "#F5F5F7", borderColor: "#E0E2E7", color: "#1E1E1E" }}
                  onFocus={(e) => e.target.style.borderColor = "#673DE6"}
                  onBlur={(e) => e.target.style.borderColor = "#E0E2E7"}
                />

                <div className="flex justify-center gap-3 mb-6">
                  <button
                    onClick={handleValidate}
                    disabled={loading}
                    className="px-5 py-3 rounded-lg font-semibold shadow transition"
                    style={{ background: loading ? "#5A32D1" : "#673DE6", color: "#FFFFFF", boxShadow: "0 12px 24px rgba(103, 61, 230, 0.25)" }}
                    onMouseEnter={(e) => !loading && (e.target.style.background = "#5A32D1")}
                    onMouseLeave={(e) => !loading && (e.target.style.background = "#673DE6")}
                  >
                    {loading ? "Validating..." : "Validate Logo"}
                  </button>
                  <button
                    onClick={() => setShowValidateModal(false)}
                    className="px-5 py-3 rounded-lg transition"
                    style={{ background: "#FFFFFF", color: "#1E1E1E", border: "1px solid #E0E2E7" }}
                    onMouseEnter={(e) => {
                      e.target.style.background = "#F5F5F7";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = "#FFFFFF";
                    }}
                  >
                    Cancel
                  </button>
                </div>

                {/* Validation Results */}
                <AnimatePresence>
                  {validationResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="text-center space-y-3"
                    >
                      {validationResult.is_valid ? (
                        <>
                          <p className="font-semibold text-lg" style={{ color: "#673DE6" }}>
                            ✅ This logo is valid and meets quality standards.
                          </p>
                          <p className="text-sm" style={{ color: "#1E1E1E" }}>
                            Great! Your brand logo looks professional and clear.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold text-lg" style={{ color: "#E83E8C" }}>
                            ❌ This logo does not meet all requirements.
                          </p>
                          <ul className="list-disc list-inside mt-2 text-sm space-y-1 text-left max-w-md mx-auto" style={{ color: "#1E1E1E" }}>
                            {validationResult.reasons?.slice(0, 4).map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </>
          </AnimatePresence>,
          document.getElementById("modal-root") // ✅ renders outside sidebar
        )}
    </aside>
  );
}