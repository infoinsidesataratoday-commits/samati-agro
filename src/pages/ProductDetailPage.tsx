import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCms } from '../lib/cmsStore';
import { InteractiveModelViewer3D } from '../components/three/InteractiveModelViewer3D';
import { EnquiryFormBlock } from '../components/ui/EnquiryFormBlock';
import { SeoHead } from '../components/ui/SeoHead';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useCms();

  const product = products.find((p) => p.slug === slug || p.id === slug);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl font-bold text-[#073B26]">Product Not Found</h1>
        <p className="text-sm text-[#4A6357]">
          The requested product specification could not be found in the active catalogue.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B462E] text-white text-sm font-semibold px-5 py-2.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Products Catalogue</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <SeoHead
        route={`/products/${product.slug}`}
        defaultTitle={`${product.name} | SAMATI AGRO GROUP`}
        defaultDescription={product.shortDescription}
      />

      <section className="bg-[#062C1E] text-white border-b border-[#C59B43]/25">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0BE70] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Products</span>
          </Link>
          <p className="text-xs font-medium text-[#CBE0D5]">
            {product.categoryName} · Trade Specification
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold text-white">
            {product.name}
          </h1>
          <p className="text-base text-[#D4E6DD] max-w-3xl leading-relaxed">
            {product.shortDescription}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-14">
        {/* Interactive 3D Specimen Viewer + Product Image & Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <InteractiveModelViewer3D
              initialModel={product.modelType}
              accentColor={product.accentColor}
              title={product.name}
              allowModelSwitch={false}
              heightClass="h-[430px] sm:h-[490px]"
            />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-[#0B462E]/12 aspect-[16/10] bg-[#E5EEE9]">
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-white border border-[#0B462E]/12 p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-bold text-[#073B26]">
                Specification & Export Profile
              </h2>
              <p className="text-sm text-[#395547] leading-relaxed">{product.fullDescription}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#0B462E]/10 text-sm">
                <div>
                  <dt className="text-xs text-[#5E786B]">Origin / Sourcing</dt>
                  <dd className="font-medium text-[#073B26] mt-0.5">{product.originNote}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#5E786B]">Shelf Life & Storage</dt>
                  <dd className="font-medium text-[#073B26] mt-0.5">{product.shelfLife}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#5E786B]">HS Code Reference</dt>
                  <dd className="font-mono text-xs font-medium text-[#073B26] mt-0.5">
                    {product.hsCodeNote}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#0B462E]/10">
                <p className="text-xs font-semibold text-[#5E786B] mb-2">
                  Configurable Packaging Formats
                </p>
                <ul className="space-y-1.5 text-sm text-[#1F3D2F]">
                  {product.packagingOptions.map((opt) => (
                    <li key={opt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0F6845] shrink-0" />
                      <span>{opt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Trade Enquiry Form */}
        <EnquiryFormBlock
          defaultType="export"
          defaultProductInterest={product.name}
          heading={`Request Trade Specifications for ${product.name}`}
          subheading="Submit destination port, packaging preference, and estimated volume for our export desk."
          allowTypeSwitch={false}
        />
      </section>
    </div>
  );
};
