import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@craftloom/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
