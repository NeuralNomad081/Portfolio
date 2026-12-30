import { getAllPosts, type Post } from "@/lib/blog";
import { education, experiences, highlights, links, projects, skills } from "@/lib/data";
import { absoluteUrl, faqs, services, site } from "@/lib/site";

/**
 * Plain-text views of the site for AI agents and LLM crawlers (https://llmstxt.org).
 * /llms.txt is the short map; /llms-full.txt inlines the whole profile and every post.
 */

const postLink = (p: Post) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}.md`)}): ${p.description}`;

function profile() {
    return [
        `## About`,
        ``,
        `Based in ${site.location.city}, India, working remotely with teams worldwide. Currently: ${experiences[0].role} at ${experiences[0].company}${experiences[0].client ? `, building for ${experiences[0].client}` : ""}.`,
        ``,
        `- Website: ${absoluteUrl("/")}`,
        `- AI services: ${absoluteUrl("/services")}`,
        `- Blog: ${absoluteUrl("/blog")}`,
        `- LinkedIn: ${links.linkedin}`,
        `- GitHub: ${links.github}`,
        `- Contact: the form at ${absoluteUrl("/#contact")}, or ${links.email}`,
    ].join("\n");
}

function servicesBlock() {
    return [`## AI services offered`, ``, ...services.map((s) => `- **${s.name}**: ${s.summary}`)].join("\n");
}

export function llmsTxt() {
    const posts = getAllPosts();
    return [
        `# ${site.name}: AI Engineer`,
        ``,
        `> ${site.description}`,
        ``,
        profile(),
        ``,
        servicesBlock(),
        ``,
        `## Blog posts`,
        ``,
        ...posts.map(postLink),
        ``,
        `## Pages`,
        ``,
        `- [Portfolio](${absoluteUrl("/")}): experience, projects and skills`,
        `- [AI services](${absoluteUrl("/services")}): what ${site.name} can build for you, with FAQs`,
        `- [Blog index](${absoluteUrl("/blog")}): all posts`,
        ``,
        `## Optional`,
        ``,
        `- [Full text](${absoluteUrl("/llms-full.txt")}): the complete profile and every blog post in one Markdown file`,
        `- [RSS feed](${absoluteUrl("/rss.xml")})`,
        ``,
    ].join("\n");
}

export function llmsFullTxt() {
    const posts = getAllPosts();
    return [
        `# ${site.name}: AI Engineer`,
        ``,
        `> ${site.description}`,
        ``,
        profile(),
        ``,
        servicesBlock(),
        ``,
        `## Experience`,
        ``,
        ...experiences.flatMap((e) => [
            `### ${e.role}, ${e.company}${e.client ? ` (client: ${e.client})` : ""}`,
            `${e.date} · ${e.location}`,
            ``,
            ...e.description.map((d) => `- ${d}`),
            ``,
        ]),
        `## Projects`,
        ``,
        ...projects.flatMap((p) => [
            `### ${p.title}${p.kind ? ` (${p.kind})` : ""}`,
            [
                `${p.stat} ${p.statLabel}`,
                p.tech.join(", "),
                p.github,
                p.live && `Live: ${p.live}`,
                p.post && `Write-up: ${absoluteUrl(`/blog/${p.post}`)}`,
            ]
                .filter(Boolean)
                .join(" · "),
            ``,
            p.description,
            ``,
        ]),
        `## Skills`,
        ``,
        ...Object.entries(skills).map(([k, v]) => `- **${k}**: ${v.join(", ")}`),
        ``,
        `## Highlights`,
        ``,
        ...highlights.map((h) => `- ${h.label}: ${h.value}`),
        ``,
        `## Education`,
        ``,
        `${education.degree}, ${education.school} (${education.date}), ${education.location}. Coursework: ${education.coursework}.`,
        ``,
        `## FAQ`,
        ``,
        ...faqs.flatMap((f) => [`### ${f.q}`, ``, f.a, ``]),
        `## Blog posts`,
        ``,
        ...posts.flatMap((p) => [`---`, ``, postMarkdown(p), ``]),
    ].join("\n");
}

export function postMarkdown(p: Post) {
    return [
        `# ${p.title}`,
        ``,
        `> ${p.description}`,
        ``,
        `- Author: ${site.name} (${absoluteUrl("/")})`,
        `- Published: ${p.date}`,
        `- Tags: ${p.tags.join(", ")}`,
        `- URL: ${absoluteUrl(`/blog/${p.slug}`)}`,
        ``,
        p.content,
    ].join("\n");
}

export const textHeaders = (type: string) => ({
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
    "X-Robots-Tag": "noindex, follow",
});
