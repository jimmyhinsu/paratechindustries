import React from "react";
import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import Commonherobanner from "@/components/commonherobanner";
import common from "@/assests/images/common.jpg";
import { blogImageMap } from "@/data/blogs";
import { supabase } from "@/lib/supabase";
import { getAllVennerArticles, normalizeVennerArticle } from "@/lib/venner";
import styles from "./blog.module.scss";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Contactsection from "@/components/contactsection";
import ScrollToTop from "@/common/ScrollToTop";
export const revalidate = 300;

export const metadata = {
  title: "Insights & Technical Blog",
  description:
    "Read Paratech Industries’ latest insights on laser marking, cutting, engraving, welding and industrial laser machine technology and applications.",
  keywords: [
    "laser machine blog",
    "laser marking insights",
    "fiber laser technology",
    "laser cutting articles",
    "Paratech Industries blog",
  ],
  alternates: {
    canonical: "https://paratechindustries.com/blog",
  },
  openGraph: {
    title: "Insights & Technical Blog | Paratech Industries",
    description:
      "Read Paratech Industries’ latest insights on laser marking, cutting, engraving, welding and industrial laser machine technology and applications.",
    url: "https://paratechindustries.com/blog",
    siteName: "Paratech Industries",
    type: "website",
  },
};

async function getSupabaseBlogs() {
  try {
    const { data, error } = await supabase
      .from("blogs")
      .select("id, slug, title, excerpt, category, date, read_time, image, author")
      .order("id", { ascending: true });

    if (error) throw error;

    return (data || []).map((blog) => ({
      ...blog,
      image: blogImageMap[blog.image] || blog.image,
      readTime: blog.read_time || blog.readTime,
    }));
  } catch (err) {
    console.error("Failed to load blogs on server:", err);
    return [];
  }
}

async function fetchCombinedBlogs() {
  const [supabaseBlogs, vennerRaw] = await Promise.all([
    getSupabaseBlogs(),
    getAllVennerArticles(),
  ]);

  const vennerBlogs = (vennerRaw || []).map((article) => {
    const { venner, ...cardFields } = normalizeVennerArticle(article);
    return cardFields;
  });
  const seenSlugs = new Set();
  const combined = [];

  for (const blog of [...vennerBlogs, ...supabaseBlogs]) {
    if (!blog?.slug || seenSlugs.has(blog.slug)) continue;
    seenSlugs.add(blog.slug);
    combined.push(blog);
  }

  return combined.sort((a, b) => {
    const dateA = new Date(a.rawDate || a.date);
    const dateB = new Date(b.rawDate || b.date);
    const timeA = isNaN(dateA.getTime()) ? 0 : dateA.getTime();
    const timeB = isNaN(dateB.getTime()) ? 0 : dateB.getTime();
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    return String(b.id).localeCompare(String(a.id));
  });
}

const getBlogs = unstable_cache(fetchCombinedBlogs, ["blog-list-all"], {
  revalidate: 300,
  tags: ["blogs", "venner"],
});

const BLOGS_PER_PAGE = 9;

function getPageHref(page) {
  return page <= 1 ? "/blog" : `/blog?page=${page}`;
}

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push("ellipsis-start");
  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }
  if (end < totalPages - 1) items.push("ellipsis-end");
  items.push(totalPages);

  return items;
}

export default async function BlogList({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const blogs = await getBlogs();
  const totalPages = Math.max(1, Math.ceil(blogs.length / BLOGS_PER_PAGE));
  const parsedPage = Number.parseInt(resolvedSearchParams?.page, 10);
  const currentPage =
    Number.isNaN(parsedPage) || parsedPage < 1
      ? 1
      : Math.min(parsedPage, totalPages);

  const startIndex = (currentPage - 1) * BLOGS_PER_PAGE;
  const paginatedBlogs = blogs.slice(startIndex, startIndex + BLOGS_PER_PAGE);
  const paginationItems = getPaginationItems(currentPage, totalPages);

  return (
    <>
      <ScrollToTop />
      <Commonherobanner
        title="Insights & Technical Blog"
        subtitle="Stay updated with the latest in laser technology and industrial manufacturing"
        bgImage={common}
      />

      <section className={styles.blogSection}>
        <div className={styles.container}>
          {blogs.length === 0 ? (
            <div className={styles.statusBox}>
              <p className={styles.emptyText}>
                No blog articles have been published yet. Check back soon!
              </p>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {paginatedBlogs.map((blog, index) => (
                  <article key={blog.id} className={styles.card}>
                    <div className={styles.imageWrapper}>
                      {blog.image &&
                        (blog.isVenner ? (
                          <img
                            src={blog.image}
                            alt={blog.imageAlt || blog.title}
                          />
                        ) : (
                          <Image
                            src={blog.image}
                            alt={blog.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            priority={index < 3}
                          />
                        ))}
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.metaInfo}>
                        <span className={styles.category}>{blog.category}</span>
                        <span className={styles.date}>{blog.date}</span>
                      </div>
                      <h2 className={styles.cardTitle}>{blog.title}</h2>
                      <div
                        className={styles.excerpt}
                        dangerouslySetInnerHTML={{ __html: blog.excerpt }}
                      />
                      <Link
                        href={`/blog/${blog.slug}`}
                        className={styles.readMoreBtn}
                      >
                        Read More <FiArrowRight />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  className={styles.pagination}
                  aria-label="Blog pagination"
                >
                  {currentPage > 1 ? (
                    <Link
                      href={getPageHref(currentPage - 1)}
                      className={`${styles.pageBtn} ${styles.navBtn}`}
                      aria-label="Previous page"
                    >
                      <FiChevronLeft />
                      <span>Prev</span>
                    </Link>
                  ) : (
                    <span
                      className={`${styles.pageBtn} ${styles.navBtn} ${styles.disabledBtn}`}
                      aria-disabled="true"
                    >
                      <FiChevronLeft />
                      <span>Prev</span>
                    </span>
                  )}

                  <div className={styles.pageNumbers}>
                    {paginationItems.map((item) =>
                      typeof item === "number" ? (
                        <Link
                          key={item}
                          href={getPageHref(item)}
                          className={`${styles.pageBtn} ${
                            item === currentPage ? styles.activePage : ""
                          }`}
                          aria-current={
                            item === currentPage ? "page" : undefined
                          }
                        >
                          {item}
                        </Link>
                      ) : (
                        <span key={item} className={styles.ellipsis}>
                          ...
                        </span>
                      )
                    )}
                  </div>

                  {currentPage < totalPages ? (
                    <Link
                      href={getPageHref(currentPage + 1)}
                      className={`${styles.pageBtn} ${styles.navBtn}`}
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <FiChevronRight />
                    </Link>
                  ) : (
                    <span
                      className={`${styles.pageBtn} ${styles.navBtn} ${styles.disabledBtn}`}
                      aria-disabled="true"
                    >
                      <span>Next</span>
                      <FiChevronRight />
                    </span>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      <Contactsection />
    </>
  );
}
