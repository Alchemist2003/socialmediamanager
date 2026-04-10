"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineX, HiOutlineDuplicate } from "react-icons/hi";
import { FiTrash2 } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Lottie from "react-lottie-player";
import successAnimation from "/public/success.json";

export default function ReviewPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPlatform, setFilterPlatform] = useState("all");
  const router = useRouter();
  const [showSuccess, setShowSuccess] = useState(false);
  const [postingError, setPostingError] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [selectedAccountName, setSelectedAccountName] = useState("");

  // 🔹 Fetch posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/dashboard/reviewpost", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPosts(res.data || []);
      } catch (err) {
        console.error("Error fetching posts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const getDriveImageUrl = (url) => {
    if (!url) return "";
    if (url.includes("drive.google.com")) {
      const match = url.match(/\/d\/(.*?)\//);
      if (match && match[1])
        return `https://drive.google.com/uc?export=view&id=${match[1]}`;
      const idMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1])
        return `https://drive.google.com/uc?export=view&id=${idMatch[1]}`;
    }
    return url;
  };

  // 🟡 Approve/Reject
  const handleAction = async (id, status, closeAfter = false) => {
    setIsProcessing(true);
    setMessage("");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.patch(
        "/api/dashboard/reviewpost",
        { postId: id, status },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data || {};
      setPosts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, ...updated, status } : p)),
      );
      setMessage(`Post ${status}`);
      if (closeAfter) setActive(null);
    } catch (err) {
      console.error(`Error ${status} post:`, err);
      setMessage("Something went wrong.");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setMessage(""), 2500);
    }
  };

  // 🟢 Step 1: Fetch available accounts when "Post Now" is clicked
  const handlePostNowClick = async (post) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `/api/dashboard/accounts?platform=${post.platform}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAccounts(res.data || []);
      setSelectedPost(post);
      setShowAccountModal(true);
    } catch (err) {
      console.error("Error fetching accounts:", err);
      setMessage("Failed to load accounts.");
      setTimeout(() => setMessage(""), 2500);
    }
  };

  // 🟢 Step 2: Post using selected account
  const handlePostNow = async (socialAccountId, accountName) => {
    setIsProcessing(true);
    setIsPosting(true);
    setPostingError("");
    setSelectedAccountName(accountName);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "/api/dashboard/reviewpost",
        { postId: selectedPost._id, socialAccountId },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMessage(res.data?.message || "Posted successfully!");
      setActive(null);
      setShowAccountModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1800);
      setTimeout(() => {
        setIsPosting(false);
        setIsProcessing(false);
      }, 2000);
    } catch (err) {
      console.error("Error posting now:", err);
      const errorMsg =
        err.response?.data?.error ||
        err.message ||
        "Failed to post. Please try again.";
      setPostingError(errorMsg);
      setIsPosting(false);
      setIsProcessing(false);
      setMessage(errorMsg);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const copyText = async (text, e) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(text || "");
      setMessage("Copied post text to clipboard");
      setTimeout(() => setMessage(""), 1800);
    } catch {
      setMessage("Copy failed");
      setTimeout(() => setMessage(""), 1800);
    }
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    if (!confirm("Delete this post permanently?")) return;
    try {
      setPosts((prev) => prev.filter((p) => p._id !== id));
      setActive(null);
      setMessage("Post deleted");
      setTimeout(() => setMessage(""), 1800);
    } catch (err) {
      console.error("Delete error", err);
      setMessage("Delete failed");
      setTimeout(() => setMessage(""), 1800);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      !searchTerm ||
      post.postText?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "all" || post.status === filterStatus;
    const matchesPlatform =
      filterPlatform === "all" ||
      post.platform?.toLowerCase() === filterPlatform.toLowerCase();
    return matchesSearch && matchesStatus && matchesPlatform;
  });

  const pendingPosts = filteredPosts.filter(
    (post) => post.status !== "approved",
  );
  const approvedPosts = filteredPosts.filter(
    (post) => post.status === "approved",
  );

  const renderPostCard = (post) => {
    const preview = post.postText ? post.postText.slice(0, 120) : "";

    return (
      <motion.article
        key={post._id}
        layoutId={`card-${post._id}`}
        className="relative rounded-xl overflow-hidden shadow-sm cursor-pointer hover:shadow-lg transition-all"
        style={{
          background: "#FFFFFF",
          border: "1px solid #E0E2E7",
          borderRadius: "12px",
        }}
        whileHover={{
          y: -4,
          boxShadow: "0 16px 32px rgba(103,61,230,0.12)",
        }}
        onClick={() => setActive(post)}
      >
        <div
          className="h-40 w-full overflow-hidden"
          style={{ background: "#F5F5F7" }}
        >
          {post.imageUrl ? (
            <motion.img
              layoutId={`image-${post._id}`}
              src={getDriveImageUrl(post.imageUrl)}
              alt="Post image"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ color: "#6C6C6C" }}
            >
              No Image
            </div>
          )}
        </div>

        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div
              className="text-xs px-2 py-1 rounded-full font-semibold"
              style={{
                background: "rgba(76, 46, 255, 0.1)",
                color: "#4C2EFF",
              }}
            >
              {post.platform ? post.platform.toUpperCase() : "GENERAL"}
            </div>
            <div
              className="text-xs px-2 py-1 rounded-full font-semibold"
              style={{
                background:
                  post.status === "approved"
                    ? "rgba(76, 175, 80, 0.12)"
                    : post.status === "rejected"
                      ? "rgba(232, 62, 140, 0.12)"
                      : "rgba(121, 82, 245, 0.16)",
                color:
                  post.status === "approved"
                    ? "#2E7D32"
                    : post.status === "rejected"
                      ? "#E83E8C"
                      : "#673DE6",
              }}
            >
              {post.status || "pending"}
            </div>
          </div>

          <div
            className="h-16 overflow-y-auto pr-1 text-sm leading-snug"
            style={{ color: "#6C6C6C" }}
          >
            {preview}
            {post.postText && post.postText.length > 120 ? "..." : ""}
          </div>
        </div>
      </motion.article>
    );
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200/50">
          <p className="text-slate-600">Loading posts...</p>
        </div>
      </div>
    );

  return (
    <div className="p-6 min-h-screen overflow-y-auto">
      <header className="max-w-6xl mx-auto mb-6">
        <div
          className="rounded-2xl p-6 shadow-sm mb-4"
          style={{
            background: "#FFFFFF",
            borderRadius: "12px",
            boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
          }}
        >
          <h1
            className="text-3xl md:text-4xl font-extrabold text-center"
            style={{ color: "#1E1E1E" }}
          >
            Review Generated Posts
          </h1>
          <p className="text-center text-sm mt-2" style={{ color: "#6C6C6C" }}>
            Click any post to open full view — post now, approve, or schedule
            it.
          </p>
        </div>

        {/* Interactive Filters */}
        <div
          className="rounded-xl p-4 shadow-sm mb-4"
          style={{
            background: "#FFFFFF",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 rounded-lg border outline-none"
              style={{
                background: "#FFFFFF",
                borderColor: "#E0E2E7",
                color: "#1E1E1E",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#673DE6")}
              onBlur={(e) => (e.target.style.borderColor = "#E0E2E7")}
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 rounded-lg border outline-none"
              style={{
                background: "#FFFFFF",
                borderColor: "#E0E2E7",
                color: "#1E1E1E",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#673DE6")}
              onBlur={(e) => (e.target.style.borderColor = "#E0E2E7")}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-4 py-2 rounded-lg border outline-none"
              style={{
                background: "#FFFFFF",
                borderColor: "#E0E2E7",
                color: "#1E1E1E",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#673DE6")}
              onBlur={(e) => (e.target.style.borderColor = "#E0E2E7")}
            >
              <option value="all">All Platforms</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold" style={{ color: "#1E1E1E" }}>
              Review Posts
            </h2>
            <span className="text-sm" style={{ color: "#6C6C6C" }}>
              {pendingPosts.length} posts
            </span>
          </div>

          {pendingPosts.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center shadow-sm"
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
              }}
            >
              <p style={{ color: "#6C6C6C" }}>No posts found for review.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingPosts.map(renderPostCard)}
            </div>
          )}
        </section>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold" style={{ color: "#1E1E1E" }}>
              Approved Posts
            </h2>
            <span className="text-sm" style={{ color: "#6C6C6C" }}>
              {approvedPosts.length} posts
            </span>
          </div>

          {approvedPosts.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center shadow-sm"
              style={{
                background: "#FFFFFF",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
              }}
            >
              <p style={{ color: "#6C6C6C" }}>No approved posts yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {approvedPosts.map(renderPostCard)}
            </div>
          )}
        </section>
      </main>

      {/* 🔔 Snackbar */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed right-6 bottom-6 text-sm px-4 py-3 rounded-lg shadow-lg"
            style={{
              background: "#FFFFFF",
              border: "1px solid #E0E2E7",
              color: "#1E1E1E",
              boxShadow: "0 12px 24px rgba(103,61,230,0.18)",
            }}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🧾 Modal */}
      <AnimatePresence>
        {active && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm overflow-y-auto p-6"
              onClick={() => setActive(null)}
            />

            <motion.div
              key="modal"
              layoutId={`card-${active._id}`}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-4xl w-full rounded-2xl overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
              style={{
                background: "#FFFFFF",
                border: "1px solid #E0E2E7",
                borderRadius: "16px",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full grid grid-cols-1 md:grid-cols-2">
                <div
                  className="md:col-span-1 min-h-[260px]"
                  style={{ background: "#F5F5F7" }}
                >
                  {active.imageUrl ? (
                    <motion.img
                      layoutId={`image-${active._id}`}
                      src={getDriveImageUrl(active.imageUrl)}
                      alt="Post full"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ color: "#6C6C6C" }}
                    >
                      No Image
                    </div>
                  )}
                </div>

                <div className="md:col-span-1 p-6 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div
                        className="text-xs px-2 py-1 rounded-full font-semibold"
                        style={{
                          background: "rgba(76, 46, 255, 0.1)",
                          color: "#4C2EFF",
                        }}
                      >
                        {active.platform?.toUpperCase() || "GENERAL"}
                      </div>
                      <h2
                        className="mt-3 text-lg font-bold"
                        style={{ color: "#1E1E1E" }}
                      >
                        {active.title || "Post Preview"}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(active.postText, e);
                        }}
                        className="p-2 rounded-md transition"
                        style={{ background: "#F5F5F7", color: "#1E1E1E" }}
                        onMouseEnter={(e) =>
                          (e.target.style.background = "#EAEAEE")
                        }
                        onMouseLeave={(e) =>
                          (e.target.style.background = "#F5F5F7")
                        }
                      >
                        <HiOutlineDuplicate />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(active._id, e);
                        }}
                        className="p-2 rounded-md transition"
                        style={{
                          background: "rgba(232, 62, 140, 0.15)",
                          color: "#E83E8C",
                        }}
                        onMouseEnter={(e) =>
                          (e.target.style.background =
                            "rgba(232, 62, 140, 0.25)")
                        }
                        onMouseLeave={(e) =>
                          (e.target.style.background =
                            "rgba(232, 62, 140, 0.15)")
                        }
                      >
                        <FiTrash2 />
                      </button>
                      <button
                        onClick={() => setActive(null)}
                        className="p-2 rounded-md transition"
                        style={{ background: "#F5F5F7", color: "#1E1E1E" }}
                        onMouseEnter={(e) =>
                          (e.target.style.background = "#EAEAEE")
                        }
                        onMouseLeave={(e) =>
                          (e.target.style.background = "#F5F5F7")
                        }
                      >
                        <HiOutlineX />
                      </button>
                    </div>
                  </div>

                  <div
                    className="mt-4 overflow-y-auto pr-2 text-sm space-y-4 max-h-[50vh]"
                    style={{ color: "#6C6C6C" }}
                  >
                    <p className="whitespace-pre-line">{active.postText}</p>
                    <div className="text-xs" style={{ color: "#6C6C6C" }}>
                      {active.createdAt && (
                        <span>
                          Created: {new Date(active.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 🟢 3 Action Buttons */}
                  <div className="mt-auto pt-4 flex flex-wrap items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePostNowClick(active);
                      }}
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-lg text-white font-semibold shadow-sm hover:shadow-md transition"
                      style={{
                        background: "#673DE6",
                        boxShadow: "0 12px 24px rgba(103,61,230,0.25)",
                      }}
                      onMouseEnter={(e) =>
                        !isProcessing && (e.target.style.background = "#5A32D1")
                      }
                      onMouseLeave={(e) =>
                        !isProcessing && (e.target.style.background = "#673DE6")
                      }
                    >
                      Post Now
                    </button>

                    {active.status !== "approved" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAction(active._id, "approved", true);
                        }}
                        disabled={isProcessing}
                        className="px-4 py-2 rounded-lg text-white font-semibold shadow-sm hover:shadow-md transition"
                        style={{
                          background: "#4C2EFF",
                          boxShadow: "0 12px 24px rgba(76,46,255,0.2)",
                        }}
                        onMouseEnter={(e) =>
                          !isProcessing &&
                          (e.target.style.background = "#3A22C2")
                        }
                        onMouseLeave={(e) =>
                          !isProcessing &&
                          (e.target.style.background = "#4C2EFF")
                        }
                      >
                        Approve
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(active._id, "approved", false);
                        router.push("/dashboard/schedulepost");
                      }}
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-lg text-white font-semibold shadow-sm hover:shadow-md transition"
                      style={{
                        background: "#7952F5",
                        boxShadow: "0 12px 24px rgba(121,82,245,0.2)",
                      }}
                      onMouseEnter={(e) =>
                        !isProcessing && (e.target.style.background = "#6840EA")
                      }
                      onMouseLeave={(e) =>
                        !isProcessing && (e.target.style.background = "#7952F5")
                      }
                    >
                      Schedule Post
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(active._id, "rejected", true);
                      }}
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-lg text-white font-semibold shadow-sm hover:shadow-md transition"
                      style={{
                        background: "#E83E8C",
                        boxShadow: "0 12px 24px rgba(232,62,140,0.25)",
                      }}
                      onMouseEnter={(e) =>
                        !isProcessing && (e.target.style.background = "#CC3479")
                      }
                      onMouseLeave={(e) =>
                        !isProcessing && (e.target.style.background = "#E83E8C")
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 🌐 Account Selection Modal */}
      <AnimatePresence>
        {showAccountModal && (
          <>
            <motion.div
              className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAccountModal(false)}
            />
            <motion.div
              className="fixed z-[80] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl shadow-xl w-[90%] max-w-md p-6"
              style={{
                background: "#FFFFFF",
                border: "1px solid rgba(44,44,44,0.2)",
                color: "#2C2C2C",
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <h2
                className="text-lg font-bold text-center mb-4"
                style={{ color: "#2C2C2C" }}
              >
                Select an Account to Post
              </h2>
              {accounts.length === 0 ? (
                <p
                  className="text-center"
                  style={{ color: "#2C2C2C", opacity: 0.7 }}
                >
                  No connected accounts found for this platform.
                </p>
              ) : (
                <div className="space-y-3 max-h-[40vh] overflow-y-auto">
                  {accounts.map((acc) => (
                    <button
                      key={acc._id}
                      onClick={() => handlePostNow(acc._id, acc.accountName)}
                      className="w-full py-2 px-4 rounded-lg transition font-medium flex justify-between items-center"
                      style={{
                        background: "rgba(44,44,44,0.05)",
                        color: "#2C2C2C",
                        opacity: isProcessing ? 0.6 : 1,
                      }}
                      disabled={isProcessing}
                      onMouseEnter={(e) =>
                        !isProcessing &&
                        (e.target.style.background = "rgba(212,175,55,0.1)")
                      }
                      onMouseLeave={(e) =>
                        !isProcessing &&
                        (e.target.style.background = "rgba(44,44,44,0.05)")
                      }
                    >
                      <span>{acc.accountName}</span>
                      <span
                        className="text-xs"
                        style={{ color: "#2C2C2C", opacity: 0.7 }}
                      >
                        {acc.platform?.toUpperCase()}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              <div className="text-center mt-5">
                <button
                  onClick={() => setShowAccountModal(false)}
                  className="mt-2 px-4 py-2 rounded-lg transition"
                  style={{ background: "rgba(44,44,44,0.1)", color: "#2C2C2C" }}
                  onMouseEnter={(e) =>
                    (e.target.style.background = "rgba(44,44,44,0.2)")
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.background = "rgba(44,44,44,0.1)")
                  }
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ✅ Success Animation Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.4)" }}
          >
            <div className="flex flex-col items-center">
              <Lottie
                loop={false}
                play
                animationData={successAnimation}
                style={{ width: 220, height: 220 }}
              />
              <div className="mt-2 text-white font-semibold">Success</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 📤 Posting Animation Overlay */}
      <AnimatePresence>
        {isPosting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.5)" }}
          >
            <div className="flex flex-col items-center gap-6">
              {/* Spinner Animation */}
              <div
                className="relative w-16 h-16"
                style={{
                  animation: "spin 2s linear infinite",
                }}
              >
                <style>{`
                  @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  @keyframes pulse-ring {
                    0% {
                      box-shadow: 0 0 0 0 rgba(103,61,230,0.7);
                    }
                    70% {
                      box-shadow: 0 0 0 20px rgba(103,61,230,0);
                    }
                    100% {
                      box-shadow: 0 0 0 0 rgba(103,61,230,0);
                    }
                  }
                `}</style>
                <div
                  className="absolute inset-0 rounded-full border-4 border-transparent"
                  style={{
                    borderTopColor: "#673DE6",
                    borderRightColor: "#673DE6",
                  }}
                />
              </div>

              <div className="text-center">
                <h3 className="text-white font-semibold text-lg mb-1">
                  Posting to {selectedAccountName}...
                </h3>
                <p className="text-gray-300 text-sm">
                  Please wait while we publish your post
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ❌ Error Modal */}
      <AnimatePresence>
        {postingError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[105] flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.6)" }}
            onClick={() => setPostingError("")}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-2xl p-6 shadow-2xl w-full max-w-md"
              style={{
                background: "#FFFFFF",
                border: "1px solid rgba(232,62,140,0.2)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg"
                  style={{
                    background: "rgba(232,62,140,0.15)",
                    color: "#E83E8C",
                  }}
                >
                  ⚠️
                </div>
                <div className="flex-1">
                  <h3
                    className="font-bold text-lg"
                    style={{ color: "#E83E8C" }}
                  >
                    Posting Failed
                  </h3>
                </div>
              </div>

              <div
                className="mb-6 p-3 rounded-lg text-sm"
                style={{
                  background: "rgba(232,62,140,0.08)",
                  color: "#1E1E1E",
                  border: "1px solid rgba(232,62,140,0.2)",
                }}
              >
                {postingError}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setPostingError("");
                    setShowAccountModal(true);
                  }}
                  className="flex-1 px-4 py-2 rounded-lg font-semibold transition text-white"
                  style={{
                    background: "#673DE6",
                    boxShadow: "0 4px 12px rgba(103,61,230,0.3)",
                  }}
                  onMouseEnter={(e) => (e.target.style.background = "#5A32D1")}
                  onMouseLeave={(e) => (e.target.style.background = "#673DE6")}
                >
                  Try Again
                </button>
                <button
                  onClick={() => setPostingError("")}
                  className="flex-1 px-4 py-2 rounded-lg font-semibold transition"
                  style={{
                    background: "rgba(44,44,44,0.08)",
                    color: "#1E1E1E",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.background = "rgba(44,44,44,0.15)")
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.background = "rgba(44,44,44,0.08)")
                  }
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
