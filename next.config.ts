import type { NextConfig } from "next";

const nextConfig: any = {
  serverExternalPackages: ['@prisma/client'],
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
  allowedDevOrigins: ['192.168.56.1', '192.168.100.66'],
};

export default nextConfig;
