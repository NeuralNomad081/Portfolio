import { ogCard, ogSize } from "@/lib/og";

export const alt = "Shashwat Pandey, AI engineer for LLM agents, RAG and production AI";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
    return ogCard({
        eyebrow: "Shashwat Pandey · AI Engineer",
        title: "LLM agents, RAG and AI systems, taken to production.",
        footer: "AI engineering services · Claude · AWS · LangGraph",
    });
}
