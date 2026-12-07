import type {
  AdminOverview,
  Category,
  Enquiry,
  EnquiryStatus,
  Product,
  ProductSpecItem,
} from '../types';

const STORAGE_KEY = 'lanka_best_buy_static_demo_v1';

interface StaticDemoState {
  nextCategoryId: number;
  nextProductId: number;
  nextEnquiryId: number;
  categories: Omit<Category, 'productCount'>[];
  products: Omit<Product, 'categoryName' | 'categorySlug'>[];
  enquiries: Enquiry[];
}

const NOW_ISO = new Date().toISOString();

const INITIAL_DEMO_STATE: StaticDemoState = {
  nextCategoryId: 5,
  nextProductId: 9,
  nextEnquiryId: 2,
  categories: [
    {
      id: 1,
      slug: 'ceylon-tea-infusions',
      name: 'Ceylon Tea & Infusions',
      description:
        'Single-estate orthodox black teas, specialty silver tips, and bulk wholesale leaf grades prepared for international private-label and foodservice buyers.',
      imageUrl: '/src/assets/images/cat_ceylon_tea_1796648521202.jpg',
      sortOrder: 1,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 2,
      slug: 'ceylon-spices-botanicals',
      name: 'Ceylon Spices & Botanicals',
      description:
        'Hand-graded Sri Lankan true cinnamon quills, highland black pepper, green cardamom, and whole culinary botanicals packed for bulk export distribution.',
      imageUrl: '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      sortOrder: 2,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 3,
      slug: 'export-apparel-textiles',
      name: 'Export Apparel & Textiles',
      description:
        'Commercial knitwear, combed cotton basics, and resort linen shirting produced with Sri Lankan garment specialists for international wholesale programs.',
      imageUrl: '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      sortOrder: 3,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 4,
      slug: 'sustainable-export-packaging',
      name: 'Sustainable Export Packaging',
      description:
        'Export-grade corrugated master cartons, barrier kraft stand-up pouches, and molded fiber protective inserts designed for safe sea and air freight.',
      imageUrl: '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      sortOrder: 4,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  products: [
    {
      id: 1,
      categoryId: 1,
      slug: 'single-estate-nuwara-eliya-pekoe-op1',
      name: 'Single-Estate Nuwara Eliya Pekoe (OP1)',
      sku: 'LBB-TEA-101',
      moq: '250 kg',
      shortDescription:
        'High-grown wiry orthodox black tea with brisk floral notes, available in bulk paper sacks or private-label metal export caddies.',
      description:
        'Harvested from high-elevation estates in Nuwara Eliya, this Orange Pekoe 1 (OP1) grade delivers a bright amber liquor with refined floral aromatics. Supplied fresh from weekly Colombo auction lots for tea blenders, specialty retailers, and hospitality distributors worldwide. Custom moisture-barrier bulk liners and retail caddy formats are available on request.',
      mainImage: '/src/assets/images/cat_ceylon_tea_1796648521202.jpg',
      additionalImages: ['/src/assets/images/prod_specialty_tea_reserve_1796648524586.jpg'],
      specifications: [
        { label: 'Leaf Grade', value: 'OP1 (Orange Pekoe 1) Whole Leaf' },
        { label: 'Origin Elevation', value: 'High Grown — Nuwara Eliya, Sri Lanka' },
        { label: 'Bulk Packaging', value: '20 kg / 35 kg Foil-Lined Paper Sacks' },
        { label: 'Private Label Options', value: '100 g – 500 g Tins & Kraft Pouches' },
        { label: 'Typical Lead Time', value: '14–21 Days from Order Confirmation' },
        { label: 'Trade Terms', value: 'FOB Colombo / CIF Worldwide' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 2,
      categoryId: 1,
      slug: 'ceylon-silver-tips-golden-flowery-reserve',
      name: 'Ceylon Silver Tips & Golden Flowery Reserve',
      sku: 'LBB-TEA-108',
      moq: '50 kg',
      shortDescription:
        'Hand-plucked specialty white silver tips and golden tippy black tea lots curated for luxury hospitality and gourmet tea houses.',
      description:
        'Carefully selected sun-dried Ceylon Silver Tips paired with tip-rich Golden Flowery Orange Pekoe lots. Ideal for boutique hospitality programs, luxury gifting collections, and specialty tea importers seeking distinctive single-origin Sri Lankan reserves with consistent lot traceability.',
      mainImage: '/src/assets/images/prod_specialty_tea_reserve_1796648524586.jpg',
      additionalImages: ['/src/assets/images/cat_ceylon_tea_1796648521202.jpg'],
      specifications: [
        { label: 'Available Grades', value: 'Silver Tips White Tea / FBOPF Extra Special' },
        { label: 'Packing Format', value: '5 kg Nitrogen-Flushed Foil Pouches' },
        { label: 'Shelf Life', value: '24 Months (Cool, Dry Storage)' },
        { label: 'Sample Dispatch', value: 'Trade Samples Available on Request' },
        { label: 'Trade Terms', value: 'FOB Colombo / Air Freight Express' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 3,
      categoryId: 2,
      slug: 'alba-grade-ceylon-cinnamon-quills',
      name: 'Alba Grade Ceylon Cinnamon Quills',
      sku: 'LBB-SPC-201',
      moq: '100 kg',
      shortDescription:
        'Finest slim-diameter Sri Lankan Cinnamomum verum quills, hand-rolled and graded for international spice packers and specialty importers.',
      description:
        'Authentic Sri Lankan Alba grade true cinnamon quills measuring 6–7 mm in diameter, prized for their delicate sweet aroma, pale golden tan hue, and naturally low coumarin profile compared to cassia. Cut and bundled to buyer specifications in 42-inch full quills or retail-ready 3-inch to 6-inch lengths.',
      mainImage: '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Botanical Species', value: 'Cinnamomum verum (True Ceylon Cinnamon)' },
        { label: 'Grade', value: 'Alba (6–7 mm Quill Diameter)' },
        { label: 'Moisture Content', value: 'Max 12% Export Standard' },
        { label: 'Export Packing', value: '10 kg / 25 kg Poly-Lined Corrugated Cartons' },
        { label: 'Custom Cuts', value: 'Full Quills, 8 cm, 10 cm, or Cut Sticks' },
        { label: 'Trade Terms', value: 'FOB Colombo / CIF' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 4,
      categoryId: 2,
      slug: 'whole-ceylon-black-pepper-green-cardamom-lots',
      name: 'Whole Ceylon Black Pepper & Green Cardamom Lots',
      sku: 'LBB-SPC-204',
      moq: '200 kg',
      shortDescription:
        'High-piperine Sri Lankan whole black peppercorns and aromatic highland green cardamom pods cleaned and graded for wholesale trade.',
      description:
        'Sourced from Matale and Kandy spice-growing districts, our whole Ceylon black pepper (550 g/L to 580 g/L bulk density) and vibrant green cardamom pods are machine-cleaned, sun-dried, and sorted for food processors, spice wholesalers, and ingredient distributors.',
      mainImage: '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Pepper Bulk Density', value: '550 g/L – 580 g/L (Whole Garbled)' },
        { label: 'Cardamom Sizing', value: '6 mm – 8 mm Bold Green Pods' },
        { label: 'Cleaning Process', value: 'Machine Cleaned & Color Sorted' },
        { label: 'Packaging', value: '25 kg Multi-Wall Kraft / PP Bags' },
        { label: 'Mixed Container Lots', value: 'Consolidated Spice Shipments Supported' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 5,
      categoryId: 3,
      slug: 'combed-organic-cotton-pique-polo-program',
      name: 'Combed Organic Cotton Piqué Polo Program',
      sku: 'LBB-APP-301',
      moq: '500 pcs / colourway',
      shortDescription:
        'Export-grade 220 GSM combed cotton piqué polos tailored for corporate uniform suppliers, retail private labels, and hospitality brands.',
      description:
        'Produced in Sri Lanka with crisp flat-knit collars, double-needle hems, and custom woven labeling options. Engineered for colorfastness and dimensional stability across repeat laundering, supporting international retail collections and corporate apparel buyers with flexible size ratios.',
      mainImage: '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Fabric Weight', value: '200 – 240 GSM Combed Cotton Piqué' },
        { label: 'Size Range', value: 'XS to 3XL (Custom Tech Packs Supported)' },
        { label: 'Customization', value: 'Private Labels, Embroidery, Custom Pantone Dyeing' },
        { label: 'Sampling Time', value: '10–14 Days Pre-Production Sample' },
        { label: 'Bulk Production', value: '35–45 Days Post-Approval' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 6,
      categoryId: 3,
      slug: 'woven-resort-hospitality-linen-shirting',
      name: 'Woven Resort & Hospitality Linen Shirting',
      sku: 'LBB-APP-305',
      moq: '300 pcs',
      shortDescription:
        'Breathable pure linen and cotton-linen blend woven shirts designed for resort boutiques, hotel groups, and seasonal retail collections.',
      description:
        'Tailored in relaxed and structured cuts using enzyme-washed pure linen and linen-cotton blends suited to warm-climate hospitality and menswear/womenswear resort lines. Offered with natural corozo or shell-style buttons and custom swing-tag packaging.',
      mainImage: '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Fabric Composition', value: '100% Pure Linen or 55% Linen / 45% Cotton' },
        { label: 'Fabric Weight', value: '145 – 170 GSM Pre-Washed' },
        { label: 'Finish', value: 'Enzyme Soft-Wash for Low Shrinkage' },
        { label: 'Packaging', value: 'Individual Recycled Polybags or Tissue Fold' },
        { label: 'Trade Terms', value: 'FOB Colombo / Air & Sea Freight' },
      ],
      isFeatured: false,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 7,
      categoryId: 4,
      slug: 'heavy-duty-5-ply-export-corrugated-master-cartons',
      name: 'Heavy-Duty 5-Ply Export Corrugated Master Cartons',
      sku: 'LBB-PKG-401',
      moq: '1,000 units',
      shortDescription:
        'High-compression double-wall kraft shipping cartons engineered for sea-freight stacking strength across tea, spice, and garment exports.',
      description:
        'Manufactured from virgin and high-strength recycled kraft liners to withstand humid ocean transit and multi-tier pallet stacking. Available in standard export footprints or custom die-cut dimensions with 1-to-4 color flexographic shipping mark printing.',
      mainImage: '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Board Construction', value: '5-Ply Double Wall (BC Flute) High ECT' },
        { label: 'Printing', value: 'Up to 4-Color Flexographic Branding & Shipping Marks' },
        { label: 'Moisture Protection', value: 'Optional Water-Resistant Outer Liner' },
        { label: 'Delivery Format', value: 'Flat-Packed & Palletized for Efficient Storage' },
        { label: 'Lead Time', value: '10–15 Days After Artwork Approval' },
      ],
      isFeatured: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
    {
      id: 8,
      categoryId: 4,
      slug: 'barrier-kraft-stand-up-pouches-molded-fiber-trays',
      name: 'Barrier Kraft Stand-Up Pouches & Molded Fiber Trays',
      sku: 'LBB-PKG-406',
      moq: '2,500 units',
      shortDescription:
        'Food-grade laminated kraft stand-up pouches with resealable zippers alongside biodegradable molded pulp protective trays.',
      description:
        'A unified eco-conscious packaging line tailored for specialty food brands, tea and coffee exporters, and fragile consumer goods. Kraft pouches feature high-barrier inner liners to preserve aroma and shelf life, complemented by custom-formed recycled pulp trays.',
      mainImage: '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      additionalImages: [],
      specifications: [
        { label: 'Pouch Capacities', value: '100 g, 250 g, 500 g, 1 kg Gusseted Stand-Up' },
        { label: 'Closure Options', value: 'Press-to-Close Zipper, Tear Notch, Degassing Valve' },
        { label: 'Pulp Tray Material', value: '100% Post-Consumer Molded Cellulose Fiber' },
        { label: 'Branding', value: 'Custom Gravure / Digital Print or Unbranded Blank Stock' },
      ],
      isFeatured: false,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
  enquiries: [
    {
      id: 1,
      referenceCode: 'LBB-2026-DEMO01',
      enquiryType: 'product',
      productId: 1,
      productName: 'Single-Estate Nuwara Eliya Pekoe (OP1)',
      productSku: 'LBB-TEA-101',
      companyName: 'Meridian Fine Beverages LLC',
      contactPerson: 'Amina Al-Mansoor',
      email: 'procurement@meridian-demo.example',
      phone: '+971 50 000 0000',
      country: 'United Arab Emirates',
      quantity: '500 kg',
      message:
        'Sample demo enquiry: Interested in 20 kg foil-lined bulk sacks and 250 g private-label export caddies. Please share FOB Colombo lead times and sample dispatch terms.',
      status: 'New',
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    },
  ],
};

function readState(): StaticDemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(INITIAL_DEMO_STATE);
    }
    const parsed = JSON.parse(raw) as StaticDemoState;
    if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
      return structuredClone(INITIAL_DEMO_STATE);
    }
    return parsed;
  } catch {
    return structuredClone(INITIAL_DEMO_STATE);
  }
}

