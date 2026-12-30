export type Experience = {
    /** Key for the background illustration in ExperienceArt. */
    art: string;
    company: string;
    role: string;
    client?: string;
    date: string;
    location: string;
    description: string[];
};

export const experiences: Experience[] = [
    {
        art: "bp",
        company: "Biltzen Tech Solutions",
        role: "AI Engineer",
        client: "British Petroleum",
        date: "Jun 2026 - Present",
        location: "Bengaluru / Hybrid",
        description: [
            "Architected and deployed enterprise AI solutions for BP's US and EU logistics, using Anthropic Claude and AWS to ingest multi-source logistics telemetry and streamline critical shipment routing. 🛢️",
            "Engineered automated root cause analysis (RCA) and resolution pipelines with ML models that diagnose supply anomalies, cutting investigation time by 90-95% across transatlantic engineering teams. 🔍",
            "Optimized fleet dispatch and issue-resolution workflows, removing hundreds of manual triage hours per quarter and driving multi-region operational cost reductions. 🚚",
        ],
    },
    {
        art: "nexgrow",
        company: "Nexgrow Digital",
        role: "AI Product Engineer",
        date: "Jan 2026 - Jun 2026",
        location: "Noida, UP",
        description: [
            "Engineered multimodal WhatsApp agents on a microservices architecture, holding 99.9% uptime while answering farmers' questions from voice notes and photos. 🌾",
            "Designed a distributed social media analytics platform for a government client; deep sentiment analysis now automates 80% of the research behind a 50,000-user dashboard. 📊",
            "Architected an automated GenAI content pipeline with n8n and MLOps workflows that grew organic reach to 100,000+ views in 90 days. 🚀",
        ],
    },
    {
        art: "rag",
        company: "Biltzen Tech Solutions",
        role: "Data Scientist (Contract)",
        date: "Jul 2025 - Dec 2025",
        location: "Bengaluru, India",
        description: [
            "Led a production-grade RAG system on Azure; tuned vector retrieval to cut inference latency by 15% and lift answer precision by 25%. 🔎",
            "Built data cleaning pipelines that made data 60% more reliable for the executive PowerBI analytics behind system design decisions. ✨",
        ],
    },
    {
        art: "redpanda",
        company: "Red Panda Games",
        role: "AI/ML Backend Engineer (Internship)",
        date: "May 2025 - Jul 2025",
        location: "Remote",
        description: [
            "Orchestrated model serving for 3D generation (Hunyuan 2.1) on AWS EC2, with Redis and Celery running async tasks; processing efficiency up 40%. 🦖",
            "Managed storage for 10,000+ asset tasks a week on AWS S3 and MongoDB, built to scale horizontally with low-latency access. 📦",
        ],
    },
    {
        art: "streamly",
        company: "Streamly",
        role: "AI Development Associate (Internship)",
        date: "Apr 2025 - Jun 2025",
        location: "Delhi, India",
        description: [
            "Improved NLU accuracy by 40% by designing multi-agent LLM architectures inside a FastAPI microservices framework. 🧠",
            "Integrated ShowUI for desktop automation, cutting manual operational work by 60% for enterprise clients. 🖱️",
        ],
    },
];

export type Project = {
    title: string;
    /** Short label for finished products, shown above the title. */
    kind?: string;
    tech: string[];
    stat: string;
    statLabel: string;
    description: string;
    /** Left out when the source is private. */
    github?: string;
    live?: string;
    /** Slug of the blog post about the project. */
    post?: string;
};

