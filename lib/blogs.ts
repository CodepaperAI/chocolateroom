export type BlogFreshness = {
  lastUpdatedAt?: string;
  ageDays?: number;
  needsRefresh?: boolean;
  freshnessThresholdDays?: number;
};

export type BlogMeta = {
  seoTitle?: string;
  seoDescription?: string;
  focusKeyword?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogType?: string;
  ogUrl?: string;
  ogSiteName?: string;
  ogLocale?: string;
  articleAuthor?: string;
  articleSection?: string;
  articleTags?: string[];
};

export type Blog = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  status?: "PUBLISH" | "DRAFT" | string;
  publishDate?: string;
  publishTime?: string;
  featuredImage?: string;
  categories?: string[];
  tags?: string[];
  seoScore?: number;
  createdAt?: string;
  updatedAt?: string;
  authorName?: string | null;
  authorUrl?: string | null;
  freshness?: BlogFreshness;
  meta?: BlogMeta;
  customFields?: {
    readingTime?: string;
    rating?: number;
    [key: string]: unknown;
  };
};

export type BlogListResult = {
  blogs: Blog[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  source: "uplift" | "fallback";
};

export const fallbackBlogs: Blog[] = [
  {
    title: "Coffee Shop Pastries: See Which Shops Feel Best in 2026",
    slug: "coffee-shops-with-pastries-etobicoke",
    excerpt: "Your local guide to coffee shops with pastries in Etobicoke, including pairings, freshness checks, and planning tips.",
    publishDate: "2026-05-25",
    featuredImage: "https://res.cloudinary.com/dmboo1nu1/image/upload/v1779675043/ai-images/mkthdv8qdiytg1kflcf5.png",
    categories: ["Dessert Cafe", "Coffee & Pastries"],
    tags: ["coffee shops with pastries", "dessert cafe", "Etobicoke"],
    seoScore: 100,
    authorName: "The Chocolate Room",
    customFields: { readingTime: "15 min read" }
  },
  {
    title: "Chocolate Christmas Desserts: Sweet Joy Made Easy 2026",
    slug: "chocolate-christmas-desserts",
    excerpt: "Plan chocolate Christmas desserts with showstoppers, shareables, pairings, timelines, and Etobicoke pickup tips.",
    publishDate: "2026-05-24",
    featuredImage: "https://res.cloudinary.com/dmboo1nu1/image/upload/v1779588371/ai-images/um6oztudemn8yjxuswcd.png",
    categories: ["Desserts", "Holiday Desserts"],
    tags: ["chocolate christmas desserts", "dessert cafe", "hot chocolate"],
    seoScore: 100,
    authorName: "The Chocolate Room",
    customFields: { readingTime: "16 min read" }
  },
  {
    title: "Coffee Franchise Canada: Top Picks to Grow Fast in 2026",
    slug: "coffee-franchise-canada",
    excerpt: "A practical guide to coffee franchise models, best practices, tools, and local insights from Etobicoke.",
    publishDate: "2026-05-23",
    featuredImage: "https://res.cloudinary.com/dmboo1nu1/image/upload/v1779501990/ai-images/fnxbfxlo6elisb5nqbmg.png",
    categories: ["Franchising", "Coffee & Dessert"],
    tags: ["coffee franchise canada", "dessert cafe", "Etobicoke"],
    seoScore: 100,
    authorName: "The Chocolate Room",
    customFields: { readingTime: "16 min read" }
  },
  {
    title: "Dessert Cafe Guide: Find the Best Menu Picks in 2026",
    slug: "dessert-cafe-guide",
    excerpt: "Chocolate-forward picks, smart ordering, and Etobicoke and Toronto tips from The Chocolate Room Canada.",
    publishDate: "2026-05-22",
    featuredImage: "https://res.cloudinary.com/dmboo1nu1/image/upload/v1779415659/ai-images/wxjcwh7dhtdutk4lelzg.png",
    categories: ["Desserts", "Chocolate"],
    tags: ["dessert cafe", "chocolate cafe", "hot chocolate", "chocizza"],
    seoScore: 100,
    authorName: "Vatsal Patel",
    customFields: { readingTime: "17 min read" }
  },
  {
    title: "Chocolate Cafe: Find Sweet Treats and Cozy Vibes in 2026",
    slug: "the-chocolate-cafe-etobicoke-guide",
    excerpt: "Explore the chocolate cafe at The Chocolate Room in Etobicoke, from signature desserts to hot chocolate.",
    publishDate: "2026-05-21",
    featuredImage: "https://res.cloudinary.com/dmboo1nu1/image/upload/v1779329227/ai-images/r0x1lgpb43pg4agfeoux.png",
    categories: ["Desserts", "Cafes"],
    tags: ["the chocolate cafe", "dessert cafe", "Etobicoke", "chocolate fondue"],
    seoScore: 100,
    authorName: "The Chocolate Room",
    customFields: { readingTime: "16 min read" }
  },
  {
    title: "Takeaway Order Etobicoke: Quick, Sweet, Convenient",
    slug: "takeaway-order-etobicoke-chocolate-cafe",
    excerpt: "Order chocolate desserts to-go in Etobicoke fast, freshly made, safely packed, and ready when you are.",
    publishDate: "2026-05-20",
    featuredImage: "",
    categories: ["Food & Drink", "Local SEO"],
    tags: ["takeaway", "Etobicoke", "dessert cafe", "pickup"],
    seoScore: 75,
    authorName: "The Chocolate Room",
    customFields: { readingTime: "4 min read" }
  }
];

export function normalizeBlog(blog: Blog): Blog {
  return {
    ...blog,
    excerpt: stripHtml(blog.excerpt || "").trim(),
    categories: Array.isArray(blog.categories) ? blog.categories.filter(Boolean) : [],
    tags: Array.isArray(blog.tags) ? blog.tags.filter(Boolean) : [],
    authorName: blog.authorName || "The Chocolate Room",
    customFields: blog.customFields || {}
  };
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}
