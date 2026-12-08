import { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/config/business";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BUSINESS_CONFIG.meta.siteUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
      {
        // OpenAI / ChatGPT Search Bots
        userAgent: ["GPTBot", "ChatGPT-User", "OAI-SearchBot"],
        allow: ["/", "/shop", "/product/", "/categories", "/contact", "/shop-by-car", "/llms.txt"],
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
      {
        // Perplexity AI Search Crawler
        userAgent: ["PerplexityBot"],
        allow: ["/", "/shop", "/product/", "/categories", "/contact", "/shop-by-car", "/llms.txt"],
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
      {
        // Anthropic Claude
        userAgent: ["ClaudeBot", "anthropic-ai"],
        allow: ["/", "/shop", "/product/", "/categories", "/contact", "/shop-by-car", "/llms.txt"],
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
      {
        // Google AI Overviews & Gemini
        userAgent: ["Google-Extended", "Googlebot"],
        allow: ["/", "/shop", "/product/", "/categories", "/contact", "/shop-by-car", "/llms.txt"],
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
      {
        // Apple Intelligence
        userAgent: ["Applebot-Extended", "Applebot"],
        allow: ["/", "/shop", "/product/", "/categories", "/contact", "/shop-by-car", "/llms.txt"],
        disallow: ["/checkout/success", "/api/", "/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
