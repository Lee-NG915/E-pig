// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteFooter } from "./site-footer";

vi.mock("next/navigation", () => ({ usePathname: () => "/sg/products/chair" }));
afterEach(cleanup);

describe("SiteFooter", () => {
  it("渲染品牌、链接分组、对比入口与个人全平台外链，并承载 about 锚点", () => {
    const { container } = render(<SiteFooter />);

    expect(screen.getByRole("contentinfo")).toBeTruthy();
    for (const title of ["Shop", "Help", "About"]) {
      expect(screen.getByText(title)).toBeTruthy();
    }
    expect(screen.getByText(/© 2026 E-pig/)).toBeTruthy();
    expect(container.querySelector("#about")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("/sg/help/privacy");
    expect(screen.getByRole("link", { name: "Compare" }).getAttribute("href")).toBe("/sg/compare");

    for (const [name, href] of [
      ["Color 手记", "https://lee-ng915.github.io/cBlog/"],
      ["GitHub", "https://github.com/Lee-NG915"],
      ["小红书", "https://xhslink.cn/o/AsugcfKUtfw"],
      ["抖音", "https://v.douyin.com/L7FuIx5n0Kw/"],
      ["Storybook", "https://6aaa5dc4ac6ac788331d9f01-xmjdptqoqe.chromatic.com/"],
    ]) {
      const extLink = screen.getByRole("link", { name });
      expect(extLink.getAttribute("href")).toBe(href);
      expect(extLink.getAttribute("rel")).toBe("me noopener");
    }
    expect(container.querySelector('a[href="#"]')).toBeNull();
  });
});
