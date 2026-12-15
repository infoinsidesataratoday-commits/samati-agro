import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, Microscope, ShieldCheck } from 'lucide-react';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const QualityPage: React.FC = () => {
  const certificationPlaceholders = [
    {
      framework: 'Food Safety Management (ISO 22000 / HACCP Alignment)',
      scope: 'Packhouse hygiene, processing lines & cold storage',
      status: '[Certificate ID & Validity — Editable in Admin CMS]',
    },
    {
      framework: 'Good Agricultural Practices (GLOBALG.A.P. Readiness)',
      scope: 'Partner orchard & vegetable cluster traceability',
      status: '[Registration Number Pending Verification]',
    },
    {
      framework: 'Phytosanitary & Export Quality Compliance',
      scope: 'Pre-shipment botanical & MRL screening per destination',
      status: '[Configured Per Consignment Lot]',
    },
    {
      framework: 'BRCGS / FSSC Packaging & Facility Standards',
      scope: 'Value-added processed foods & aseptic lines',
      status: '[Audit Schedule — Editable in Admin CMS]',
    },
  ];

  return (
    <div>
      <SeoHead
        route="/quality"
        defaultTitle="Quality & Certifications | SAMATI AGRO GROUP"
        defaultDescription="Explore Samati Agro Group's quality policy, food safety testing protocols, inspection workflows, and certification compliance."
      />
      <PageHeroBanner
        kicker="Quality & Certifications"
        title="Laboratory Testing, Food Safety & Lot-Level Traceability"
        subtitle="Structured inspection from incoming harvest intake through pre-shipment release."
        imageUrl={ASSET_IMAGES.qualityLab}
        imageAlt="Agricultural testing and food safety laboratory"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-16">
        {/* Quality Policy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
              Quality Policy
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26]">
              Every Batch Measured Before It Moves
            </h2>
            <p className="text-base text-[#365245] leading-relaxed">
              SAMATI AGRO GROUP maintains a strict quality gate across all agricultural divisions.
              Raw harvests, grains, and processed foods are evaluated against buyer grade tables,
              moisture caps, foreign-matter limits, and food-safety screening before dispatch.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white border border-[#0B462E]/12 p-5 space-y-2">
              <Microscope className="w-5 h-5 text-[#0B5D3B]" />
              <h3 className="font-editorial text-lg font-bold text-[#073B26]">Lab Screening</h3>
              <p className="text-xs text-[#4A6357]">
                Brix, moisture, grading size, and residue sample verification.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#0B462E]/12 p-5 space-y-2">
              <ClipboardCheck className="w-5 h-5 text-[#0B5D3B]" />
              <h3 className="font-editorial text-lg font-bold text-[#073B26]">Lot Traceability</h3>
              <p className="text-xs text-[#4A6357]">
                Farm-cluster intake tags linked directly to final carton codes.
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#0B462E]/12 p-5 space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#0B5D3B]" />
              <h3 className="font-editorial text-lg font-bold text-[#073B26]">Port Readiness</h3>
              <p className="text-xs text-[#4A6357]">
                Third-party surveyor inspection and phytosanitary documentation.
              </p>
            </div>
          </div>
        </div>

        {/* Certification Compliance Matrix (No Invented Certificate Numbers) */}
        <div className="rounded-2xl bg-white border border-[#0B462E]/15 overflow-hidden shadow-xs">
          <div className="p-6 sm:p-8 border-b border-[#0B462E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
                Compliance Registry
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#073B26] mt-1">
                Quality & Food Safety Frameworks
              </h2>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B5D3B] hover:text-[#062C1E]"
            >
              <span>Request Buyer QA Dossier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F9F6] border-b border-[#0B462E]/10 text-xs font-semibold text-[#365245]">
                  <th className="py-3.5 px-6">Standard / Protocol</th>
                  <th className="py-3.5 px-6">Operational Scope</th>
                  <th className="py-3.5 px-6">Verification Status (CMS Editable)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B462E]/10 text-sm">
                {certificationPlaceholders.map((row) => (
                  <tr key={row.framework}>
                    <td className="py-4 px-6 font-semibold text-[#073B26] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0F6845] shrink-0" />
                      <span>{row.framework}</span>
                    </td>
                    <td className="py-4 px-6 text-[#4A6357]">{row.scope}</td>
                    <td className="py-4 px-6 font-mono text-xs text-[#6B5728]">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
