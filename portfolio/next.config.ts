import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // keep the URL /Chukwuemeka_Ekine_CV.pdf, served by the route that generates the CV from src/data
  async rewrites() {
    // beforeFiles so this wins even if a static copy of the PDF is ever left in /public
    return { beforeFiles: [{ source: "/Chukwuemeka_Ekine_CV.pdf", destination: "/api/cv" }] };
  },
};
export default nextConfig;
