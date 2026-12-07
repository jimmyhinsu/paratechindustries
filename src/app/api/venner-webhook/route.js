import crypto from "node:crypto";
import { revalidateTag } from "next/cache";

const DEFAULT_VENNER_WEBHOOK_SECRET = "whsec_plTPghozYtJPiEIwjuVvuqvMxSxf5_nv";

export async function POST(req) {
  const secret =
    process.env.VENNER_WEBHOOK_SECRET || DEFAULT_VENNER_WEBHOOK_SECRET;
  if (!secret) {
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const body = await req.text();
  const sig = req.headers.get("x-venner-signature") ?? ""; // "t=...,v1=..."
  const t = sig.match(/t=(\d+)/)?.[1];
  const v1 = sig.match(/v1=([a-f0-9]+)/)?.[1];

  if (!t || !v1) {
    return new Response("bad signature", { status: 401 });
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${t}.${body}`)
    .digest("hex");

  const v1Buf = Buffer.from(v1);
  const expectedBuf = Buffer.from(expected);

  if (
    v1Buf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(v1Buf, expectedBuf)
  ) {
    return new Response("bad signature", { status: 401 });
  }

  const { article } = JSON.parse(body);
  revalidateTag("venner", "max");

  return Response.json({
    url:
      article?.url ||
      (article?.slug
        ? `https://paratechindustries.com/blog/${article.slug}`
        : undefined),
  });
}
