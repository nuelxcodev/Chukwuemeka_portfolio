import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // keep the URL /Chukwuemeka_Ekine_CV.pdf, served by the route that rewrites the CV's portfolio link
  async rewrites() {
    return [{ source: "/Chukwuemeka_Ekine_CV.pdf", destination: "/api/cv" }];
  },
  outputFileTracingIncludes: { "/api/cv": ["./private/**/*"] },
};
export default nextConfig;
