import React from 'react';
import { Droplets, Recycle, Sun, Users } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const SustainabilityPage: React.FC = () => {
  const pillars = [
    {
      title: 'Water Conservation & Drip Precision',
      desc: 'Supporting partner farms in adopting micro-irrigation, rainwater harvesting basins, and soil moisture retention practices to reduce groundwater draw.',
      icon: Droplets,
    },
    {
      title: 'Clean Energy Integration',
      desc: 'Transitioning packhouse cold-storage roofs and irrigation pumping infrastructure toward solar renewable energy generation.',
      icon: Sun,
    },
    {
      title: 'Circular Waste & Biomass Management',
      desc: 'Converting packhouse organic trimmings and crop residues into nutrient-rich compost returned to partner farmland soils.',
      icon: Recycle,
    },
    {
      title: 'Rural Community & CSR Programs',
      desc: 'Investing in farmer agronomic training, safe workplace standards, and rural youth agricultural skill development.',
      icon: Users,
    },
  ];

  return (
    <div>
      <SeoHead
        route="/sustainability"
        defaultTitle="Sustainability & CSR | SAMATI AGRO GROUP"
        defaultDescription="Learn how Samati Agro Group integrates water conservation, solar clean energy, organic waste management, and rural community development."
      />
      <PageHeroBanner
        kicker="Sustainability & CSR"
        title="Growing Today. Sustaining Tomorrow."
        subtitle="Environmental responsibility, resource efficiency, and community resilience embedded across our agricultural value chain."
        imageUrl={ASSET_IMAGES.sustainabilitySolar}
        imageAlt="Solar arrays and rainwater conservation pond on farmland"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="rounded-2xl bg-white border border-[#0B462E]/12 p-8 space-y-3 shadow-xs"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EAF4EE] text-[#0B5D3B] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-editorial text-2xl font-bold text-[#073B26]">{p.title}</h2>
                <p className="text-sm text-[#4A6357] leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#062C1E] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
              Annual ESG Reporting Placeholder
            </p>
            <h2 className="font-editorial text-3xl font-bold">
              Measurable Environmental & Social Disclosures
            </h2>
            <p className="text-sm text-[#D4E6DD] leading-relaxed">
              Verified annual water savings, solar kWh output, and CSR beneficiary figures are
              published only after formal operational audits and can be updated directly inside
              the Admin CMS Pages & Corporate Reports workspace.
            </p>
          </div>
          <div className="lg:col-span-5 rounded-xl bg-[#0B3D2A] border border-white/10 p-6 space-y-2 text-xs text-[#CBE0D5]">
            <p className="font-semibold text-[#E0BE70]">Configurable ESG Indicators</p>
            <p>Water Saved per Hectare: [Editable in Admin CMS]</p>
            <p>Packhouse Solar Share: [Editable in Admin CMS]</p>
            <p>Compost Returned to Farms: [Editable in Admin CMS]</p>
          </div>
        </div>
      </section>
    </div>
  );
};
