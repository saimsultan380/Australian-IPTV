import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "iptv-sydney";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function IptvSydneyPage() {
  return <BlogPostPage slug={SLUG} />;
}
