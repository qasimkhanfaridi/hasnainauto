import { NextResponse, type NextRequest } from "next/server";
import { collectionPath, collectionSlugForId } from "@/app/collections/collection-urls";

// Ad and campaign tags that may ride along on an old category link. They are kept on the
// redirect so analytics still sees them; any other parameter means a real /shop filter.
const TRACKING_PARAM = /^(utm_[a-z_]+|fbclid|gclid|gbraid|wbraid|msclkid|ttclid)$/i;

// The AI photo studio (/admin/studio/ and its /api/ai-studio route) is an internal tool. On the
// live site it was public and indexable, and the API spends the site's PhotoRoom / fal / Gemini
// keys for anyone who calls it (pre-launch SEO audit, 8 Dec 2026). It now answers 404 unless
// STUDIO_ENABLED=1 is set (e.g. in .env.local when using the studio on your own machine).
export function middleware(req: NextRequest) {
  const isStudio = req.nextUrl.pathname.startsWith("/admin") || req.nextUrl.pathname.startsWith("/api/ai-studio");
  if (isStudio && process.env.STUDIO_ENABLED !== "1") {
    return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  }

  // Old category links (SEO audit 8 Dec 2026, HA-01): /shop/?category=<id> and /shop?category=<id>
  // were byte-identical copies of /shop/ with a canonical to /shop/. They now 308 to the static
  // collection page without the query (a next.config redirect would carry ?category along).
  // Merged ids (high-beam, auxpods, ambient-lights) go to the shared page. /shop/ itself, unknown
  // ids, and links that also filter (search, socket, make / model, sort...) stay on /shop/.
  const { pathname, searchParams } = req.nextUrl;
  if (pathname === "/shop" || pathname === "/shop/") {
    const categories = searchParams.getAll("category");
    const slug = categories.length === 1 ? collectionSlugForId(categories[0].trim().toLowerCase()) : undefined;
    const keys = Array.from(new Set(searchParams.keys()));
    if (slug && keys.every((key) => key === "category" || TRACKING_PARAM.test(key))) {
      const target = new URL(collectionPath(slug), req.url);
      for (const key of keys) {
        if (key !== "category") searchParams.getAll(key).forEach((value) => target.searchParams.append(key, value));
      }
      return NextResponse.redirect(target, 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  // "/shop" also matches "/shop/" (and nothing below it).
  matcher: ["/admin", "/admin/:path*", "/api/ai-studio", "/api/ai-studio/:path*", "/shop"],
};
