import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { fetchProductBySlug } from '../lib/api';
import { setPageSeo } from '../lib/router';
import type { Product } from '../types';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (to: string) => void;
  onSendProductEnquiry: (product: Product) => void;
}

export function ProductDetailPage({
  slug,
  onNavigate,
  onSendProductEnquiry,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchProductBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelated(res.related);
        setActiveImage(res.product.mainImage || res.product.additionalImages[0] || '');
        setPageSeo(
          `${res.product.name} | Lanka Best Buy`,
          res.product.shortDescription
        );
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Product could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-56 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 aspect-[4/3] bg-slate-100 rounded-lg" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-3 bg-slate-200 rounded w-1/3" />
            <div className="h-9 bg-slate-200 rounded w-5/6" />
            <div className="h-24 bg-slate-100 rounded w-full" />
            <div className="h-12 bg-slate-200 rounded w-48" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#0B1F3A]">
          Product Not Found
        </h1>
        <p className="text-sm text-slate-600">{error || 'This product listing may have been removed or updated.'}</p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Products</span>
          </button>
        </div>
      </div>
    );
  }

  const gallery = [
    ...(product.mainImage ? [product.mainImage] : []),
    ...product.additionalImages.filter((img) => img && img !== product.mainImage),
  ];

  return (
    <div className="bg-white">
      {/* Breadcrumb Strip */}
      <div className="bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#0B1F3A] transition-colors"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <a
              href="/products"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/products');
              }}
              className="hover:text-[#0B1F3A] transition-colors"
            >
              All Products
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <a
              href={`/products?category=${encodeURIComponent(product.categorySlug)}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/products?category=${encodeURIComponent(product.categorySlug)}`);
              }}
              className="hover:text-[#0B1F3A] transition-colors"
            >
              {product.categoryName}
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span className="text-[#0B1F3A] font-medium truncate max-w-[260px]">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Product Showcase & Contiguous Trade Enquiry Module */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] w-full bg-[#F8FAFC] border border-slate-200 rounded-lg overflow-hidden">
              <SafeImage
                src={activeImage || product.mainImage}
                alt={product.name}
                fallbackLabel={product.categoryName}
                className="w-full h-full object-cover"
                eager
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {gallery.map((imgUrl, idx) => {
                  const selected = (activeImage || product.mainImage) === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(imgUrl)}
                      aria-label={`View product image ${idx + 1}`}
                      className={`aspect-[4/3] rounded-md overflow-hidden border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#0B1F3A] ring-2 ring-[#0B1F3A]/20'
                          : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Contiguous Trade Specification & Enquiry Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs">
                <a
                  href={`/products?category=${encodeURIComponent(product.categorySlug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/products?category=${encodeURIComponent(product.categorySlug)}`);
                  }}
                  className="font-semibold text-[#966B07] hover:underline"
                >
                  {product.categoryName}
                </a>
                {product.sku && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Ref / SKU: {product.sku}
                    </span>
                  </>
                )}
              </div>

              <h1
                className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {product.name}
              </h1>
            </div>

            {/* Wholesale Order Terms Strip */}
            <div className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-4">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Minimum Order Quantity</div>
                  <div className="mt-1 font-mono tabular-nums text-base font-semibold text-[#0B1F3A]">
                    {product.moq || 'Available on Request'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Commercial Pricing</div>
                  <div className="mt-1 text-base font-semibold text-[#0B1F3A]">
                    Price on Enquiry
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSendProductEnquiry(product)}
                className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors duration-150 cursor-pointer"
              >
                Send Enquiry for This Product
              </button>

              <p className="text-xs text-slate-500 text-center">
                Direct B2B wholesale quotation · Product name and SKU are automatically included.
              </p>
            </div>

            {/* Detailed Description */}
            <div className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#0B1F3A] tracking-wide">
                Product Overview
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Specifications & Variations Table */}
            {product.specifications.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="text-sm font-semibold text-[#0B1F3A] tracking-wide">
                  Specifications & Trade Variations
                </h2>
                <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-12 px-4 py-3 text-sm bg-white even:bg-[#F8FAFC]"
                    >
                      <div className="sm:col-span-5 font-medium text-slate-700">{spec.label}</div>
                      <div className="sm:col-span-7 text-slate-600 tabular-nums mt-0.5 sm:mt-0">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="bg-[#F8FAFC] border-t border-slate-200 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#966B07] tracking-wide">Related Products</p>
                <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
                  More in {product.categoryName}
                </h2>
              </div>
              <a
                href={`/products?category=${encodeURIComponent(product.categorySlug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/products?category=${encodeURIComponent(product.categorySlug)}`);
                }}
                className="text-sm font-medium text-[#0B1F3A] hover:text-[#966B07] transition-colors whitespace-nowrap"
              >
                View Category
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onViewDetails={(s) => onNavigate(`/products/${encodeURIComponent(s)}`)}
                  onSendEnquiry={onSendProductEnquiry}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
