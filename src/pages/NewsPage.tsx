import React, { useMemo, useState } from 'react';
import { Calendar, Film, Image as ImageIcon, Newspaper } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const NewsPage: React.FC = () => {
  const { news, media } = useCms();
  const [filterKind, setFilterKind] = useState<'all' | 'news' | 'press' | 'event'>('all');
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);

  const filteredNews = useMemo(
    () => news.filter((item) => filterKind === 'all' || item.kind === filterKind),
    [news, filterKind]
  );

  const imageAssets = media.filter((m) => m.mediaType === 'image');
  const videoAssets = media.filter((m) => m.mediaType === 'video');
  const activeArticle = news.find((n) => n.id === selectedNewsId) || null;

  return (
    <div>
      <SeoHead
        route="/news"
        defaultTitle="News & Media | SAMATI AGRO GROUP"
        defaultDescription="Corporate updates, press releases, trade events, photo gallery, and video library for Samati Agro Group."
      />
      <PageHeroBanner
        kicker="News & Media"
        title="Corporate Announcements, Events & Media Gallery"
        subtitle="Stay informed on seasonal harvests, infrastructure milestones, press briefings, and agricultural trade exhibitions."
        imageUrl={ASSET_IMAGES.heroFarmland}
        imageAlt="Samati Agro Group news and media"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {/* News / Press / Events Filter */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#0B462E]/10">
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[#0B5D3B]" />
              <h2 className="font-editorial text-3xl font-bold text-[#073B26]">
                News, Press & Events
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5 bg-[#EFF5F1] p-1 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Updates' },
                  { id: 'news', label: 'News' },
                  { id: 'press', label: 'Press Releases' },
                  { id: 'event', label: 'Events' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterKind(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    filterKind === tab.id
                      ? 'bg-[#0B462E] text-white'
                      : 'text-[#244335] hover:text-[#073B26]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeArticle && (
            <article className="rounded-2xl bg-[#F5F9F6] border border-[#C59B43]/50 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-[#8B6A24] uppercase">
                  {activeArticle.kind}
                  {activeArticle.publishedDate && activeArticle.publishedDate !== 'Editable Date'
                    ? ` · ${activeArticle.publishedDate}`
                    : ''}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedNewsId(null)}
                  className="text-xs font-semibold text-[#0B5D3B] hover:underline cursor-pointer"
                >
                  Close Reader
                </button>
              </div>
              <h3 className="font-editorial text-3xl font-bold text-[#073B26]">
                {activeArticle.title.replace(/^\[Editable[^\]]*\]\s*/i, '')}
              </h3>
              <p className="text-sm sm:text-base text-[#2D493C] leading-relaxed whitespace-pre-line">
                {activeArticle.content}
              </p>
            </article>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredNews.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden bg-white border border-[#0B462E]/12 flex flex-col shadow-xs"
              >
                <div className="aspect-[16/10] bg-[#E5EEE9] overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-[#8B6A24] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {item.kind.toUpperCase()}
                      {item.publishedDate && item.publishedDate !== 'Editable Date'
                        ? ` · ${item.publishedDate}`
                        : ''}
                    </span>
                  </p>
                  <h3 className="font-editorial text-xl font-bold text-[#073B26] mt-2">
                    {item.title.replace(/^\[Editable[^\]]*\]\s*/i, '')}
                  </h3>
                  <p className="text-sm text-[#4A6357] mt-2 flex-1">{item.excerpt}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedNewsId(item.id)}
                    className="mt-4 text-left text-xs font-semibold text-[#0B5D3B] hover:text-[#062C1E] cursor-pointer"
                  >
                    Read Full Briefing →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="space-y-6 pt-6 border-t border-[#0B462E]/10">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#0B5D3B]" />
            <h2 className="font-editorial text-3xl font-bold text-[#073B26]">Photo Gallery</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {imageAssets.map((img) => (
              <figure
                key={img.id}
                className="rounded-2xl overflow-hidden bg-white border border-[#0B462E]/12"
              >
                <div className="aspect-[16/10] bg-[#E5EEE9] overflow-hidden">
                  <img
                    src={img.url}
                    alt={img.altText || img.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="text-xs font-medium text-[#8B6A24]">{img.category}</p>
                  <p className="text-sm font-semibold text-[#073B26] mt-0.5">{img.title}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Video Gallery */}
        <div className="space-y-6 pt-6 border-t border-[#0B462E]/10">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-[#0B5D3B]" />
            <h2 className="font-editorial text-3xl font-bold text-[#073B26]">Video Library</h2>
          </div>
          {videoAssets.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F9F6] border border-[#0B462E]/12 p-8 text-sm text-[#4A6357]">
              No corporate videos have been published yet. Authorized administrators can add video
              entries via the Media Library tab in <span className="font-mono">/admin</span>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videoAssets.map((vid) => (
                <div
                  key={vid.id}
                  className="rounded-2xl bg-white border border-[#0B462E]/12 p-5 space-y-3"
                >
                  <p className="text-xs font-medium text-[#8B6A24]">{vid.category}</p>
                  <h3 className="font-editorial text-xl font-bold text-[#073B26]">{vid.title}</h3>
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-xs font-semibold text-[#0B5D3B] hover:underline"
                  >
                    Open Video Resource →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
