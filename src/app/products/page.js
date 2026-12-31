import React from "react";
import Link from "next/link";
import Image from "next/image";
import Commonherobanner from "@/components/commonherobanner";
import Contactsection from "@/components/contactsection";
import ScrollToTop from "@/common/ScrollToTop";
import common from "@/assests/images/common.jpg";
import laserMarkingImg from "@/assests/images/lasermarkingmachine.jpg";
import { fetchProductsFromSupabase, getProductHref } from "@/data/products";
import { FiArrowRight, FiPhoneCall } from "react-icons/fi";
import styles from "./products.module.scss";

export const revalidate = 300;

export const metadata = {
  title: "Laser Machines & Products | Paratech Industries",
  description:
    "Explore Paratech Industries' complete range of fiber laser marking, laser cutting, CO2 engraving, UV laser marking, and handheld laser welding machines.",
  keywords: [
    "laser machines",
    "fiber laser marking machine",
    "laser cutting machine",
    "CO2 laser engraving machine",
    "UV laser marking machine",
    "Paratech Industries products",
  ],
  alternates: {
    canonical: "https://paratechindustries.com/products",
  },
  openGraph: {
    title: "Laser Machines & Products | Paratech Industries",
    description:
      "Explore Paratech Industries' complete range of fiber laser marking, laser cutting, CO2 engraving, UV laser marking, and handheld laser welding machines.",
    url: "https://paratechindustries.com/products",
    siteName: "Paratech Industries",
    type: "website",
  },
};

function stripHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function ProductsPage() {
  const supabaseProducts = await fetchProductsFromSupabase(true);
  const hasLaserMarking = supabaseProducts.some(
    (p) => p.slug === "laser-marking-machine"
  );

  const products = hasLaserMarking
    ? supabaseProducts
    : [
        {
          id: "laser-marking-machine",
          slug: "laser-marking-machine",
          name: "Laser Marking Machine",
          heroSubtitle: "Paratech Industries",
          cardImage: laserMarkingImg,
          descriptions: [
            "High-precision industrial laser marking machine for permanent, high-contrast marking on metals, plastics, and electronics.",
          ],
          href: "/laser-marking-machine",
        },
        ...supabaseProducts,
      ];

  return (
    <>
      <ScrollToTop />
      <Commonherobanner
        title="Our Laser Machines"
        subtitle="Precision-engineered fiber, CO2, and UV laser solutions for industrial marking, cutting, engraving, and welding"
        bgImage={common}
      />

      <section className={styles.productsSection}>
        <div className={styles.container}>
          {products.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No products available at the moment. Please check back soon.</p>
            </div>
          ) : (
            <div className={styles.grid}>
              {products.map((product, index) => {
                const productHref = product.href || getProductHref(product.slug);
                const firstDescription = (product.descriptions || [])
                  .map(stripHtml)
                  .find((text) => text.length > 0);
                const summary =
                  firstDescription ||
                  stripHtml(product.materialsText) ||
                  stripHtml(product.metaDescription) ||
                  `Precision-engineered ${product.name} by Paratech Industries for industrial applications.`;

                return (
                  <article key={product.id} className={styles.card}>
                    <Link href={productHref} className={styles.imageWrapper}>
                      {product.cardImage &&
                        (typeof product.cardImage === "string" ? (
                          <img
                            src={product.cardImage}
                            alt={product.name}
                            loading={index < 3 ? "eager" : "lazy"}
                          />
                        ) : (
                          <Image
                            src={product.cardImage}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            priority={index < 3}
                          />
                        ))}
                    </Link>

                    <div className={styles.cardBody}>
                      <h2 className={styles.cardTitle}>
                        <Link href={productHref}>{product.name}</Link>
                      </h2>
                      <p className={styles.description}>{summary}</p>
                      <div className={styles.cardActions}>
                        <Link href={productHref} className={styles.viewBtn}>
                          View Machine <FiArrowRight />
                        </Link>
                        <Link href="/contactus" className={styles.ctaBtn}>
                          Contact Us
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className={styles.ctaBanner}>
            <div className={styles.ctaContent}>
              <h3>Need Help Choosing the Right Laser Machine?</h3>
              <p>
                Talk to our engineering team for sample testing, custom
                configurations, and pricing.
              </p>
            </div>
            <Link href="/contactus" className={styles.ctaBannerBtn}>
              <FiPhoneCall />
              <span>Contact Us</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      <Contactsection />
    </>
  );
}
