import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Factory, Globe2, Leaf, Package, Ship, Sprout, Store } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { TiltCard3D } from '../components/ui/TiltCard3D';
import { SeoHead } from '../components/ui/SeoHead';

const BUSINESS_DIVISIONS = [
  {
    id: 'produce',
    name: 'Agricultural Produce',
    icon: Sprout,
    summary:
      'Orchard fruits and seasonal field vegetables procured directly from partner grower clusters and conditioned at temperature-controlled packhouses.',
    capabilities: [
      'Pre-cooling within hours of field harvest',
      'Optical sizing, washing & export-grade carton packing',
      'Batch-level farm plot traceability',
    ],
    ctaTo: '/products',
    ctaLabel: 'Browse Fresh Produce',
  },
  {
    id: 'commodities',
    name: 'Grains, Pulses & Commodities',
    icon: Package,
    summary:
      'Standardized cereal grains, pulses, lentils, and oilseeds cleaned, moisture-calibrated, and packed for bulk commercial contracts.',
    capabilities: [
      'Multi-stage gravity cleaning & color sortex grading',
      'Moisture & purity laboratory verification per lot',
      '25 kg, 50 kg & jumbo tote containerization',
    ],
    ctaTo: '/products',
    ctaLabel: 'Explore Commodities',
  },
  {
    id: 'processing',
    name: 'Food Processing',
    icon: Factory,
    summary:
      'Value-added aseptic fruit pulps, concentrates, and dehydrated culinary ingredients engineered for industrial food & beverage brands.',
    capabilities: [
      'Hygienic stainless-steel processing lines',
      'Aseptic drum & bag-in-box industrial packaging',
      'Consistent Brix, pH & microbiological control',
    ],
    ctaTo: '/infrastructure',
    ctaLabel: 'View Processing Infrastructure',
  },
  {
    id: 'inputs',
    name: 'Agricultural Inputs',
    icon: Leaf,
    summary:
      'Balanced crop nutrition, microbial soil conditioners, and field agronomy support designed to strengthen grower productivity and soil health.',
    capabilities: [
      'Soil health diagnostics & crop-stage nutrition schedules',
      'Bio-fertilizers and organic carbon soil enhancers',
      'Partner farmer extension workshops',
    ],
    ctaTo: '/farmers',
    ctaLabel: 'Farmer Input Programs',
  },
  {
    id: 'domestic',
    name: 'Domestic Trade',
    icon: Store,
    summary:
      'Reliable B2B wholesale supply serving organized retail chains, regional distributors, institutional kitchens, and food manufacturers.',
    capabilities: [
      'Scheduled weekly & seasonal contract fulfillment',
      'Regional warehouse buffer inventory',
      'Consistent grade specification compliance',
    ],
    ctaTo: '/contact',
    ctaLabel: 'Domestic Trade Desk',
  },
  {
    id: 'international',
    name: 'International Trade',
    icon: Globe2,
    summary:
      'Cross-border agricultural trade desk connecting verified harvests with global supermarket importers, food processors, and commodity buyers.',
    capabilities: [
      'Destination-specific phytosanitary & MRL compliance',
      'Reefer ocean & air-freight cold-chain coordination',
      'Dedicated export documentation team',
    ],
    ctaTo: '/global-presence',
    ctaLabel: 'Explore Global Corridors',
  },
  {
    id: 'import-export',
    name: 'Import & Export Operations',
    icon: Ship,
    summary:
      'Two-way agricultural import/export facilitation covering customs documentation, inspection coordination, and port-to-warehouse logistics.',
    capabilities: [
      'FOB, CIF, and CFR commercial shipment terms',
      'Pre-shipment third-party inspection readiness',
      'Custom private-label & buyer-specified packaging',
    ],
    ctaTo: '/contact',
    ctaLabel: 'Submit Import / Export Enquiry',
  },
];

export const BusinessesPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(BUSINESS_DIVISIONS[0].id);
  const active = BUSINESS_DIVISIONS.find((b) => b.id === selectedId) || BUSINESS_DIVISIONS[0];

  return (
    <div>
      <SeoHead
        route="/businesses"
        defaultTitle="Our Businesses | SAMATI AGRO GROUP"
        defaultDescription="Explore Samati Agro Group's seven business divisions: agricultural produce, commodities, food processing, agri-inputs, domestic trade, international trade, and import/export."
      />
      <PageHeroBanner
        kicker="Our Businesses"
        title="Seven Integrated Agricultural Business Verticals"
        subtitle="From farm inputs and fresh produce to food processing and cross-border import/export operations."
        imageUrl={ASSET_IMAGES.coldStorage}
        imageAlt="Samati Agro Group processing and packhouse operations"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-14">
        {/* Interactive Division Selector & Spotlight */}
        <div className="rounded-2xl bg-[#062C1E] text-white p-6 sm:p-10 border border-[#C59B43]/30">
          <div className="flex flex-wrap gap-2 pb-6 border-b border-white/10">
            {BUSINESS_DIVISIONS.map((div) => (
              <button
                key={div.id}
                type="button"
                onClick={() => setSelectedId(div.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedId === div.id
                    ? 'bg-[#C59B43] text-[#062C1E]'
                    : 'bg-[#0B3B28] text-[#D7E8DF] hover:bg-[#114E36]'
                }`}
              >
                {div.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
                Division Spotlight
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white">
                {active.name}
              </h2>
              <p className="text-base text-[#D4E6DD] leading-relaxed">{active.summary}</p>
              <div className="pt-2">
                <Link
                  to={active.ctaTo}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C59B43] hover:bg-[#D5AE56] text-[#062C1E] font-semibold text-sm px-5 py-2.5 transition-colors"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[#0B3D2A] border border-white/10 p-6 space-y-3">
              <p className="text-xs font-semibold tracking-wide uppercase text-[#E0BE70]">
                Core Operational Capabilities
              </p>
              <ul className="space-y-2.5 text-sm text-[#E4EFE9]">
                {active.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5">
                    <span className="text-[#C59B43] font-bold">·</span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 3D Tilt Grid of All 7 Divisions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BUSINESS_DIVISIONS.map((div) => {
            const Icon = div.icon;
            return (
              <TiltCard3D key={div.id} className="h-full">
                <div className="h-full rounded-2xl bg-white border border-[#0B462E]/12 p-7 flex flex-col justify-between shadow-xs hover:border-[#C59B43]/60 transition-colors">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-[#EAF4EE] text-[#0B5D3B] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-2xl font-bold text-[#073B26]">{div.name}</h3>
                    <p className="text-sm text-[#4A6357] mt-2 leading-relaxed">{div.summary}</p>
                  </div>
                  <Link
                    to={div.ctaTo}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5D3B] hover:text-[#062C1E] mt-6"
                  >
                    <span>{div.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>
    </div>
  );
};
