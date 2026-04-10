// "use client";

// import { motion } from "framer-motion";
// import { FaInstagram, FaFacebook, FaLinkedin } from "react-icons/fa";
// import Lottie from "react-lottie-player";
// import aiAnimation from "/public/ai-animation.json.json";

// export default function LandingPage() {
//   const navItems = ["Product", "About", "Blog", "Contact"];
//   const features = [
//     {
//       icon: <FaInstagram className="text-4xl mb-4 text-cyan-400 mx-auto" />,
//       title: "Instagram Automation",
//       desc: "Auto-schedule posts and manage reels with AI-powered precision.",
//     },
//     {
//       icon: <FaFacebook className="text-4xl mb-4 text-cyan-400 mx-auto" />,
//       title: "Facebook Integration",
//       desc: "Post across pages, track performance, and grow community effortlessly.",
//     },
//     {
//       icon: <FaLinkedin className="text-4xl mb-4 text-cyan-400 mx-auto" />,
//       title: "LinkedIn Posting",
//       desc: "Create professional posts automatically tailored for your audience.",
//     },
//   ];

//   return (
//     <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0B0B1F] via-[#1A1446] to-[#2A0C6C] text-white font-sans">

//       {/* Navbar */}
//       <header className="fixed top-0 w-full z-50 border-b border-white/10 backdrop-blur-xl bg-white/5">
//         <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
//           <motion.h1
//             initial={{ opacity: 0, y: -10 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             className="text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400"
//           >
//             SocialManager
//           </motion.h1>

//           <nav className="hidden md:flex items-center gap-8 text-sm text-gray-300">
//             {navItems.map((item) => (
//               <motion.a
//                 key={item}
//                 href={`#${item.toLowerCase()}`}
//                 whileHover={{ scale: 1.05 }}
//                 className="hover:text-cyan-400 transition"
//                 aria-label={item}
//               >
//                 {item}
//               </motion.a>
//             ))}
//           </nav>

//           <div className="flex items-center gap-3">
//             <a
//               href="/auth/signin"
//               className="px-4 py-2 text-sm rounded-xl border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black font-semibold transition"
//             >
//               Sign In
//             </a>
//             <a
//               href="/auth/signup"
//               className="px-4 py-2 text-sm rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold hover:shadow-[0_0_25px_#00ffff90] transition"
//             >
//               Get Started
//             </a>
//           </div>
//         </div>
//       </header>

//       {/* Hero Section */}
//       <section className="relative flex flex-col md:flex-row items-center justify-center h-screen px-6 md:px-20 text-center md:text-left overflow-hidden">

//         {/* Left Text Column */}
//         <div className="flex-1 z-10">
//           <motion.h1
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 1 }}
//             className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-snug text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-blue-400 tracking-wide uppercase"
//           >
//             Automate Your Social Media Like a Pro
//           </motion.h1>

//           <motion.p
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.3, duration: 1 }}
//             className="mt-6 text-base md:text-lg max-w-xl text-gray-300"
//           >
//             Simplify content creation with AI. Schedule, post, and grow your presence seamlessly — all from one place.
//           </motion.p>

//           <motion.div
//             className="mt-8 flex flex-col md:flex-row gap-4 justify-center md:justify-start"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.6 }}
//           >
//             <a
//               href="/auth/signup"
//               className="px-8 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold hover:shadow-[0_0_30px_#00ffff90] hover:scale-105 transition"
//             >
//               Get Started
//             </a>
//             <a
//               href="#features"
//               className="px-8 py-3 rounded-full border border-cyan-400 text-cyan-400 font-semibold hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_30px_#00ffff80] transition"
//             >
//               Learn More
//             </a>
//           </motion.div>
//         </div>

//         {/* Right Lottie Column */}
//         <div className="flex-1 mt-10 md:mt-0 z-0 relative">
//           <Lottie
//             loop
//             animationData={aiAnimation}
//             play
//             style={{ width: "100%", maxWidth: 450, margin: "0 auto" }}
//           />

//           {/* Enhanced central depth circle */}
//           <motion.div
//             className="absolute inset-1/4 w-80 h-80 md:w-[28rem] md:h-[28rem] rounded-full bg-cyan-500/20 blur-3xl"
//             animate={{
//               scale: [1, 1.1, 1],
//               opacity: [0.5, 0.8, 0.5],
//               y: [0, -15, 0],
//             }}
//             transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
//           />
//         </div>

//       </section>

//       {/* Features Section */}
//       <section
//         id="features"
//         className="py-28 px-6 md:px-20 relative bg-white/5 backdrop-blur-md border-t border-white/10"
//       >
//         <motion.h2
//           initial={{ opacity: 0, y: 30 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.7 }}
//           viewport={{ once: true }}
//           className="text-4xl md:text-5xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400 mb-16"
//         >
//           Key Features
//         </motion.h2>

