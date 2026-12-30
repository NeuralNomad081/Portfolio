import { education, experiences, links, projects, skills } from "@/lib/data";
import type { Post } from "@/lib/blog";

/**
 * One place for everything search engines and AI agents read about the site:
 * the canonical URL, the copy used in titles and descriptions, and the JSON-LD graphs.
 * Set NEXT_PUBLIC_SITE_URL if the site moves to another domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || links.website).replace(/\/$/, "");

export const site = {
    name: "Shashwat Pandey",
    shortName: "Shashwat",
    jobTitle: "AI Engineer",
    title: "Shashwat Pandey | AI Engineer for LLM Agents, RAG & Production AI",
    description:
        "Shashwat Pandey is an AI engineer who builds agentic LLM systems, RAG pipelines, voice agents and ML backends and takes them to production. Available for AI engineering roles and freelance AI development services.",
    locale: "en_IN",
    location: { city: "Bengaluru", region: "Karnataka", country: "IN" },
    keywords: [
        "AI engineer",
        "AI engineers",
        "hire AI engineer",
        "freelance AI engineer",
        "AI services",
        "AI development services",
        "AI consulting",
        "generative AI developer",
        "LLM engineer",
        "LLM agents",
        "agentic AI",
        "AI agent development",
        "RAG development",
        "retrieval augmented generation",
        "voice AI agent",
        "WhatsApp AI agent",
        "LangGraph",
        "LangChain",
        "Claude",
        "AWS Bedrock",
        "MLOps",
        "machine learning engineer",
        "AI engineer India",
        "AI engineer Bengaluru",
        "Shashwat Pandey",
    ],
    sameAs: [links.linkedin, links.github, "https://leetcode.com/u/shashwatp011/"],
};

/** The services the site offers; shown on /services and repeated in structured data and llms.txt. */
export const services = [
    {
        id: "ai-agents",
        name: "AI agent development",
        summary:
            "Agentic LLM systems that use tools, call your APIs and finish multi-step work: root-cause analysis, triage, research and operations agents built with Claude, Gemini, OpenAI, LangGraph and MCP.",
        related: ["agentic-root-cause-analysis", "stateful-voice-agent-langgraph"],
    },
    {
        id: "rag",
        name: "RAG and knowledge systems",
        summary:
            "Retrieval-augmented generation over your documents and data with pgvector, FAISS or Pinecone, tuned for lower latency and higher answer precision, with evaluation built in.",
        related: ["rag-latency-and-precision", "open-knowledge-format-for-agents"],
    },
    {
        id: "voice-and-chat",
        name: "Voice and WhatsApp AI agents",
        summary:
            "Voice receptionists and multimodal WhatsApp assistants that understand speech, photos and text, book appointments and stay up under real traffic.",
        related: ["stateful-voice-agent-langgraph", "multimodal-whatsapp-agents"],
    },
    {
        id: "llm-integration",
        name: "LLM integration and cost control",
        summary:
            "Adding LLM features to an existing product safely: streaming APIs, rate limits, spend caps, prompt design and model selection that keep the bill predictable.",
        related: ["llm-cost-guardrails", "wayfare-ai-trip-planner"],
    },
    {
        id: "ml-backends",
        name: "ML backends and MLOps",
        summary:
            "Production backends for models: FastAPI microservices, async queues with Redis and Celery, GPU serving on AWS, Azure or GCP, Docker, Kubernetes and CI/CD.",
        related: ["multimodal-whatsapp-agents"],
    },
    {
        id: "ml-models",
        name: "Machine learning and fine-tuning",
        summary:
            "Classical ML and fine-tuned models for fraud detection, classification, sentiment analysis and dialogue generation, evaluated on real data.",
        related: [],
    },
];

export const faqs = [
    {
        q: "What does Shashwat Pandey do?",
        a: "Shashwat Pandey is an AI engineer based in Bengaluru, India. Shashwat designs and ships agentic LLM systems, RAG pipelines, voice and WhatsApp agents and the backends behind them, and is currently building AI root-cause analysis for BP's logistics on Claude and AWS.",
    },
    {
        q: "Can I hire Shashwat Pandey as an AI engineer or for AI services?",
        a: "Yes. Shashwat is open to AI engineering roles and freelance or contract AI development work, from a first prototype to a production system. Use the contact form on shashwatai.me or reach out on LinkedIn.",
    },
    {
        q: "Which AI technologies does Shashwat work with?",
        a: "Claude (Anthropic), AWS Bedrock, OpenAI, Gemini, LangChain, LangGraph, the Model Context Protocol, pgvector, FAISS, Pinecone, FastAPI, Redis, Celery, Docker, Kubernetes, AWS, Azure and GCP.",
    },
    {
        q: "Does Shashwat work with clients outside India?",
        a: "Yes. Shashwat works remotely and has delivered AI systems used by US and EU engineering teams.",
    },
];

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SERVICE_ID = `${SITE_URL}/#service`;

