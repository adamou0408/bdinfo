/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Required on Next.js 14 for src/instrumentation.ts (scheduler startup).
    instrumentationHook: true,
  },
};

export default nextConfig;
