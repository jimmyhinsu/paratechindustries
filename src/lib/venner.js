const DEFAULT_VENNER_API_URL = "https://seo.vennerwp.com/api/public/v1";
const DEFAULT_VENNER_API_KEY = "vsk_DiXe2VoriWhKPI0RcQDZa0jXMhMahAoI";

const getBaseUrl = () => process.env.VENNER_API_URL || DEFAULT_VENNER_API_URL;
const getApiKey = () => process.env.VENNER_API_KEY || DEFAULT_VENNER_API_KEY;
const getHeaders = () => ({
  Authorization: `Bearer ${getApiKey()}`,
});

/**
 * Fetch a paginated list of articles from Venner SEO.
 * @param {number} page
 */
export async function getArticles(page = 1) {
  const base = getBaseUrl();
  if (!base || !getApiKey()) {
    return { articles: [], total: 0, totalPages: 0 };
  }

  try {
    const res = await fetch(`${base}/articles?page=${page}`, {
      headers: getHeaders(),
      next: { revalidate: 300, tags: ["venner"] },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      console.error(`Venner getArticles failed with status ${res.status}`);
      return { articles: [], total: 0, totalPages: 0 };
    }

    return await res.json();
  } catch (err) {
    console.error("Venner getArticles error:", err);
    return { articles: [], total: 0, totalPages: 0 };
  }
}

/**
 * Fetch all published Venner articles across pages.
 */
export async function getAllVennerArticles() {
  const firstPage = await getArticles(1);
  const articles = [...(firstPage?.articles || [])];
  const totalPages = Math.min(firstPage?.totalPages || 1, 20);

  if (totalPages > 1) {
    const pagePromises = [];
    for (let p = 2; p <= totalPages; p += 1) {
      pagePromises.push(getArticles(p));
    }
    const rest = await Promise.all(pagePromises);
    for (const data of rest) {
      if (Array.isArray(data?.articles)) {
        articles.push(...data.articles);
      }
    }
  }

  return articles;
}

/**
 * Fetch a single article by slug from Venner SEO.
 * @param {string} slug
 */
export async function getArticle(slug) {
  const base = getBaseUrl();
  if (!base || !getApiKey() || !slug) {
    return null;
  }

  try {
    const res = await fetch(`${base}/articles/${encodeURIComponent(slug)}`, {
      headers: getHeaders(),
      next: { revalidate: 300, tags: ["venner"] },
      signal: AbortSignal.timeout(10000),
    });

    return res.ok ? await res.json() : null;
  } catch (err) {
    console.error("Venner getArticle error:", err);
    return null;
  }
}

/**
 * Format a Venner date string into a readable date.
 */
function formatVennerDate(dateValue) {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (isNaN(parsed.getTime())) return String(dateValue);
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Normalize a Venner article object to the shared blog card shape.
 */
export function normalizeVennerArticle(article) {
  const rawDate =
    article.publishedAt || article.createdAt || article.updatedAt || "";

  return {
    id: `venner-${article.id || article.slug}`,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt || article.seo?.description || "",
    category:
      typeof article.category === "object"
        ? article.category?.name || "Article"
        : article.category || "Article",
    date: formatVennerDate(rawDate),
    rawDate,
    author:
      typeof article.author === "object"
        ? article.author?.name || "Paratech Industries"
        : article.author || "Paratech Industries",
    image: article.featuredImage?.url || null,
    imageAlt: article.featuredImage?.alt || article.title,
    isVenner: true,
    venner: article,
  };
}
