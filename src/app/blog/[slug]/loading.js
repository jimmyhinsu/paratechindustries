import React from "react";
import styles from "../blog.module.scss";
import ScrollToTop from "./ScrollToTop";

export default function BlogDetailLoading() {
  return (
    <>
      <ScrollToTop />
      <section className={styles.detailSection} style={{ minHeight: "75vh" }}>
        <div className={styles.detailContainer}>
          <div className={styles.statusBox} style={{ margin: "40px 0 80px" }}>
            <div className={styles.spinner} />
            <p>Loading article...</p>
          </div>
        </div>
      </section>
    </>
  );
}
