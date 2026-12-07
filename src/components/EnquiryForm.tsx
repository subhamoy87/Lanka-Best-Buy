import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ApiError, submitEnquiry } from '../lib/api';
import { IS_STATIC_MODE } from '../lib/assets';
import type { EnquiryPrefill } from '../types';

interface EnquiryFormProps {
  prefill: EnquiryPrefill;
  onSuccess?: (referenceCode: string) => void;
  compact?: boolean;
}

const COMMON_COUNTRIES = [
  'Sri Lanka',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Germany',
  'Japan',
  'Australia',
  'Singapore',
  'India',
  'Saudi Arabia',
  'Netherlands',
  'Canada',
  'Maldives',
];

export function EnquiryForm({ prefill, onSuccess, compact = false }: EnquiryFormProps) {
  const isProductEnquiry = prefill.mode === 'product' && Boolean(prefill.productName);

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Sri Lanka');
  const [quantity, setQuantity] = useState(prefill.moq ? `${prefill.moq}` : '');
  const [message, setMessage] = useState('');
  // Honeypot anti-spam trap field
  const [websiteUrl, setWebsiteUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    setQuantity(prefill.moq ? `${prefill.moq}` : '');
    setSubmittedRef(null);
    setFormError(null);
    setFieldErrors({});
  }, [prefill.mode, prefill.productId, prefill.productName, prefill.productSku, prefill.moq]);

  const validateClient = (): boolean => {
    const errors: Record<string, string> = {};
    if (companyName.trim().length < 2) errors.companyName = 'Please enter your company or customer name.';
    if (contactPerson.trim().length < 2) errors.contactPerson = 'Please enter the contact person name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Please enter a valid email address.';
    if (phone.trim().length < 6) errors.phone = 'Please enter a valid phone or WhatsApp number.';
    if (country.trim().length < 2) errors.country = 'Please specify your country.';
    if (isProductEnquiry && quantity.trim().length < 1) {
      errors.quantity = 'Please enter your required quantity or volume.';
    }
    if (message.trim().length < 10) {
      errors.message = 'Please include at least 10 characters describing your requirement.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError('Please review the required fields highlighted below.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    setFormError(null);
    try {
      const result = await submitEnquiry({
        enquiryType: isProductEnquiry ? 'product' : 'general',
        productId: isProductEnquiry ? (prefill.productId ?? null) : null,
        productName: isProductEnquiry ? (prefill.productName ?? '') : '',
        productSku: isProductEnquiry ? (prefill.productSku ?? '') : '',
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim(),
        quantity: quantity.trim(),
        message: message.trim(),
        websiteUrl,
      });

      setSubmittedRef(result.referenceCode);
      setCompanyName('');
      setContactPerson('');
      setEmail('');
      setPhone('');
      setMessage('');
      setFieldErrors({});
      onSuccess?.(result.referenceCode);
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setFormError('Unable to submit your enquiry right now. Please check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="py-6 px-4 sm:px-6 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-editorial text-2xl font-semibold text-[#0B1F3A]">
            {IS_STATIC_MODE ? 'Demo Enquiry Saved Locally' : 'Enquiry Recorded Successfully'}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {IS_STATIC_MODE
              ? 'This static GitHub Pages preview saved your enquiry in this browser so you can review and manage it immediately inside the Demo Admin Portal.'
              : 'Thank you for contacting Lanka Best Buy. Your business enquiry has been securely saved for our trade team to review.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-xs text-slate-600">
          <span>Reference ID:</span>
          <strong className="font-mono tabular-nums text-sm text-[#0B1F3A]">{submittedRef}</strong>
        </div>
        {isProductEnquiry && prefill.productName && (
          <p className="text-xs text-slate-500">
            Product: <span className="font-medium text-slate-700">{prefill.productName}</span>
            {prefill.productSku ? ` · ${prefill.productSku}` : ''}
          </p>
        )}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="px-4 py-2 text-sm font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-md transition-colors cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Auto-populated product context banner */}
      {isProductEnquiry && (
        <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-1">
          <div className="text-xs font-medium text-[#966B07]">Enquiring About Product</div>
          <div className="text-sm font-semibold text-[#0B1F3A]">{prefill.productName}</div>
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
            {prefill.productSku && (
              <span>
                SKU: <strong className="font-mono tabular-nums text-slate-800">{prefill.productSku}</strong>
              </span>
            )}
            {prefill.moq && (
              <span>
                MOQ: <strong className="font-mono tabular-nums text-slate-800">{prefill.moq}</strong>
              </span>
            )}
          </div>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Hidden Honeypot Field for Spam Protection */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="lbb-website-url">Leave this field empty</label>
        <input
          id="lbb-website-url"
          name="websiteUrl"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-company" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Customer / Company Name <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-company"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g., Ceylon Horizon Trading Ltd"
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.companyName ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.companyName && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.companyName}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-contact" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Contact Person <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-contact"
            type="text"
            required
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            placeholder="Full name"
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.contactPerson ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.contactPerson && (
            <p className="mt-1 text-xs text-red-700">{fieldErrors.contactPerson}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="procurement@company.com"
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.email ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.email && <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone / WhatsApp Number <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+94 77 000 0000"
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.phone ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.phone && <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-country" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Country <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-country"
            type="text"
            list="lbb-countries-list"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Select or enter country"
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.country ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          <datalist id="lbb-countries-list">
            {COMMON_COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {fieldErrors.country && <p className="mt-1 text-xs text-red-700">{fieldErrors.country}</p>}
        </div>

        <div>
          <label htmlFor="enq-quantity" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Required Quantity {isProductEnquiry && <span className="text-red-600">*</span>}
          </label>
          <input
            id="enq-quantity"
            type="text"
            required={isProductEnquiry}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={isProductEnquiry ? 'e.g., 500 kg / 1,000 units' : 'Optional estimated volume'}
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] ${
              fieldErrors.quantity ? 'border-red-400' : 'border-slate-300'
            }`}
          />
          {fieldErrors.quantity && <p className="mt-1 text-xs text-red-700">{fieldErrors.quantity}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Enquiry Message <span className="text-red-600">*</span>
        </label>
        <textarea
          id="enq-message"
          rows={compact ? 3 : 4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isProductEnquiry
              ? 'Share preferred packaging format, destination port, private-label needs, or target delivery timeline.'
              : 'Tell us about the products, bulk volumes, or distribution partnership you would like to discuss.'
          }
          className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A] resize-y ${
            fieldErrors.message ? 'border-red-400' : 'border-slate-300'
          }`}
        />
        {fieldErrors.message && <p className="mt-1 text-xs text-red-700">{fieldErrors.message}</p>}
      </div>

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Direct B2B enquiry — no online payment or checkout required.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] disabled:opacity-60 disabled:cursor-not-allowed rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
        >
          {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
        </button>
      </div>
    </form>
  );
}
