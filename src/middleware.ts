import { NextResponse, type NextRequest } from "next/server";

// The AI photo studio (/admin/studio/ and its /api/ai-studio route) is an internal tool. On the
// live site it was public and indexable, and the API spends the site's PhotoRoom / fal / Gemini
// keys for anyone who calls it (pre-launch SEO audit, 8 Dec 2026). It now answers 404 unless
// STUDIO_ENABLED=1 is set (e.g. in .env.local when using the studio on your own machine).
export function middleware(req: NextRequest) {
  const isStudio = req.nextUrl.pathname.startsWith("/admin") || req.nextUrl.pathname.startsWith("/api/ai-studio");
  if (isStudio && process.env.STUDIO_ENABLED !== "1") {
    return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/ai-studio", "/api/ai-studio/:path*"],
};
