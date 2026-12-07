import type { Category } from '../types';

interface FooterProps {
  categories: Category[];
  onNavigate: (to: string) => void;
  onOpenGeneralEnquiry: () => void;
}

export function Footer({ categories, onNavigate, onOpenGeneralEnquiry }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-[#14325B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-block font-editorial text-2xl font-semibold text-white tracking-tight"
            >
              Lanka Best Buy
            </a>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              A Sri Lanka-focused B2B product catalogue connecting wholesalers, retailers, distributors, and international buyers with quality multi-category export selections.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenGeneralEnquiry}
                className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-[#0B1F3A] bg-[#D9B45A] hover:bg-[#e3c373] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                Send Business Enquiry
              </button>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#D9B45A]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', path: '/' },
                { label: 'All Products', path: '/products' },
                { label: 'Categories', path: '/categories' },
                { label: 'About Us', path: '/about' },
                { label: 'Contact Us', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#D9B45A]">
              Product Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat.id}>
                    <a
                      href={`/products?category=${encodeURIComponent(cat.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/products?category=${encodeURIComponent(cat.slug)}`);
                      }}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {cat.name}
                    </a>
                  </li>
                ))
              ) : (
                <li className="text-slate-400">Browse all categories in catalogue</li>
              )}
            </ul>
          </div>

          {/* Configurable Contact & Social Placeholders */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#D9B45A]">
              Trade Office (Configurable)
            </h3>
            <div className="space-y-2 text-sm text-slate-300/90">
              <p>Business Address Placeholder, Colombo, Sri Lanka</p>
              <p>Email: enquiries@lankabestbuy-placeholder.lk</p>
              <p>Phone: +94 (XX) XXX XXXX</p>
              <p>WhatsApp: +94 (XX) XXX XXXX</p>
            </div>
            <div className="pt-3 flex items-center gap-4 text-xs text-slate-400">
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="hover:text-[#D9B45A] transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="hover:text-[#D9B45A] transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="hover:text-[#D9B45A] transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {year} Lanka Best Buy. All rights reserved. Sri Lanka B2B Export Catalogue.</p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="text-slate-400 hover:text-[#D9B45A] transition-colors"
          >
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
