import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onViewDetails: (slug: string) => void;
  onSendEnquiry: (product: Product) => void;
}

export function ProductCard({ product, onViewDetails, onSendEnquiry }: ProductCardProps) {
  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <a
        href={`/products/${encodeURIComponent(product.slug)}`}
        onClick={(e) => {
          e.preventDefault();
          onViewDetails(product.slug);
        }}
        className="block aspect-[4/3] w-full bg-[#F8FAFC] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8860B]"
      >
        <SafeImage
          src={product.mainImage}
          alt={product.name}
          fallbackLabel={product.categoryName}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </a>

      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata kicker: Category · SKU */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500">
          <span className="font-medium text-[#966B07]">{product.categoryName}</span>
          {product.sku && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-500">{product.sku}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold text-[#0B1F3A] leading-snug">
          <a
            href={`/products/${encodeURIComponent(product.slug)}`}
            onClick={(e) => {
              e.preventDefault();
              onViewDetails(product.slug);
            }}
            className="hover:text-[#1E4478] transition-colors"
          >
            {product.name}
          </a>
        </h3>

        <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* B2B Wholesale Terms Row: MOQ & Price on Enquiry */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-600">
            MOQ:{' '}
            <strong className="font-mono tabular-nums font-medium text-[#0B1F3A]">
              {product.moq || 'On Request'}
            </strong>
          </span>
          <span className="text-slate-500 font-medium whitespace-nowrap">Price on Enquiry</span>
        </div>

        {/* Action Pair */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onViewDetails(product.slug)}
            className="px-3 py-2.5 text-xs sm:text-sm font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] hover:bg-slate-50 rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={() => onSendEnquiry(product)}
            className="px-3 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            Send Enquiry
          </button>
        </div>
      </div>
    </article>
  );
}
