import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders post markdown with the site's type styles (no raw HTML is allowed through). */
export default function Markdown({ children }: { children: string }) {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h1: (p) => <h2 className="mt-12 mb-4 text-3xl font-extrabold tracking-tight text-ink" {...p} />,
                h2: (p) => <h2 className="mt-12 mb-4 text-3xl font-extrabold tracking-tight text-ink" {...p} />,
                h3: (p) => <h3 className="mt-10 mb-3 text-2xl font-bold tracking-tight text-ink" {...p} />,
                p: (p) => <p className="my-5 leading-[1.75] text-ink/90" {...p} />,
                a: (p) => (
                    <a className="font-medium text-violet underline underline-offset-4" target="_blank" rel="noopener noreferrer" {...p} />
                ),
                ul: (p) => <ul className="my-5 list-disc space-y-2 pl-6 marker:text-violet" {...p} />,
                ol: (p) => <ol className="my-5 list-decimal space-y-2 pl-6 marker:text-violet" {...p} />,
                li: (p) => <li className="leading-[1.7] text-ink/90" {...p} />,
                blockquote: (p) => (
                    <blockquote className="my-6 rounded-r-2xl border-l-4 border-volt bg-surface-2 px-5 py-3 text-ink/80" {...p} />
                ),
                code: ({ className, children, ...rest }) =>
                    className ? (
                        <code className={`${className} block`} {...rest}>
                            {children}
                        </code>
                    ) : (
                        <code className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.9em] text-violet" {...rest}>
                            {children}
                        </code>
                    ),
                pre: (p) => (
                    <pre className="my-6 overflow-x-auto rounded-2xl bg-graphite p-5 text-sm leading-relaxed text-[#e9e6ff]" {...p} />
                ),
                img: ({ alt, ...p }) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={alt ?? ""} className="my-6 w-full rounded-2xl" loading="lazy" {...p} />
                ),
                hr: () => <hr className="my-10 border-dashed border-line" />,
                table: (p) => (
                    <div className="my-6 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm" {...p} />
                    </div>
                ),
                th: (p) => <th className="border-b-2 border-line px-3 py-2 font-semibold text-ink" {...p} />,
                td: (p) => <td className="border-b border-line px-3 py-2 text-ink/85" {...p} />,
            }}
        >
            {children}
        </ReactMarkdown>
    );
}
