'use client';

import { useEffect, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from '@heroicons/react/24/outline';

const previews = [
  {
    title: '3D configurator',
    description: 'Preview a memorial in 3D and see the price update.',
    file: 'hero-garden-v9',
  },
  {
    title: 'Personalize a design',
    description: 'Choose a headstone from the gallery and resize it in 3D.',
    file: 'hero-design-personalization',
  },
];

export default function HomeHeroVideos() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const preview = previews[active];

  useEffect(() => {
    const video = videoRef.current;
    if (
      video &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      void video.play().catch(() => {});
    }
  }, [active]);

  return (
    <figure
      aria-label="Memorial design videos"
      className="day:border-[#e2dad0] day:bg-white day:shadow-xl overflow-hidden rounded-sm border border-white/15 bg-[#171410] p-3 shadow-2xl"
    >
      <div className="day:border-[#ece5d9] relative aspect-video overflow-hidden rounded-sm border border-white/10 bg-black">
        <video
          key={preview.file}
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={`/videos/${preview.file}-poster.webp`}
          aria-label={preview.description}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-cover"
        >
          <source src={`/videos/${preview.file}.webm`} type="video/webm" />
          <source src={`/videos/${preview.file}.mp4`} type="video/mp4" />
        </video>
        <button
          type="button"
          aria-label={playing ? 'Pause video' : 'Play video'}
          onClick={() => {
            const video = videoRef.current;
            if (!video) return;
            if (video.paused) void video.play().catch(() => {});
            else video.pause();
          }}
          className="absolute right-2 bottom-2 grid size-11 place-items-center rounded-sm border border-white/30 bg-black/80 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c]"
        >
          {playing ? (
            <PauseIcon className="size-5" />
          ) : (
            <PlayIcon className="size-5" />
          )}
        </button>
      </div>
      <p
        aria-live="polite"
        className="day:text-[#5c544a] mt-2 px-1 text-xs text-[#e1d7c8]"
      >
        {preview.description}
      </p>
      <div
        role="group"
        aria-label="Choose a design video"
        className="mt-2 grid grid-cols-2 gap-2"
      >
        {previews.map(({ title, file }, index) => (
          <button
            key={file}
            type="button"
            aria-pressed={index === active}
            onClick={() => {
              if (index === active) return;
              setPlaying(false);
              setActive(index);
            }}
            className="day:border-[#d0c2ad] day:text-[#342e26] min-h-11 rounded-sm border border-white/20 px-2 py-1 text-xs font-semibold text-[#f4eee4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cfac6c] aria-pressed:border-[#cfac6c] aria-pressed:bg-[#cfac6c] aria-pressed:text-[#1d1a17]"
          >
            {title}
          </button>
        ))}
      </div>
    </figure>
  );
}
