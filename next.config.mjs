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
        // Pictures were sent with max-age=0, so a browser asked the server about every picture on
        // every visit (audit, 25 Dec 2026). Now a browser keeps a picture for 7 days. Only the
        // picture folders: pages and scripts keep their own caching. A replaced photo that keeps
        // its file name can show the old picture for up to 7 days, so give a new photo a new name.
        async headers() {
          const sevenDays = [{ key: 'Cache-Control', value: 'public, max-age=604800' }];
          return [
            { source: '/img-opt/:path*', headers: sevenDays },
            { source: '/images/:path*', headers: sevenDays },
            { source: '/og-image.jpg', headers: sevenDays },
          ];
        },
      }),
};

export default nextConfig;
