"use client";

import { FaLinkedin, FaInstagram, FaLightbulb, FaRobot, FaCheck, FaPaperPlane } from "react-icons/fa";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const steps = [
    {
      icon: <FaLightbulb className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "Choose Topic & Platform",
      desc: "Select your desired social media platform and content topic to start creating posts.",
    },
    {
      icon: <FaRobot className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "AI Content Generation",
      desc: "Our advanced n8n automation generates engaging AI-powered content tailored for each platform.",
    },
    {
      icon: <FaCheck className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "Review & Approve",
      desc: "Review generated posts, make edits if needed, and approve them for publishing.",
    },
    {
      icon: <FaPaperPlane className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "Auto Publish",
      desc: "Approved posts are automatically published at the optimal time to maximize engagement.",
    },
  ];

  const tutorials = [
    {
      icon: <FaLinkedin className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "LinkedIn API Setup",
      desc: (
        <>
          Create an app in LinkedIn Developer Portal and get your API credentials.{" "}
          <a
            href="https://developer.linkedin.com/product-catalog"
            target="_blank"
            className="hover:underline font-semibold"
            style={{ color: "#673DE6" }}
            onMouseEnter={(e) => (e.target.style.color = "#5A32D1")}
            onMouseLeave={(e) => (e.target.style.color = "#673DE6")}
          >
            Learn More
          </a>
        </>
      ),
    },
    {
      icon: <FaInstagram className="text-4xl" style={{ color: "#4C2EFF" }} />,
      title: "Instagram API Setup",
      desc: (
        <>
          Set up a Facebook App to access Instagram Graph API for posting and analytics.{" "}
          <a
            href="https://developers.facebook.com/docs/instagram-api"
            target="_blank"
            className="hover:underline font-semibold"
            style={{ color: "#673DE6" }}
            onMouseEnter={(e) => (e.target.style.color = "#5A32D1")}
            onMouseLeave={(e) => (e.target.style.color = "#673DE6")}
          >
            Learn More
          </a>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Dashboard Header */}
      <motion.div
        className="rounded-2xl p-6 shadow-lg"
        style={{
          backgroundImage: "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)",
          color: "#FFFFFF",
          borderRadius: "12px",
          boxShadow: "0 20px 40px rgba(103, 61, 230, 0.25)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl font-extrabold">Welcome to SocialManager</h2>
        <p className="mt-2" style={{ color: "rgba(255, 255, 255, 0.85)" }}>
          Your all-in-one AI-powered social media manager. Generate posts, review, and auto-publish efficiently.
        </p>
      </motion.div>

      {/* How SocialManager Works */}
      <motion.div
        className="rounded-2xl p-6 shadow-sm"
        style={{ background: "#FFFFFF", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h3 className="text-2xl font-bold mb-6" style={{ color: "#1E1E1E" }}>
          How SocialManager Works
        </h3>
        <div className="grid md:grid-cols-4 gap-4">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              className="flex flex-col items-center text-center p-6 rounded-xl transition-all cursor-pointer"
              style={{
                background: "#FFFFFF",
                border: "1px solid #E0E2E7",
                borderRadius: "12px",
              }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(103, 61, 230, 0.18)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#673DE6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E0E2E7";
              }}
            >
              <div
                className="w-12 h-12 flex items-center justify-center rounded-full mb-4"
                style={{ background: "rgba(76, 46, 255, 0.08)", color: "#4C2EFF" }}
              >
                {step.icon}
              </div>
              <h4 className="text-lg font-semibold" style={{ color: "#1E1E1E" }}>
                {step.title}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: "#6C6C6C" }}>
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* API Setup Tutorials */}
      <motion.div
        className="rounded-2xl p-6 shadow-sm"
        style={{ background: "#FFFFFF", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h3 className="text-2xl font-bold mb-6" style={{ color: "#1E1E1E" }}>
          Quick API Setup Guide
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {tutorials.map((tut, idx) => (
            <motion.div
              key={idx}
              className="flex flex-col items-start p-6 rounded-xl transition-all cursor-pointer"
              style={{
                background: "#FFFFFF",
                border: "1px solid #E0E2E7",
                borderRadius: "12px",
              }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(103, 61, 230, 0.18)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#673DE6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#E0E2E7";
              }}
            >
              <div
                className="w-12 h-12 flex items-center justify-center rounded-full mb-4"
                style={{ background: "rgba(76, 46, 255, 0.08)", color: "#4C2EFF" }}
              >
                {tut.icon}
              </div>
              <h4 className="text-lg font-semibold" style={{ color: "#1E1E1E" }}>
                {tut.title}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: "#6C6C6C" }}>
                {tut.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}