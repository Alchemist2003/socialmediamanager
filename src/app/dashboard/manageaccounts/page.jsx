"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { HiOutlineTrash } from "react-icons/hi";

export default function ManageAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    id: "",
    platform: "",
    accountName: "",
    apiKey: "",
    nodeId: "",
    logoUrl: "",
  });
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const requiresNodeId =
    form.platform === "instagram" || form.platform === "facebook";

  const fetchAccounts = async () => {
    try {
      const res = await axios.get("/api/dashboard/accounts", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setAccounts(res.data);
    } catch (err) {
      console.error("Error fetching accounts", err);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing && form.id) {
        await axios.put("/api/dashboard/accounts", form, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      } else {
        await axios.post("/api/dashboard/accounts", form, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
      }

      setForm({
        id: "",
        platform: "",
        accountName: "",
        apiKey: "",
        nodeId: "",
        logoUrl: "",
      });
      setIsEditing(false);
      fetchAccounts();
      setMessage(
        isEditing
          ? "Account updated successfully!"
          : "Account added successfully!",
      );
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      console.error("Error adding account", err);
      setMessage(err.response?.data?.error || "Failed to save account.");
      setTimeout(() => setMessage(""), 2000);
    }
  };

  const handleEdit = (account) => {
    setForm({
      id: account._id,
      platform: account.platform || "",
      accountName: account.accountName || "",
      apiKey: account.apiKey || "",
      nodeId: account.nodeId || "",
      logoUrl: account.logoUrl || "",
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setForm({
      id: "",
      platform: "",
      accountName: "",
      apiKey: "",
      nodeId: "",
      logoUrl: "",
    });
    setIsEditing(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete("/api/dashboard/accounts", {
        data: { id },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      fetchAccounts();
      setMessage("Account deleted.");
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      console.error("Error deleting account", err);
      setMessage("Error deleting account.");
      setTimeout(() => setMessage(""), 2000);
    }
  };

  // Extract existing logo URLs for selection
  const uniqueLogos = Array.from(
    new Set(accounts.map((a) => a.logoUrl).filter(Boolean)),
  );

  const filteredAccounts = accounts.filter((acc) => {
    return (
      !searchTerm ||
      acc.accountName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.platform?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="p-6 min-h-screen overflow-y-auto">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/50 text-center mb-4">
          <h1 className="text-3xl md:text-4xl font-extrabold text-center text-slate-900">
            Manage Social Accounts
          </h1>
          <p className="text-center text-sm text-slate-600 mt-2">
            Add, view, and remove API credentials for each platform.
          </p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/50">
          <input
            type="text"
            placeholder="Search accounts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-blue-400 outline-none"
          />
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto">
        {/* Add Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white border border-slate-200/50 rounded-2xl p-6 mb-10 shadow-sm"
        >
          <h2 className="text-xl font-semibold mb-4 text-slate-900">
            {isEditing ? "Edit Account" : "Add New Account"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Platform */}
            <select
              className="p-3 border border-slate-300 bg-white rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={form.platform}
              onChange={(e) =>
                setForm({
                  ...form,
                  platform: e.target.value,
                  nodeId:
                    e.target.value === "instagram" ||
                    e.target.value === "facebook"
                      ? form.nodeId
                      : "",
                })
              }
              required
            >
              <option value="">Select Platform</option>
              <option value="linkedin">LinkedIn</option>
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
            </select>

            {/* Account Name */}
            <input
              type="text"
              placeholder="Account Name"
              className="p-3 border border-slate-300 bg-white rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={form.accountName}
              onChange={(e) =>
                setForm({ ...form, accountName: e.target.value })
              }
              required
            />

            {/* API Key */}
            <input
              type="text"
              placeholder="API Key"
              className="p-3 border border-slate-300 bg-white rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={form.apiKey}
              onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
              required
            />

            {/* Node ID */}
            {requiresNodeId && (
              <input
                type="text"
                placeholder="Node ID"
                className="p-3 border border-slate-300 bg-white rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={form.nodeId}
                onChange={(e) => setForm({ ...form, nodeId: e.target.value })}
                required
              />
            )}

            {/* ✅ Logo URL Input */}
            <div className="col-span-1 md:col-span-2 flex flex-col space-y-2">
              <div className="flex space-x-3">
                <input
                  type="text"
                  placeholder="Logo URL (optional)"
                  className="flex-1 p-3 border border-slate-300 bg-white rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={form.logoUrl}
                  onChange={(e) =>
                    setForm({ ...form, logoUrl: e.target.value })
                  }
                />
                {form.logoUrl && (
                  <img
                    src={form.logoUrl}
                    alt="Preview"
                    className="w-10 h-10 rounded-lg border border-slate-300"
                  />
                )}
              </div>

              {/* Dropdown for existing logos */}
              {uniqueLogos.length > 0 && (
                <select
                  className="p-2 border border-slate-300 bg-white rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  onChange={(e) =>
                    setForm({ ...form, logoUrl: e.target.value })
                  }
                >
                  <option value="">Select existing logo</option>
                  {uniqueLogos.map((url) => (
                    <option key={url} value={url}>
                      {url}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex justify-end mt-6">
            {isEditing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-6 py-2 rounded-lg bg-slate-200 text-slate-800 font-semibold shadow-sm hover:bg-slate-300 transition mr-3"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-sm hover:bg-slate-900 hover:shadow-md transition"
            >
              {isEditing ? "Update Account" : "Add Account"}
            </button>
          </div>
        </motion.form>

        {/* Account Cards */}
        {filteredAccounts.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-slate-200/50">
            <p className="text-slate-600">
              {accounts.length === 0
                ? "No accounts added yet."
                : "No accounts match your search."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAccounts.map((a) => (
              <motion.div
                key={a._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{
                  y: -4,
                  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
                }}
                className="relative rounded-xl overflow-hidden bg-white border border-slate-200/50 shadow-sm hover:shadow-md transition-all"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {/* ✅ Show logo if available */}
                      {a.logoUrl ? (
                        <img
                          src={a.logoUrl}
                          alt={a.platform}
                          className="w-8 h-8 rounded-md"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-slate-200 rounded-md" />
                      )}
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold uppercase">
                        {a.platform}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(a._id)}
                      className="p-2 rounded-md bg-red-50 hover:bg-red-100 transition text-red-600"
                    >
                      <HiOutlineTrash />
                    </button>
                  </div>

                  <button
                    onClick={() => handleEdit(a)}
                    className="text-xs px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
                  >
                    Edit
                  </button>

                  <div>
                    <p className="font-semibold text-slate-900 text-lg">
                      {a.accountName}
                    </p>
                    {(a.platform === "instagram" ||
                      a.platform === "facebook") && (
                      <p className="text-xs text-slate-500 mt-1">
                        Node ID: {a.nodeId}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    Added: {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Message */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed right-6 bottom-6 bg-white border border-slate-200 text-sm text-slate-900 px-4 py-3 rounded-lg shadow-lg"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