function writeState(state: StaticDemoState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browser contexts
  }
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item'
  );
}

function uniqueSlug(existingSlugs: string[], name: string): string {
  const base = slugify(name);
  let candidate = base;
  let idx = 2;
  while (existingSlugs.includes(candidate)) {
    candidate = `${base}-${idx}`;
    idx += 1;
  }
  return candidate;
}

function hydrateProducts(state: StaticDemoState): Product[] {
  const catMap = new Map(state.categories.map((c) => [c.id, c]));
  return state.products.map((p) => {
    const cat = catMap.get(p.categoryId);
    return {
      ...p,
      categoryName: cat?.name || 'Uncategorized',
      categorySlug: cat?.slug || 'uncategorized',
    };
  });
}

export function staticGetCategories(): Category[] {
  const state = readState();
  return [...state.categories]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
    .map((c) => ({
      ...c,
      productCount: state.products.filter((p) => p.categoryId === c.id).length,
    }));
}

export function staticGetProducts(params: {
  category?: string;
  q?: string;
  sort?: 'newest' | 'name_asc' | 'name_desc';
  featured?: boolean;
}): Product[] {
  const state = readState();
  let list = hydrateProducts(state);

  if (params.category && params.category !== 'all') {
    list = list.filter((p) => p.categorySlug === params.category);
  }
  if (params.featured) {
    list = list.filter((p) => p.isFeatured);
  }
  if (params.q?.trim()) {
    const term = params.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.categoryName.toLowerCase().includes(term)
    );
  }

  if (params.sort === 'name_asc') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (params.sort === 'name_desc') {
    list.sort((a, b) => b.name.localeCompare(a.name));
  } else {
    list.sort((a, b) => b.id - a.id);
  }

  return list;
}

