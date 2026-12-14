import type { Metadata } from "next";
import { BlogPostPage, buildBlogPostMetadata } from "@/components/blog/blog-post-page";

const SLUG = "free-popular-iptv-playlist";

export function generateMetadata(): Metadata {
  return buildBlogPostMetadata(SLUG);
}

export default function FreePopularIptvPlaylistPage() {
  return <BlogPostPage slug={SLUG} />;
}
