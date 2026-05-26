import { NextResponse } from "next/server";
import { getBlogBySlug } from "@/lib/uplift";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return NextResponse.json(
      {
        success: false,
        error: "Blog not found"
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      blog
    }
  });
}