export function staticGetProductBySlug(slug: string): { product: Product; related: Product[] } | null {
  const state = readState();
  const all = hydrateProducts(state);
  const product = all.find((p) => p.slug === slug);
  if (!product) return null;
  const related = all
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 3);
  return { product, related };
}

export function staticSubmitEnquiry(payload: {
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
}): { id: number; referenceCode: string; createdAt: string } {
  const state = readState();
  const id = state.nextEnquiryId;
  state.nextEnquiryId += 1;
  const now = new Date().toISOString();
  const randomCode = Math.random().toString(16).slice(2, 8).toUpperCase().padEnd(6, '0');
  const referenceCode = `LBB-${new Date().getFullYear()}-${randomCode}`;

  const record: Enquiry = {
    id,
    referenceCode,
    enquiryType: payload.enquiryType,
    productId: payload.productId ?? null,
    productName: payload.productName || '',
    productSku: payload.productSku || '',
    companyName: payload.companyName,
    contactPerson: payload.contactPerson,
    email: payload.email,
    phone: payload.phone,
    country: payload.country,
    quantity: payload.quantity,
    message: payload.message,
    status: 'New',
    createdAt: now,
    updatedAt: now,
  };

  state.enquiries.unshift(record);
  writeState(state);
  return { id, referenceCode, createdAt: now };
}

