import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { Header } from "@/components/shared/Header";
import { serverFetch } from "@/lib/serverApi";
import type { Post } from "@/types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/blog/CodeBlock";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getReadTime(content: string) {
  const words = content.trim().split(/\s+/).length;
  const time = Math.ceil(words / 200);
  return `${time} min read`;
}

export async function generateStaticParams() {
  try {
    const posts = await serverFetch<Post[]>("/posts");
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;

  let post: Post;
  try {
    post = await serverFetch<Post>(`/posts/slug/${slug}`);
  } catch (error) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col">
      <Header />

      <div className="container mx-auto px-4 py-12 max-w-3xl flex-1 mt-14">
        <div className="mb-8">
          <Link href="/blog">
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-2 text-muted-foreground hover:text-foreground transition-all">
              <ArrowLeft className="w-4 h-4" /> Back to blog
            </Button>
          </Link>
        </div>

        <article className="bg-card rounded-2xl border border-border p-8 md:p-12 shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700">
          <header className="mb-10 border-b border-border pb-8">
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
              <span className="flex items-center gap-2 bg-muted border border-border text-foreground px-3 py-1 rounded-full font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {post.created_at
                  ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : ""}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {getReadTime(post.content_markdown)}
              </span>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {post.author_name || post.author_id.slice(0, 8)}
              </span>
            </div>

            <h1 className="scroll-m-20 text-3xl md:text-5xl font-extrabold text-foreground leading-tight mb-6 tracking-tight">
              {post.title}
            </h1>

            {post.cover_image_url && (
              <div className="mb-8 w-full h-64 md:h-96 rounded-xl overflow-hidden border border-border bg-muted">
                <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
          </header>

          <div className="text-foreground">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Quy chuẩn Headings của shadcn/ui
                h1: ({ children }) => (
                  <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl mt-10 mb-4 pb-2 border-b border-border">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="scroll-m-20 border-b border-border pb-2 text-3xl font-semibold tracking-tight first:mt-0 mt-8 mb-4">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="scroll-m-20 text-2xl font-semibold tracking-tight mt-6 mb-3">
                    {children}
                  </h3>
                ),
                h4: ({ children }) => (
                  <h4 className="scroll-m-20 text-xl font-semibold tracking-tight mt-4 mb-2">
                    {children}
                  </h4>
                ),

                // Quy chuẩn Văn bản & Danh sách của shadcn/ui
                p: ({ children }) => (
                  <p className="leading-7 [&:not(:first-child)]:mt-4 text-foreground/90">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="my-6 ml-6 list-disc [&>li]:mt-2 text-foreground/90">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="my-6 ml-6 list-decimal [&>li]:mt-2 text-foreground/90">
                    {children}
                  </ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="mt-6 border-l-2 border-primary pl-6 italic text-muted-foreground">
                    {children}
                  </blockquote>
                ),

                // Xử lý Code Block & Inline Code theo theme shadcn/ui
                code(props) {
                  const { children, className, node, ...rest } = props;
                  const match = /language-(\w+)/.exec(className || "");
                  const codeString = String(children).replace(/\n$/, "");

                  if (match) {
                    return (
                      <CodeBlock
                        language={match[1]}
                        value={codeString}
                      />
                    );
                  }

                  // Inline code theo chuẩn shadcn/ui
                  return (
                    <code
                      {...rest}
                      className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold text-foreground border border-border/50"
                    >
                      {children}
                    </code>
                  );
                },
              }}
            >
              {post.content_markdown}
            </ReactMarkdown>

            <div className="mt-12 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground italic">
                Thanks for reading! Check out the source code on my Github.
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}