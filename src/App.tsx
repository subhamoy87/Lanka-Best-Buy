import { useCallback, useEffect, useState } from 'react';
import { EnquiryModal } from './components/EnquiryModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { fetchCategories, fetchProducts } from './lib/api';
import { setPageSeo, useRouter } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CataloguePage } from './pages/CataloguePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import type { Category, EnquiryPrefill, Product } from './types';

export default function App() {
  const { pathname, searchParams, navigate } = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);

  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill>({ mode: 'general' });

  const loadPublicCatalogue = useCallback(async () => {
    try {
      const [cats, featured] = await Promise.all([
        fetchCategories(),
        fetchProducts({ featured: true }),
      ]);
      setCategories(cats);
      setFeaturedProducts(featured);
    } catch (err) {
      console.error('Failed to load catalogue summary:', err);
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicCatalogue();
  }, [loadPublicCatalogue]);

  // Dynamic SEO page titles & descriptions per route
  useEffect(() => {
    if (pathname === '/') {
      setPageSeo(
        'Lanka Best Buy — B2B Export Product Catalogue | Sri Lanka',
        'Your trusted Sri Lankan B2B destination for Ceylon tea, spices, export apparel, and sustainable packaging. Explore products and send business enquiries.'
      );
    } else if (pathname === '/products') {
      setPageSeo(
        'All Products — B2B Catalogue | Lanka Best Buy',
        'Browse all Sri Lankan export products across multiple categories with Minimum Order Quantities and direct wholesale enquiries.'
      );
    } else if (pathname === '/categories') {
      setPageSeo(
        'Product Categories | Lanka Best Buy',
        'Explore Lanka Best Buy multi-category Sri Lankan export divisions including Ceylon tea, spices, apparel, and packaging.'
      );
    } else if (pathname === '/about') {
      setPageSeo(
        'About Us | Lanka Best Buy',
        'Learn about Lanka Best Buy, our B2B sourcing approach in Sri Lanka, and our commitment to long-term trade relationships.'
      );
    } else if (pathname === '/contact') {
      setPageSeo(
        'Contact Us & Business Enquiries | Lanka Best Buy',
        'Contact Lanka Best Buy in Sri Lanka to discuss bulk product orders, wholesale quotations, and business partnerships.'
      );
    } else if (pathname === '/admin') {
      setPageSeo(
        'Admin Dashboard | Lanka Best Buy',
        'Secure administration console for Lanka Best Buy products, categories, and business enquiries.'
      );
    }
  }, [pathname]);

  const openGeneralEnquiry = useCallback(() => {
    setEnquiryPrefill({ mode: 'general' });
    setEnquiryModalOpen(true);
  }, []);

  const openProductEnquiry = useCallback((product: Product) => {
    setEnquiryPrefill({
      mode: 'product',
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      moq: product.moq,
    });
    setEnquiryModalOpen(true);
  }, []);

  // Admin dashboard uses its own full-height workspace shell
  if (pathname === '/admin') {
    return (
      <AdminPage
        onNavigate={navigate}
        onCatalogueChanged={loadPublicCatalogue}
      />
    );
  }

  const productDetailMatch = pathname.match(/^\/products\/([^/]+)$/);
  const productDetailSlug = productDetailMatch ? decodeURIComponent(productDetailMatch[1]) : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header
        pathname={pathname}
        onNavigate={navigate}
        onOpenGeneralEnquiry={openGeneralEnquiry}
      />

      <main className="flex-1">
        {pathname === '/' && (
          <HomePage
            categories={categories}
            featuredProducts={featuredProducts}
            loading={initialLoading}
            onNavigate={navigate}
            onSendProductEnquiry={openProductEnquiry}
            onOpenGeneralEnquiry={openGeneralEnquiry}
          />
        )}

        {pathname === '/products' && (
          <CataloguePage
            categories={categories}
            initialCategory={searchParams.get('category') || 'all'}
            onNavigate={navigate}
            onSendProductEnquiry={openProductEnquiry}
          />
        )}

        {productDetailSlug && (
          <ProductDetailPage
            slug={productDetailSlug}
            onNavigate={navigate}
            onSendProductEnquiry={openProductEnquiry}
          />
        )}

        {pathname === '/categories' && (
          <CategoriesPage
            categories={categories}
            loading={initialLoading}
            onNavigate={navigate}
            onOpenGeneralEnquiry={openGeneralEnquiry}
          />
        )}

        {pathname === '/about' && (
          <AboutPage
            categories={categories}
            onNavigate={navigate}
            onOpenGeneralEnquiry={openGeneralEnquiry}
          />
        )}

        {pathname === '/contact' && <ContactPage />}

        {pathname !== '/' &&
          pathname !== '/products' &&
          !productDetailSlug &&
          pathname !== '/categories' &&
          pathname !== '/about' &&
          pathname !== '/contact' && (
            <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
              <p className="text-xs font-semibold text-[#966B07] tracking-wide">404</p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A]">
                Page Not Found
              </h1>
              <p className="text-sm text-slate-600">
                The page you requested is not available. Return to the homepage or browse our product catalogue.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md cursor-pointer"
                >
                  Go to Homepage
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/products')}
                  className="px-5 py-2.5 text-sm font-medium text-[#0B1F3A] border border-slate-300 hover:border-[#0B1F3A] rounded-md cursor-pointer"
                >
                  Explore Products
                </button>
              </div>
            </div>
          )}
      </main>

      <Footer
        categories={categories}
        onNavigate={navigate}
        onOpenGeneralEnquiry={openGeneralEnquiry}
      />

      <EnquiryModal
        open={enquiryModalOpen}
        prefill={enquiryPrefill}
        onClose={() => setEnquiryModalOpen(false)}
      />
    </div>
  );
}
