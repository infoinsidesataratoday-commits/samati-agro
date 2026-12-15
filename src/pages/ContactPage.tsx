import React from 'react';
import { Globe2, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { EnquiryFormBlock } from '../components/ui/EnquiryFormBlock';
import { SeoHead } from '../components/ui/SeoHead';

export const ContactPage: React.FC = () => {
  const { settings } = useCms();

  const whatsappDigits = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Samati Agro Group, I would like to connect regarding trade or supplier enquiries.'
      )}`
    : null;

  return (
    <div>
      <SeoHead
        route="/contact"
        defaultTitle="Contact & Trade Enquiries | SAMATI AGRO GROUP"
        defaultDescription="Contact Samati Agro Group for general enquiries, supplier onboarding, farmer partnerships, and international export enquiries."
      />
      <PageHeroBanner
        kicker="Contact & Trade Desk"
        title="Connect With Our Domestic, Export & Sourcing Teams"
        subtitle="Use our validated enquiry desk for buyer quotations, supplier registrations, or WhatsApp direct business messaging."
        imageUrl={ASSET_IMAGES.heroFarmland}
        imageAlt="Contact Samati Agro Group"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Configurable Locations & Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#062C1E] text-white p-7 space-y-5">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E0BE70]">
                Direct Channels
              </p>
              <h2 className="font-editorial text-3xl font-bold">
                {settings.siteName}
              </h2>

              <div className="space-y-4 text-sm text-[#D4E6DD]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E0BE70] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">Corporate Headquarters</p>
                    <p className="text-xs text-[#BBD5C8] mt-0.5">{settings.headquartersNote}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E0BE70] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">General Desk Email</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="text-xs text-[#E0BE70] hover:underline"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                {whatsappDigits && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#E0BE70] shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-white">Phone & WhatsApp</p>
                      <a
                        href={`tel:+${whatsappDigits}`}
                        className="text-xs text-[#E0BE70] hover:underline"
                      >
                        {settings.whatsappNumber}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Globe2 className="w-4 h-4 text-[#E0BE70] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">International Export Desk</p>
                    <a
                      href={`mailto:${settings.exportEmail}`}
                      className="text-xs text-[#E0BE70] hover:underline"
                    >
                      {settings.exportEmail}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2.5">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C59B43] hover:bg-[#D5AE56] text-[#062C1E] font-semibold text-sm px-5 py-3 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Message on WhatsApp Business</span>
                  </a>
                ) : (
                  <div className="rounded-lg bg-[#0A3A28] border border-white/15 p-3.5 text-xs text-[#CBE0D5]">
                    WhatsApp Business number is not configured yet. Administrators can set the
                    verified WhatsApp number in <span className="font-mono">/admin</span> → Website Settings.
                  </div>
                )}

                <a
                  href="https://www.instagram.com/samatiagro?hvrq=MWg5MDUxY2Q4ZG1sdw=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B3E2B] hover:bg-[#0F5239] text-white border border-white/20 font-semibold text-sm px-5 py-2.5 transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#E0BE70]" />
                  <span>Follow @samatiagro on Instagram</span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-2">
              <p className="text-xs font-semibold text-[#8B6A24]">Regional Facility Addresses</p>
              <p className="text-sm text-[#4A6357]">
                [Editable Packhouse & Warehouse Directory — Configure verified regional collection
                centres and cold-storage addresses in Admin CMS].
              </p>
            </div>
          </div>

          {/* Right: Multi-purpose Validated Enquiry Form */}
          <div className="lg:col-span-7">
            <EnquiryFormBlock
              defaultType="general"
              heading="General, Supplier & Export Enquiry"
              subheading="Select your enquiry category below. Every submission is validated and logged into the Samati Agro Group Admin Inbox."
              allowTypeSwitch
            />
          </div>
        </div>
      </section>
    </div>
  );
};
