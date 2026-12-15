import React from 'react';
import { FileText, Landmark, Scale } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { EnquiryFormBlock } from '../components/ui/EnquiryFormBlock';
import { SeoHead } from '../components/ui/SeoHead';

export const CorporatePage: React.FC = () => {
  const governancePolicies = [
    {
      title: 'Code of Ethical Sourcing & Grower Fair Practice',
      status: '[Editable Policy Document — Upload PDF URL in Admin CMS]',
    },
    {
      title: 'Food Safety & Traceability Governance Charter',
      status: '[Editable Policy Document — Upload PDF URL in Admin CMS]',
    },
    {
      title: 'Environmental, Water & Workplace Safety Policy',
      status: '[Editable Policy Document — Upload PDF URL in Admin CMS]',
    },
    {
      title: 'Anti-Bribery & International Trade Compliance Policy',
      status: '[Editable Policy Document — Upload PDF URL in Admin CMS]',
    },
  ];

  const annualReportPlaceholders = [
    {
      period: 'Corporate Annual Report (Template Slot)',
      note: 'Attach verified audited financial statements and statutory disclosures via Admin CMS before external investor distribution.',
    },
    {
      period: 'ESG & Grower Impact Disclosure (Template Slot)',
      note: 'Publish audited sustainability metrics, packhouse energy records, and community development summaries here.',
    },
  ];

  return (
    <div>
      <SeoHead
        route="/corporate"
        defaultTitle="Corporate & Investors | SAMATI AGRO GROUP"
        defaultDescription="Corporate governance, compliance policies, annual report placeholders, and investor relations desk for Samati Agro Group."
      />
      <PageHeroBanner
        kicker="Corporate & Investors"
        title="Governance, Statutory Policies & Investor Relations"
        subtitle="Structured oversight supporting institutional buyers, banking partners, and strategic stakeholders."
        imageUrl={ASSET_IMAGES.coldStorage}
        imageAlt="Samati Agro Group corporate facility"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-2.5">
            <Landmark className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Board & Committee Oversight
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              [Editable Governance Structure — Configure board composition and statutory registration
              identifiers in Admin CMS].
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-2.5">
            <Scale className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Compliance & Ethics
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Zero-tolerance adherence to food safety laws, customs regulations, and transparent
              grower settlement standards.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-2.5">
            <FileText className="w-6 h-6 text-[#0B5D3B]" />
            <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
              Financial Disclosures
            </h2>
            <p className="text-sm text-[#4A6357] leading-relaxed">
              Verified annual financial reports and corporate filings are published exclusively from
              audited records—no estimated or placeholder figures are displayed.
            </p>
          </div>
        </div>

        {/* Policies & Annual Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-7 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">
              Corporate Policies Registry
            </h3>
            <div className="divide-y divide-[#0B462E]/10">
              {governancePolicies.map((pol) => (
                <div key={pol.title} className="py-3.5">
                  <p className="text-sm font-semibold text-[#073B26]">{pol.title}</p>
                  <p className="text-xs text-[#6B5728] font-mono mt-1">{pol.status}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F9F6] border border-[#0B462E]/12 p-7 space-y-4">
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">
              Annual Reports & Investor Filings
            </h3>
            <div className="space-y-4">
              {annualReportPlaceholders.map((rep) => (
                <div
                  key={rep.period}
                  className="rounded-xl bg-white border border-[#0B462E]/10 p-5 space-y-1.5"
                >
                  <p className="text-sm font-semibold text-[#073B26]">{rep.period}</p>
                  <p className="text-xs text-[#4A6357] leading-relaxed">{rep.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <EnquiryFormBlock
          defaultType="general"
          defaultProductInterest="Investor & Corporate Relations"
          heading="Investor & Institutional Stakeholder Desk"
          subheading="Request verified corporate filings, governance documentation, or institutional partnership briefings."
          allowTypeSwitch={false}
        />
      </section>
    </div>
  );
};
