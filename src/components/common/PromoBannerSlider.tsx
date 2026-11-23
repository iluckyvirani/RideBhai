import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../lib/api';

type Banner = {
  id: string;
  title?: string;
  image_url: string;
};

interface PromoBannerSliderProps {
  placement: 'tours' | 'cars' | 'hotels';
}

const AUTO_ADVANCE_MS = 4000;

export const PromoBannerSlider: React.FC<PromoBannerSliderProps> = ({ placement }) => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [active, setActive] = useState(0);
  const [previewBanner, setPreviewBanner] = useState<Banner | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<Banner[]>(`/listings/banners?placement=${placement}`)
      .then((rows) => {
        if (!cancelled) setBanners(rows || []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [placement]);

  useEffect(() => {
    if (banners.length < 2 || previewBanner) return;
    const timer = window.setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % banners.length;
        const track = trackRef.current;
        if (track) {
          track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
        }
        return next;
      });
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [banners.length, previewBanner]);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActive(index);
  };

  if (banners.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar rounded-2xl"
      >
        {banners.map((banner) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => setPreviewBanner(banner)}
            className="w-full shrink-0 snap-center active-press"
          >
            <img
              src={banner.image_url}
              alt={banner.title || 'Promo banner'}
              className="w-full h-40 object-cover rounded-2xl"
            />
          </button>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="flex items-center justify-center gap-1">
          {banners.map((banner, i) => (
            <span
              key={banner.id}
              className={`h-1.5 rounded-full transition-all ${i === active ? 'w-4 bg-[#F15A24]' : 'w-1.5 bg-[#EBE5D8]'}`}
            />
          ))}
        </div>
      )}

      {previewBanner && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 animate-fade-in"
          onClick={() => setPreviewBanner(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewBanner(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center active-press"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewBanner.image_url}
            alt={previewBanner.title || 'Promo banner'}
            className="max-w-full max-h-full object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
