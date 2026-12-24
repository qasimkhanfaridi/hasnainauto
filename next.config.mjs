/** @type {import('next').NextConfig} */
// STATIC_EXPORT=1 builds a plain static site in ./out for GitHub Pages
// (hasnainauto.com). Without it, the config is unchanged (dev / Vercel).
const isStaticExport = process.env.STATIC_EXPORT === '1';

const nextConfig = {
  trailingSlash: true,
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
  ...(isStaticExport
    ? { output: 'export' }
    : {}),
  images: {
    // GitHub Pages has no image optimizer, so serve images as-is there.
    unoptimized: isStaticExport,
    // Pre-resized WebP copies instead of Vercel's optimizer, whose Hobby quota returns
    // 402 for new sizes and breaks images (see src/image-loader.ts).
    loader: 'custom',
    loaderFile: './src/image-loader.ts',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // Redirects need a server; on GitHub Pages /products has static fallback pages instead.
  ...(isStaticExport
    ? {}
    : {
        async redirects() {
          return [
            { source: '/products', destination: '/shop/', permanent: true },
            { source: '/products/:path*', destination: '/shop/', permanent: true },
            // LENSO was taken off sale (owner, 25 Dec 2026). Its page still got visits from Google,
            // so the old address leads to the LED headlights page instead of "not found".
            { source: '/product/lenso-led-headlight-bulbs', destination: '/collections/led-headlights/', permanent: true },
          ];
        },
      }),
};

export default nextConfig;