//         <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">
//           {features.map((f, i) => (
//             <motion.div
//               key={i}
//               whileHover={{ scale: 1.05, y: -8 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               initial={{ opacity: 0, y: 40 }}
//               transition={{ duration: 0.5, delay: i * 0.15 }}
//               viewport={{ once: true }}
//               className="p-8 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 hover:shadow-[0_0_25px_#00ffff60] backdrop-blur-lg transition"
//             >
//               {f.icon}
//               <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
//               <p className="text-gray-300 text-sm">{f.desc}</p>
//             </motion.div>
//           ))}
//         </div>
//       </section>

//       {/* Footer */}
//       <footer className="py-10 bg-white/5 border-t border-white/10 text-center relative">
//         <div className="h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent mb-6 animate-pulse" />
//         <p className="text-cyan-400 font-medium">© 2025 SocialManager. All rights reserved.</p>
//         <p className="text-sm text-gray-400 mt-2">
//           Built for the next generation of creators.
//         </p>
//       </footer>
//     </div>
//   );
// }

"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { FaInstagram, FaFacebook, FaLinkedin } from "react-icons/fa";
import Lottie from "react-lottie-player";
import aiAnimation from "/public/ai-animation.json.json";

export default function LandingPage() {
  const features = [
    { icon: <FaInstagram className="text-3xl" />, title: "Smart Scheduler", desc: "Plan posts with best-time suggestions across platforms." },
    { icon: <FaFacebook className="text-3xl" />, title: "AI Assistant", desc: "Generate captions, hashtags, and content ideas instantly." },
    { icon: <FaLinkedin className="text-3xl" />, title: "Analytics", desc: "Understand growth with clear insights and recommendations." },
  ];

  return (
    <div
      className="relative min-h-screen overflow-x-hidden text-white"
      style={{ backgroundImage: "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)" }}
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
            <Image src="/logo.png" alt="Logo" width={28} height={28} className="rounded" />
            <div className="text-3xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
              SocialManager
            </div>
          </motion.div>

          <div className="flex items-center gap-3">
            <a
              href="/auth/signin"
              className="px-4 py-2 text-sm rounded-xl border border-white/40 text-white font-semibold transition"
              style={{ backdropFilter: "blur(6px)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              Sign In
            </a>
            <a
              href="/auth/signup"
              className="px-4 py-2 text-sm rounded-xl font-semibold text-white transition"
              style={{ background: "#673DE6", boxShadow: "0 12px 24px rgba(103, 61, 230, 0.25)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#5A32D1";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#673DE6";
              }}
            >
              Sign Up
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-6 pt-24 pb-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight text-white">
            Automate your social
            <br className="hidden md:block" /> presence
          </h1>
          <p className="mt-4 text-white/80 text-lg md:max-w-xl">
            Create, schedule, and publish content across Instagram, Facebook, and LinkedIn with AI-assisted workflows. Save time and grow consistently from one dashboard.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href="/auth/signup"
              className="px-6 py-3 rounded-full font-semibold text-white transition"
              style={{ backgroundImage: "linear-gradient(135deg, #673DE6 0%, #7952F5 50%, #A076F9 100%)", boxShadow: "0 16px 32px rgba(103,61,230,0.25)" }}
              onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.1)")}
              onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
            >
              Get Started
            </a>
            <a
              href="#features"
              className="px-6 py-3 rounded-full font-semibold transition"
              style={{ border: "1px solid rgba(255,255,255,0.5)", color: "#FFFFFF" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              Learn More
            </a>
          </div>
        </div>
        <div className="flex justify-center">
          <Lottie loop play animationData={aiAnimation} style={{ width: "100%", maxWidth: 450 }} />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 md:py-20 bg-[#F5F5F7] text-[#1E1E1E]">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-3xl md:text-4xl font-extrabold text-center">Everything you need to grow</h2>
          <p className="mt-2 text-center text-[#6C6C6C]">Powerful, simple tools that automate your social workflow.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6, boxShadow: "0 16px 32px rgba(103,61,230,0.12)" }}
                className="rounded-2xl border border-[#E0E2E7] bg-white p-6 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3" style={{ background: "rgba(103,61,230,0.12)", color: "#673DE6" }}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="text-[#6C6C6C] text-sm mt-1">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Removed Pricing, Testimonials, and Final CTA sections per request */}

      {/* Footer */}
      <footer className="py-8 border-t border-white/10" style={{ background: "#0B0B0F" }}>
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-2 text-white/80">
          <div className="flex items-center gap-2 font-extrabold text-white">
            <span>⚡</span>
            <span>SocialManager</span>
          </div>
          <div>© {new Date().getFullYear()} SocialManager</div>
        </div>
      </footer>
    </div>
  );
}