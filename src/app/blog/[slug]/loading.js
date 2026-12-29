import React from "react";
import styles from "../blog.module.scss";

export default function BlogDetailLoading() {
  return (
    <section className={styles.detailSection}>
      <div className={styles.detailContainer}>
        <div className={styles.statusBox} style={{ margin: "40px 0 80px" }}>
          <div className={styles.spinner} />
          <p>Loading article...</p>
        </div>
      </div>
    </section>
  );
}
