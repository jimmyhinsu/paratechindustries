"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import styles from "./blog.module.scss";

export default function ReadMoreLink({ href }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = (e) => {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    setIsLoading(true);
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`${styles.readMoreBtn} ${
        isLoading ? styles.readMoreLoading : ""
      }`}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <>
          <span className={styles.readMoreSpinner} aria-hidden="true" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          <span>Read More</span>
          <FiArrowRight />
        </>
      )}
    </Link>
  );
}
