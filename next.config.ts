import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The backend's invitation links use /register, and people have bookmarked /login.
  async redirects() {
    return [
      { source: "/register", destination: "/sign-up", permanent: false },
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/dashboard/:path+", destination: "/dashboard", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
