import { Blog, BlogListResult, fallbackBlogs, normalizeBlog } from "@/lib/blogs";

const UPLIFT_API_BASE = "https://api.upliftai.co/api/public/v1";

type UpliftListResponse = {
  success: boolean;
  data?: {
    blogs?: Blog[];
    pagination?: BlogListResult["pagination"];
  };
  error?: string;
};

type UpliftDetailResponse = {
  success: boolean;
  data?: {
    blog?: Blog;
  };
  error?: string;
};

function token() {
  return process.env.UPLIFT_API_TOKEN;
}

function authHeaders() {
  const apiToken = token();
  return apiToken
    ? {
        Authorization: `Bearer ${apiToken}`,
        Accept: "application/json"
      }
    : undefined;
}

export async function getBlogSummaries(): Promise<BlogListResult> {
  const headers = authHeaders();

  if (!headers) {
    return {
      blogs: fallbackBlogs.map(normalizeBlog),
      source: "fallback"
    };
  }

  try {
    const url = new URL(`${UPLIFT_API_BASE}/blogs`);
    url.searchParams.set("status", "PUBLISH");
    url.searchParams.set("limit", "100");

    const response = await fetch(url, {
      headers,
      next: { revalidate: 300 }
    });

    if (!response.ok) throw new Error(`Uplift list failed with ${response.status}`);

    const payload = (await response.json()) as UpliftListResponse;
    const blogs = payload.data?.blogs?.map(normalizeBlog) || [];

    return {
      blogs: blogs.length ? blogs : fallbackBlogs.map(normalizeBlog),
      pagination: payload.data?.pagination,
      source: blogs.length ? "uplift" : "fallback"
    };
  } catch {
    return {
      blogs: fallbackBlogs.map(normalizeBlog),
      source: "fallback"
    };
  }
}

export async function getBlogBySlug(slug: string): Promise<Blog | null> {
  const headers = authHeaders();

  if (!headers) {
    return fallbackBlogs.find((blog) => blog.slug === slug) || null;
  }

  try {
    const response = await fetch(`${UPLIFT_API_BASE}/blog/${encodeURIComponent(slug)}`, {
      headers,
      cache: "no-store"
    });

    if (!response.ok) throw new Error(`Uplift detail failed with ${response.status}`);

    const payload = (await response.json()) as UpliftDetailResponse;
    return payload.data?.blog ? normalizeBlog(payload.data.blog) : null;
  } catch {
    return fallbackBlogs.find((blog) => blog.slug === slug) || null;
  }
}
