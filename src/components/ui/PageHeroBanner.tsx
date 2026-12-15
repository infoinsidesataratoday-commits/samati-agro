import React from 'react';

interface PageHeroBannerProps {
  kicker: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  imageAlt?: string;
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  kicker,
  title,
  subtitle,
  imageUrl,
  imageAlt,
}) => {
  return (
    <section className="relative bg-[#062C1E] text-white overflow-hidden border-b border-[#C59B43]/25">
      {imageUrl && (
        <div className="absolute inset-0">
          <img
            src={imageUrl}
            alt={imageAlt || title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#052116] via-[#062C1E]/90 to-[#062C1E]/70" />
        </div>
      )}

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-22">
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E0BE70] mb-3">
          {kicker}
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-white max-w-4xl text-balance leading-[1.08]">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-[#D5E6DD] max-w-2xl mt-4 leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
};
