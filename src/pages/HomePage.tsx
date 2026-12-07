import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import type { Category, Product } from '../types';

const HERO_IMAGE = '/src/assets/images/hero_lanka_exports_1796648529111.jpg';

const WHY_CHOOSE_ITEMS = [
  {
    index: '01.',
    title: 'Multiple Product Categories',
    body: 'Source Ceylon tea, spices, export apparel, and sustainable packaging under one coordinated Sri Lankan B2B trade platform.',
  },
  {
    index: '02.',
    title: 'Quality-Focused Selection',
    body: 'Every catalogue listing emphasizes clear grading, material transparency, and export-ready specifications tailored to commercial buyers.',
  },
  {
    index: '03.',
    title: 'Competitive Business Opportunities',
    body: 'Structured Minimum Order Quantities and custom bulk quotation workflows designed for wholesalers, retailers, and regional distributors.',
  },
  {
    index: '04.',
    title: 'Customer-Oriented Support',
    body: 'Direct, responsive enquiry handling covering sample requests, custom packaging options, and shipment coordination from Colombo.',
  },
  {
    index: '05.',
    title: 'Long-Term Business Relationships',
    body: 'Built around dependable repeat supply programs, clear communication, and mutual growth with local and international trade partners.',
  },
];

interface HomePageProps {
  categories: Category[];
  featuredProducts: Product[];
  loading: boolean;
  onNavigate: (to: string) => void;
  onSendProductEnquiry: (product: Product) => void;
  onOpenGeneralEnquiry: () => void;
}

export function HomePage({
  categories,
  featuredProducts,
  loading,
  onNavigate,
  onSendProductEnquiry,
  onOpenGeneralEnquiry,
}: HomePageProps) {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Lanka Best Buy Sri Lankan B2B export showcase featuring Ceylon tea, spices, textiles, and packaging"
            className="w-full h-full object-cover object-center"
            eager
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061224]/92 via-[#0B1F3A]/80 to-[#0B1F3A]/45"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#D9B45A]">
              Sri Lanka · Multi-Category B2B Export Catalogue
            </p>
            <h1
              className="font-editorial text-white font-semibold tracking-tight leading-[1.12]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              Your Trusted Destination for Quality Products and Business Partnerships.
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Explore a wide selection of products across multiple categories. Discover quality, value, and reliable business opportunities with Lanka Best Buy.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/products')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B1F3A] bg-[#D9B45A] hover:bg-[#e3c373] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/30 rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories Section */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#966B07] tracking-wide">Product Categories</p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
                Curated Sri Lankan Export Lines
              </h2>
            </div>
            <a
              href="/categories"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/categories');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F3A] hover:text-[#966B07] transition-colors whitespace-nowrap"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-slate-100" />
                  <div className="p-5 space-y-2.5">
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-3 bg-slate-100 rounded w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat) => (
                <article
                  key={cat.id}
                  className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <a
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/products?category=${encodeURIComponent(cat.slug)}`);
                    }}
                    className="block aspect-[4/3] bg-[#F8FAFC] overflow-hidden"
                  >
                    <SafeImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      fallbackLabel={cat.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </a>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-[#0B1F3A]">{cat.name}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">
                      {cat.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <a
                        href={`/products?category=${encodeURIComponent(cat.slug)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/products?category=${encodeURIComponent(cat.slug)}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F3A] group-hover:text-[#966B07] transition-colors"
                      >
                        <span>View Products</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#966B07] tracking-wide">Featured Selection</p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
                Key Products for Business Buyers
              </h2>
            </div>
            <a
              href="/products"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/products');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B1F3A] hover:text-[#966B07] transition-colors whitespace-nowrap"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-slate-100" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-slate-200 rounded w-1/3" />
                    <div className="h-5 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-10 bg-slate-100 rounded w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={(slug) => onNavigate(`/products/${encodeURIComponent(slug)}`)}
                  onSendEnquiry={onSendProductEnquiry}
                />
              ))}
            </div>
          ) : (
            <div className="p-10 bg-white border border-slate-200 rounded-lg text-center">
              <p className="text-sm text-slate-600">
                No featured products are currently selected. Explore the full catalogue to view all available items.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/products')}
                className="mt-4 px-5 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors cursor-pointer"
              >
                View All Products
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Lanka Best Buy Section */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-semibold text-[#966B07] tracking-wide">
                Why Choose Lanka Best Buy
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight leading-tight">
                Built for Dependable B2B Sourcing
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                We focus on clarity, product reliability, and responsive trade communication so commercial buyers can evaluate options and move smoothly from enquiry to partnership.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.index}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span className="font-mono tabular-nums text-xs font-medium text-[#966B07]">
                      {item.index}
                    </span>
                    <h3 className="text-base font-semibold text-[#0B1F3A]">{item.title}</h3>
                  </div>
                  <p className="sm:col-span-7 text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Business Enquiry Call-to-Action Band */}
      <section className="py-16 sm:py-20 bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-t border-[#D9B45A]/30 pt-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#D9B45A]">
                Direct Trade & Bulk Quotations
              </p>
              <h2
                className="font-editorial text-3xl sm:text-4xl font-semibold text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Planning a Bulk Order or Multi-Category Supply Program?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Share your product specifications, target volumes, or private-label requirements. Our team will respond with tailored wholesale terms and sourcing options from Sri Lanka.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={onOpenGeneralEnquiry}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#0B1F3A] bg-[#D9B45A] hover:bg-[#e3c373] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>Send Your Enquiry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
