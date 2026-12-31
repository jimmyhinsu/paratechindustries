"use client";
import React, { useRef, useState } from "react";
import styles from "./youtubevideos.module.scss";
import { FaYoutube, FaPlay, FaExternalLinkAlt } from "react-icons/fa";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/css";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@paratechindustries";

export default function YoutubeVideos({ videos = [] }) {
  const [activeVideoId, setActiveVideoId] = useState(null);
  const swiperRef = useRef(null);

  if (!videos || videos.length === 0) return null;

  const handlePlayVideo = (videoId) => {
    setActiveVideoId(videoId);
    swiperRef.current?.autoplay?.stop();
  };

  return (
    <section className={styles.youtubeSection}>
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
            }}
            modules={[Autoplay]}
            spaceBetween={24}
            slidesPerView={3}
            loop={videos.length > 3}
            speed={800}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 16 },
              640: { slidesPerView: 1, spaceBetween: 20 },
              768: { slidesPerView: 2, spaceBetween: 20 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
            }}
            className={styles.slider}
          >
          {videos.map((video) => {
            const isPlaying = activeVideoId === video.id;
            return (
              <SwiperSlide key={video.id} className={styles.slide}>
                <article className={styles.videoCard}>
                  <div className={styles.videoWrapper}>
                    {isPlaying ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className={styles.iframe}
                      />
                    ) : (
                      <button
                        type="button"
                        className={styles.thumbnailBtn}
                        onClick={() => handlePlayVideo(video.id)}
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
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.watchLink}
                    >
                      Watch on YouTube <FaExternalLinkAlt />
                    </a>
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
