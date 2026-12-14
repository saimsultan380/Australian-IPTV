import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "best-iptv-australia";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function BestIptvAustraliaPage() {
  return <BlogPostPage slug={SLUG} />;
}
