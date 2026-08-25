import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pin the trace root to this directory. Without it Next walks up and finds a
  // lockfile in a parent directory, then traces the wrong tree — which matters
  // for the self-hosted build.
  outputFileTracingRoot: here,
  // Data + embeddings are precomputed static JSON artifacts imported at build
  // time; there is no database and no runtime vector store.
};

export default nextConfig;
