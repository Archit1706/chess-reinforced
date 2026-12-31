/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tells the service worker (public/sw.js) that there is a new deployment.
  env: { NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now()) },

  // The app doesn't use next/image. Turning the optimizer off removes the
  // /_next/image endpoint, which has known remote-code-execution advisories in
  // this Next.js version.
  images: { unoptimized: true },

  // Enable WebAssembly for Stockfish
  webpack: (config, { isServer }) => {
    // Enable WebAssembly
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    // Disable minification of WASM modules
    config.module.rules.push({
      test: /\.wasm$/,
      type: 'webassembly/async',
    });

    return config;
  },
  // `<page>.md` serves the plain-text version of a content page (app/md).
  async rewrites() {
    return [
      {
        source: '/:section(guides|lessons|study|puzzles|openings|endgames)/:path*.md',
        destination: '/md/:section/:path*',
      },
    ];
  },
  // Headers for SharedArrayBuffer (required for multi-threaded Stockfish)
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'require-corp',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
