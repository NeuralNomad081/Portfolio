import 'server-only';
import { createHash } from 'node:crypto';
import { getCache } from '@vercel/functions';
import { experiences, projects, skills, education, links } from '@/lib/data';
import { getAllPosts } from '@/lib/blog';
import { CHAT_SUGGESTIONS } from '@/lib/chat-suggestions';

/**
 * Two fast paths in front of the model, so common questions cost nothing and answer instantly:
 *
 * 1. FAQ answers: written from the same data the site renders, so they are always exact and
 *    work even when the model is down. Matched on the normalized question (the chips in the
 *    chat UI send these questions verbatim).
 * 2. Response cache: first-turn model answers, stored in Vercel's Runtime Cache (shared by all
 *    function instances in a region; in-memory when running locally). The key includes a hash
 *    of the system prompt, so editing data.ts or adding a blog post makes old answers miss.
 *
 * Follow-up questions (with history) are never cached: their answer depends on the conversation.
 */

const CACHE_TTL_SECONDS = 7 * 24 * 3600;
const CACHE_TAG = 'chat';

/** Lowercase, strip punctuation and filler, collapse whitespace. */
export function normalizeQuestion(q: string): string {
    return q
        .toLowerCase()
        .replace(/[’']/g, '')
        .replace(/[^a-z0-9+#\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(hey|hi|hello|yo)\s+/, '')
        .replace(/^(please\s+)?(can|could) you (please )?(tell|show) me\s+/, '')
        .replace(/\s+(please|pls)$/, '')
        .trim();
}

type Faq = { question: string; aliases: string[]; answer: () => string };

const FAQS: Faq[] = [
    {
        question: CHAT_SUGGESTIONS.now,
        aliases: ['what do you do', 'what is your current role', 'whats your current role', 'where do you work', 'current job', 'who are you', 'tell me about yourself', 'introduce yourself'],
        answer: () => {
            const c = experiences[0];
            return [
                `I'm an **${c.role}** at **${c.company}**${c.client ? ` for **${c.client}**` : ''} (${c.date}, ${c.location}). 🚀`,
                '',
                ...c.description.map((d) => `- ${d}`),
            ].join('\n');
        },
    },
    {
        question: CHAT_SUGGESTIONS.experience,
        aliases: ['your experience', 'work experience', 'work history', 'what is your experience', 'whats your experience', 'where have you worked', 'previous jobs', 'resume'],
        answer: () =>
            [
                "Here's my path so far 🧭",
                '',
                ...experiences.map((e) => `- **${e.role}**, ${e.company}${e.client ? ` (${e.client})` : ''}: ${e.date}`),
                '',
                'Ask me about any of these and I’ll go deeper.',
            ].join('\n'),
    },
    {
        question: CHAT_SUGGESTIONS.projects,
        aliases: ['projects', 'your projects', 'show me your projects', 'what have you built', 'side projects'],
        answer: () =>
            [
                'A few things I’ve built 🛠️',
                '',
                ...projects.map((p) => `- **[${p.title}](${p.github ?? p.live})**: ${p.stat} ${p.statLabel}. ${p.tech.join(', ')}${p.live ? ` · [live](${p.live})` : ''}`),
            ].join('\n'),
    },
    {
        question: CHAT_SUGGESTIONS.stack,
        aliases: ['tech stack', 'whats your tech stack', 'skills', 'your skills', 'what are your skills', 'what technologies do you use', 'what tools do you use'],
        answer: () =>
            ['My toolkit 🧰', '', ...Object.entries(skills).map(([k, v]) => `- **${k}**: ${v.join(', ')}`)].join('\n'),
    },
    {
        question: CHAT_SUGGESTIONS.contact,
        aliases: ['contact', 'how can i contact you', 'how do i contact you', 'are you open to work', 'are you available', 'hire you', 'can i hire you', 'email'],
        answer: () =>
            [
                "I'd love to hear from you! 📬",
                '',
                `- Email: [${links.email}](mailto:${links.email})`,
                `- LinkedIn: [${links.linkedin.replace('https://www.', '')}](${links.linkedin})`,
                `- Or use the [contact form](${links.website}/#contact)`,
            ].join('\n'),
    },
    {
        question: 'Where did you study?',
        aliases: ['education', 'your education', 'college', 'which college', 'degree', 'what did you study'],
        answer: () =>
            `I did my **${education.degree}** at **${education.school}** (${education.date}), CGPA ${education.cgpa}. 🎓\n\nCoursework I enjoyed: ${education.coursework}.`,
    },
    {
        question: 'What have you written on your blog?',
        aliases: ['blog', 'your blog', 'blog posts', 'articles', 'what do you write about'],
        answer: () => {
            const posts = getAllPosts();
            if (!posts.length) return "No posts yet, but they're coming soon! ✍️";
            return ['Recent posts ✍️', '', ...posts.slice(0, 6).map((p) => `- [${p.title}](${links.website}/blog/${p.slug})`)].join('\n');
        },
    },
];

const FAQ_INDEX = new Map<string, Faq>();
for (const f of FAQS) for (const q of [f.question, ...f.aliases]) FAQ_INDEX.set(normalizeQuestion(q), f);

export function faqAnswer(message: string): string | null {
    return FAQ_INDEX.get(normalizeQuestion(message))?.answer() ?? null;
}

// ---- Response cache ----

export function responseCacheKey(model: string, system: string, message: string) {
    const h = createHash('sha256').update(model).update('\0').update(system).update('\0').update(normalizeQuestion(message));
    return `chat:${h.digest('hex')}`;
}

export async function getCachedResponse(key: string): Promise<string | null> {
    try {
        const v = await getCache().get(key);
        return typeof v === 'string' && v ? v : null;
    } catch (err) {
        console.warn('Chat cache: read failed', err);
        return null;
    }
}

export async function setCachedResponse(key: string, text: string) {
    try {
        await getCache().set(key, text, { ttl: CACHE_TTL_SECONDS, tags: [CACHE_TAG], name: 'chat-response' });
    } catch (err) {
        console.warn('Chat cache: write failed', err);
    }
}
