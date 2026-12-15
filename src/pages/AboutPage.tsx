import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, HeartHandshake, ShieldCheck } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const AboutPage: React.FC = () => {
  const { getPageBySlug } = useCms();
  const aboutPage = getPageBySlug('about');

  const leadershipSlots = [
    {
      role: 'Chairperson & Managing Director',
      name: 'Shri Shivam Sharad Chavan',
      focus: 'Group Strategy, Grower Ecosystems & Global Institutional Partnerships',
    },
  ];

  const values = [
    {
      title: 'Grower-First Accountability',
      desc: 'Long-term procurement relationships grounded in transparent grading and timely agronomic guidance.',
      icon: HeartHandshake,
    },
    {
      title: 'Verified Food Safety',
      desc: 'Every batch is structured for multi-point sampling, moisture control, and full lot traceability.',
      icon: ShieldCheck,
    },
    {
      title: 'Sustainable Stewardship',
      desc: 'Balancing productive agricultural yields with water conservation, soil biology, and clean packhouse energy.',
      icon: Compass,
    },
    {
      title: 'Global Commercial Discipline',
      desc: 'Consistent export packaging, customs readiness, and reliable supply scheduling for domestic and international buyers.',
      icon: Eye,
    },
  ];

  return (
    <div>
      <SeoHead
        route="/about"
        defaultTitle="About Us | SAMATI AGRO GROUP"
        defaultDescription="Learn about Samati Agro Group's vision, mission, leadership governance, core values, and agricultural stewardship."
      />
      <PageHeroBanner
        kicker="About Us"
        title={aboutPage?.title || 'Rooted in Stewardship, Built for Global Trade'}
        subtitle={
          aboutPage?.heroDescription ||
          'An international agricultural enterprise uniting multiple agri-business verticals with grower-first accountability.'
        }
        imageUrl={ASSET_IMAGES.heroFarmland}
        imageAlt="Samati Agro Group agricultural landscape"
      />

      {/* Story & Overview */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
              Our Story & Mandate
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#073B26] mt-2">
              Enterprise Structure Designed for Transparency
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4 text-[#2C473A] leading-relaxed">
            <p>
              SAMATI AGRO GROUP operates as a multi-vertical agricultural group bridging farming
              communities with modern retail, food processors, and international importers.
            </p>
            <p className="rounded-xl bg-[#F2F7F4] border border-[#0B462E]/12 p-5 text-sm text-[#395547]">
              {aboutPage?.bodyText && !aboutPage.bodyText.includes('[Editable Corporate Narrative]')
                ? aboutPage.bodyText
                : 'Headquartered in Karad, Maharashtra under the leadership of Chairperson Shri Shivam Sharad Chavan, SAMATI AGRO GROUP integrates grower partnerships, post-harvest handling, food processing, and domestic and international agricultural trade.'}
            </p>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#0B462E]/10">
          <div className="rounded-2xl bg-[#062C1E] text-white p-8 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
              Vision
            </p>
            <h3 className="font-editorial text-2xl font-bold">Growing Today. Sustaining Tomorrow.</h3>
            <p className="text-sm text-[#CBE0D5] leading-relaxed">
              [Editable Vision Statement — Configure in Admin CMS] To build an internationally trusted
              agricultural ecosystem where grower prosperity, soil stewardship, and food-grade
              traceability advance together.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#0B462E]/15 p-8 space-y-3">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
              Mission
            </p>
            <h3 className="font-editorial text-2xl font-bold text-[#073B26]">
              Connecting Harvest Integrity With Global Markets
            </h3>
            <p className="text-sm text-[#395547] leading-relaxed">
              [Editable Mission Statement — Configure in Admin CMS] To deliver consistent,
              laboratory-tested agricultural produce, commodities, and processed foods while
              equipping partner farmers with resilient agronomy practices.
            </p>
          </div>
        </div>

        {/* Chairman's Message */}
        <div className="rounded-2xl bg-[#F5F9F6] border border-[#0B462E]/12 p-8 sm:p-10 space-y-4">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
            Chairman’s Message
          </p>
          <blockquote className="font-editorial text-2xl sm:text-3xl text-[#073B26] leading-snug max-w-4xl">
            “Sustainable global trade begins with respect for the farmer, precision in post-harvest
            handling, and uncompromising honesty in every shipment.”
          </blockquote>
          <p className="text-xs font-medium text-[#526D60]">
            Shri Shivam Sharad Chavan · Chairperson & Managing Director, SAMATI AGRO GROUP
          </p>
        </div>

        {/* Core Values */}
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
            Core Values
          </p>
          <h2 className="font-editorial text-3xl font-bold text-[#073B26] mt-1 mb-6">
            Principles Guiding Every Harvest & Shipment
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="rounded-xl bg-white border border-[#0B462E]/12 p-6">
                  <Icon className="w-6 h-6 text-[#0B5D3B] mb-3" />
                  <h3 className="font-editorial text-xl font-bold text-[#073B26]">{v.title}</h3>
                  <p className="text-sm text-[#4A6357] mt-2 leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leadership & Management */}
        <div className="pt-4 border-t border-[#0B462E]/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C59B43]">
                Leadership & Management
              </p>
              <h2 className="font-editorial text-3xl font-bold text-[#073B26] mt-1">
                Executive Governance Team
              </h2>
            </div>
            <Link
              to="/corporate"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B5D3B] hover:text-[#062C1E]"
            >
              <span>View Corporate Governance & Policies</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 max-w-xl gap-6">
            {leadershipSlots.map((leader) => (
              <div
                key={leader.role}
                className="rounded-xl bg-white border border-[#0B462E]/12 p-6 space-y-2"
              >
                <p className="text-xs font-semibold text-[#8B6A24]">{leader.role}</p>
                <h3 className="font-editorial text-xl font-bold text-[#073B26]">{leader.name}</h3>
                <p className="text-sm text-[#4A6357]">{leader.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
