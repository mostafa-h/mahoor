import type { NextConfig } from "next";

const config: NextConfig = {
  // Tauri ships plain files, so there is no Node server: no API routes, middleware or server actions.
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  // Local demo or development against a real server: requests go through Next, so the browser sees one address.
  ...(process.env.NODE_ENV === "development" && process.env.DEV_PROXY
    ? { output: undefined, rewrites: async () => ["users", "basicInfo", "payment"].map((p) => ({ source: `/${p}/:path*`, destination: `${process.env.DEV_PROXY}/${p}/:path*` })) }
    : {}),
};
export default config;
