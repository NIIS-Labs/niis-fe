"use client";

import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/blog/CodeBlock";
import { cn } from "@/lib/utils";

const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i;

function safeUrlTransform(url: string, key: string): string {
  if (key === "src" && SAFE_DATA_IMAGE_RE.test(url)) {
    return url;
  }
  return defaultUrlTransform(url);
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  className,
}: MarkdownRendererProps) {
  return (
    <div className={cn("text-foreground", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={safeUrlTransform}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-8 mb-4 border-b border-border/70 pb-2 text-3xl font-bold tracking-tight first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-7 mb-3 border-b border-border/60 pb-2 text-2xl font-semibold tracking-tight first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 mb-2.5 text-xl font-semibold tracking-tight first:mt-0">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-5 mb-2 text-lg font-semibold tracking-tight first:mt-0">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="leading-7 text-foreground/90 [&:not(:first-child)]:mt-4">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-4 ml-6 list-disc space-y-1.5 text-foreground/90">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-4 ml-6 list-decimal space-y-1.5 text-foreground/90">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-7">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 border-l-2 border-primary/70 pl-4 italic text-muted-foreground">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-border/70" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground underline decoration-muted-foreground/60 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
            >
              {children}
            </a>
          ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt || ""}
              loading="lazy"
              className="my-6 max-h-[480px] w-full rounded-xl border border-border/70 bg-muted object-cover"
            />
          ),
          table: ({ children }) => (
            <div className="my-6 w-full overflow-x-auto rounded-lg border border-border/70">
              <table className="w-full border-collapse text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-border bg-muted/50">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2.5 text-left font-semibold text-foreground">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-t border-border/50 px-4 py-2.5 text-foreground/90">
              {children}
            </td>
          ),
          code(props) {
            const { children, className: codeClassName, ...rest } = props;
            const match = /language-(\w+)/.exec(codeClassName || "");
            const codeString = String(children).replace(/\n$/, "");

            if (match || codeString.includes("\n")) {
              return (
                <CodeBlock
                  language={match ? match[1] : "text"}
                  value={codeString}
                />
              );
            }

            return (
              <code
                {...rest}
                className="relative rounded-md border border-border/50 bg-muted px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-foreground"
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