export function personSchema() {
    const current = experiences[0];
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.name,
        url: SITE_URL,
        image: absoluteUrl("/opengraph-image"),
        jobTitle: site.jobTitle,
        description: site.description,
        email: `mailto:${links.email}`,
        worksFor: { "@type": "Organization", name: current.company },
        address: {
            "@type": "PostalAddress",
            addressLocality: site.location.city,
            addressRegion: site.location.region,
            addressCountry: site.location.country,
        },
        alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
        knowsAbout: Array.from(new Set(Object.values(skills).flat())),
        sameAs: site.sameAs,
    };
}

export function siteGraph() {
    return {
        "@context": "https://schema.org",
        "@graph": [
            personSchema(),
            {
                "@type": "WebSite",
                "@id": WEBSITE_ID,
                url: SITE_URL,
                name: site.name,
                description: site.description,
                inLanguage: "en",
                publisher: { "@id": PERSON_ID },
            },
            {
                "@type": "ProfessionalService",
                "@id": SERVICE_ID,
                name: `${site.name}: AI Engineering Services`,
                url: absoluteUrl("/services"),
                image: absoluteUrl("/opengraph-image"),
                description:
                    "Freelance AI engineering services: AI agent development, RAG systems, voice and WhatsApp AI agents, LLM integration and MLOps.",
                founder: { "@id": PERSON_ID },
                provider: { "@id": PERSON_ID },
                email: links.email,
                address: {
                    "@type": "PostalAddress",
                    addressLocality: site.location.city,
                    addressRegion: site.location.region,
                    addressCountry: site.location.country,
                },
                areaServed: "Worldwide",
                knowsAbout: services.map((s) => s.name),
                hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "AI engineering services",
                    itemListElement: services.map((s) => ({
                        "@type": "Offer",
                        itemOffered: { "@type": "Service", name: s.name, description: s.summary, provider: { "@id": PERSON_ID } },
                    })),
                },
            },
            {
                "@type": "ProfilePage",
                "@id": `${SITE_URL}/#profile`,
                url: SITE_URL,
                name: site.title,
                isPartOf: { "@id": WEBSITE_ID },
                mainEntity: { "@id": PERSON_ID },
                hasPart: projects.map((p) => ({
                    // Without public source there is no code to describe, only the app itself.
                    ...(p.github
                        ? { "@type": "SoftwareSourceCode", codeRepository: p.github }
                        : { "@type": "WebApplication", operatingSystem: "Any" }),
                    name: p.title,
                    description: p.description,
                    ...(p.live ? { url: p.live } : {}),
                    keywords: p.tech.join(", "),
                    author: { "@id": PERSON_ID },
                })),
            },
        ],
    };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: it.name,
            item: absoluteUrl(it.path),
        })),
    };
}

export function postSchema(post: Post) {
    const url = absoluteUrl(`/blog/${post.slug}`);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": `${url}#article`,
                mainEntityOfPage: url,
                url,
                headline: post.title,
                description: post.description,
                datePublished: post.date,
                dateModified: post.date,
                keywords: post.tags.join(", "),
                articleSection: post.tags[0],
                wordCount: post.content.split(/\s+/).filter(Boolean).length,
                inLanguage: "en",
                image: absoluteUrl(`/blog/${post.slug}/opengraph-image`),
                author: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: SITE_URL },
                publisher: { "@type": "Person", "@id": PERSON_ID, name: site.name, url: SITE_URL },
                isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog#blog` },
                encoding: { "@type": "MediaObject", encodingFormat: "text/markdown", contentUrl: absoluteUrl(`/blog/${post.slug}.md`) },
            },
            breadcrumbs([
                { name: "Home", path: "/" },
                { name: "Blog", path: "/blog" },
                { name: post.title, path: `/blog/${post.slug}` },
            ]),
        ],
    };
}

export function blogSchema(posts: Post[]) {
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Blog",
                "@id": `${SITE_URL}/blog#blog`,
                url: absoluteUrl("/blog"),
                name: `${site.name}'s blog on AI engineering`,
                description: "Notes on building LLM agents, RAG systems and production AI backends.",
                author: { "@id": PERSON_ID },
                blogPost: posts.map((p) => ({
                    "@type": "BlogPosting",
                    headline: p.title,
                    description: p.description,
                    url: absoluteUrl(`/blog/${p.slug}`),
                    datePublished: p.date,
                    keywords: p.tags.join(", "),
                })),
            },
            breadcrumbs([
                { name: "Home", path: "/" },
                { name: "Blog", path: "/blog" },
            ]),
        ],
    };
}

export function servicesSchema() {
    return {
        "@context": "https://schema.org",
        "@graph": [
            ...services.map((s) => ({
                "@type": "Service",
                "@id": `${absoluteUrl("/services")}#${s.id}`,
                name: s.name,
                serviceType: s.name,
                description: s.summary,
                provider: { "@id": PERSON_ID },
                areaServed: "Worldwide",
                url: `${absoluteUrl("/services")}#${s.id}`,
            })),
            {
                "@type": "FAQPage",
                mainEntity: faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
            },
            breadcrumbs([
                { name: "Home", path: "/" },
                { name: "AI Services", path: "/services" },
            ]),
        ],
    };
}

/** Serialize JSON-LD for a <script> tag, escaping "<" so post text can't close the tag. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
