import { unstable_cache } from "next/cache";

const YOUTUBE_CHANNEL_HANDLE = "@paratechindustries";
const YOUTUBE_CHANNEL_ID = "UC2xAb4OtOh_lkSjaim4bXOA";

const FALLBACK_VIDEOS = [
  {
    id: "7-hwFcDPPlk",
    title: "Fiber Laser Marking Machine | Plastic & Metal Marking",
    isShort: true,
    publishedAt: "",
  },
  {
    id: "UYHGqfFB1fM",
    title: "Bottle Date Coding in 10 Seconds | Laser Marking Demo",
    isShort: true,
    publishedAt: "",
  },
  {
    id: "n1QhRlLo1cY",
    title: "Automatic Laser Marking on Thread Reel",
    isShort: true,
    publishedAt: "",
  },
  {
    id: "grPlKLXXq_c",
    title: "High-Speed Industrial Laser Marking Magic",
    isShort: true,
    publishedAt: "",
  },
];

function extractInitialData(html) {
  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  if (start === -1) return null;

  const jsonStart = start + marker.length;
  const end = html.indexOf(";</script>", jsonStart);
  if (end === -1) return null;

  try {
    return JSON.parse(html.slice(jsonStart, end));
  } catch {
    return null;
  }
}

function collectVideosFromNode(node, results, seen, isShortTab) {
  if (!node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectVideosFromNode(item, results, seen, isShortTab);
    }
    return;
  }

  // Standard YouTube videoRenderer (/videos tab)
  if (node.videoRenderer?.videoId) {
    const id = node.videoRenderer.videoId;
    if (!seen.has(id)) {
      seen.add(id);
      const title =
        node.videoRenderer.title?.runs?.map((r) => r.text).join("") ||
        node.videoRenderer.title?.simpleText ||
        "Paratech Industries Laser Machine";
      results.push({ id, title, isShort: false });
    }
    return;
  }

  // YouTube Shorts shortsLockupViewModel (/shorts tab)
  if (node.shortsLockupViewModel) {
    const vm = node.shortsLockupViewModel;
    const id =
      vm.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||
      vm.entityId?.replace("shorts-shelf-item-", "");
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id) && !seen.has(id)) {
      seen.add(id);
      const title =
        vm.overlayMetadata?.primaryText?.content ||
        vm.accessibilityText?.split(",")[0] ||
        "Paratech Industries Laser Machine";
      results.push({ id, title, isShort: true });
    }
    return;
  }

  // Fallback reelItemRenderer (/shorts tab older format)
  if (node.reelItemRenderer?.videoId) {
    const id = node.reelItemRenderer.videoId;
    if (!seen.has(id)) {
      seen.add(id);
      const title =
        node.reelItemRenderer.headline?.simpleText ||
        "Paratech Industries Laser Machine";
      results.push({ id, title, isShort: isShortTab });
    }
    return;
  }

  for (const value of Object.values(node)) {
    if (value && typeof value === "object") {
      collectVideosFromNode(value, results, seen, isShortTab);
    }
  }
}

async function fetchTabVideos(tabPath, isShortTab) {
  try {
    const res = await fetch(
      `https://www.youtube.com/${YOUTUBE_CHANNEL_HANDLE}/${tabPath}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        next: { revalidate: 1800, tags: ["youtube"] },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) return [];
    const html = await res.text();
    const initialData = extractInitialData(html);
    if (!initialData) return [];

    const results = [];
    const seen = new Set();
    collectVideosFromNode(initialData, results, seen, isShortTab);
    return results;
  } catch (err) {
    console.error(`YouTube ${tabPath} fetch error:`, err);
    return [];
  }
}

function formatUploadDate(rawDate) {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

async function fetchRssUploadDates() {
  const dateMap = new Map();
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
        next: { revalidate: 1800, tags: ["youtube"] },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) return dateMap;
    const xml = await res.text();
    const entryRegex =
      /<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<published>([^<]+)<\/published>/g;
    let match;
    while ((match = entryRegex.exec(xml)) !== null) {
      const formatted = formatUploadDate(match[2]);
      if (formatted) {
        dateMap.set(match[1], formatted);
      }
    }
  } catch (err) {
    console.error("YouTube RSS fetch error:", err);
  }
  return dateMap;
}

async function fetchRawVideoUploadDate(videoId) {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Watch page failed with ${res.status}`);
  }
  const html = await res.text();
  const match =
    html.match(/"publishDate":"([^"]+)"/) ||
    html.match(/"uploadDate":"([^"]+)"/);

  const formatted = match?.[1] ? formatUploadDate(match[1]) : "";
  if (!formatted) {
    throw new Error(`No uploadDate found for ${videoId}`);
  }
  return formatted;
}

async function fetchVideoUploadDate(videoId) {
  try {
    return await unstable_cache(
      () => fetchRawVideoUploadDate(videoId),
      ["youtube-upload-date-v2", videoId],
      { revalidate: 86400, tags: ["youtube"] }
    )();
  } catch {
    return "";
  }
}

/**
 * Auto-sync uploaded videos and shorts from @paratechindustries.
 * Revalidates every 30 minutes via Next.js fetch cache.
 */
export async function getYoutubeVideos() {
  const [videos, shorts, rssDates] = await Promise.all([
    fetchTabVideos("videos", false),
    fetchTabVideos("shorts", true),
    fetchRssUploadDates(),
  ]);

  const seen = new Set();
  const combined = [];

  for (const item of [...videos, ...shorts]) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    combined.push(item);
  }

  if (combined.length === 0) {
    return FALLBACK_VIDEOS;
  }

  const missingDates = [];
  for (const video of combined) {
    const rssDate = rssDates.get(video.id);
    if (rssDate) {
      video.publishedAt = rssDate;
    } else {
      missingDates.push(video);
    }
  }

  const batchSize = 5;
  for (let i = 0; i < missingDates.length; i += batchSize) {
    const batch = missingDates.slice(i, i + batchSize);
    const dates = await Promise.all(
      batch.map((video) => fetchVideoUploadDate(video.id))
    );
    batch.forEach((video, idx) => {
      video.publishedAt = dates[idx] || "";
    });
  }

  return combined;
}
