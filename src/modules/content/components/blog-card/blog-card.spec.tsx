// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { blogPosts } from "@/modules/content/lib/blog-posts";

import { BlogCard } from "./blog-card";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element -- next/image is mocked in this unit test
    <img src={src} alt={alt} />
  ),
}));
afterEach(cleanup);

describe("BlogCard", () => {
  it("renders real cBlog article metadata and dofollow external link", () => {
    const post = blogPosts[0];
    render(<BlogCard post={post} />);

    const heading = screen.getByRole("heading", { name: post.title });
    expect(heading).toBeTruthy();
    expect(screen.getByText(post.tags.join(" · "))).toBeTruthy();
    expect(screen.getByText(post.publishedAt)).toBeTruthy();
    expect(screen.getByRole("img", { name: post.imageAlt })).toBeTruthy();

    const readLink = screen.getByRole("link", { name: /Read on Color 手记/i });
    expect(readLink.getAttribute("href")).toBe(post.href);
    expect(readLink.getAttribute("rel")).toBe("noopener");
    expect(readLink.getAttribute("rel")).not.toContain("nofollow");
  });

  it("supports custom source labels without breaking link semantics", () => {
    const post = { ...blogPosts[0], sourceLabel: "Personal Notes" };
    render(<BlogCard post={post} />);
    const readLink = screen.getByRole("link", { name: /Read on Personal Notes/i });
    expect(readLink.getAttribute("href")).toBe(post.href);
  });
});
