import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "australia-iptv-on-iphone";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function AustraliaIptvOnIphonePage() {
  return <BlogPostPage slug={SLUG} />;
}
