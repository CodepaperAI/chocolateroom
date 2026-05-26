import { NextResponse } from "next/server";
import { getBlogSummaries } from "@/lib/uplift";

export async function GET() {
  const result = await getBlogSummaries();

  return NextResponse.json({
    success: true,
    data: result
  });
}
