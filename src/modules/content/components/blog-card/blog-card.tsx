import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import type { BlogPost } from "@/modules/content/lib/blog-posts";

export function BlogCard({ post }: { post: BlogPost }) {
  const sourceLabel = post.sourceLabel ?? "Color 手记";
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border/60 bg-secondary/50 transition-colors hover:border-border">
      <a
        href={post.href}
        target="_blank"
        rel="noopener"
        className="relative block aspect-[3/2] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Read ${post.title} on ${sourceLabel}`}
      >
        <picture>
          <source media="(max-width: 1023px)" srcSet={post.imageMobile} />
          <Image
            src={post.image}
            alt={post.imageAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </picture>
      </a>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
          {post.tags.join(" · ")}
        </p>
        <h2 className="mt-3 whitespace-pre-wrap text-2xl leading-snug text-foreground">
          <a
            href={post.href}
            target="_blank"
            rel="noopener"
            className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {post.title}
          </a>
        </h2>
        <p className="mt-4 max-w-prose whitespace-pre-wrap leading-7 text-muted-foreground">
          {post.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-sm">
          <time dateTime={post.publishedDateIso} className="text-muted-foreground">
            {post.publishedAt}
          </time>
          <a
            href={post.href}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Read on {sourceLabel}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
