"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import axios from "axios";
import Lottie from "react-lottie-player";
import planeAnimation from "/public/Loading 40 _ Paperplane (2).json";

export default function GeneratePostPage() {
  const router = useRouter();
  const [platform, setPlatform] = useState("");
  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [customLogo, setCustomLogo] = useState("");
  const [postCount, setPostCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [filteredLogos, setFilteredLogos] = useState([]);

  const MAX_POSTS_PER_REQUEST = 5;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.push("/auth/signin");
    else fetchAccounts(token);
  }, [router]);

  // Fetch all social accounts to populate logo dropdown
  const fetchAccounts = async (token) => {
    try {
      const res = await axios.get("/api/dashboard/accounts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccounts(res.data);
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  // Filter logos by selected platform
  useEffect(() => {
    if (!platform) return setFilteredLogos([]);
    const uniqueLogos = [
      ...new Set(
        accounts
          .filter((a) => a.platform === platform && a.logoUrl)
          .map((a) => a.logoUrl),
      ),
    ];
    setFilteredLogos(uniqueLogos);
  }, [platform, accounts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Unauthorized. Please login.");
        setLoading(false);
        return;
      }

      const finalLogo = customLogo || logoUrl || "";
      const normalizedPostCount = Math.max(
        1,
        Math.min(MAX_POSTS_PER_REQUEST, Number(postCount) || 1),
      );
      const finalTopic = topic === "custom" ? customTopic : topic;

      if (!finalTopic) {
        setError("Please select a topic or enter a custom topic");
        setLoading(false);
        return;
      }

      const res = await axios.post(
        "/api/dashboard/generatepost",
        {
          platform,
          topic: finalTopic,
          logoUrl: finalLogo,
          logo_url: finalLogo,
          imageUrl: finalLogo,
          image_url: finalLogo,
          postCount: normalizedPostCount,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setMessage(res.data.message || "✅ Post generation triggered!");
      setCustomLogo("");
      setLogoUrl("");
      setCustomTopic("");
      setTopic("");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Error generating posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center py-8 px-4 md:px-8">
      <motion.div
        className="w-full max-w-4xl p-[1px] rounded-3xl shadow-lg"
        style={{
          backgroundImage:
            "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="rounded-3xl bg-white/95 p-8 md:p-10">
          <h2
            className="text-3xl font-extrabold mb-6 text-center"
            style={{ color: "#1E1E1E" }}
          >
            Generate Social Media Posts
          </h2>

          <form className="grid gap-6" onSubmit={handleSubmit}>
            {/* Platform */}
            <div className="flex flex-col">
              <label className="font-medium mb-2" style={{ color: "#2B1B1A" }}>
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="p-4 rounded-xl border outline-none transition backdrop-blur-sm"
                style={{
                  background: "rgba(255, 248, 246, 0.9)",
                  borderColor: "#D9B2A9",
                  color: "#2B1B1A",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
                required
              >
                <option value="">Select Platform</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>

            {/* Topic */}
            <div className="flex flex-col">
              <label className="font-medium mb-2" style={{ color: "#2B1B1A" }}>
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (e.target.value !== "custom") {
                    setCustomTopic("");
                  }
                }}
                className="p-4 rounded-xl border outline-none transition backdrop-blur-sm"
                style={{
                  background: "rgba(255, 248, 246, 0.9)",
                  borderColor: "#D9B2A9",
                  color: "#2B1B1A",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
                required
              >
                <option value="">Select Topic</option>
                <option value="technology">Technology</option>
                <option value="fashion">Fashion</option>
                <option value="legal">Legal</option>
                <option value="tax">Tax</option>
                <option value="finance">Finance</option>
                <option value="custom">Custom Topic</option>
              </select>
            </div>

            {/* Custom Topic Input */}
            {topic === "custom" && (
              <div className="flex flex-col">
                <label
                  className="font-medium mb-2"
                  style={{ color: "#2B1B1A" }}
                >
                  Enter Custom Topic
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Enter your custom topic..."
                  className="p-4 rounded-xl border outline-none transition backdrop-blur-sm"
                  style={{
                    background: "rgba(255, 248, 246, 0.9)",
                    borderColor: "#D9B2A9",
                    color: "#2B1B1A",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                  onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
                  required
                />
              </div>
            )}

            {/* Logo selection and manual entry */}
            <div className="flex flex-col">
              <label className="font-medium mb-2" style={{ color: "#2B1B1A" }}>
                Select or Enter Logo URL
              </label>
              <div className="flex items-center space-x-3">
                <select
                  value={logoUrl}
                  onChange={(e) => {
                    setLogoUrl(e.target.value);
                    setCustomLogo("");
                  }}
                  className="flex-1 p-4 rounded-xl border outline-none transition truncate backdrop-blur-sm"
                  style={{
                    background: "rgba(255, 248, 246, 0.9)",
                    borderColor: "#D9B2A9",
                    color: "#2B1B1A",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                  onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
                >
                  <option value="">Select from added logos</option>
                  {filteredLogos.map((url) => {
                    const short =
                      url.length > 45
                        ? `${url.slice(0, 25)}...${url.slice(-10)}`
                        : url;
                    return (
                      <option key={url} value={url}>
                        {short}
                      </option>
                    );
                  })}
                </select>

                {(logoUrl || customLogo) && (
                  <img
                    src={customLogo || logoUrl}
                    alt="Preview"
                    className="w-10 h-10 rounded-lg border backdrop-blur-sm"
                    style={{
                      borderColor: "#D9B2A9",
                      background: "rgba(255, 248, 246, 0.8)",
                    }}
                  />
                )}
              </div>

              {/* Manual input */}
              <input
                type="text"
                placeholder="Or paste a custom logo URL"
                value={customLogo}
                onChange={(e) => {
                  setCustomLogo(e.target.value);
                  setLogoUrl("");
                }}
                className="mt-3 p-4 rounded-xl border outline-none transition backdrop-blur-sm"
                style={{
                  background: "rgba(255, 248, 246, 0.9)",
                  borderColor: "#D9B2A9",
                  color: "#2B1B1A",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
              />
            </div>

            {/* Number of Posts */}
            <div className="flex flex-col">
              <label className="font-medium mb-2" style={{ color: "#2B1B1A" }}>
                Number of Posts
              </label>
              <input
                type="number"
                value={postCount}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value > MAX_POSTS_PER_REQUEST) {
                    setPostCount(MAX_POSTS_PER_REQUEST);
                    setError(
                      `Maximum ${MAX_POSTS_PER_REQUEST} posts can be generated per request.`,
                    );
                    return;
                  }
                  setPostCount(e.target.value);
                }}
                min={1}
                max={MAX_POSTS_PER_REQUEST}
                className="p-4 rounded-xl border outline-none transition backdrop-blur-sm"
                style={{
                  background: "rgba(255, 248, 246, 0.9)",
                  borderColor: "#D9B2A9",
                  color: "#2B1B1A",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#FFD6C0")}
                onBlur={(e) => (e.target.style.borderColor = "#D9B2A9")}
                required
              />
              <p className="text-sm mt-2" style={{ color: "#9B2C1A" }}>
                Maximum 5 posts can be generated per request.
              </p>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              className="w-full py-3 rounded-lg font-semibold shadow-sm hover:shadow-md transition-all backdrop-blur-sm"
              style={{
                background: "#A076F9",
                color: "#FFF8F6",
                border: "1px solid rgba(244, 118, 238, 0.3)",
              }}
              whileHover={{ scale: 1.01, backgroundColor: "#B693FD" }}
              whileTap={{ scale: 0.99, backgroundColor: "#8D62F5" }}
              disabled={loading}
              onMouseEnter={(e) =>
                !loading && (e.target.style.background = "#C83E2C")
              }
              onMouseLeave={(e) =>
                !loading && (e.target.style.background = "#9B2C1A")
              }
            >
              {loading ? "Generating..." : "Generate Posts"}
            </motion.button>
          </form>

          {/* Messages */}
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-lg backdrop-blur-sm"
              style={{
                background: "rgba(175, 92, 220, 0.4)",
                border: "1px solidrgb(235, 96, 20)",
                color: "#9B2C1A",
              }}
            >
              {message}
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-lg backdrop-blur-sm"
              style={{
                background: "rgba(200, 62, 44, 0.2)",
                border: "1px solid #C83E2C",
                color: "#C83E2C",
              }}
            >
              {error}
            </motion.div>
          )}
        </div>
      </motion.div>

      {loading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.35)" }}
          aria-live="assertive"
          aria-busy="true"
        >
          <div className="flex flex-col items-center">
            <Lottie
              loop
              play
              animationData={planeAnimation}
              style={{ width: 200, height: 200 }}
            />
            <div className="mt-2 text-white font-semibold">Generating…</div>
          </div>
        </div>
      )}
    </div>
  );
}
