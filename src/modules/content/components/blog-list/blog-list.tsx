import { ArrowUpRight } from "lucide-react";

import { personalBlog, type BlogPost } from "@/modules/content/lib/blog-posts";

import { BlogCard } from "../blog-card/blog-card";

export function BlogList({ posts }: { posts: readonly BlogPost[] }) {
  return (
    <section className="bg-background py-12 sm:py-20" aria-labelledby="blog-list-title">
      <div className="mx-auto mb-12 flex max-w-6xl flex-col justify-between gap-6 px-6 sm:px-10 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            Engineering Journal · {personalBlog.name}
          </p>
          <h1 id="blog-list-title" className="mt-3 font-display text-4xl tracking-[-0.02em] sm:text-5xl">
            Blog
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Selected technical notes on Shopify &amp; Next.js storefront architecture, design
            systems, performance, and observability by {personalBlog.author}.
          </p>
        </div>
        <a
          href={personalBlog.url}
          target="_blank"
          rel="me noopener"
          className="inline-flex w-fit items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Visit {personalBlog.name}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center gap-20 px-6 sm:px-10">
        {posts.length ? (
          <div className="grid w-full max-w-full grid-cols-1 justify-center gap-y-[30px] lg:max-w-full lg:grid-cols-2 lg:gap-x-[30px] lg:gap-y-12">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <p className="py-20 text-sm text-muted-foreground">No posts yet.</p>
        )}
      </div>
    </section>
  );
}
