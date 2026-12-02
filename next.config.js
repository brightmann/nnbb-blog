/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  swcMinify: true,
  staticPageGenerationTimeout: 120,
  output: "export",
  basePath: process.env.GITHUB_PAGES ? "/nnbb-blog" : "",
  images: { unoptimized: true },
  experimental: {
    appDir: true,
  },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
};

module.exports = nextConfig;