export const projects: Project[] = [
    {
        title: "Wayfare",
        kind: "SaaS app for trip planning",
        tech: ["Next.js", "Gemini", "AI SDK", "Neon Postgres", "Razorpay", "PWA"],
        stat: "1 app",
        statLabel: "to plan & split trips",
        description:
            "A trip planning SaaS for solo travellers and groups. It suggests stays, sights and food that fit your dates, budget and interests, turns the places you save into a day-by-day plan, and splits shared expenses in any currency. Planning and splitting are free; AI suggestions run on credits.",
        live: "https://trip.shashwatai.me",
        post: "wayfare-ai-trip-planner",
    },
    {
        title: "Food Logger",
        tech: ["Groq vision", "Supabase", "Vercel Functions", "PWA", "JavaScript"],
        stat: "1 snap",
        statLabel: "to calories & macros",
        description:
            "A mobile-first, installable PWA: photograph a meal, tag it, and a vision model estimates calories and macros. Supabase handles Postgres, storage and magic-link auth with per-user RLS; a Vercel serverless function runs the AI analysis.",
        github: "https://github.com/NeuralNomad081/Food-Logger",
        live: "https://food.shashwatai.me",
    },
    {
        title: "Voice AI Receptionist",
        tech: ["LangGraph", "Gemini", "FastAPI", "pgvector", "Next.js"],
        stat: "<3s",
        statLabel: "per voice turn",
        description:
            "A stateful, voice-first agent orchestrated with LangGraph and Gemini. Function calling books calendar slots in real time, a Postgres + pgvector RAG layer answers questions, and async FastAPI streams replies over SSE.",
        github: "https://github.com/NeuralNomad081/Hospital-Voice-Receptionist",
    },
    {
        title: "Dialogue Generator (HorizonDawn)",
        tech: ["GPT-2", "FastAPI", "Python", "Full-stack"],
        stat: "124M",
        statLabel: "params fine-tuned",
        description:
            "GPT-2 fine-tuned on custom conversational dialogue datasets, served by a multi-module FastAPI service with low-latency inference and real-time generation.",
        github: "https://github.com/NeuralNomad081/HorizonDawn-Dialogue-Generator",
    },
    {
        title: "Interview-Path",
        tech: ["Gemini 2.0", "Whisper", "FastAPI", "React", "SQLAlchemy"],
        stat: "Live",
        statLabel: "mock interviews",
        description:
            "A multimodal AI mock-interview platform. Gemini 2.0 and Whisper evaluate technical answers and code in real time, paired with facial sentiment analysis for objective candidate scoring.",
        github: "https://github.com/NeuralNomad081/Interview-Path",
    },
    {
        title: "Credit Card Fraud Detection",
        tech: ["scikit-learn", "SMOTE", "pandas", "Python"],
        stat: "0.95",
        statLabel: "AUC-ROC",
        description:
            "A scalable ML security pipeline evaluated on 284k+ transactions. SMOTE and tuned ensemble classifiers lifted fraud recall by 15% at 99.9% precision.",
        github: "https://github.com/NeuralNomad081/Fraud-detection",
    },
];

export const skills = {
    "AI & LLM": [
        "Claude (Anthropic)", "AWS Bedrock", "OpenAI", "Gemini", "LangChain", "LangGraph", "AI agents",
        "Tool/function calling", "Model Context Protocol (MCP)", "RAG", "Prompt engineering", "Model evaluation",
        "Fine-tuning", "MLOps",
    ],
    "Cloud & DevOps": [
        "AWS (Bedrock, EC2, S3, GPU compute, CloudWatch)", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Vercel",
    ],
    Languages: ["Python (async I/O)", "SQL", "JavaScript", "TypeScript", "C++", "Bash"],
    Backend: ["FastAPI", "RESTful APIs", "Microservices architecture", "Async I/O", "SSE", "WebSockets", "Redis", "Celery"],
    "Data & Vector": ["pgvector", "FAISS", "Pinecone", "PostgreSQL", "MongoDB", "pandas", "PowerBI"],
    Frontend: ["React", "Next.js", "Tailwind CSS"],
};

/** Headline numbers shown in the scrolling stats bar (and given to the chatbot). */
export const highlights = [
    { label: "BP anomaly investigation time", value: "−90–95%", up: false },
    { label: "WhatsApp agent uptime", value: "99.9%", up: true },
    { label: "Research automated", value: "80%", up: true },
    { label: "Organic views in 90 days", value: "100k+", up: true },
    { label: "RAG inference latency", value: "−15%", up: false },
    { label: "RAG answer precision", value: "+25%", up: true },
    { label: "Data reliability", value: "+60%", up: true },
    { label: "3D pipeline efficiency", value: "+40%", up: true },
    { label: "Asset tasks per week", value: "10k+", up: true },
    { label: "NLU accuracy", value: "+40%", up: true },
    { label: "Manual overhead", value: "−60%", up: false },
    { label: "Voice agent turn", value: "<3s", up: false },
    { label: "Fraud recall", value: "+15%", up: true },
    { label: "LeetCode solved", value: "120+", up: true },
];

export const education = {
    school: "ABES Engineering College (AKTU)",
    degree: "B.Tech in Computer Engineering",
    date: "2022 - 2026",
    location: "Ghaziabad",
    cgpa: "7.69/10",
    coursework: "Distributed Systems, System Design, Data Structures & Algorithms",
};

export const leetcode = { solved: "120+", username: "shashwatp011", url: "https://leetcode.com/u/shashwatp011/" };

export const links = {
    website: "https://shashwatai.me",
    email: "shashwatp011@gmail.com",
    linkedin: "https://www.linkedin.com/in/shashwatpandey011",
    github: "https://github.com/NeuralNomad081",
};
