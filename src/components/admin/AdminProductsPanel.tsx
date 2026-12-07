import { Pencil, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  fetchAdminProducts,
  updateProduct,
  uploadAdminImage,
} from '../../lib/api';
import type { Category, Product, ProductSpecItem } from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminProductsPanelProps {
  token: string;
  categories: Category[];
  onDataMutated: () => void;
}

interface ProductFormState {
  categoryId: number;
  name: string;
  sku: string;
  moq: string;
  shortDescription: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  specifications: ProductSpecItem[];
  isFeatured: boolean;
}

export function AdminProductsPanel({ token, categories, onDataMutated }: AdminProductsPanelProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>({
    categoryId: categories[0]?.id ?? 0,
    name: '',
    sku: '',
    moq: '',
    shortDescription: '',
    description: '',
    mainImage: '',
    additionalImages: [],
    specifications: [],
    isFeatured: false,
  });
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const loadProducts = () => {
    setLoading(true);
    setError(null);
    fetchAdminProducts(token)
      .then(setProducts)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load products.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      categoryId: categories[0]?.id ?? 0,
      name: '',
      sku: '',
      moq: '',
      shortDescription: '',
      description: '',
      mainImage: '',
      additionalImages: [],
      specifications: [
        { label: 'Origin', value: 'Sri Lanka' },
        { label: 'Packaging', value: '' },
      ],
      isFeatured: false,
    });
    setNewGalleryUrl('');
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      categoryId: product.categoryId,
      name: product.name,
      sku: product.sku,
      moq: product.moq,
      shortDescription: product.shortDescription,
      description: product.description,
      mainImage: product.mainImage,
      additionalImages: [...product.additionalImages],
      specifications: product.specifications.map((s) => ({ ...s })),
      isFeatured: product.isFeatured,
    });
    setNewGalleryUrl('');
    setModalError(null);
    setModalOpen(true);
  };

  const handleMainImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingMain(true);
    setModalError(null);
    try {
      const res = await uploadAdminImage(token, file);
      setForm((prev) => ({ ...prev, mainImage: res.url }));
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingMain(false);
    }
  };

  const handleAdditionalImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingExtra(true);
    setModalError(null);
    try {
      const res = await uploadAdminImage(token, file);
      setForm((prev) => ({ ...prev, additionalImages: [...prev.additionalImages, res.url] }));
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Gallery image upload failed.');
    } finally {
      setUploadingExtra(false);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    setError(null);
    try {
      const updated = await updateProduct(token, product.id, {
        categoryId: product.categoryId,
        name: product.name,
        sku: product.sku,
        moq: product.moq,
        shortDescription: product.shortDescription,
        description: product.description,
        mainImage: product.mainImage,
        additionalImages: product.additionalImages,
        specifications: product.specifications,
        isFeatured: !product.isFeatured,
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update featured status.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError(null);

    const cleanedSpecs = form.specifications
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    const payload = {
      ...form,
      specifications: cleanedSpecs,
    };

    try {
      if (editingId === null) {
        const created = await createProduct(token, payload);
        setProducts((prev) => [created, ...prev]);
      } else {
        const updated = await updateProduct(token, editingId, payload);
        setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      }
      setModalOpen(false);
      onDataMutated();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await deleteProduct(token, id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const filtered = products.filter((p) => {
    const matchesCat = categoryFilter === 'all' || String(p.categoryId) === categoryFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term) ||
      p.categoryName.toLowerCase().includes(term);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or SKU..."
              aria-label="Search admin products"
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter products by category"
            className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-700"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={categories.length === 0}
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {categories.length === 0 && (
        <div className="p-4 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md">
          Create at least one product category before adding products.
        </div>
      )}

      {error && (
        <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 bg-slate-100 rounded" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-medium text-[#0B1F3A]">No products found</p>
            <p className="text-xs text-slate-500">Add a new product or adjust your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">MOQ</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                          <SafeImage src={product.mainImage} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate max-w-[260px]">
                            {product.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[260px]">
                            {product.shortDescription}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {product.categoryName}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {product.sku || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      {product.moq || 'On Request'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(product)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          product.isFeatured
                            ? 'bg-amber-50 text-[#966B07] border-amber-200'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${product.isFeatured ? 'fill-current' : ''}`} />
                        <span>{product.isFeatured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {confirmDeleteId === product.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 text-xs text-slate-600 border border-slate-300 rounded cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                          >
                            Confirm
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-2 text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061224]/70"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-lg border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F3A]">
                {editingId === null ? 'Add New Product' : 'Edit Product'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-[#0B1F3A] rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {modalError && (
                <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryId: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reference / SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
                    placeholder="e.g., LBB-TEA-112"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minimum Order Quantity (MOQ)
                  </label>
                  <input
                    type="text"
                    value={form.moq}
                    onChange={(e) => setForm((prev) => ({ ...prev, moq: e.target.value }))}
                    placeholder="e.g., 250 kg or 500 pcs"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <label className="flex items-center gap-2.5 py-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0B1F3A]"
                  />
                  <span className="text-sm font-medium text-slate-700">Mark as Featured</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Summary (shown on cards) *
                </label>
                <input
                  type="text"
                  required
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                  }
                  placeholder="Concise 1–2 sentence wholesale highlight"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Product Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md resize-y"
                />
              </div>

              {/* Main Image Upload / URL */}
              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-700">Main Product Image</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingMain ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingMain}
                      onChange={(e) => handleMainImageUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  <input
                    type="text"
                    value={form.mainImage}
                    onChange={(e) => setForm((prev) => ({ ...prev, mainImage: e.target.value }))}
                    placeholder="Upload a file or paste an https:// image URL"
                    className="flex-1 w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                  />
                  {form.mainImage && (
                    <div className="w-20 h-15 rounded overflow-hidden border border-slate-200 shrink-0 bg-white">
                      <SafeImage src={form.mainImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Gallery Images */}
              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-700">
                    Additional Gallery Images (Optional)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingExtra ? 'Uploading...' : 'Upload Extra Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingExtra}
                      onChange={(e) => handleAdditionalImageUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Or paste additional image URL and click Add"
                    className="flex-1 px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newGalleryUrl.trim()) return;
                      setForm((prev) => ({
                        ...prev,
                        additionalImages: [...prev.additionalImages, newGalleryUrl.trim()],
                      }));
                      setNewGalleryUrl('');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-md cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {form.additionalImages.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {form.additionalImages.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative w-20 h-15 rounded overflow-hidden border border-slate-200 bg-white">
                        <SafeImage src={url} alt={`Extra ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              additionalImages: prev.additionalImages.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#0B1F3A]/85 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Specifications & Variations */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Specifications & Variations
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        specifications: [...prev.specifications, { label: '', value: '' }],
                      }))
                    }
                    className="text-xs font-medium text-[#0B1F3A] hover:text-[#966B07] cursor-pointer"
                  >
                    + Add Specification Row
                  </button>
                </div>

                <div className="space-y-2">
                  {form.specifications.map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        placeholder="Label (e.g., Grade)"
                        value={spec.label}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            specifications: prev.specifications.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            ),
                          }))
                        }
                        className="col-span-5 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g., Alba 6–7 mm)"
                        value={spec.value}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            specifications: prev.specifications.map((item, i) =>
                              i === idx ? { ...item, value: e.target.value } : item
                            ),
                          }))
                        }
                        className="col-span-6 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                      />
                      <button
                        type="button"
                        aria-label="Remove specification"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            specifications: prev.specifications.filter((_, i) => i !== idx),
                          }))
                        }
                        className="col-span-1 flex items-center justify-center text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] disabled:opacity-60 rounded-md cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId === null ? 'Create Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
