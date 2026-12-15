import React from 'react';
import { Globe2, Ship, Store } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { GlobalTradeGlobe3D } from '../components/three/GlobalTradeGlobe3D';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { EnquiryFormBlock } from '../components/ui/EnquiryFormBlock';
import { SeoHead } from '../components/ui/SeoHead';

export const GlobalPresencePage: React.FC = () => {
  return (
    <div>
      <SeoHead
        route="/global-presence"
        defaultTitle="Global Presence & Trade | SAMATI AGRO GROUP"
        defaultDescription="Explore Samati Agro Group's interactive 3D global trade globe, domestic market reach, export/import operations, and trade enquiry desk."
      />
      <PageHeroBanner
        kicker="Global Presence"
        title="Connecting Regional Harvests to Domestic & International Buyers"
        subtitle="Explore configurable trade corridors in our interactive 3D globe and connect directly with our export and import operations desk."
        imageUrl={ASSET_IMAGES.coldStorage}
        imageAlt="Global agricultural trade and packhouse operations"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {/* Interactive 3D Globe */}
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
            Interactive 3D Trade Network
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#073B26]">
            Configurable Global Trade Corridors
          </h2>
          <p className="text-sm text-[#4A6357] max-w-2xl">
            Drag to rotate and scroll to zoom the 3D globe. Regional corridor destinations shown are
            structured placeholders ready to be configured with verified buyer markets in the Admin CMS.
          </p>
          <GlobalTradeGlobe3D heightClass="h-[460px] sm:h-[520px]" />
        </div>

        {/* Domestic, Exports, Imports Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <Store className="w-6 h-6 text-[#0B5D3B]" />
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">Domestic Markets</h3>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Serving organized retail chains, regional wholesalers, hospitality buyers, and domestic
              food processing plants with reliable multi-season supply contracts.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <Ship className="w-6 h-6 text-[#0B5D3B]" />
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">International Exports</h3>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Reefer ocean freight and air-cargo export execution with destination-compliant
              phytosanitary, customs, and private-label carton specifications.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-3">
            <Globe2 className="w-6 h-6 text-[#0B5D3B]" />
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">Strategic Imports</h3>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Sourcing specialty agricultural inputs, counter-seasonal produce, and processing
              machinery components for domestic market distribution.
            </p>
          </div>
        </div>

        {/* Trade Enquiry Form */}
        <EnquiryFormBlock
          defaultType="export"
          heading="International Trade & Export Enquiry"
          subheading="Specify your destination port, target Incoterms (FOB/CIF), and commodity requirements."
        />
      </section>
    </div>
  );
};
