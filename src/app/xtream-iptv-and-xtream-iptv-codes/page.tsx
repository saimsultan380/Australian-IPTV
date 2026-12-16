import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "xtream-iptv-and-xtream-iptv-codes";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function XtreamIptvPage() {
  return <BlogPostPage slug={SLUG} />;
}
