import { Search, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { deleteEnquiry, fetchAdminEnquiries, updateEnquiryStatus } from '../../lib/api';
import type { Enquiry, EnquiryStatus } from '../../types';

const STATUS_OPTIONS: EnquiryStatus[] = ['New', 'In Progress', 'Responded', 'Closed'];

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  New: 'text-blue-800 bg-blue-50 border-blue-200',
  'In Progress': 'text-amber-800 bg-amber-50 border-amber-200',
  Responded: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Closed: 'text-slate-700 bg-slate-100 border-slate-200',
};

interface AdminEnquiriesPanelProps {
  token: string;
  onDataMutated: () => void;
}

export function AdminEnquiriesPanel({ token, onDataMutated }: AdminEnquiriesPanelProps) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 220);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadEnquiries = () => {
    setLoading(true);
    setError(null);
    fetchAdminEnquiries(token, { status: statusFilter, q: debouncedSearch })
      .then((rows) => {
        setEnquiries(rows);
        setSelected((prev) => (prev ? rows.find((r) => r.id === prev.id) || null : null));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load enquiries.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter, debouncedSearch]);

  const handleStatusChange = async (id: number, nextStatus: EnquiryStatus) => {
    setUpdatingId(id);
    setError(null);
    try {
      const updated = await updateEnquiryStatus(token, id, nextStatus);
      setEnquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setSelected((prev) => (prev && prev.id === id ? updated : prev));
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setUpdatingId(id);
    setError(null);
    try {
      await deleteEnquiry(token, id);
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      if (selected?.id === id) setSelected(null);
      setConfirmDeleteId(null);
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso.endsWith('Z') ? iso : `${iso}Z`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, contact, SKU, reference, country..."
            aria-label="Search enquiries"
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {(['All', ...STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Enquiries Table */}
        <div className={selected ? 'xl:col-span-7' : 'xl:col-span-12'}>
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3 animate-pulse">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-11 bg-slate-100 rounded" />
                ))}
              </div>
            ) : enquiries.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <p className="text-sm font-medium text-[#0B1F3A]">No business enquiries found</p>
                <p className="text-xs text-slate-500">
                  Submitted product and general enquiries from the storefront will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Buyer / Company</th>
                      <th className="py-3 px-4">Product / Topic</th>
                      <th className="py-3 px-4">Quantity</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {enquiries.map((item) => {
                      const isSelected = selected?.id === item.id;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelected(item)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#0B1F3A]/[0.04]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs font-medium text-[#0B1F3A] whitespace-nowrap">
                            {item.referenceCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-900">{item.companyName}</div>
                            <div className="text-xs text-slate-500">
                              {item.contactPerson} · {item.country}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {item.enquiryType === 'product' && item.productName ? (
                              <div>
                                <div className="font-medium text-slate-800 max-w-[220px] truncate">
                                  {item.productName}
                                </div>
                                {item.productSku && (
                                  <div className="text-xs font-mono tabular-nums text-slate-500">
                                    {item.productSku}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs font-medium text-slate-500">
                                General Business Enquiry
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {item.quantity || '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 text-xs font-medium border rounded ${STATUS_STYLES[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                            {formatDate(item.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Selected Enquiry Detail Inspector */}
        {selected && (
          <aside className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="font-mono tabular-nums text-xs font-medium text-[#966B07]">
                  {selected.referenceCode} · {formatDate(selected.createdAt)}
                </div>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-[#0B1F3A]">
                  {selected.companyName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close detail inspector"
                onClick={() => setSelected(null)}
                className="p-1.5 text-slate-400 hover:text-[#0B1F3A] rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Workflow Status Updater */}
            <div className="space-y-2">
              <label htmlFor="admin-enquiry-status" className="block text-xs font-semibold text-slate-700">
                Enquiry Status
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={updatingId === selected.id}
                    onClick={() => handleStatusChange(selected.id, status)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      selected.status === status
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F3A]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Details */}
            <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-1">
              <div className="text-xs font-semibold text-slate-600">
                {selected.enquiryType === 'product' ? 'Enquired Product' : 'Enquiry Category'}
              </div>
              <div className="text-sm font-semibold text-[#0B1F3A]">
                {selected.productName || 'General Business / Multi-Product Enquiry'}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                {selected.productSku && (
                  <span>
                    SKU: <strong className="font-mono tabular-nums">{selected.productSku}</strong>
                  </span>
                )}
                <span>
                  Requested Quantity:{' '}
                  <strong className="font-mono tabular-nums">{selected.quantity || 'Not specified'}</strong>
                </span>
              </div>
            </div>

            {/* Buyer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-slate-500">Contact Person</div>
                <div className="font-medium text-slate-900 mt-0.5">{selected.contactPerson}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Country</div>
                <div className="font-medium text-slate-900 mt-0.5">{selected.country}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Email</div>
                <a
                  href={`mailto:${selected.email}`}
                  className="font-medium text-[#0B1F3A] hover:underline break-all mt-0.5 block"
                >
                  {selected.email}
                </a>
              </div>
              <div>
                <div className="text-xs text-slate-500">Phone / WhatsApp</div>
                <div className="font-mono tabular-nums text-slate-900 mt-0.5">{selected.phone}</div>
              </div>
            </div>

            {/* Message */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-700">Buyer Message</div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-[#F8FAFC] p-3.5 rounded-md border border-slate-200">
                {selected.message}
              </p>
            </div>

            {/* Delete Action */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              {confirmDeleteId === selected.id ? (
                <div className="flex items-center gap-2 w-full justify-between">
                  <span className="text-xs text-red-700 font-medium">Permanently delete this enquiry?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 text-xs text-slate-600 border border-slate-300 rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === selected.id}
                      onClick={() => handleDelete(selected.id)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selected.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Enquiry</span>
                </button>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
