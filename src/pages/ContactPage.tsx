import { Building2, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';

export function ContactPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#966B07] tracking-wide">Contact Us</p>
          <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tracking-tight">
            Connect with Lanka Best Buy
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Reach out for wholesale quotations, multi-product sourcing requests, private-label inquiries, or regional distribution partnerships.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Configurable Contact Placeholders + Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-slate-200 rounded-lg p-6 space-y-5 bg-white">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#0B1F3A]">
                  Lanka Best Buy
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Sri Lanka B2B Export Catalogue · Editable Contact Placeholders
                </p>
              </div>

              <div className="space-y-4 text-sm divide-y divide-slate-100">
                <div className="pt-1 flex items-start gap-3">
                  <Building2 className="w-4 h-4 text-[#966B07] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Business Address</div>
                    <div className="text-slate-600 mt-0.5">
                      [Business Address Placeholder — Street, Colombo, Sri Lanka]
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#966B07] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Email Address</div>
                    <div className="text-slate-600 mt-0.5">
                      [enquiries@lankabestbuy-placeholder.lk]
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#966B07] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Phone Number</div>
                    <div className="text-slate-600 mt-0.5 font-mono tabular-nums">
                      [+94 XX XXX XXXX]
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#966B07] mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-slate-700">WhatsApp Business</div>
                    <div className="text-slate-600 mt-0.5 font-mono tabular-nums">
                      [+94 XX XXX XXXX — WhatsApp Placeholder]
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Configurable Google Maps Placeholder */}
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-[#F8FAFC]">
              <div className="aspect-[16/10] p-6 flex flex-col items-center justify-center text-center space-y-2.5 bg-gradient-to-br from-[#F8FAFC] via-slate-100 to-[#F1F5F9]">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#0B1F3A]">
                  <MapPin className="w-5 h-5 text-[#966B07]" aria-hidden="true" />
                </div>
                <div className="text-sm font-semibold text-[#0B1F3A]">
                  Google Maps Location Placeholder
                </div>
                <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                  Ready to display your interactive office or showroom map once your verified Sri Lanka business address is configured.
                </p>
              </div>
            </div>
          </div>

          {/* Right: General Business Enquiry Form */}
          <div className="lg:col-span-7 border border-slate-200 rounded-lg p-6 sm:p-8 bg-white">
            <div className="mb-6 pb-5 border-b border-slate-200">
              <p className="text-xs font-semibold text-[#966B07] tracking-wide">
                General Business Enquiry
              </p>
              <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1F3A]">
                Send Us Your Requirements
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Use this form for multi-product enquiries, distribution proposals, or general trade questions.
              </p>
            </div>

            <EnquiryForm prefill={{ mode: 'general' }} />
          </div>
        </div>
      </section>
    </div>
  );
}
