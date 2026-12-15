import React, { useState } from 'react';
import { Building2, FlaskConical, Snowflake, Sprout, Truck, Warehouse } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

const FACILITY_STAGES = [
  {
    id: 'farms',
    label: '01. Partner Farms',
    icon: Sprout,
    summary:
      'Cultivation zones monitored for soil nutrition, drip irrigation efficiency, and harvest maturity readiness.',
    specs: ['Plot-level harvest logging', 'Agronomy field scouting', 'Editable acreage placeholder in CMS'],
    image: ASSET_IMAGES.heroFarmland,
  },
  {
    id: 'collection',
    label: '02. Collection Centres',
    icon: Building2,
    summary:
      'Regional intake hubs positioned near farming clusters for rapid weight verification, initial sorting, and crate dispatch.',
    specs: ['Digital weighbridge & batch tagging', 'Primary field-heat removal', 'Direct grower settlement records'],
    image: ASSET_IMAGES.freshProduce,
  },
  {
    id: 'cold-storage',
    label: '03. Cold Storage & Pre-Cooling',
    icon: Snowflake,
    summary:
      'Multi-zone temperature and humidity controlled chambers engineered to extend shelf life across fresh fruits and vegetables.',
    specs: ['Forced-air pre-cooling bays', 'Continuous digital thermal logging', 'Dedicated commodity-specific chambers'],
    image: ASSET_IMAGES.coldStorage,
  },
  {
    id: 'warehouses',
    label: '04. Dry Warehousing',
    icon: Warehouse,
    summary:
      'Pest-managed, palletized dry storage facilities protecting cleaned cereal grains, pulses, and shelf-stable goods.',
    specs: ['Moisture-monitored pallet racking', 'FIFO / FEFO lot rotation', 'Container stuffing dock'],
    image: ASSET_IMAGES.grainsPulses,
  },
  {
    id: 'processing',
    label: '05. Processing & Grading Lines',
    icon: FlaskConical,
    summary:
      'Food-grade stainless washing, optical grading, sortex grain cleaning, and aseptic pulp preparation infrastructure.',
    specs: ['Hygienic food-contact surfaces', 'Metal detection & optical sorting', 'Automated export carton labelling'],
    image: ASSET_IMAGES.qualityLab,
  },
  {
    id: 'supply-chain',
    label: '06. Supply Chain & Logistics',
    icon: Truck,
    summary:
      'Coordinated refrigerated road fleet and port-bound container logistics linking inland facilities to domestic & global markets.',
    specs: ['Reefer dispatch scheduling', 'Pre-shipment export sealing', 'Real-time dispatch coordination'],
    image: ASSET_IMAGES.sustainabilitySolar,
  },
];

export const InfrastructurePage: React.FC = () => {
  const [activeId, setActiveId] = useState(FACILITY_STAGES[2].id);
  const current = FACILITY_STAGES.find((s) => s.id === activeId) || FACILITY_STAGES[0];

  return (
    <div>
      <SeoHead
        route="/infrastructure"
        defaultTitle="Infrastructure & Cold Chain | SAMATI AGRO GROUP"
        defaultDescription="Explore Samati Agro Group infrastructure: farms, collection centres, warehouses, cold storage, processing facilities, quality control, and supply chain."
      />
      <PageHeroBanner
        kicker="Infrastructure & Supply Chain"
        title="Integrated Cold-Chain, Packhouse & Warehousing Architecture"
        subtitle="Six interconnected operational stages preserving harvest quality from regional farms to domestic retail and export ports."
        imageUrl={ASSET_IMAGES.coldStorage}
        imageAlt="Modern agricultural packhouse and cold storage"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-12">
        {/* Interactive Chain Explorer */}
        <div className="flex flex-wrap gap-2">
          {FACILITY_STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveId(stage.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeId === stage.id
                  ? 'bg-[#0B462E] text-white'
                  : 'bg-white border border-[#0B462E]/15 text-[#1F3D2F] hover:border-[#0B5D3B]'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-[#0B462E]/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#E5EEE9]">
            <img
              src={current.image}
              alt={current.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
              Infrastructure Stage
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26]">
              {current.label}
            </h2>
            <p className="text-base text-[#365245] leading-relaxed">{current.summary}</p>
            <ul className="space-y-2 pt-3 border-t border-[#0B462E]/10 text-sm text-[#1F3D2F]">
              {current.specs.map((sp) => (
                <li key={sp} className="flex items-center gap-2.5">
                  <span className="text-[#C59B43] font-bold">·</span>
                  <span>{sp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* All Stages Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FACILITY_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveId(stage.id)}
                className={`text-left rounded-2xl p-6 border transition-colors cursor-pointer ${
                  activeId === stage.id
                    ? 'bg-[#062C1E] text-white border-[#C59B43]'
                    : 'bg-white text-[#0C1F17] border-[#0B462E]/12 hover:border-[#0B5D3B]/40'
                }`}
              >
                <Icon
                  className={`w-6 h-6 mb-3 ${
                    activeId === stage.id ? 'text-[#E0BE70]' : 'text-[#0B5D3B]'
                  }`}
                />
                <h3 className="font-editorial text-xl font-bold">{stage.label}</h3>
                <p
                  className={`text-sm mt-2 leading-relaxed ${
                    activeId === stage.id ? 'text-[#D4E6DD]' : 'text-[#4A6357]'
                  }`}
                >
                  {stage.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
