import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Search engines and AI assistants are all welcome: the point of the site is to be found.
// Only the API routes and the private stats page are off limits.
const AI_AGENTS = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-User",
    "Claude-SearchBot",
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Applebot",
    "Applebot-Extended",
    "Bingbot",
    "DuckAssistBot",
    "Meta-ExternalAgent",
    "MistralAI-User",
    "cohere-ai",
    "YouBot",
    "CCBot",
];

const disallow = ["/api/", "/stats"];

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            { userAgent: "*", allow: "/", disallow },
            { userAgent: AI_AGENTS, allow: "/", disallow },
        ],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
