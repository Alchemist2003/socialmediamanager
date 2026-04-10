"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { HiOutlineDuplicate } from "react-icons/hi";
import { FaRegCalendarAlt } from "react-icons/fa";
import Lottie from "react-lottie-player";
import successAnimation from "/public/success.json";

// ✅ Format Google Drive image URLs
const getDriveImageUrl = (url) => {
  if (!url) return "";
  const match = url.match(/[-\w]{25,}/);
  return match ? `https://drive.google.com/uc?export=view&id=${match[0]}` : url;
};

export default function SchedulePostsPage() {
  const [approvedPosts, setApprovedPosts] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [platform, setPlatform] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [postsPerSchedule, setPostsPerSchedule] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [cancellingId, setCancellingId] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // 🟩 New: account selection modal state
  const [accounts, setAccounts] = useState([]);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // ✅ Fetch approved posts
  useEffect(() => {
    const fetchApprovedPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/dashboard/schedulepost/approved", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setApprovedPosts(res.data || []);
      } catch (err) {
        console.error("❌ Error fetching approved posts:", err);
      }
    };
    fetchApprovedPosts();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoadingSchedules(true);
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/dashboard/schedulepost/get", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSchedules(res.data || []);
    } catch (err) {
      console.error("❌ Error fetching schedules:", err);
    } finally {
      setLoadingSchedules(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  // ✅ Copy text helper
  const copyText = (text, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text || "");
    setMessage("Copied post text!");
    setTimeout(() => setMessage(""), 2000);
  };

  // 🟢 Step 1: open modal to choose account before scheduling
  const handleScheduleClick = async (e) => {
    e.preventDefault();
    if (!platform || selectedPosts.length === 0)
      return setMessage("Please select platform and posts to schedule.");

    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `/api/dashboard/accounts?platform=${platform}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAccounts(res.data || []);
      setShowAccountModal(true);
    } catch (err) {
      console.error("❌ Error fetching accounts:", err);
      setMessage("Failed to load accounts.");
      setTimeout(() => setMessage(""), 2500);
    }
  };

  // 🟢 Step 2: actually schedule using chosen account
  const handleAccountSelect = async (socialAccountId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "/api/dashboard/schedulepost",
        {
          platform,
          postIds: selectedPosts,
          postsPerSchedule,
          frequency,
          startDate: startDate || new Date().toISOString(),
          socialAccountId,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMessage(res.data.message || "✅ Schedule created successfully!");
      setSelectedPosts([]);
      setShowAccountModal(false);
      setShowSuccess(true);
      fetchSchedules();
      setTimeout(() => setShowSuccess(false), 1800);
    } catch (err) {
      console.error("❌ Scheduling failed:", err);
      setMessage(err.response?.data?.error || "Failed to create schedule");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSchedule = async (scheduleId) => {
    if (!confirm("Cancel this schedule?")) return;

    try {
      setCancellingId(scheduleId);
      const token = localStorage.getItem("token");
      await axios.delete(`/api/dashboard/schedulepost/${scheduleId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSchedules((prev) =>
        prev.filter((schedule) => schedule._id !== scheduleId),
      );
      setMessage("Schedule cancelled successfully.");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      console.error("❌ Error cancelling schedule:", err);
      setMessage(err.response?.data?.error || "Failed to cancel schedule");
      setTimeout(() => setMessage(""), 2500);
    } finally {
      setCancellingId("");
    }
  };

  return (
    <div className="p-8 min-h-screen">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-6">
        <div
          className="rounded-2xl p-6 shadow-sm text-center"
          style={{
            background: "#FFFFFF",
            border: "1px solid rgba(44,44,44,0.2)",
          }}
        >
          <h1
            className="text-3xl md:text-4xl font-extrabold"
            style={{ color: "#2C2C2C" }}
          >
            🗓️ Schedule Approved Posts
          </h1>
          <p className="text-sm mt-2" style={{ color: "#2C2C2C" }}>
            Select approved posts and schedule them to post automatically.
          </p>
        </div>
      </header>

      {/* ✅ Approved Post Cards */}
      <main className="max-w-6xl mx-auto">
        {approvedPosts.length === 0 ? (
          <div
            className="rounded-xl p-8 text-center shadow-sm"
            style={{
              background: "#FFFFFF",
              border: "1px solid rgba(44,44,44,0.2)",
            }}
          >
            <p style={{ color: "#2C2C2C" }}>
              No approved posts available to schedule.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {approvedPosts.map((post) => {
              const preview = post.postText
                ? post.postText.slice(0, 120)
                : "No text available";

              return (
                <motion.article
                  key={post._id}
                  layoutId={`card-${post._id}`}
                  className={`relative rounded-xl overflow-hidden border shadow-sm cursor-pointer transition ${
                    selectedPosts.includes(post._id)
                      ? "ring-2"
                      : "hover:shadow-md"
                  }`}
                  style={{
                    background: selectedPosts.includes(post._id)
                      ? "rgba(212,175,55,0.15)"
                      : "#FFFFFF",
                    borderColor: selectedPosts.includes(post._id)
                      ? "#D4AF37"
                      : "rgba(44,44,44,0.2)",
                    ringColor: selectedPosts.includes(post._id)
                      ? "#D4AF37"
                      : "transparent",
                  }}
                  whileHover={{
                    y: -4,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
                  }}
                  onClick={() =>
                    setSelectedPosts((prev) =>
                      prev.includes(post._id)
                        ? prev.filter((id) => id !== post._id)
                        : [...prev, post._id],
                    )
                  }
                >
                  <div
                    className="h-40 w-full overflow-hidden"
                    style={{ background: "rgba(44,44,44,0.05)" }}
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
                        style={{ color: "#2C2C2C" }}
                      >
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="text-xs px-2 py-1 rounded-full font-semibold uppercase"
                        style={{
                          background: "rgba(212,175,55,0.2)",
                          color: "#2C2C2C",
                        }}
                      >
                        {post.platform || "General"}
                      </div>
                      <div
                        className="text-xs px-2 py-1 rounded-full font-semibold"
                        style={{
                          background: "rgba(123,30,40,0.2)",
                          color: "#7B1E28",
                        }}
                      >
                        Approved
                      </div>
                    </div>

                    <div
                      className="h-16 overflow-y-auto text-sm"
                      style={{ color: "#2C2C2C" }}
                    >
                      {preview}
                      {post.postText && post.postText.length > 120 ? "..." : ""}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => copyText(post.postText, e)}
                          className="text-xs px-2 py-1 rounded-md transition"
                          style={{
                            background: "rgba(44,44,44,0.1)",
                            color: "#2C2C2C",
                          }}
                          onMouseEnter={(e) =>
                            (e.target.style.background = "rgba(44,44,44,0.2)")
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.background = "rgba(44,44,44,0.1)")
                          }
                        >
                          <HiOutlineDuplicate className="inline-block mr-1 -mt-1" />
                          Copy
                        </button>
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "#2C2C2C", opacity: 0.7 }}
                      >
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString()
                          : ""}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* ✅ Schedule Settings Form */}
        {approvedPosts.length > 0 && (
          <motion.form
            onSubmit={handleScheduleClick}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl p-6 shadow-sm max-w-4xl mx-auto"
            style={{
              background: "#FFFFFF",
              border: "1px solid rgba(44,44,44,0.2)",
            }}
          >
            <h2
              className="text-xl font-semibold mb-4"
              style={{ color: "#2C2C2C" }}
            >
              Schedule Settings
            </h2>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Platform */}
              <div>
                <label
                  className="font-medium mb-2 block"
                  style={{ color: "#2C2C2C" }}
                >
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full p-3 border rounded-lg outline-none"
                  style={{
                    background: "#FFFFFF",
                    borderColor: "rgba(44,44,44,0.3)",
                    color: "#2C2C2C",
                  }}
                  required
                >
                  <option value="">Select Platform</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                </select>
                <p
                  className="text-xs mt-2"
                  style={{ color: "#2C2C2C", opacity: 0.7 }}
                >
                  You will select a connected account in the next step.
                </p>
              </div>

              {/* Frequency */}
              <div>
                <label
                  className="font-medium mb-2 block"
                  style={{ color: "#2C2C2C" }}
                >
                  Posting Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full p-3 border rounded-lg outline-none"
                  style={{
                    background: "#FFFFFF",
                    borderColor: "rgba(44,44,44,0.3)",
                    color: "#2C2C2C",
                  }}
                >
                  <option value="daily">Once a day</option>
                  <option value="every_2_days">Every 2 days</option>
                  <option value="every_3_days">Every 3 days</option>
                  <option value="weekly">Once a week</option>
                </select>
              </div>

              {/* Posts per schedule */}
              <div>
                <label
                  className="font-medium mb-2 block"
                  style={{ color: "#2C2C2C" }}
                >
                  Number of Posts per Schedule
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedPosts.length || 1}
                  value={postsPerSchedule}
                  onChange={(e) => setPostsPerSchedule(Number(e.target.value))}
                  className="w-full p-3 border rounded-lg outline-none"
                  style={{
                    background: "#FFFFFF",
                    borderColor: "rgba(44,44,44,0.3)",
                    color: "#2C2C2C",
                  }}
                />
              </div>

              {/* Start Date */}
              <div>
                <label
                  className="font-medium mb-2 block"
                  style={{ color: "#2C2C2C" }}
                >
                  Start Date
                </label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-3 border rounded-lg outline-none"
                  style={{
                    background: "#FFFFFF",
                    borderColor: "rgba(44,44,44,0.3)",
                    color: "#2C2C2C",
                  }}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 text-white font-semibold rounded-lg hover:shadow-md transition shadow-sm"
                style={{ background: "#A52A2A" }}
                onMouseEnter={(e) =>
                  !loading && (e.target.style.background = "#660000")
                }
                onMouseLeave={(e) =>
                  !loading && (e.target.style.background = "#A52A2A")
                }
              >
                <FaRegCalendarAlt className="inline mr-2 -mt-1" />
                {loading ? "Scheduling..." : "Schedule Posts"}
              </button>
            </div>
          </motion.form>
        )}

        {/* ✅ Scheduled Posts List */}
        <section className="max-w-6xl mx-auto mt-8">
          <div
            className="rounded-2xl p-6 shadow-sm"
            style={{
              background: "#FFFFFF",
              border: "1px solid rgba(44,44,44,0.2)",
            }}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2
                  className="text-xl font-semibold"
                  style={{ color: "#2C2C2C" }}
                >
                  Scheduled Posts
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: "#2C2C2C", opacity: 0.7 }}
                >
                  View upcoming schedules and cancel any one you no longer want.
                </p>
              </div>
              {loadingSchedules && (
                <span
                  className="text-sm"
                  style={{ color: "#2C2C2C", opacity: 0.7 }}
                >
                  Loading schedules...
                </span>
              )}
            </div>

            {schedules.length === 0 ? (
              <div
                className="rounded-xl p-6 text-center"
                style={{ background: "rgba(44,44,44,0.04)" }}
              >
                <p style={{ color: "#2C2C2C", opacity: 0.75 }}>
                  No scheduled posts yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schedules.map((schedule) => {
                  const firstPost = Array.isArray(schedule.postIds)
                    ? schedule.postIds[0]
                    : null;
                  const accountName =
                    schedule.socialAccountId?.accountName ||
                    "No account selected";
                  const runStatus = schedule.lastRunStatus || "pending";
                  const runStatusColor =
                    runStatus === "success"
                      ? { bg: "rgba(34,197,94,0.15)", text: "#15803D" }
                      : runStatus === "partial"
                        ? { bg: "rgba(245,158,11,0.18)", text: "#B45309" }
                        : runStatus === "failed"
                          ? { bg: "rgba(239,68,68,0.18)", text: "#B91C1C" }
                          : { bg: "rgba(148,163,184,0.18)", text: "#475569" };

                  return (
                    <div
                      key={schedule._id}
                      className="rounded-xl p-4 border shadow-sm"
                      style={{
                        borderColor: "rgba(44,44,44,0.15)",
                        background: "#FFFFFF",
                      }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <div
                            className="text-xs px-2 py-1 rounded-full inline-block font-semibold uppercase"
                            style={{
                              background: "rgba(212,175,55,0.2)",
                              color: "#2C2C2C",
                            }}
                          >
                            {schedule.platform}
                          </div>
                          <h3
                            className="mt-2 font-semibold"
                            style={{ color: "#2C2C2C" }}
                          >
                            {accountName}
                          </h3>
                        </div>
                        <div
                          className="text-xs px-2 py-1 rounded-full font-semibold"
                          style={{
                            background:
                              schedule.status === "active"
                                ? "rgba(34,197,94,0.15)"
                                : "rgba(148,163,184,0.18)",
                            color:
                              schedule.status === "active"
                                ? "#15803D"
                                : "#475569",
                          }}
                        >
                          {schedule.status}
                        </div>
                      </div>

                      <div
                        className="space-y-2 text-sm"
                        style={{ color: "#2C2C2C", opacity: 0.85 }}
                      >
                        <p>
                          Posts in schedule:{" "}
                          {schedule.totalPosts || schedule.postIds?.length || 0}
                        </p>
                        <p>Posts per run: {schedule.postsPerSchedule || 1}</p>
                        <p>Frequency: {schedule.frequency}</p>
                        <p>
                          Next run:{" "}
                          {schedule.nextRun
                            ? new Date(schedule.nextRun).toLocaleString()
                            : "N/A"}
                        </p>
                        <p>
                          Last run:{" "}
                          {schedule.lastRunAt
                            ? new Date(schedule.lastRunAt).toLocaleString()
                            : "Not run yet"}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div
                          className="text-xs px-2 py-1 rounded-full font-semibold capitalize"
                          style={{
                            background: runStatusColor.bg,
                            color: runStatusColor.text,
                          }}
                        >
                          Last run: {runStatus}
                        </div>
                        {schedule.lastRunMessage ? (
                          <p
                            className="text-xs text-right"
                            style={{ color: "#2C2C2C", opacity: 0.75 }}
                          >
                            {schedule.lastRunMessage}
                          </p>
                        ) : null}
                      </div>

                      {firstPost?.postText && (
                        <div
                          className="mt-4 p-3 rounded-lg"
                          style={{ background: "rgba(44,44,44,0.04)" }}
                        >
                          <p className="text-sm" style={{ color: "#2C2C2C" }}>
                            {firstPost.postText.slice(0, 140)}
                            {firstPost.postText.length > 140 ? "..." : ""}
                          </p>
                        </div>
                      )}

                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCancelSchedule(schedule._id)}
                          disabled={cancellingId === schedule._id}
                          className="px-4 py-2 rounded-lg text-white font-semibold transition"
                          style={{ background: "#E83E8C" }}
                        >
                          {cancellingId === schedule._id
                            ? "Cancelling..."
                            : "Cancel Schedule"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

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
                Select an Account to Schedule Posts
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
                      onClick={() => handleAccountSelect(acc._id)}
                      className="w-full py-2 px-4 rounded-lg transition font-medium flex justify-between items-center"
                      style={{
                        background: "rgba(44,44,44,0.05)",
                        color: "#2C2C2C",
                      }}
                      disabled={loading}
                      onMouseEnter={(e) =>
                        !loading &&
                        (e.target.style.background = "rgba(212,175,55,0.1)")
                      }
                      onMouseLeave={(e) =>
                        !loading &&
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

      {/* Floating Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed right-6 bottom-6 text-sm px-4 py-3 rounded-lg shadow-lg"
            style={{
              background: "#FFFFFF",
              border: "1px solid rgba(44,44,44,0.2)",
              color: "#2C2C2C",
            }}
          >
            {message}
          </motion.div>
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
    </div>
  );
}
