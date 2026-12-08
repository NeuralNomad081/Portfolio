"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Loader2, User, Bot } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
    role: "user" | "assistant";
    content: string;
}

const Typewriter = ({ content }: { content: string }) => {
    const [displayedContent, setDisplayedContent] = useState("");
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (currentIndex < content.length) {
            const timeout = setTimeout(() => {
                setDisplayedContent((prev) => prev + content[currentIndex]);
                setCurrentIndex((prev) => prev + 1);
            }, 10);
            return () => clearTimeout(timeout);
        }
    }, [currentIndex, content]);

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                a: ({ node, ...props }) => <a {...props} className="text-violet underline" target="_blank" rel="noopener noreferrer" />,
                ul: ({ node, ...props }) => <ul {...props} className="list-disc list-outside ml-4 mt-1 space-y-1" />,
                li: ({ node, ...props }) => <li {...props} className="mb-1" />,
                p: ({ node, ...props }) => <p {...props} className="mb-2 last:mb-0" />
            }}
        >
            {displayedContent}
        </ReactMarkdown>
    );
};

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", content: "Hi! I can answer questions about my experience and resume. Ask me anything!" },
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        // Prior turns (minus the canned greeting) so follow-up questions have context.
        const history = messages.slice(1);
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: userMessage, history }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: data.response },
                ]);
            } else {
                // 429s carry a friendly, specific message from the server.
                const content =
                    response.status === 429 && typeof data.error === "string"
                        ? data.error
                        : "Sorry, something went wrong. Please try again.";
                setMessages((prev) => [...prev, { role: "assistant", content }]);
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: "Sorry, I couldn't reach the server. Please check your connection." },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsOpen(true)}
                        className="press fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-2xl bg-graphite text-volt"
                        aria-label="Open Chat"
                    >
                        <MessageCircle size={28} />
                    </motion.button>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.9 }}
                        className="fixed bottom-6 right-6 w-[calc(100vw-3rem)] max-w-96 h-[min(520px,75svh)] bg-surface border border-line rounded-3xl shadow-[0_30px_60px_-20px_rgb(var(--shadow-rgb)/0.55)] z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 bg-graphite flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-volt rounded-xl">
                                    <Bot size={20} className="text-[#1b1442]" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-lg">Shashwat’s AI Twin</h3>
                                    <p className="text-sm text-white/60">Ask about my work and experience</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
                                aria-label="Close Chat"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg, index) => (
                                <div
                                    key={index}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === "user"
                                            ? "bg-violet text-violet-ink rounded-br-md"
                                            : "bg-surface-2 text-ink rounded-bl-md"
                                            }`}
                                    >
                                        <div className="max-w-none break-words leading-relaxed text-[15px]">
                                            {msg.role === "assistant" && index === messages.length - 1 && isLoading === false ? (
                                                <Typewriter content={msg.content} />
                                            ) : (
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    components={{
                                                        a: ({ node, ...props }) => <a {...props} className="text-violet underline" target="_blank" rel="noopener noreferrer" />,
                                                        ul: ({ node, ...props }) => <ul {...props} className="list-disc list-outside ml-4 mt-1 space-y-1" />,
                                                        li: ({ node, ...props }) => <li {...props} className="mb-1" />,
                                                        p: ({ node, ...props }) => <p {...props} className="mb-2 last:mb-0" />
                                                    }}
                                                >
                                                    {msg.content}
                                                </ReactMarkdown>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-surface-2 p-3 rounded-2xl rounded-bl-md">
                                        <Loader2 size={16} className="animate-spin text-muted" />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSubmit} className="p-3 border-t border-line bg-surface">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask about my experience..."
                                    className="flex-1 bg-surface-2 border border-line rounded-full px-4 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-violet/50 placeholder:text-muted"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading}
                                    className="p-2 bg-violet text-violet-ink rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    aria-label="Send message"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
