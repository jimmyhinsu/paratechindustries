"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./youtubevideos.module.scss";
import { FaYoutube, FaPlay, FaExternalLinkAlt } from "react-icons/fa";
import { FiChevronLeft, FiChevronRight, FiCalendar } from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/css";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@paratechindustries";

export default function YoutubeVideos({ videos = [] }) {
  const [clickedVideoId, setClickedVideoId] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isInView, setIsInView] = useState(false);
  const swiperRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!videos || videos.length === 0) return null;

  const isSlideVisible = (idx) => {
    const total = videos.length;
    for (let offset = 0; offset < Math.min(visibleCount, total); offset += 1) {
      if ((activeIndex + offset) % total === idx) return true;
    }
    return false;
  };

  const handlePlayWithSound = (videoId) => {
    setClickedVideoId(videoId);
    swiperRef.current?.autoplay?.stop();
  };

  return (
    <section ref={sectionRef} className={styles.youtubeSection}>
      <div className={styles.container}>
        <div className={styles.sectionHeader}>
          <div className={styles.youtubeBadge}>
            <FaYoutube className={styles.youtubeIcon} />
            <span>YouTube Channel</span>
          </div>
          <h2>Watch Our Machines in Action</h2>
          <p className={styles.subTitle}>
            Explore live demonstrations of our fiber, UV, and CO2 laser marking,
            cutting, and engraving machines on YouTube.
          </p>
        </div>

        <div className={styles.sliderWrapper}>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.prevBtn}`}
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous video"
          >
            <FiChevronLeft />
          </button>

          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              setActiveIndex(swiper.realIndex || 0);
              const perView = Number(swiper.params.slidesPerView);
              if (!Number.isNaN(perView)) setVisibleCount(perView);
            }}
            onSlideChange={(swiper) => {
              setActiveIndex(swiper.realIndex || 0);
            }}
            onBreakpoint={(swiper, breakpointParams) => {
              const perView = Number(breakpointParams?.slidesPerView);
              if (!Number.isNaN(perView)) setVisibleCount(perView);
            }}
            modules={[Autoplay]}
            spaceBetween={12}
            slidesPerView={4}
            loop={videos.length > 4}
            speed={800}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 10 },
              640: { slidesPerView: 2, spaceBetween: 12 },
              768: { slidesPerView: 3, spaceBetween: 12 },
              1024: { slidesPerView: 4, spaceBetween: 12 },
            }}
            className={styles.slider}
          >
            {videos.map((video, idx) => {
              const isClicked = clickedVideoId === video.id;
              const shouldAutoplayMuted = isInView && isSlideVisible(idx);
              const showIframe = isClicked || shouldAutoplayMuted;
              const embedSrc = isClicked
                ? `https://www.youtube.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`
                : `https://www.youtube.com/embed/${video.id}?autoplay=1&mute=1&loop=1&playlist=${video.id}&playsinline=1&rel=0`;

              return (
                <SwiperSlide key={video.id} className={styles.slide}>
                  <article className={styles.videoCard}>
                    <div className={styles.videoWrapper}>
                      {showIframe ? (
                        <iframe
                          src={embedSrc}
                          title={video.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className={styles.iframe}
                        />
                      ) : (
                        <button
                          type="button"
                          className={styles.thumbnailBtn}
                          onClick={() => handlePlayWithSound(video.id)}
                          aria-label={`Play video: ${video.title}`}
                        >
                          <img
                            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                            alt={video.title}
                            loading="lazy"
                          />
                          <span className={styles.playOverlay}>
                            <span className={styles.playCircle}>
                              <FaPlay />
                            </span>
                          </span>
                        </button>
                      )}
                    </div>

                    <div className={styles.cardBody}>
                      <h3>{video.title}</h3>
                      <div className={styles.cardFooter}>
                        <a
                          href={`https://www.youtube.com/watch?v=${video.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.watchLink}
                        >
                          Watch on YouTube <FaExternalLinkAlt />
                        </a>
                        {video.publishedAt && (
                          <span className={styles.uploadDate}>
                            <FiCalendar />
                            {video.publishedAt}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                </SwiperSlide>
              );
            })}
          </Swiper>

          <button
            type="button"
            className={`${styles.navBtn} ${styles.nextBtn}`}
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next video"
          >
            <FiChevronRight />
          </button>
        </div>

        <div className={styles.ctaWrapper}>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.channelBtn}
          >
            <FaYoutube />
            <span>Visit Our YouTube Channel</span>
            <FaExternalLinkAlt className={styles.externalIcon} />
          </a>
        </div>
      </div>
    </section>
  );
}