export function staticGetAdminOverview(): AdminOverview {
  const state = readState();
  const statusBreakdown = { New: 0, 'In Progress': 0, Responded: 0, Closed: 0 };
  for (const enq of state.enquiries) {
    if (enq.status in statusBreakdown) {
      statusBreakdown[enq.status] += 1;
    }
  }
  return {
    productCount: state.products.length,
    featuredCount: state.products.filter((p) => p.isFeatured).length,
    categoryCount: state.categories.length,
    totalEnquiries: state.enquiries.length,
    statusBreakdown,
  };
}

export function staticCreateCategory(payload: {
  name: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
}): Category {
  const state = readState();
  const now = new Date().toISOString();
  const id = state.nextCategoryId;
  state.nextCategoryId += 1;
  const slug = uniqueSlug(
    state.categories.map((c) => c.slug),
    payload.name
  );
  const created = {
    id,
    slug,
    name: payload.name,
    description: payload.description,
    imageUrl: payload.imageUrl,
    sortOrder: payload.sortOrder,
    createdAt: now,
    updatedAt: now,
  };
  state.categories.push(created);
  writeState(state);
  return { ...created, productCount: 0 };
}

export function staticUpdateCategory(
  id: number,
  payload: { name: string; description: string; imageUrl: string; sortOrder: number }
): Category {
  const state = readState();
  const idx = state.categories.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error('Category not found.');
  const slug = uniqueSlug(
    state.categories.filter((c) => c.id !== id).map((c) => c.slug),
    payload.name
  );
  const updated = {
    ...state.categories[idx],
    slug,
    name: payload.name,
    description: payload.description,
    imageUrl: payload.imageUrl,
    sortOrder: payload.sortOrder,
    updatedAt: new Date().toISOString(),
  };
  state.categories[idx] = updated;
  writeState(state);
  return {
    ...updated,
    productCount: state.products.filter((p) => p.categoryId === id).length,
  };
}

