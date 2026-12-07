import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { EnquiryPrefill } from '../types';
import { EnquiryForm } from './EnquiryForm';

interface EnquiryModalProps {
  open: boolean;
  prefill: EnquiryPrefill;
  onClose: () => void;
}

export function EnquiryModal({ open, prefill, onClose }: EnquiryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isProduct = prefill.mode === 'product' && Boolean(prefill.productName);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#061224]/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-lg border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#966B07]">Lanka Best Buy · B2B Trade Desk</p>
            <h2 id="enquiry-modal-title" className="mt-1 font-editorial text-2xl font-semibold text-[#0B1F3A]">
              {isProduct ? 'Send Product Enquiry' : 'Send Business Enquiry'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <EnquiryForm prefill={prefill} compact />
        </div>
      </div>
    </div>
  );
}
