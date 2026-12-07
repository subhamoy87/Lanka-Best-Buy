import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { fetchProducts } from '../lib/api';
import { replaceRouteUrl } from '../lib/router';
import type { Category, Product } from '../types';

interface CataloguePageProps {
  categories: Category[];
  initialCategory: string;
  onNavigate: (to: string) => void;
  onSendProductEnquiry: (product: Product) => void;
}

export function CataloguePage({
  categories,
  initialCategory,
  onNavigate,
  onSendProductEnquiry,
}: CataloguePageProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'name_asc' | 'name_desc'>('newest');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchProducts({
      category: selectedCategory,
      q: debouncedQuery,
      sort,
    })
      .then((list) => {
        if (active) setProducts(list);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, debouncedQuery, sort]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const nextUrl = slug === 'all' ? '/products' : `/products?category=${encodeURIComponent(slug)}`;
    replaceRouteUrl(nextUrl);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSort('newest');
    handleCategoryChange('all');
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  return (
    <div className="bg-white min-h-[70vh]">
      {/* Page Header Band */}
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#966B07] tracking-wide">B2B Product Catalogue</p>
          <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
            {activeCategoryObj ? activeCategoryObj.name : 'All Export Products'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Browse our complete Sri Lankan wholesale catalogue by category or search by product name, keyword, or SKU reference. Submit a direct enquiry on any listing for current wholesale pricing.'}
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name, SKU, or keyword..."
              aria-label="Search products"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort & Result Count */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {loading ? 'Loading...' : `${products.length} ${products.length === 1 ? 'product' : 'products'}`}
            </span>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <label htmlFor="catalogue-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as 'newest' | 'name_asc' | 'name_desc')}
                className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
              >
                <option value="newest">Sort: Newest Additions</option>
                <option value="name_asc">Sort: Product Name (A–Z)</option>
                <option value="name_desc">Sort: Product Name (Z–A)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="Filter by product category"
          className="pt-5 pb-8 flex items-center gap-2 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Results Grid */}
        {error ? (
          <div className="p-8 border border-red-200 bg-red-50 rounded-lg text-center space-y-3">
            <p className="text-sm text-red-800">{error}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0B1F3A] rounded-md cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-lg overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-9 bg-slate-100 rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 px-6 border border-slate-200 bg-[#F8FAFC] rounded-lg text-center space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B1F3A]">
              No matching products found
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your search keywords or selecting a different product category.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pb-10">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={(slug) => onNavigate(`/products/${encodeURIComponent(slug)}`)}
                onSendEnquiry={onSendProductEnquiry}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
