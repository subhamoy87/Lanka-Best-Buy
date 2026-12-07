import { Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../lib/assets';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const cleanSrc = resolveAssetUrl(src);

  if (!cleanSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#F8FAFC] text-[#0B1F3A]/70 p-6 text-center ${className}`}
      >
        <Package className="w-8 h-8 stroke-[1.5] text-[#B8860B] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-[#0B1F3A]/80 max-w-[180px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
