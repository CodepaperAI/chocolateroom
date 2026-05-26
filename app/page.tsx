import { BlogLanding } from "@/components/blog-landing";
import { getBlogSummaries } from "@/lib/uplift";

export const revalidate = 300;

export default async function Home() {
  const { blogs, source } = await getBlogSummaries();

  return <BlogLanding initialBlogs={blogs} source={source} />;
}
