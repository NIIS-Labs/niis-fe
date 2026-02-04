export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  content: string[]; // Đổi thành mảng string để dễ render nhiều đoạn văn
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "building-digital-garden",
    title: "Building my Portfolio with Next.js and Shadcn UI",
    excerpt: "How I built this minimalist portfolio using the latest Next.js 15 features and Tailwind CSS.",
    date: "2026-02-01",
    readTime: "3 min read",
    content: [
      "When I started building this portfolio, I wanted something that reflects my personality: Minimalist, Fast, and Functional. That's why I chose the Next.js App Router combined with Shadcn UI.",
      "One of the biggest challenges was handling the new async parameters in Next.js 15. It required a shift in mental model from the old page directory structure. However, the performance benefits are undeniable.",
      "For the design, I stuck to a strict 'Zinc' color palette. I believe that dark mode isn't just about inverting colors; it's about creating a comfortable reading environment for developers who work late at night.",
      "I'm planning to open-source this project soon so other students can use it as a starting point for their own digital gardens."
    ],
  },
  {
    slug: "why-split-keyboards",
    title: "Why I switched to Split Keyboards (Corne & Totem)",
    excerpt: "My journey into ergonomic mechanical keyboards and why you should consider them.",
    date: "2026-01-28",
    readTime: "5 min read",
    content: [
      "As a Computer Science student, I spend 8-10 hours a day typing. Last year, I started feeling wrist pain, which led me down the rabbit hole of custom ergonomic keyboards.",
      "I started with the Corne (CRKBD), a 40% split keyboard. The columnar stagger layout felt alien at first, but after two weeks of practice, I could never go back to a standard row-staggered board.",
      "Recently, I've been experimenting with the Totem. It offers a slightly different thumb cluster placement that feels more natural for my hand size. Configuring ZMK firmware to customize layers has been a fun learning experience in itself.",
      "If you are interested in building one, I recommend sourcing parts for a hand-wired build first to understand the matrix. It's cheaper and teaches you a lot about electronics."
    ],
  },
  {
    slug: "arch-linux-workflow",
    title: "My Arch Linux + BSPWM Workflow",
    excerpt: "A deep dive into my dotfiles, window manager configuration, and terminal setup.",
    date: "2026-01-15",
    readTime: "7 min read",
    content: [
      "\"I use Arch, btw\" is a meme, but for me, it's about control. I prefer building my system from the ground up rather than spending time removing bloatware from other distros.",
      "My window manager of choice is BSPWM. Unlike i3, it represents windows as the leaves of a full binary tree. This automatic tiling logic saves me countless keystrokes when managing multiple terminals.",
      "For my development environment, I use Neovim with LazyVim as a base. I've customized it heavily for TypeScript and Rust development. You can check out my full configuration in the 'Dotfiles' list on my GitHub profile.",
      "Efficiency isn't just about speed; it's about reducing cognitive load. Having a system that behaves exactly how you expect it to allows you to focus entirely on the code."
    ],
  },
];

export function getPostBySlug(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}