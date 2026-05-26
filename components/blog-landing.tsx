"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Search,
  ShoppingBag,
  Sun,
  X
} from "lucide-react";
import type { Blog } from "@/lib/blogs";

type BlogLandingProps = {
  initialBlogs: Blog[];
  source: "uplift" | "fallback";
};

type DetailResponse = {
  success: boolean;
  data?: {
    blog?: Blog;
  };
  error?: string;
};

const FALLBACK_IMAGE = "https://thechocolateroom.ca/wp-content/uploads/2024/11/chocolate-brownie-cakes-web.png";
const LOGO_URL = "https://thechocolateroom.ca/wp-content/uploads/2024/09/thechocolateroom-logo.png";

function readTime(blog: Blog) {
  return blog.customFields?.readingTime || "Fresh read";
}

function imageFor(blog: Blog) {
  return blog.featuredImage || FALLBACK_IMAGE;
}

function formatDate(value?: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function blogMeta(blog: Blog) {
  return [formatDate(blog.publishDate), readTime(blog), `${blog.seoScore || "--"} SEO`]
    .filter(Boolean)
    .join(" / ");
}

function sanitizeArticle(html = "") {
  const template = document.createElement("template");
  template.innerHTML = html;

  template.content
    .querySelectorAll("script, style, iframe, object, embed, form, input, button")
    .forEach((node) => node.remove());

  template.content.querySelectorAll("*").forEach((node) => {
    [...node.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value || "";
      const keep = ["href", "src", "alt", "title", "width", "height", "loading", "decoding", "id"].includes(name);

      if (name.startsWith("on") || !keep) node.removeAttribute(attr.name);
      if ((name === "href" || name === "src") && !/^(https?:|mailto:|tel:|#)/i.test(value)) {
        node.removeAttribute(attr.name);
      }
    });

    if (node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }

    if (node.tagName === "IMG") {
      node.setAttribute("loading", "lazy");
      node.setAttribute("decoding", "async");
    }
  });

  return template.innerHTML;
}

export function BlogLanding({ initialBlogs, source }: BlogLandingProps) {
  const [blogs] = useState(() => [...initialBlogs].sort((a, b) => new Date(b.publishDate || 0).getTime() - new Date(a.publishDate || 0).getTime()));
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"latest" | "short" | "score">("latest");
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [readerBlog, setReaderBlog] = useState<Blog | null>(null);
  const [readerContent, setReaderContent] = useState("");
  const [readerLoading, setReaderLoading] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(blogs.flatMap((blog) => blog.categories || [])))];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let nextBlogs = [...blogs];

    if (activeCategory !== "All") {
      nextBlogs = nextBlogs.filter((blog) => blog.categories?.includes(activeCategory));
    }

    if (normalizedQuery) {
      nextBlogs = nextBlogs.filter((blog) => {
        const haystack = [
          blog.title,
          blog.excerpt,
          blog.authorName || "The Chocolate Room",
          ...(blog.categories || []),
          ...(blog.tags || [])
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(normalizedQuery);
      });
    }

    if (sort === "short") {
      nextBlogs.sort((a, b) => parseInt(readTime(a), 10) - parseInt(readTime(b), 10));
    } else if (sort === "score") {
      nextBlogs.sort((a, b) => (b.seoScore || 0) - (a.seoScore || 0));
    } else {
      nextBlogs.sort((a, b) => new Date(b.publishDate || 0).getTime() - new Date(a.publishDate || 0).getTime());
    }

    return nextBlogs;
  }, [activeCategory, blogs, query, sort]);

  const featuredBlog = filteredBlogs[0];
  const cardBlogs = filteredBlogs.slice(1);

  useEffect(() => {
    const storedTheme = localStorage.getItem("tcr-theme");
    const isDark = storedTheme === "dark";

    document.documentElement.classList.toggle("dark", isDark);
    setDarkMode(isDark);
  }, []);

  useEffect(() => {
    const slug = decodeURIComponent(window.location.hash.replace("#post/", ""));
    if (window.location.hash.startsWith("#post/") && slug) {
      void openPost(slug, false);
    }
  }, []);

  useEffect(() => {
    if (!readerBlog || !dialogRef.current) return;
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, [readerBlog]);

  function toggleTheme() {
    const nextDarkMode = !darkMode;
    setDarkMode(nextDarkMode);
    document.documentElement.classList.toggle("dark", nextDarkMode);
    localStorage.setItem("tcr-theme", nextDarkMode ? "dark" : "light");
  }

  async function openPost(slug: string, pushHash = true) {
    const summary = blogs.find((blog) => blog.slug === slug) || null;

    setReaderBlog(summary);
    setReaderContent("");
    setReaderLoading(true);

    if (pushHash) {
      window.history.pushState(null, "", `#post/${encodeURIComponent(slug)}`);
    }

    try {
      const response = await fetch(`/api/blogs/${encodeURIComponent(slug)}`, {
        headers: {
          Accept: "application/json"
        }
      });
      const payload = (await response.json()) as DetailResponse;

      if (!response.ok || !payload.success || !payload.data?.blog) {
        throw new Error(payload.error || "Blog not found");
      }

      setReaderBlog(payload.data.blog);
      setReaderContent(payload.data.blog.content ? sanitizeArticle(payload.data.blog.content) : "");
    } catch {
      setReaderContent(summary?.excerpt ? `<p>${summary.excerpt}</p>` : "<p>This post could not be loaded right now.</p>");
    } finally {
      setReaderLoading(false);
    }
  }

  function closeReader() {
    dialogRef.current?.close();
    setReaderBlog(null);
    setReaderContent("");

    if (window.location.hash.startsWith("#post/")) {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    }
  }

  return (
    <>
      <a className="skip-link brand-focus" href="#blog-grid">
        Skip to blogs
      </a>

      <header className="site-header">
        <div className="nav-wrap">
          <a className="logo-link brand-focus" href="https://thechocolateroom.ca/" aria-label="The Chocolate Room home">
            <img src={LOGO_URL} alt="The Chocolate Room logo" />
            <span className="brand-name">The Chocolate Room</span>
          </a>

          <nav className="primary-nav" aria-label="Primary">
            <a className="brand-focus" href="https://thechocolateroom.ca/about-us/">
              About Us
            </a>
            <a className="brand-focus" href="https://thechocolateroom.ca/our-cafes/">
              Our Cafes
            </a>
            <a className="brand-focus" href="https://thechocolateroom.ca/menu/">
              Menu
            </a>
            <a className="brand-focus" href="https://thechocolateroom.ca/blog/">
              Blog
            </a>
            <a className="brand-focus" href="https://thechocolateroom.ca/contact-us/">
              Contact
            </a>
          </nav>

          <div className="nav-actions">
            <button className="icon-button theme-button brand-focus" type="button" aria-label="Toggle dark mode" onClick={toggleTheme}>
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a className="book-button brand-focus" href="https://thechocolateroom.ca/book-a-table/">
              Book a Table
            </a>
            <button
              className="menu-button brand-focus"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        <nav id="mobile-menu" className="mobile-menu" hidden={!menuOpen} aria-label="Mobile">
          <a className="brand-focus" href="https://thechocolateroom.ca/about-us/">
            About Us
          </a>
          <a className="brand-focus" href="https://thechocolateroom.ca/our-cafes/">
            Our Cafes
          </a>
          <a className="brand-focus" href="https://thechocolateroom.ca/menu/">
            Menu
          </a>
          <a className="brand-focus" href="https://thechocolateroom.ca/blog/">
            Blog
          </a>
          <a className="brand-focus" href="https://thechocolateroom.ca/contact-us/">
            Contact
          </a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-content">
              <p className="eyebrow">Etobicoke dessert cafe stories</p>
              <h1>The Chocolate Room Blog</h1>
              <p className="hero-copy">Fresh chocolate cafe guides, pastry pairings, local coffee reads, and takeaway tips from the team at 2652 Islington Ave.</p>
              <div className="hero-actions">
                <a className="solid-button brand-focus" href="#blog-grid">
                  <BookOpen size={17} />
                  Read the latest
                </a>
                <a className="ghost-button brand-focus" href="https://thechocolateroom.ca/we-do-deliveries/">
                  <ShoppingBag size={17} />
                  We do deliveries
                </a>
              </div>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{blogs.length}</strong>
                Published guides
              </div>
              <div className="hero-stat">
                <strong>{blogs[0]?.publishDate ? formatDate(blogs[0].publishDate).replace(",", "") : "Fresh"}</strong>
                Latest update
              </div>
              <div className="hero-stat">
                <strong>2652</strong>
                Islington Ave
              </div>
            </div>
          </div>
        </section>

        <section id="blog-grid" className="filter-band">
          <div className="section-inner filter-shell">
            <div className="filter-top">
              <div>
                <p className="section-kicker">Latest reads</p>
                <h2>Chocolate, coffee, pastries, and cafe life</h2>
              </div>
              <div className="controls">
                <label className="search-control">
                  <span className="sr-only">Search blogs</span>
                  <Search size={17} />
                  <input className="brand-focus" type="search" placeholder="Search blogs" value={query} onChange={(event) => setQuery(event.target.value)} />
                </label>
                <select className="brand-focus" value={sort} onChange={(event) => setSort(event.target.value as "latest" | "short" | "score")}>
                  <option value="latest">Latest</option>
                  <option value="short">Short reads</option>
                  <option value="score">SEO score</option>
                </select>
              </div>
            </div>

            <div className="category-list" aria-label="Blog category filters">
              {categories.map((category) => (
                <button
                  className={`category-button brand-focus${category === activeCategory ? " is-active" : ""}`}
                  type="button"
                  aria-pressed={category === activeCategory}
                  key={category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <p className="api-status" aria-live="polite">
              {source === "uplift" ? `${blogs.length} published posts loaded from Uplift.` : "Previewing saved posts. Add UPLIFT_API_TOKEN to load live Uplift content."}
            </p>
          </div>
        </section>

        <section className="section-inner blog-section">
          {featuredBlog ? <FeaturedPost blog={featuredBlog} onOpen={openPost} /> : null}

          <div className="cards-grid">
            {cardBlogs.map((blog) => (
              <BlogCard blog={blog} key={blog.slug} onOpen={openPost} />
            ))}
          </div>

          {!filteredBlogs.length ? (
            <div className="empty-state">
              <h3>No matching reads</h3>
              <p>Try another category or search term.</p>
            </div>
          ) : null}
        </section>

        <section className="visit-band">
          <div className="section-inner visit-grid">
            <div>
              <p className="section-kicker">Visit us</p>
              <h2>A cozy chocolate moment, right in Etobicoke.</h2>
              <p>Drop by for handcrafted chocolates, hot drinks, pastries, and the signature dessert cafe experience The Chocolate Room is known for.</p>
            </div>
            <div className="contact-list">
              <a className="contact-link brand-focus" href="https://www.google.com/maps/search/?api=1&query=2652%20Islington%20Ave%20Etobicoke%20ON%20M9V%202X5">
                <MapPin size={21} />
                <span>
                  <strong>2652 Islington Ave</strong>
                  Etobicoke, ON M9V 2X5
                </span>
              </a>
              <a className="contact-link brand-focus" href="tel:+16479016007">
                <Phone size={21} />
                <span>
                  <strong>+1 (647) 901-6007</strong>
                  24/7 support
                </span>
              </a>
              <a className="contact-link brand-focus" href="mailto:vatsal.patel@thechocolateroom.ca">
                <Mail size={21} />
                <span>
                  <strong>vatsal.patel@thechocolateroom.ca</strong>
                  Questions, bookings, and franchise conversations
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src={LOGO_URL} alt="" />
            <span>&copy; {new Date().getFullYear()} Chocolate Room Canada. All rights reserved.</span>
          </div>
          <div className="footer-links">
            <a className="brand-focus" href="https://www.facebook.com/thechocolateroomcanada">
              Facebook
            </a>
            <a className="brand-focus" href="https://x.com/thechocoroomca">
              Twitter
            </a>
            <a className="brand-focus" href="https://www.linkedin.com/company/the-chocolate-room-canada">
              LinkedIn
            </a>
            <a className="brand-focus" href="https://www.youtube.com/@ThechocolateroomCanada">
              YouTube
            </a>
          </div>
        </div>
      </footer>

      <dialog className="article-dialog" ref={dialogRef} onClick={(event) => event.target === dialogRef.current && closeReader()}>
        <div className="reader-shell">
          <div className="reader-top">
            <span className="section-kicker">{readerBlog?.categories?.[0] || "Article"}</span>
            <button className="icon-button brand-focus" type="button" aria-label="Close article" onClick={closeReader}>
              <X size={20} />
            </button>
          </div>

          <article className="reader-content">
            {readerLoading ? (
              <div className="loading-block">
                <div className="skeleton kicker" />
                <div className="skeleton title" />
                <div className="skeleton image" />
              </div>
            ) : readerBlog ? (
              <>
                <header className="reader-header">
                  <p className="section-kicker">{blogMeta(readerBlog)}</p>
                  <h2>{readerBlog.title}</h2>
                  <p>{readerBlog.excerpt}</p>
                  <div className="tag-row">
                    {(readerBlog.categories || []).map((category) => (
                      <span className="tag" key={category}>
                        {category}
                      </span>
                    ))}
                  </div>
                </header>
                <img className="reader-image" src={imageFor(readerBlog)} alt={readerBlog.title} loading="lazy" />
                <div className="article-prose" dangerouslySetInnerHTML={{ __html: readerContent || `<p>${readerBlog.excerpt}</p>` }} />
              </>
            ) : null}
          </article>
        </div>
      </dialog>
    </>
  );
}

function FeaturedPost({ blog, onOpen }: { blog: Blog; onOpen: (slug: string) => Promise<void> }) {
  return (
    <article className="featured-post">
      <div className="featured-grid">
        <div className="featured-image">
          <img src={imageFor(blog)} alt={blog.title} loading="lazy" />
        </div>
        <div className="featured-copy">
          <p className="section-kicker">Featured guide</p>
          <h3>{blog.title}</h3>
          <p>{blog.excerpt}</p>
          <div className="tag-row">
            {(blog.categories || []).slice(0, 3).map((category) => (
              <span className="tag" key={category}>
                {category}
              </span>
            ))}
          </div>
          <div className="featured-footer">
            <span className="post-meta">{blogMeta(blog)}</span>
            <button className="solid-button brand-focus" type="button" onClick={() => void onOpen(blog.slug)}>
              Read article
              <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function BlogCard({ blog, onOpen }: { blog: Blog; onOpen: (slug: string) => Promise<void> }) {
  return (
    <article className="blog-card">
      <button className="card-image brand-focus" type="button" onClick={() => void onOpen(blog.slug)} aria-label={`Read ${blog.title}`}>
        <img src={imageFor(blog)} alt={blog.title} loading="lazy" />
      </button>
      <div className="card-body">
        <div className="tag-row">
          {(blog.categories || []).slice(0, 2).map((category) => (
            <span className="tag" key={category}>
              {category}
            </span>
          ))}
        </div>
        <h3>
          <button className="read-title brand-focus" type="button" onClick={() => void onOpen(blog.slug)}>
            {blog.title}
          </button>
        </h3>
        <p className="line-clamp">{blog.excerpt}</p>
        <div className="card-footer">
          <span className="post-meta">{readTime(blog).toUpperCase()}</span>
          <button className="read-link brand-focus" type="button" onClick={() => void onOpen(blog.slug)}>
            Read
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
