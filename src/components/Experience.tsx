"use client";
import { motion } from "framer-motion";
import { Calendar, Briefcase } from "lucide-react";
import { experiences, education, leetcode } from "@/lib/data";
import { experienceArt } from "./ExperienceArt";

export default function Experience() {
    return (
        <section id="experience" className="scroll-mt-24 px-5 py-28 md:px-10">
            <div className="mx-auto max-w-5xl">
                <h2 className="font-display text-5xl md:text-6xl font-extrabold tracking-[-0.04em] text-ink">
                    Where I&apos;ve worked
                </h2>
                <p className="mt-4 max-w-[46ch] text-lg text-muted">
                    From GPU serving pipelines and WhatsApp agents to root-cause analysis for BP’s US and EU logistics.
                </p>

                <ol className="relative mt-14 ml-3 space-y-10 border-l-2 border-dashed border-line md:ml-5">
                    {experiences.map((exp, index) => {
                        const Art = experienceArt[exp.art];
                        return (
                            <motion.li
                                key={exp.art}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-80px" }}
                                transition={{ duration: 0.5, delay: index * 0.05 }}
                                className="relative pl-8 md:pl-12"
                            >
                                <span className="absolute -left-[11px] top-8 h-5 w-5 rotate-45 rounded-md bg-volt ring-4 ring-bg" />

                                <div className="clay group relative overflow-hidden p-6 md:p-8">
                                    {Art && (
                                        <div
                                            aria-hidden
                                            className="pointer-events-none absolute -right-6 top-1/2 h-[120%] w-[55%] max-w-[420px] -translate-y-1/2 opacity-[0.12] transition-opacity duration-500 group-hover:opacity-25 [mask-image:linear-gradient(to_left,black_40%,transparent)]"
                                        >
                                            <Art />
                                        </div>
                                    )}
                                    <div className="relative z-10">
                                        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-start">
                                            <div>
                                                <h3 className="text-2xl font-bold tracking-tight text-ink">{exp.role}</h3>
                                                <p className="text-lg font-semibold text-violet">
                                                {exp.company}
                                                {exp.client && <span className="font-medium text-muted"> for {exp.client}</span>}
                                            </p>
                                            </div>
                                            <div className="flex flex-col gap-1 font-pixel text-xl leading-none text-muted md:items-end">
                                                <span className="flex items-center gap-1.5">
                                                    <Calendar size={14} />
                                                    {exp.date}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Briefcase size={14} />
                                                    {exp.location}
                                                </span>
                                            </div>
                                        </div>
                                        <ul className="space-y-2.5 text-ink/85">
                                            {exp.description.map((item, i) => (
                                                <li key={i} className="flex gap-3">
                                                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-violet" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </motion.li>
                        );
                    })}
                </ol>

                <div className="mt-14 grid gap-6 md:grid-cols-[1.6fr_1fr]">
                    <div className="clay p-6 md:p-8">
                        <h3 className="text-2xl font-bold tracking-tight text-ink">{education.degree}</h3>
                        <p className="text-lg font-semibold text-violet">{education.school}</p>
                        <p className="mt-1 font-pixel text-xl leading-none text-muted">
                            {education.date}&nbsp;&nbsp;{education.location}&nbsp;&nbsp;CGPA {education.cgpa}
                        </p>
                        <p className="mt-4 text-ink/85">Coursework in {education.coursework}.</p>
                    </div>
                    <a
                        href={leetcode.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="press flex flex-col justify-between rounded-[28px] bg-graphite p-6 md:p-8"
                    >
                        <p className="font-pixel text-6xl leading-none text-volt">{leetcode.solved}</p>
                        <p className="mt-4 text-white/80">LeetCode problems solved as {leetcode.username}</p>
                    </a>
                </div>
            </div>
        </section>
    );
}
