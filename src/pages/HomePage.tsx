import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Factory,
  Globe2,
  Leaf,
  Package,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { HeroLandscape3D } from '../components/three/HeroLandscape3D';
import { SamatiEmblem3D } from '../components/three/SamatiEmblem3D';
import { InteractiveModelViewer3D } from '../components/three/InteractiveModelViewer3D';
import { GlobalTradeGlobe3D } from '../components/three/GlobalTradeGlobe3D';
import { TiltCard3D } from '../components/ui/TiltCard3D';
import { SeoHead } from '../components/ui/SeoHead';
import { prefersReducedMotion } from '../components/three/webglUtils';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { settings, products, news, getPageBySlug, t } = useCms();
  const rootRef = useRef<HTMLDivElement>(null);
  const homePage = getPageBySlug('home');

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((section) => {
        gsap.fromTo(
          section,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const businessVerticals = [
    {
      title: 'Fresh Agricultural Produce',
      desc: 'Orchard fruits and field vegetables graded at regional packhouses for domestic & export retail.',
      to: '/businesses',
      icon: Sprout,
    },
    {
      title: 'Grains & Pulses Commodities',
      desc: 'Moisture-calibrated cereals, lentils, and bulk agri-commodities backed by batch lab analysis.',
      to: '/businesses',
      icon: Package,
    },
    {
      title: 'Food Processing & Value Addition',
      desc: 'Hygienic aseptic fruit purees, concentrates, and dehydrated ingredients for global food brands.',
      to: '/businesses',
      icon: Factory,
    },
    {
      title: 'Agricultural Inputs & Advisory',
      desc: 'Soil nutrition, bio-amendments, and agronomy extension supporting registered farm networks.',
      to: '/farmers',
      icon: Leaf,
    },
    {
      title: 'Domestic & Wholesale Trade',
      desc: 'Organized regional distribution linking collection hubs with institutional and retail buyers.',
      to: '/businesses',
      icon: Compass,
    },
    {
      title: 'International Import & Export',
      desc: 'End-to-end documentation, cold-chain container dispatch, and global buyer coordination.',
      to: '/global-presence',
      icon: Globe2,
    },
  ];

  const keyProfilePlaceholders = [
    {
      label: 'Registered Grower Network',
      value: 'Editable in CMS',
      note: 'Verify active farmer count before publication',
    },
    {
      label: 'Cold-Chain & Packhouse Capacity',
      value: 'Editable in CMS',
      note: 'Configure verified metric tonnage in /admin',
    },
    {
      label: 'Active Product Verticals',
      value: '6 Core Categories',
      note: 'Fresh Produce · Grains · Pulses · Processed · Inputs',
    },
    {
      label: 'Quality Governance',
      value: 'Batch Traceable',
      note: 'Pre-shipment sampling & compliance records',
    },
  ];

  const featuredProducts = products.slice(0, 4);
  const latestNews = news.slice(0, 3);

  return (
    <div ref={rootRef}>
      <SeoHead
        route="/"
        defaultTitle="SAMATI AGRO GROUP — Growing Today. Sustaining Tomorrow."
        defaultDescription="SAMATI AGRO GROUP is an international agricultural enterprise spanning fresh produce, grains, pulses, food processing, agricultural inputs, and global agri-trade."
      />

      {/* 1. CINEMATIC 3D FARMLAND HERO + ANIMATED EMBLEM REVEAL */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#EAF4EE] text-[#062C1E]">
        <HeroLandscape3D enabled={settings.enable3DHero} />

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="max-w-xl space-y-6 rounded-2xl bg-[#F7FBF8]/76 border border-[#0B462E]/12 p-6 sm:p-8 shadow-sm">
            <SamatiEmblem3D variant="hero" showWordmark />

            <div className="space-y-3 pt-1">
              <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#062C1E] leading-[1.06] text-balance">
                {homePage?.title || t.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#1D3E2F] leading-relaxed">
                {homePage?.heroDescription || t.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white font-semibold text-sm px-6 py-3.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.exploreProducts}</span>
                <ArrowRight className="w-4 h-4 text-[#E0BE70]" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-white hover:bg-[#F3F8F5] text-[#073B26] border border-[#0B462E]/25 font-semibold text-sm px-6 py-3.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.tradeEnquiry}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPANY OVERVIEW & EDITABLE KEY STATISTICS STRIP */}
      <section className="gsap-reveal bg-white border-b border-[#0B462E]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
                01 · Corporate Overview
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] text-balance">
                Unified Agricultural Enterprise From Soil to Global Port
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-[#2C473A] leading-relaxed">
              <p>
                SAMATI AGRO GROUP coordinates multi-vertical agricultural commerce—bringing
                together grower partnerships, cold-chain packhouses, food processing, and
                domestic and international supply chains under disciplined quality governance.
              </p>
              <p className="text-sm text-[#577265]">
                {homePage?.bodyText}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5D3B] hover:text-[#062C1E] transition-colors"
                >
                  <span>Read Corporate Story & Leadership Governance</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-10 border-t border-[#0B462E]/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {keyProfilePlaceholders.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-[#F6FAF7] border border-[#0B462E]/10 p-5"
              >
                <p className="text-xs font-medium text-[#557063]">{stat.label}</p>
                <p className="font-editorial text-2xl font-bold text-[#073B26] mt-1 tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs text-[#6B8477] mt-1.5">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. BUSINESS HIGHLIGHTS (3D PERSPECTIVE TILT CARDS) */}
      <section className="gsap-reveal bg-[#F5F9F6] py-16 sm:py-22 border-b border-[#0B462E]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
                02 · Business Verticals
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] mt-2">
                Integrated Divisions Across the Agri-Value Chain
              </h2>
            </div>
            <Link
              to="/businesses"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5D3B] hover:text-[#062C1E] whitespace-nowrap"
            >
              <span>Explore All Businesses</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businessVerticals.map((item) => {
              const Icon = item.icon;
              return (
                <TiltCard3D key={item.title} className="h-full">
                  <Link
                    to={item.to}
                    className="block h-full rounded-2xl bg-white border border-[#0B462E]/12 p-7 shadow-xs hover:border-[#C59B43]/60 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#EAF4EE] text-[#0B5D3B] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-2xl font-bold text-[#073B26]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#496356] mt-2.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </Link>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 3D MODEL VIEWER & PRODUCT PREVIEW */}
      <section className="gsap-reveal bg-white py-16 sm:py-22 border-b border-[#0B462E]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
                03 · Interactive 3D Specimen & Packaging Studio
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] mt-2">
                Inspect Packaging, Grading & Export Geometry in 3D
              </h2>
              <p className="text-sm text-[#4A6357] mt-2">
                Rotate, zoom, and pan around representative export packaging and agricultural
                specimens rendered with dynamic directional lighting, soft shadows, and exploded
                layer inspection.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#073221] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Full Product Catalogue</span>
              <ArrowRight className="w-4 h-4 text-[#E0BE70]" />
            </Link>
          </div>

          <InteractiveModelViewer3D
            initialModel="orchard_crate"
            title="SAMATI AGRO GROUP · Export Packaging & Grading Specimen"
          />

          {/* Product Preview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                className="group rounded-2xl overflow-hidden bg-[#F7FAF8] border border-[#0B462E]/12 hover:border-[#0B5D3B]/40 transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E5EEE9]">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-[#8B6A24]">{product.categoryName}</p>
                  <h3 className="font-editorial text-xl font-bold text-[#073B26] mt-1">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#4C675A] mt-2 line-clamp-2 flex-1">
                    {product.shortDescription}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5D3B] mt-4">
                    <span>View Specifications & 3D</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INFRASTRUCTURE & QUALITY DUAL SHOWCASE */}
      <section className="gsap-reveal bg-[#062C1E] text-white py-16 sm:py-22">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#093826] flex flex-col">
            <div className="aspect-[16/9] overflow-hidden">
              <img
                src={ASSET_IMAGES.coldStorage}
                alt="Cold storage and automated sorting packhouse"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
                  04 · Infrastructure & Cold Chain
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white mt-1.5">
                  Collection Hubs, Packhouses & Temperature Control
                </h3>
                <p className="text-sm text-[#CBE0D5] mt-2.5 leading-relaxed">
                  Structured post-harvest infrastructure engineered to preserve freshness from
                  regional collection centers through pre-cooling, grading, warehousing, and
                  export container loading.
                </p>
              </div>
              <Link
                to="/infrastructure"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E0BE70] hover:text-white transition-colors"
              >
                <span>Inspect Infrastructure Capabilities</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#093826] flex flex-col">
            <div className="aspect-[16/9] overflow-hidden">
              <img
                src={ASSET_IMAGES.qualityLab}
                alt="Food safety analytical testing laboratory"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
                  05 · Quality & Certifications
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white mt-1.5">
                  Food Safety Testing & Export Compliance
                </h3>
                <p className="text-sm text-[#CBE0D5] mt-2.5 leading-relaxed">
                  Multi-checkpoint residue, moisture, and microbiological inspection protocols
                  aligned with international food safety frameworks. Certification IDs are
                  maintained as editable placeholders until verified in CMS.
                </p>
              </div>
              <Link
                to="/quality"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E0BE70] hover:text-white transition-colors"
              >
                <span>Review Quality Policy & Testing Protocols</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SUSTAINABILITY & CSR HIGHLIGHT */}
      <section className="gsap-reveal bg-[#F5F9F6] py-16 sm:py-20 border-b border-[#0B462E]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#0B462E]/15 shadow-sm">
            <img
              src={ASSET_IMAGES.sustainabilitySolar}
              alt="Solar power and rainwater conservation on agricultural estate"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover aspect-[16/10]"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
              06 · Sustainability & CSR
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] text-balance">
              Water Stewardship, Clean Energy & Rural Community Resilience
            </h2>
            <p className="text-sm sm:text-base text-[#365245] leading-relaxed">
              Growing Today. Sustaining Tomorrow. Our operational blueprint prioritizes micro-irrigation
              adoption, packhouse solar integration, organic waste composting, and equitable farmer
              extension support.
            </p>
            <ul className="space-y-2.5 text-sm text-[#1F3D2F]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F6845] shrink-0" />
                <span>Rainwater harvesting & drip-irrigation water efficiency initiatives</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F6845] shrink-0" />
                <span>Organic biomass conversion and circular packhouse waste management</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F6845] shrink-0" />
                <span>Farmer training workshops and transparent procurement partnerships</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/sustainability"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-sm font-semibold px-5 py-3 transition-colors"
              >
                <span>Explore Sustainability & CSR</span>
                <ArrowRight className="w-4 h-4 text-[#E0BE70]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE 3D GLOBAL PRESENCE GLOBE */}
      <section className="gsap-reveal bg-white py-16 sm:py-22 border-b border-[#0B462E]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
                07 · Global Presence
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] mt-2">
                Connecting Domestic Markets & International Trade Corridors
              </h2>
              <p className="text-sm text-[#4A6357] mt-2">
                Explore configurable trade routes across domestic distribution hubs and international
                import/export corridors. Click markers or corridor tabs to inspect details.
              </p>
            </div>
            <Link
              to="/global-presence"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5D3B] hover:text-[#062C1E] whitespace-nowrap"
            >
              <span>Open Global Trade & Export Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <GlobalTradeGlobe3D />
        </div>
      </section>

      {/* 8. NEWS & MEDIA + FINAL CONTACT CTA */}
      <section className="gsap-reveal bg-[#F5F9F6] py-16 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C59B43]">
                08 · News & Media
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] mt-2">
                Corporate Updates & Press Briefings
              </h2>
            </div>
            <Link
              to="/news"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5D3B] hover:text-[#062C1E]"
            >
              <span>View News & Media Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestNews.map((item) => (
              <Link
                key={item.id}
                to="/news"
                className="rounded-2xl overflow-hidden bg-white border border-[#0B462E]/12 hover:border-[#C59B43]/60 transition-colors flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#E5EEE9]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-[#7A6330]">
                    {item.kind.toUpperCase()}
                    {item.publishedDate && item.publishedDate !== 'Editable Date'
                      ? ` · ${item.publishedDate}`
                      : ''}
                  </p>
                  <h3 className="font-editorial text-xl font-bold text-[#073B26] mt-1.5">
                    {item.title.replace(/^\[Editable[^\]]*\]\s*/i, '')}
                  </h3>
                  <p className="text-xs text-[#4C675A] mt-2 line-clamp-3 flex-1">
                    {item.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Contact CTA Banner */}
          <div className="rounded-2xl bg-[#062C1E] text-white p-8 sm:p-12 border border-[#C59B43]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E0BE70]">
                <ShieldCheck className="w-4 h-4" />
                <span>Direct Buyer, Supplier & Farmer Onboarding</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
                Partner With Samati Agro Group
              </h2>
              <p className="text-sm sm:text-base text-[#CBE0D5]">
                Connect with our commercial desk for seasonal crop programs, private-label food
                processing, supplier registration, or international container enquiries.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C59B43] hover:bg-[#D7AE57] text-[#062C1E] font-semibold text-sm px-6 py-3.5 transition-colors whitespace-nowrap"
              >
                <span>Open Trade & Contact Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
