"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";

export default function PostHistoryPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPlatform, setFilterPlatform] = useState("all");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Unauthorized");
          setLoading(false);
          return;
        }

        const res = await axios.get("/api/dashboard/posthistory", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setPosts(res.data);
        setLoading(false);
      } catch (err) {
        console.error("❌ Error fetching post history:", err);
        setError("Failed to load history");
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <FaInstagram className="text-pink-500 text-2xl" />;
      case "facebook":
        return <FaFacebook className="text-blue-500 text-2xl" />;
      case "linkedin":
        return <FaLinkedin className="text-sky-500 text-2xl" />;
      default:
        return null;
    }
  };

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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="rounded-xl p-8 shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
          <p className="text-xl" style={{ color: "#2C2C2C" }}>Loading your post history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="rounded-xl p-8 shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
          <p className="text-xl" style={{ color: "#800000" }}>{error}</p>
        </div>
      </div>
    );
  }

  const filteredPosts = posts.filter((post) => {
    const matchesSearch = !searchTerm || post.postText?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlatform = filterPlatform === "all" || post.platform?.toLowerCase() === filterPlatform.toLowerCase();
    return matchesSearch && matchesPlatform;
  });

  return (
    <div className="min-h-screen py-8 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-2xl p-6 shadow-sm mb-6" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
          <motion.h1
            className="text-4xl font-extrabold text-center mb-4"
            style={{ color: "#2C2C2C" }}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Posted History
          </motion.h1>

          {/* Interactive Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 rounded-lg border outline-none"
              style={{ background: "#FFFFFF", borderColor: "rgba(44,44,44,0.3)", color: "#2C2C2C" }}
            />
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-4 py-2 rounded-lg border outline-none"
              style={{ background: "#FFFFFF", borderColor: "rgba(44,44,44,0.3)", color: "#2C2C2C" }}
            >
              <option value="all">All Platforms</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
        </div>

        <AnimatePresence>
          {filteredPosts.length === 0 ? (
            <div className="rounded-xl p-8 text-center shadow-sm" style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}>
              <motion.p
                style={{ color: "#2C2C2C" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {posts.length === 0 ? "No posts have been published yet." : "No posts match your filters."}
              </motion.p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPosts.map((post) => (
                <motion.div
                  key={post._id}
                  className="p-6 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer"
                  style={{ background: "#FFFFFF", border: "1px solid rgba(44,44,44,0.2)" }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -4, boxShadow: "0 8px 20px rgba(0,0,0,0.15)" }}
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      {getPlatformIcon(post.platform)}
                      <span className="capitalize font-semibold" style={{ color: "#2C2C2C" }}>
                        {post.platform}
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: "#2C2C2C", opacity: 0.7 }}>
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mb-3 line-clamp-4 whitespace-pre-line" style={{ color: "#2C2C2C" }}>
                    {post.postText}
                  </p>

                  {post.imageUrl && (
                    <img
                      src={getDriveImageUrl(post.imageUrl)}
                      alt="Post image"
                      className="rounded-xl border mt-2 w-full h-40 object-cover"
                      style={{ borderColor: "rgba(44,44,44,0.2)" }}
                    />
                  )}

                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-sm font-semibold" style={{ color: "#7B1E28" }}>
                      ✅ Posted Successfully
                    </span>
                    <span className="text-xs" style={{ color: "#2C2C2C", opacity: 0.7 }}>
                      {new Date(post.updatedAt).toLocaleTimeString()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}