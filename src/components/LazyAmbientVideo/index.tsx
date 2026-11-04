"use client";

import { useEffect, useRef } from "react";

type LazyAmbientVideoProps = Readonly<{
  src: string;
  className?: string;
  /** How far before entering the viewport to start loading. */
  rootMargin?: string;
  poster?: string;
}>;

/**
 * Below-fold looping ambient video: `preload="none"` until near viewport,
 * then metadata + play. Pauses when scrolled far away to save bandwidth.
 */
export function LazyAmbientVideo({
  src,
  className,
  rootMargin = "240px 0px",
  poster,
}: LazyAmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          if (video.getAttribute("src") !== src) {
            video.src = src;
          }
          video.preload = "metadata";
          void video.play().catch(() => {});
          return;
        }
        video.pause();
      },
      { rootMargin },
    );

    io.observe(video);
    return () => io.disconnect();
  }, [rootMargin, src]);

  return (
    <video
      ref={videoRef}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
    />
  );
}
