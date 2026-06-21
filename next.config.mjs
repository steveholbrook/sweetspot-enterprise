/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "127.0.0.1:3000",
        "sweet-spot.info",
        "www.sweet-spot.info",
        "admin.sweet-spot.info",
        "app.sweet-spot.info",
        "app.sweetspot.com.au",
        "www.sweetspot.com.au",
        "admin.sweetspot.com.au"
      ]
    }
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**"
      }
    ]
  }
};

export default nextConfig;
