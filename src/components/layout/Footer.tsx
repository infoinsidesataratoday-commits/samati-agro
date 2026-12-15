import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, MessageCircle, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCms } from '../../lib/cmsStore';
import { EMAIL_PATTERN } from '../../lib/types';
import { SamatiEmblemSvg } from '../three/SamatiEmblem3D';

export const Footer: React.FC = () => {
  const { settings, t, submitEnquiry } = useCms();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setFeedback('');
    try {
      await submitEnquiry({
        enquiryType: 'newsletter',
        fullName: 'Newsletter Subscriber',
        organization: 'Website Visitor',
        email: trimmed,
        phone: '',
        country: '',
        productInterest: 'Trade & Harvest Updates',
        message: 'Subscribed via footer newsletter form.',
      });
      setStatus('success');
      setFeedback('Subscribed. Your email has been recorded in our updates list.');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setFeedback(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    }
  };

  const whatsappDigits = settings.whatsappNumber.replace(/[^0-9]/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Hello Samati Agro Group, I would like to discuss a business enquiry.'
      )}`
    : null;

  return (
    <footer className="bg-[#062C1E] text-[#E4EFE9] border-t border-[#C59B43]/25">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand & Contact Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <SamatiEmblemSvg className="w-16 h-16 shrink-0" />
              <div>
                <p className="font-editorial text-xl font-bold text-white tracking-wide">
                  {settings.siteName}
                </p>
                <p className="text-xs text-[#E0BE70]">{settings.tagline}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-[#C4DBD0] pt-2">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B43] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.headquartersNote}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C59B43] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white transition-colors"
                >
                  {settings.contactEmail}
                </a>
              </p>
              {whatsappDigits && (
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C59B43] shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:+${whatsappDigits}`}
                    className="hover:text-white transition-colors"
                  >
                    {settings.whatsappNumber}
                  </a>
                </p>
              )}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6845] hover:bg-[#137D53] text-white text-xs font-semibold px-3.5 py-2 border border-[#C59B43]/30 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#E0BE70]" />
                  <span>{t.footer.whatsappChat}</span>
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B3E2B] hover:bg-[#0F5239] text-[#E0BE70] text-xs font-semibold px-3.5 py-2 border border-white/15 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Number Configurable in Admin CMS</span>
                </Link>
              )}
            </div>
          </div>

          {/* Grouped Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#E0BE70] uppercase">
              Enterprise
            </p>
            <ul className="space-y-2 text-sm text-[#C4DBD0]">
              <li><Link to="/about" className="hover:text-white transition-colors">{t.nav.about}</Link></li>
              <li><Link to="/businesses" className="hover:text-white transition-colors">{t.nav.ourBusinesses}</Link></li>
              <li><Link to="/products" className="hover:text-white transition-colors">{t.nav.products}</Link></li>
              <li><Link to="/quality" className="hover:text-white transition-colors">{t.nav.quality}</Link></li>
              <li><Link to="/corporate" className="hover:text-white transition-colors">{t.nav.corporate}</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#E0BE70] uppercase">
              Operations
            </p>
            <ul className="space-y-2 text-sm text-[#C4DBD0]">
              <li><Link to="/farmers" className="hover:text-white transition-colors">{t.nav.farmers}</Link></li>
              <li><Link to="/infrastructure" className="hover:text-white transition-colors">{t.nav.infrastructure}</Link></li>
              <li><Link to="/global-presence" className="hover:text-white transition-colors">{t.nav.globalPresence}</Link></li>
              <li><Link to="/sustainability" className="hover:text-white transition-colors">{t.nav.sustainability}</Link></li>
              <li><Link to="/news" className="hover:text-white transition-colors">{t.nav.news}</Link></li>
              <li><Link to="/careers" className="hover:text-white transition-colors">{t.nav.careers}</Link></li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#E0BE70] uppercase">
              {t.footer.newsletterTitle}
            </p>
            <p className="text-sm text-[#C4DBD0]">{t.footer.newsletterSubtitle}</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-1">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address for trade updates
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="flex-1 rounded-lg bg-[#041E14] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-[#7E9E8E] focus:outline-none focus:border-[#C59B43]"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#C59B43] hover:bg-[#D5AE56] text-[#062C1E] font-semibold text-sm px-4 py-2.5 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{status === 'submitting' ? 'Saving...' : t.footer.subscribe}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {feedback && (
              <p
                role="status"
                className={`text-xs flex items-center gap-1.5 ${
                  status === 'success' ? 'text-[#84E1B2]' : 'text-[#F8B4B4]'
                }`}
              >
                {status === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{feedback}</span>
              </p>
            )}

            <div className="pt-3 flex flex-wrap items-center gap-4 text-xs text-[#C4DBD0]">
              <a
                href="https://www.instagram.com/samatiagro?hvrq=MWg5MDUxY2Q4ZG1sdw=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B3E2B] hover:bg-[#0F5239] text-[#E0BE70] hover:text-white px-3.5 py-2 border border-white/15 transition-colors font-semibold"
              >
                <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Instagram · @samatiagro</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Copyright & Admin CMS Entry */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9ABBAE]">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/contact" className="hover:text-white transition-colors">
              Trade & Supplier Desk
            </Link>
            <Link to="/corporate" className="hover:text-white transition-colors">
              Governance & Policies
            </Link>
            <Link to="/admin" className="text-[#E0BE70] hover:underline font-medium">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
