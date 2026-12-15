/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { CmsProvider } from './lib/cmsStore';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { BusinessesPage } from './pages/BusinessesPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { FarmersPage } from './pages/FarmersPage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { QualityPage } from './pages/QualityPage';
import { GlobalPresencePage } from './pages/GlobalPresencePage';
import { SustainabilityPage } from './pages/SustainabilityPage';
import { NewsPage } from './pages/NewsPage';
import { CareersPage } from './pages/CareersPage';
import { CorporatePage } from './pages/CorporatePage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const NotFoundPage: React.FC = () => (
  <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-5">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B43]">
      SAMATI AGRO GROUP
    </p>
    <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-[#073B26]">
      Page Not Found
    </h1>
    <p className="text-sm sm:text-base text-[#4A6357] max-w-md mx-auto">
      The requested page could not be located. Return to the homepage or browse our product and
      corporate sections.
    </p>
    <div className="pt-2 flex flex-wrap justify-center gap-3">
      <Link
        to="/"
        className="rounded-lg bg-[#0B462E] hover:bg-[#073221] text-white text-sm font-semibold px-6 py-3 transition-colors"
      >
        Return to Homepage
      </Link>
      <Link
        to="/products"
        className="rounded-lg border border-[#0B462E]/25 text-[#073B26] hover:bg-[#F3F8F5] text-sm font-semibold px-6 py-3 transition-colors"
      >
        Browse Products
      </Link>
    </div>
  </section>
);

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF9] text-[#0C1F17]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0B462E] focus:text-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {!isAdminRoute && <Header />}

      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/businesses" element={<BusinessesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/farmers" element={<FarmersPage />} />
          <Route path="/infrastructure" element={<InfrastructurePage />} />
          <Route path="/quality" element={<QualityPage />} />
          <Route path="/global-presence" element={<GlobalPresencePage />} />
          <Route path="/sustainability" element={<SustainabilityPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/corporate" element={<CorporatePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppShell />
        </BrowserRouter>
      </CmsProvider>
    </ErrorBoundary>
  );
}
