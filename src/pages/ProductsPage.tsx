import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { ASSET_IMAGES } from '../lib/seedData';
import { PageHeroBanner } from '../components/ui/PageHeroBanner';
import { SeoHead } from '../components/ui/SeoHead';

export const ProductsPage: React.FC = () => {
  const { categories, products, loading } = useCms();
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = selectedCat === 'all' || p.categoryId === selectedCat;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCat, searchTerm]);

  return (
    <div>
      <SeoHead
        route="/products"
        defaultTitle="Products Catalog | SAMATI AGRO GROUP"
        defaultDescription="Browse Samati Agro Group fresh fruits, vegetables, grains, pulses, processed foods, and agricultural inputs with interactive 3D inspection."
      />
      <PageHeroBanner
        kicker="Products Catalogue"
        title="Traceable Produce, Grains, Pulses & Value-Added Foods"
        subtitle="Filter by category or search product specifications. Open any product to inspect its 3D specimen model and export packaging options."
        imageUrl={ASSET_IMAGES.freshProduce}
        imageAlt="Fresh produce and agricultural products"
      />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-8">
        {/* Search & Category Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#0B462E]/10">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#EFF5F1] p-1.5 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedCat('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCat === 'all'
                  ? 'bg-[#0B462E] text-white'
                  : 'text-[#244335] hover:text-[#073B26]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCat === cat.id
                    ? 'bg-[#0B462E] text-white'
                    : 'text-[#244335] hover:text-[#073B26]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <label htmlFor="product-search-input" className="sr-only">
              Search products
            </label>
            <Search
              className="w-4 h-4 text-[#5D786B] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="product-search-input"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search fruits, grains, pulses..."
              className="w-full rounded-xl border border-[#0B462E]/20 bg-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#0B5D3B]"
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-[#557063]">
          <span>
            Showing <strong className="text-[#073B26] tabular-nums">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'product' : 'products'}
          </span>
          {loading && <span>Syncing catalogue...</span>}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-12 text-center space-y-3">
            <p className="font-editorial text-2xl font-bold text-[#073B26]">
              No matching products found
            </p>
            <p className="text-sm text-[#4A6357]">
              Try clearing your search query or switching to All Categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCat('all');
                setSearchTerm('');
              }}
              className="inline-flex items-center justify-center rounded-lg bg-[#0B462E] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                className="group rounded-2xl overflow-hidden bg-white border border-[#0B462E]/12 hover:border-[#C59B43]/70 transition-colors flex flex-col shadow-xs"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E5EEE9]">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs font-medium text-[#8B6A24] flex items-center gap-2">
                    <span>{product.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span>3D Specimen</span>
                  </div>
                  <h2 className="font-editorial text-2xl font-bold text-[#073B26] mt-1">
                    {product.name}
                  </h2>
                  <p className="text-sm text-[#4A6357] mt-2 leading-relaxed flex-1">
                    {product.shortDescription}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#0B462E]/10 flex items-center justify-between text-xs font-semibold text-[#0B5D3B]">
                    <span>Inspect 3D & Trade Specs</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
