"use client";

export default function Footer() {
  return (
    <footer
      className="p-4 text-center shadow-sm"
      style={{ background: "#0B0B0F", borderTop: "1px solid rgba(255, 255, 255, 0.06)" }}
    >
      <p className="font-medium" style={{ color: "#FFFFFF" }}>
        &copy; {new Date().getFullYear()} SocialManager. All rights reserved.
      </p>
      <p className="text-sm mt-1" style={{ color: "rgba(255, 255, 255, 0.7)" }}>
        Built for next-gen creators.
      </p>
    </footer>
  );
}