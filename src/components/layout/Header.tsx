import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Globe, Menu, X } from 'lucide-react';
import { useCms } from '../../lib/cmsStore';
import type { LanguageCode } from '../../lib/types';
import { SamatiEmblem3D } from '../three/SamatiEmblem3D';

interface DropdownGroup {
  id: string;
  label: string;
  items: { label: string; to: string; desc: string }[];
}

export const Header: React.FC = () => {
  const { language, setLanguage, t } = useCms();
  const location = useLocation();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const dropdowns: DropdownGroup[] = [
    {
      id: 'company',
      label: t.nav.company,
      items: [
        { label: t.nav.about, to: '/about', desc: 'Story, vision, values & leadership' },
        { label: t.nav.corporate, to: '/corporate', desc: 'Governance, policies & investor desk' },
        { label: t.nav.careers, to: '/careers', desc: 'Open roles, internships & culture' },
      ],
    },
    {
      id: 'businesses',
      label: t.nav.businesses,
      items: [
        { label: t.nav.ourBusinesses, to: '/businesses', desc: 'Integrated agricultural verticals' },
        { label: t.nav.products, to: '/products', desc: 'Fresh produce, grains, pulses & processed foods' },
        { label: t.nav.quality, to: '/quality', desc: 'Food safety, testing & compliance' },
      ],
    },
    {
      id: 'operations',
      label: t.nav.operations,
      items: [
        { label: t.nav.farmers, to: '/farmers', desc: 'Partnerships, crop advisory & registration' },
        { label: t.nav.infrastructure, to: '/infrastructure', desc: 'Cold storage, packhouses & supply chain' },
        { label: t.nav.globalPresence, to: '/global-presence', desc: 'Domestic & international trade corridors' },
        { label: t.nav.sustainability, to: '/sustainability', desc: 'Water stewardship, solar & CSR' },
      ],
    },
  ];

  const languages: { code: LanguageCode; label: string }[] = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'HI' },
    { code: 'mr', label: 'MR' },
    { code: 'es', label: 'ES' },
  ];

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 w-full bg-white/95 border-b border-[#0B462E]/10 shadow-xs"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
        {/* Zone 1: Animated Samati Logo */}
        <Link
          to="/"
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B5D3B] rounded-md"
        >
          <SamatiEmblem3D variant="compact" showWordmark />
        </Link>

        {/* Zone 2: Desktop Navigation with Dropdowns */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#173327]"
        >
          <Link
            to="/"
            className={`hover:text-[#0B5D3B] transition-colors whitespace-nowrap shrink-0 py-2 ${
              location.pathname === '/' ? 'text-[#0B5D3B] font-semibold' : ''
            }`}
          >
            {t.nav.home}
          </Link>

          {dropdowns.map((group) => {
            const isOpen = openMenu === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenMenu(group.id)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenMenu(isOpen ? null : group.id)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className="inline-flex items-center gap-1 py-2 hover:text-[#0B5D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#C59B43]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-1 w-72 z-50">
                    <div className="rounded-xl bg-white border border-[#0B462E]/12 shadow-xl p-2">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`block rounded-lg px-3.5 py-2.5 transition-colors ${
                            location.pathname === item.to
                              ? 'bg-[#EAF4EE] text-[#073B26]'
                              : 'hover:bg-[#F3F8F5] text-[#0C1F17]'
                          }`}
                        >
                          <span className="block text-sm font-semibold">{item.label}</span>
                          <span className="block text-xs text-[#4D685B] mt-0.5">{item.desc}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            to="/news"
            className={`hover:text-[#0B5D3B] transition-colors whitespace-nowrap shrink-0 py-2 ${
              location.pathname === '/news' ? 'text-[#0B5D3B] font-semibold' : ''
            }`}
          >
            {t.nav.news}
          </Link>

          <Link
            to="/contact"
            className={`hover:text-[#0B5D3B] transition-colors whitespace-nowrap shrink-0 py-2 ${
              location.pathname === '/contact' ? 'text-[#0B5D3B] font-semibold' : ''
            }`}
          >
            {t.nav.contact}
          </Link>
        </nav>

        {/* Zone 3: Language Selector + Primary Enquiry CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <label className="sr-only" htmlFor="header-lang-select">
            Select language
          </label>
          <div className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#0B462E]/15 bg-[#F4F8F5] px-2 py-1">
            <Globe className="w-3.5 h-3.5 text-[#0B5D3B]" aria-hidden="true" />
            <select
              id="header-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-[#073B26] focus:outline-none cursor-pointer"
              aria-label="Language selector"
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-xs font-semibold px-4 py-2.5 border border-[#C59B43]/40 transition-colors whitespace-nowrap shrink-0"
          >
            {t.enquireNow}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#0B462E]/15 text-[#073B26] hover:bg-[#F3F8F5] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#0B462E]/10 bg-white max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#0B462E]/10">
            <span className="text-xs font-semibold text-[#4D685B]">Language</span>
            <div className="flex items-center gap-1">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                    language === l.code
                      ? 'bg-[#0B462E] text-white'
                      : 'bg-[#F3F8F5] text-[#173327]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/"
            className="block text-sm font-semibold text-[#073B26] py-1"
          >
            {t.nav.home}
          </Link>

          {dropdowns.map((group) => (
            <div key={group.id} className="space-y-1.5">
              <p className="text-xs font-semibold text-[#C59B43] tracking-wide">
                {group.label}
              </p>
              <div className="grid grid-cols-1 gap-1 pl-2">
                {group.items.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="py-1.5 text-sm text-[#173327] hover:text-[#0B5D3B]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-[#0B462E]/10 flex flex-col gap-2">
            <Link to="/news" className="text-sm font-medium text-[#173327] py-1">
              {t.nav.news}
            </Link>
            <Link to="/contact" className="text-sm font-medium text-[#173327] py-1">
              {t.nav.contact}
            </Link>
            <Link
              to="/contact"
              className="mt-2 w-full text-center rounded-lg bg-[#0B462E] text-white text-sm font-semibold py-2.5"
            >
              {t.enquireNow}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
