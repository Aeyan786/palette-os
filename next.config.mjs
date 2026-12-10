import { fileURLToPath } from 'node:url';

// Pin the project root so a stray lockfile in a parent folder is never picked up.
const root = fileURLToPath(new URL('.', import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: { root },
  outputFileTracingRoot: root,
};

export default nextConfig;
