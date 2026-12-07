import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import type { Category } from '../types';

const ABOUT_IMAGE = '/src/assets/images/hero_lanka_exports_1796648529111.jpg';

interface AboutPageProps {
  categories: Category[];
  onNavigate: (to: string) => void;
  onOpenGeneralEnquiry: () => void;
}

export function AboutPage({ categories, onNavigate, onOpenGeneralEnquiry }: AboutPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#966B07] tracking-wide">About Lanka Best Buy</p>
          <h1
            className="mt-2 font-editorial text-3xl sm:text-5xl font-semibold text-[#0B1F3A] tracking-tight max-w-3xl leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Connecting Business Buyers with Curated Sri Lankan Export Products
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            Lanka Best Buy is a Sri Lanka-based B2B multi-category product showcase designed to make sourcing straightforward, transparent, and partnership-driven for wholesalers, retailers, and commercial distributors.
          </p>
        </div>
      </section>

      {/* Core Approach Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
              Our Business Approach
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Commercial buying requires clear specifications, flexible bulk packaging options, and direct conversation—not generic retail checkout carts. Lanka Best Buy organizes export-ready product lines across multiple Sri Lankan sectors so business buyers can review product details and open direct discussions with our trade desk.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              [Editable Company Profile Placeholder: Update this paragraph with your company background, founding year, sourcing network, or Colombo export operations once finalized.]
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] lg:h-full w-full rounded-lg overflow-hidden border border-slate-200 bg-[#F8FAFC]">
              <SafeImage
                src={ABOUT_IMAGE}
                alt="Lanka Best Buy Sri Lankan export trade presentation"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="bg-[#F8FAFC] border-t border-b border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#966B07] tracking-wide">How We Work</p>
            <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
              Practical Foundations for Trade Partners
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5">
              <div className="font-mono text-xs font-medium text-[#966B07]">01.</div>
              <h3 className="text-base font-semibold text-[#0B1F3A]">Multi-Category Access</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Evaluate products across{' '}
                {categories.length > 0
                  ? categories.map((c) => c.name).join(', ')
                  : 'multiple Sri Lankan export sectors'}{' '}
                through one consistent catalogue interface.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5">
              <div className="font-mono text-xs font-medium text-[#966B07]">02.</div>
              <h3 className="text-base font-semibold text-[#0B1F3A]">Enquiry-Driven Quotations</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every enquiry captures exact product references, target volumes, and destination requirements so quotations accurately reflect your commercial needs.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-2.5">
              <div className="font-mono text-xs font-medium text-[#966B07]">03.</div>
              <h3 className="text-base font-semibold text-[#0B1F3A]">Long-Term Partnerships</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                We prioritize straightforward communication, consistent follow-through, and repeat wholesale relationships with local and international buyers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="p-8 sm:p-10 bg-[#0B1F3A] text-white rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
              Interested in Partnering with Lanka Best Buy?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore our current export product catalogue or send a direct business enquiry to start a conversation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/products')}
              className="px-5 py-3 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/25 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Explore Catalogue
            </button>
            <button
              type="button"
              onClick={onOpenGeneralEnquiry}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-[#D9B45A] hover:bg-[#e3c373] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Send Business Enquiry</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
