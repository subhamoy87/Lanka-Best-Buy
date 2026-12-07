import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import type { Category } from '../types';

interface CategoriesPageProps {
  categories: Category[];
  loading: boolean;
  onNavigate: (to: string) => void;
  onOpenGeneralEnquiry: () => void;
}

export function CategoriesPage({
  categories,
  loading,
  onNavigate,
  onOpenGeneralEnquiry,
}: CategoriesPageProps) {
  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#966B07] tracking-wide">Product Categories</p>
          <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
            Browse by Export Division
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Explore our structured product divisions sourced across Sri Lanka. Select any category to review individual specifications, Minimum Order Quantities, and send direct product enquiries.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 border border-slate-200 rounded-lg text-center">
            <p className="text-sm text-slate-600">No categories are available at this moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  <div className="text-xs font-mono tabular-nums text-[#966B07] font-medium">
                    {cat.productCount} {cat.productCount === 1 ? 'Listed Product' : 'Listed Products'}
                  </div>
                  <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#0B1F3A]">
                    {cat.name}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <a
                      href={`/products?category=${encodeURIComponent(cat.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/products?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] group-hover:text-[#966B07] transition-colors"
                    >
                      <span>View Products</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={onOpenGeneralEnquiry}
                      className="text-xs font-medium text-slate-500 hover:text-[#0B1F3A] transition-colors cursor-pointer"
                    >
                      Custom Sourcing Enquiry
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
