import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useState } from 'react';
import {
  createCategory,
  deleteCategory,
  updateCategory,
  uploadAdminImage,
} from '../../lib/api';
import type { Category } from '../../types';
import { SafeImage } from '../SafeImage';

interface AdminCategoriesPanelProps {
  token: string;
  categories: Category[];
  onDataMutated: () => void;
}

export function AdminCategoriesPanel({
  token,
  categories,
  onDataMutated,
}: AdminCategoriesPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder(categories.length + 1);
    setModalError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description);
    setImageUrl(cat.imageUrl);
    setSortOrder(cat.sortOrder);
    setModalError(null);
    setModalOpen(true);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setModalError(null);
    try {
      const res = await uploadAdminImage(token, file);
      setImageUrl(res.url);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError(null);
    try {
      const payload = { name, description, imageUrl, sortOrder };
      if (editingId === null) {
        await createCategory(token, payload);
      } else {
        await updateCategory(token, editingId, payload);
      }
      setModalOpen(false);
      onDataMutated();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await deleteCategory(token, id);
      setConfirmDeleteId(null);
      onDataMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category.');
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Add, edit, or reorder product categories. Changes update the public homepage, navigation, and catalogue immediately.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col sm:flex-row"
          >
            <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-[#F8FAFC] shrink-0">
              <SafeImage src={cat.imageUrl} alt={cat.name} fallbackLabel={cat.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>Order #{cat.sortOrder}</span>
                  <span>
                    {cat.productCount} {cat.productCount === 1 ? 'product' : 'products'}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-semibold text-[#0B1F3A]">{cat.name}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {cat.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                {confirmDeleteId === cat.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1 text-xs text-slate-600 border border-slate-300 rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-slate-200 hover:border-red-300 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061224]/70"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-lg border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-editorial text-xl font-semibold text-[#0B1F3A]">
                {editingId === null ? 'Add Product Category' : 'Edit Category'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-[#0B1F3A] rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ceylon Coconut & Coir Products"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md resize-y"
                />
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-700">Category Cover Image</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-start">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Upload a file or paste an https:// image URL"
                    className="flex-1 w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-md"
                  />
                  {imageUrl && (
                    <div className="w-20 h-15 rounded overflow-hidden border border-slate-200 shrink-0 bg-white">
                      <SafeImage src={imageUrl} alt="Category preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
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
                  {saving ? 'Saving...' : editingId === null ? 'Create Category' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
