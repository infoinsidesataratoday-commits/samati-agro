import React, { useState } from 'react';
import { BookOpen, Sprout, Users } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { EnquiryFormBlock } from '../components/ui/EnquiryFormBlock';
import { SeoHead } from '../components/ui/SeoHead';

const CROP_ADVISORIES = [
  {
    crop: 'Orchard Fruit Clusters',
    season: 'Pre-Flowering & Fruit Set',
    guidance:
      'Balanced micronutrient fertigation, canopy airflow pruning, and moisture-stress monitoring ahead of export harvest windows.',
  },
  {
    crop: 'Field Vegetables',
    season: 'Vegetative & Harvest',
    guidance:
      'Drip-schedule calibration, integrated pest scouting, and early-morning picking protocols to reduce field heat prior to packhouse intake.',
  },
  {
    crop: 'Cereal Grains & Pulses',
    season: 'Maturity & Threshing',
    guidance:
      'Optimal harvest moisture thresholds, clean drying floors, and hermetic post-harvest bag storage prior to collection-hub grading.',
  },
];

export const FarmersPage: React.FC = () => {
  const [activeCrop, setActiveCrop] = useState(0);

  return (
    <div>
      <SeoHead
        route="/farmers"
        defaultTitle="Farmer Partnerships & Advisory | SAMATI AGRO GROUP"
        defaultDescription="Partner with Samati Agro Group: grower registration, crop advisory, agronomy support, and transparent procurement partnerships."
      />
      <PageHeroBanner
        kicker="Farmers & Grower Network"
        title="Partnering With Growers for Resilient Yields & Direct Market Access"
        subtitle="Transparent collection-centre grading, seasonal crop advisories, and structured procurement partnerships."
        imageUrl={ASSET_IMAGES.heroFarmland}
        imageAlt="Lush green terraced farms"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {/* Three Partnership Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <Users className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Direct Grower Partnerships
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Collaborating with individual progressive growers and farmer producer collectives to
              streamline market linkages and reduce post-harvest wastage.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <Sprout className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Agronomy & Input Support
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Field agronomists guide soil health testing, irrigation scheduling, and residue-conscious
              crop protection aligned with domestic and export tolerances.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <BookOpen className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Transparent Grading & Records
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Standardized weight, moisture, and quality inspection protocols at regional collection
              hubs ensure clarity across every harvest lot.
            </p>
          </div>
        </div>

        {/* Crop Information & Advisory */}
        <div className="rounded-2xl bg-[#062C1E] text-white p-6 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
                Crop Information & Seasonal Advisory
              </p>
              <h2 className="font-editorial text-3xl font-bold text-white mt-1">
                Agronomy Best-Practice Guidelines
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CROP_ADVISORIES.map((c, idx) => (
                <button
                  key={c.crop}
                  type="button"
                  onClick={() => setActiveCrop(idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeCrop === idx
                      ? 'bg-[#C59B43] text-[#062C1E]'
                      : 'bg-[#0B3D2A] text-[#D7E8DF] hover:bg-[#125239]'
                  }`}
                >
                  {c.crop}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#093826] border border-white/10 p-6 space-y-2">
            <p className="text-xs font-medium text-[#E0BE70]">
              Active Stage: {CROP_ADVISORIES[activeCrop].season}
            </p>
            <h3 className="font-editorial text-2xl font-bold">
              {CROP_ADVISORIES[activeCrop].crop}
            </h3>
            <p className="text-sm text-[#D4E6DD] leading-relaxed">
              {CROP_ADVISORIES[activeCrop].guidance}
            </p>
          </div>
        </div>

        {/* Farmer Stories Placeholder + Farmer Registration Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
              Partner Grower Profiles
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#073B26]">
              Farmer Stories & Field Notes
            </h2>
            <div className="rounded-2xl bg-[#F5F9F6] border border-[#0B462E]/12 p-6 space-y-3">
              <p className="text-xs font-semibold text-[#8B6A24]">
                Verified Case Profiles Pending CMS Publication
              </p>
              <p className="text-sm text-[#395547] leading-relaxed">
                Samati Agro Group publishes only verified, consent-backed partner grower stories
                with real harvest records. Authorized editors can add documented farmer field
                stories via the Admin CMS News & Media workspace.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryFormBlock
              defaultType="farmer"
              heading="Farmer & Grower Cooperative Registration"
              subheading="Register your farm plot or Farmer Producer Organization (FPO) to connect with our regional procurement & agronomy desk."
              allowTypeSwitch={false}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
