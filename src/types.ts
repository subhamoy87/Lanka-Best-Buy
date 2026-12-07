export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  slug: string;
  name: string;
  sku: string;
  moq: string;
  shortDescription: string;
  description: string;
  mainImage: string;
  additionalImages: string[];
  specifications: ProductSpecItem[];
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = 'New' | 'In Progress' | 'Responded' | 'Closed';

export interface Enquiry {
  id: number;
  referenceCode: string;
  enquiryType: 'product' | 'general';
  productId: number | null;
  productName: string;
  productSku: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  country: string;
  quantity: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverview {
  productCount: number;
  featuredCount: number;
  categoryCount: number;
  totalEnquiries: number;
  statusBreakdown: {
    New: number;
    'In Progress': number;
    Responded: number;
    Closed: number;
  };
}

export interface EnquiryPrefill {
  mode: 'product' | 'general';
  productId?: number | null;
  productName?: string;
  productSku?: string;
  moq?: string;
}
