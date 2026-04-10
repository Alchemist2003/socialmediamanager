"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineX, HiOutlineDuplicate } from "react-icons/hi";
import { FiTrash2 } from "react-icons/fi";

export default function RejectedPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/dashboard/rejectedposts", {
  headers: { Authorization: `Bearer ${token}` },
});
setPosts(res.data || []);
        setPosts((res.data || []).filter((p) => p.status === "rejected"));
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
      if (match && match[1]) return `https://drive.google.com/uc?export=view&id=${match[1]}`;
      const idMatch = url.match(/id=([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) return `https://drive.google.com/uc?export=view&id=${idMatch[1]}`;
    }
    return url;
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

  if (loading) return (
    <div className="flex justify-center items-center h-[70vh]">
      <div className="rounded-xl p-8 shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
        <p style={{ color: "#2C2C2C" }}>Loading posts...</p>
      </div>
    </div>
  );

  const filteredPosts = posts.filter((post) => {
    return !searchTerm || post.postText?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="flex justify-center py-8 px-4 md:px-8">
      <div className="w-full max-w-6xl">
        <header className="mb-6">
          <div className="rounded-2xl p-6 shadow-sm text-center mb-4" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
            <h1 className="text-3xl md:text-4xl font-extrabold" style={{ color: "#2C2C2C" }}>
              Rejected Posts
            </h1>
            <p className="text-sm mt-2" style={{ color: "#2C2C2C" }}>
              View all rejected posts — copy text or delete.
            </p>
          </div>

          {/* Search */}
          <div className="rounded-xl p-4 shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
            <input
              type="text"
              placeholder="Search rejected posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border outline-none"
              style={{ background: "#FFFFFF", borderColor: "rgba(44,44,44,0.3)", color: "#2C2C2C" }}
            />
          </div>
        </header>

        <main>
          {filteredPosts.length === 0 ? (
            <div className="rounded-xl p-8 text-center shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
              <p style={{ color: "#2C2C2C" }}>{posts.length === 0 ? "No rejected posts found." : "No posts match your search."}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPosts.map((post) => {
                const preview = post.postText ? post.postText.slice(0, 120) : "";
                return (
                  <motion.article
                    key={post._id}
                    layoutId={`card-${post._id}`}
                    className="relative rounded-xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-all"
                    style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}
                    whileHover={{ y: -4, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }}
                    onClick={() => setActive(post)}
                  >
                    <div className="h-40 w-full overflow-hidden" style={{ background: "rgba(44,44,44,0.05)" }}>
                      {post.imageUrl ? (
                        <motion.img
                          layoutId={`image-${post._id}`}
                          src={getDriveImageUrl(post.imageUrl)}
                          alt="Post image"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ color: "#2C2C2C" }}>No Image</div>
                      )}
                    </div>

                    <div className="p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: "rgba(212,175,55,0.2)", color: "#2C2C2C" }}>
                          {post.platform ? post.platform.toUpperCase() : "GENERAL"}
                        </div>
                        <div className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: "rgba(128,0,0,0.2)", color: "#800000" }}>
                          {post.status || "rejected"}
                        </div>
                      </div>

                      <div className="h-16 overflow-y-auto pr-1 text-sm leading-snug" style={{ color: "#2C2C2C" }}>
                        {preview}
                        {post.postText && post.postText.length > 120 ? "..." : ""}
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); copyText(post.postText, e); }}
                            className="text-xs px-2 py-1 rounded-md transition"
                            style={{ background: "rgba(44,44,44,0.1)", color: "#2C2C2C" }}
                            onMouseEnter={(e) => e.target.style.background = "rgba(44,44,44,0.2)"}
                            onMouseLeave={(e) => e.target.style.background = "rgba(44,44,44,0.1)"}
                          >
                            <HiOutlineDuplicate className="inline-block mr-1 -mt-1" /> Copy
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setActive(post); }}
                            className="text-xs px-2 py-1 rounded-md transition"
                            style={{ background: "rgba(128,0,0,0.1)", color: "#800000" }}
                            onMouseEnter={(e) => e.target.style.background = "rgba(128,0,0,0.2)"}
                            onMouseLeave={(e) => e.target.style.background = "rgba(128,0,0,0.1)"}
                          >
                            View
                          </button>
                        </div>
                        <div className="text-xs" style={{ color: "#2C2C2C", opacity: 0.7 }}>
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </main>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed right-6 bottom-6 text-sm px-4 py-3 rounded-lg shadow-lg"
              style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)", color: "#2C2C2C" }}
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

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
                style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-full grid grid-cols-1 md:grid-cols-2">
                  <div className="md:col-span-1 min-h-[260px]" style={{ background: "rgba(44,44,44,0.05)" }}>
                    {active.imageUrl ? (
                      <motion.img
                        layoutId={`image-${active._id}`}
                        src={getDriveImageUrl(active.imageUrl)}
                        alt="Post full"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ color: "#2C2C2C" }}>No Image</div>
                    )}
                  </div>

                  <div className="md:col-span-1 p-6 flex flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: "rgba(212,175,55,0.2)", color: "#2C2C2C" }}>
                          {active.platform?.toUpperCase() || "GENERAL"}
                        </div>
                        <h2 className="mt-3 text-lg font-bold" style={{ color: "#2C2C2C" }}>{active.title || "Post Preview"}</h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <button onClick={(e) => { e.stopPropagation(); copyText(active.postText, e); }} className="p-2 rounded-md transition" style={{ background: "rgba(44,44,44,0.1)", color: "#2C2C2C" }} onMouseEnter={(e) => e.target.style.background = "rgba(44,44,44,0.2)"} onMouseLeave={(e) => e.target.style.background = "rgba(44,44,44,0.1)"}><HiOutlineDuplicate /></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(active._id, e); }} className="p-2 rounded-md transition" style={{ background: "rgba(128,0,0,0.1)", color: "#800000" }} onMouseEnter={(e) => e.target.style.background = "rgba(128,0,0,0.2)"} onMouseLeave={(e) => e.target.style.background = "rgba(128,0,0,0.1)"}><FiTrash2 /></button>
                        <button onClick={() => setActive(null)} className="p-2 rounded-md transition" style={{ background: "rgba(44,44,44,0.1)", color: "#2C2C2C" }} onMouseEnter={(e) => e.target.style.background = "rgba(44,44,44,0.2)"} onMouseLeave={(e) => e.target.style.background = "rgba(44,44,44,0.1)"}><HiOutlineX /></button>
                      </div>
                    </div>

                    <div className="mt-4 overflow-y-auto pr-2 text-sm space-y-4 max-h-[50vh]" style={{ color: "#2C2C2C" }}>
                      <p className="whitespace-pre-line">{active.postText}</p>
                      <div className="text-xs" style={{ color: "#2C2C2C", opacity: 0.7 }}>
                        {active.createdAt && <span>Created: {new Date(active.createdAt).toLocaleString()}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