export function staticDeleteCategory(id: number): { deleted: boolean } {
  const state = readState();
  const linked = state.products.filter((p) => p.categoryId === id).length;
  if (linked > 0) {
    throw new Error(
      `This category still contains ${linked} product(s). Reassign or delete those products before removing the category.`
    );
  }
  state.categories = state.categories.filter((c) => c.id !== id);
  writeState(state);
  return { deleted: true };
}

export function staticCreateProduct(payload: {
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
}): Product {
  const state = readState();
  const now = new Date().toISOString();
  const id = state.nextProductId;
  state.nextProductId += 1;
  const slug = uniqueSlug(
    state.products.map((p) => p.slug),
    payload.name
  );
  state.products.unshift({
    id,
    slug,
    ...payload,
    createdAt: now,
    updatedAt: now,
  });
  writeState(state);
  const hydrated = hydrateProducts(state).find((p) => p.id === id);
  if (!hydrated) throw new Error('Failed to create product.');
  return hydrated;
}

export function staticUpdateProduct(
  id: number,
  payload: {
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
): Product {
  const state = readState();
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Product not found.');
  const slug = uniqueSlug(
    state.products.filter((p) => p.id !== id).map((p) => p.slug),
    payload.name
  );
  state.products[idx] = {
    ...state.products[idx],
    slug,
    ...payload,
    updatedAt: new Date().toISOString(),
  };
  writeState(state);
  const hydrated = hydrateProducts(state).find((p) => p.id === id);
  if (!hydrated) throw new Error('Failed to update product.');
  return hydrated;
}

export function staticDeleteProduct(id: number): { deleted: boolean } {
  const state = readState();
  state.products = state.products.filter((p) => p.id !== id);
  writeState(state);
  return { deleted: true };
}

export function staticGetEnquiries(params: { status?: string; q?: string }): Enquiry[] {
  const state = readState();
  let list = [...state.enquiries];
  if (params.status && params.status !== 'All') {
    list = list.filter((e) => e.status === params.status);
  }
  if (params.q?.trim()) {
    const term = params.q.trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.referenceCode.toLowerCase().includes(term) ||
        e.companyName.toLowerCase().includes(term) ||
        e.contactPerson.toLowerCase().includes(term) ||
        e.email.toLowerCase().includes(term) ||
        e.productName.toLowerCase().includes(term) ||
        e.productSku.toLowerCase().includes(term) ||
        e.country.toLowerCase().includes(term)
    );
  }
  return list;
}

export function staticUpdateEnquiryStatus(id: number, status: EnquiryStatus): Enquiry {
  const state = readState();
  const idx = state.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error('Enquiry not found.');
  state.enquiries[idx] = {
    ...state.enquiries[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  writeState(state);
  return state.enquiries[idx];
}

export function staticDeleteEnquiry(id: number): { deleted: boolean } {
  const state = readState();
  state.enquiries = state.enquiries.filter((e) => e.id !== id);
  writeState(state);
  return { deleted: true };
}

export function staticReadFileAsDataUrl(file: File): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      reject(new Error('Only JPEG, PNG, and WebP images are supported.'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('In static GitHub Pages demo mode, uploaded images must be under 2 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve({ url: String(reader.result || '') });
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
