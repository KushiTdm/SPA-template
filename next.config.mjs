/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static site → exported to ./out and served by Cloudflare Pages
  output: "export",
  images: {
    unoptimized: true,
    // The design sources its imagery from Unsplash. Allowed here in case
    // any component is migrated to next/image later.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
