/**
 * One-tap questions shown in the chat. Shared by the client and the server: each one is the
 * canonical question of an FAQ in chat-cache.ts, so tapping it is answered instantly, for free.
 */
export const CHAT_SUGGESTIONS = {
    now: 'What are you working on right now?',
    experience: 'Walk me through your experience',
    projects: 'What projects have you built?',
    stack: 'What is your tech stack?',
    contact: 'How can I hire or contact you?',
} as const;
