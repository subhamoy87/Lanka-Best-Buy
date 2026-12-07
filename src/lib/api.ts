import type { AdminOverview, Category, Enquiry, EnquiryStatus, Product, ProductSpecItem } from '../types';
import { IS_STATIC_MODE } from './assets';
import {
  staticCreateCategory,
  staticCreateProduct,
  staticDeleteCategory,
  staticDeleteEnquiry,
  staticDeleteProduct,
  staticGetAdminOverview,
  staticGetCategories,
  staticGetEnquiries,
  staticGetProductBySlug,
  staticGetProducts,
  staticReadFileAsDataUrl,
  staticSubmitEnquiry,
  staticUpdateCategory,
  staticUpdateEnquiryStatus,
  staticUpdateProduct,
} from './staticDemoStore';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, options);
  let body: Record<string, unknown> = {};
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  if (!response.ok) {
    throw new ApiError(
      typeof body.error === 'string' ? body.error : 'Request failed. Please try again.',
      response.status,
      body.fieldErrors as Record<string, string> | undefined
    );
  }
  return body as T;
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

// =========================================================================
// PUBLIC API
// =========================================================================

export async function fetchCategories(): Promise<Category[]> {
  if (IS_STATIC_MODE) return staticGetCategories();
  return requestJson<Category[]>('/api/categories');
}

export async function fetchProducts(params: {
  category?: string;
  q?: string;
  sort?: 'newest' | 'name_asc' | 'name_desc';
  featured?: boolean;
} = {}): Promise<Product[]> {
  if (IS_STATIC_MODE) return staticGetProducts(params);
  const search = new URLSearchParams();
  if (params.category && params.category !== 'all') search.set('category', params.category);
  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.sort) search.set('sort', params.sort);
  if (params.featured) search.set('featured', 'true');
  const qs = search.toString();
  return requestJson<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
}

export async function fetchProductBySlug(
  slug: string
): Promise<{ product: Product; related: Product[] }> {
  if (IS_STATIC_MODE) {
    const found = staticGetProductBySlug(slug);
    if (!found) throw new ApiError('Product not found.', 404);
    return found;
  }
  return requestJson<{ product: Product; related: Product[] }>(
    `/api/products/${encodeURIComponent(slug)}`
  );
}

export interface SubmitEnquiryPayload {
  enquiryType: 'product' | 'general';
  productId?: number | null;
  productName?: string;
  productSku?: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  country: string;
  quantity: string;
  message: string;
  websiteUrl?: string;
}

export async function submitEnquiry(
  payload: SubmitEnquiryPayload
): Promise<{ id: number; referenceCode: string; createdAt: string }> {
  if (IS_STATIC_MODE) {
    if (payload.websiteUrl && payload.websiteUrl.trim().length > 0) {
      throw new ApiError('Invalid submission detected.', 400);
    }
    return staticSubmitEnquiry(payload);
  }
  return requestJson('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

// =========================================================================
// ADMIN AUTH API
// =========================================================================

export async function fetchAdminAuthStatus(): Promise<{
  mode: 'env' | 'claimed' | 'unclaimed' | 'static-demo';
}> {
  if (IS_STATIC_MODE) return { mode: 'static-demo' };
  return requestJson('/api/admin/auth/status');
}

export async function claimAdminAccess(password: string): Promise<{ token: string }> {
  if (IS_STATIC_MODE) return { token: 'static-demo-session' };
  return requestJson('/api/admin/auth/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

export async function loginAdminAccess(password: string): Promise<{ token: string }> {
  if (IS_STATIC_MODE) return { token: 'static-demo-session' };
  return requestJson('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

// =========================================================================
// ADMIN DATA & MEDIA API
// =========================================================================

export async function fetchAdminOverview(token: string): Promise<AdminOverview> {
  if (IS_STATIC_MODE) return staticGetAdminOverview();
  return requestJson('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } });
}

export async function fetchAdminCategories(token: string): Promise<Category[]> {
  if (IS_STATIC_MODE) return staticGetCategories();
  return requestJson('/api/admin/categories', { headers: { Authorization: `Bearer ${token}` } });
}

export interface CategoryMutationPayload {
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

export async function createCategory(
  token: string,
  payload: CategoryMutationPayload
): Promise<Category> {
  if (IS_STATIC_MODE) return staticCreateCategory(payload);
  return requestJson('/api/admin/categories', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function updateCategory(
  token: string,
  id: number,
  payload: CategoryMutationPayload
): Promise<Category> {
  if (IS_STATIC_MODE) return staticUpdateCategory(id, payload);
  return requestJson(`/api/admin/categories/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function deleteCategory(token: string, id: number): Promise<{ deleted: boolean }> {
  if (IS_STATIC_MODE) return staticDeleteCategory(id);
  return requestJson(`/api/admin/categories/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminProducts(token: string): Promise<Product[]> {
  if (IS_STATIC_MODE) return staticGetProducts({ sort: 'newest' });
  return requestJson('/api/admin/products', { headers: { Authorization: `Bearer ${token}` } });
}

export interface ProductMutationPayload {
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

export async function createProduct(
  token: string,
  payload: ProductMutationPayload
): Promise<Product> {
  if (IS_STATIC_MODE) return staticCreateProduct(payload);
  return requestJson('/api/admin/products', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function updateProduct(
  token: string,
  id: number,
  payload: ProductMutationPayload
): Promise<Product> {
  if (IS_STATIC_MODE) return staticUpdateProduct(id, payload);
  return requestJson(`/api/admin/products/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export async function deleteProduct(token: string, id: number): Promise<{ deleted: boolean }> {
  if (IS_STATIC_MODE) return staticDeleteProduct(id);
  return requestJson(`/api/admin/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminEnquiries(
  token: string,
  params: { status?: string; q?: string } = {}
): Promise<Enquiry[]> {
  if (IS_STATIC_MODE) return staticGetEnquiries(params);
  const search = new URLSearchParams();
  if (params.status && params.status !== 'All') search.set('status', params.status);
  if (params.q?.trim()) search.set('q', params.q.trim());
  const qs = search.toString();
  return requestJson(`/api/admin/enquiries${qs ? `?${qs}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateEnquiryStatus(
  token: string,
  id: number,
  status: EnquiryStatus
): Promise<Enquiry> {
  if (IS_STATIC_MODE) return staticUpdateEnquiryStatus(id, status);
  return requestJson(`/api/admin/enquiries/${id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
}

export async function deleteEnquiry(token: string, id: number): Promise<{ deleted: boolean }> {
  if (IS_STATIC_MODE) return staticDeleteEnquiry(id);
  return requestJson(`/api/admin/enquiries/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function uploadAdminImage(token: string, file: File): Promise<{ url: string }> {
  if (IS_STATIC_MODE) return staticReadFileAsDataUrl(file);
  const form = new FormData();
  form.append('image', file);
  const response = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  let body: Record<string, unknown> = {};
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }
  if (!response.ok) {
    throw new ApiError(
      typeof body.error === 'string' ? body.error : 'Image upload failed.',
      response.status
    );
  }
  return body as { url: string };
}
