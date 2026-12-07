import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "iptv-box-australia";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function IptvBoxAustraliaPage() {
  return <BlogPostPage slug={SLUG} />;
}
