import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'lanka_best_buy.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    sku TEXT NOT NULL DEFAULT '',
    moq TEXT NOT NULL DEFAULT '',
    short_description TEXT NOT NULL,
    description TEXT NOT NULL,
    main_image TEXT NOT NULL DEFAULT '',
    additional_images TEXT NOT NULL DEFAULT '[]',
    specifications TEXT NOT NULL DEFAULT '[]',
    is_featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_code TEXT NOT NULL UNIQUE,
    enquiry_type TEXT NOT NULL DEFAULT 'product',
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL DEFAULT '',
    product_sku TEXT NOT NULL DEFAULT '',
    company_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    country TEXT NOT NULL,
    quantity TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
  CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
  CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
  CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at);
`);

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface CategoryRecord {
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

export interface ProductRecord {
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

export interface EnquiryRecord {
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
  status: 'New' | 'In Progress' | 'Responded' | 'Closed';
  createdAt: string;
  updatedAt: string;
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'item';
}

export function generateUniqueSlug(table: 'categories' | 'products', name: string, excludeId?: number): string {
  const base = slugify(name);
  let candidate = base;
  let counter = 2;

  const checkStmt =
    table === 'categories'
      ? db.prepare('SELECT id FROM categories WHERE slug = ?')
      : db.prepare('SELECT id FROM products WHERE slug = ?');

  while (true) {
    const existing = checkStmt.get(candidate) as { id: number } | undefined;
    if (!existing || (excludeId !== undefined && existing.id === excludeId)) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export function mapCategoryRow(row: Record<string, unknown>): CategoryRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description),
    imageUrl: String(row.image_url ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    productCount: Number(row.product_count ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapProductRow(row: Record<string, unknown>): ProductRecord {
  return {
    id: Number(row.id),
    categoryId: Number(row.category_id),
    categoryName: String(row.category_name ?? ''),
    categorySlug: String(row.category_slug ?? ''),
    slug: String(row.slug),
    name: String(row.name),
    sku: String(row.sku ?? ''),
    moq: String(row.moq ?? ''),
    shortDescription: String(row.short_description),
    description: String(row.description),
    mainImage: String(row.main_image ?? ''),
    additionalImages: safeParseJson<string[]>(String(row.additional_images ?? '[]'), []),
    specifications: safeParseJson<ProductSpecItem[]>(String(row.specifications ?? '[]'), []),
    isFeatured: Number(row.is_featured) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapEnquiryRow(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: Number(row.id),
    referenceCode: String(row.reference_code),
    enquiryType: row.enquiry_type === 'general' ? 'general' : 'product',
    productId: row.product_id === null || row.product_id === undefined ? null : Number(row.product_id),
    productName: String(row.product_name ?? ''),
    productSku: String(row.product_sku ?? ''),
    companyName: String(row.company_name),
    contactPerson: String(row.contact_person),
    email: String(row.email),
    phone: String(row.phone),
    country: String(row.country),
    quantity: String(row.quantity ?? ''),
    message: String(row.message),
    status: (row.status as EnquiryRecord['status']) || 'New',
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function seedDemoCatalogueOnce(): void {
  const sentinel = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get('seeded_demo_v1') as
    | { value: string }
    | undefined;
  if (sentinel) {
    return;
  }

  const insertCat = db.prepare(`
    INSERT INTO categories (slug, name, description, image_url, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertProd = db.prepare(`
    INSERT INTO products (
      category_id, slug, name, sku, moq, short_description, description,
      main_image, additional_images, specifications, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTx = db.transaction(() => {
    const teaCat = insertCat.run(
      'ceylon-tea-infusions',
      'Ceylon Tea & Infusions',
      'Single-estate orthodox black teas, specialty silver tips, and bulk wholesale leaf grades prepared for international private-label and foodservice buyers.',
      '/src/assets/images/cat_ceylon_tea_1796648521202.jpg',
      1
    );

    const spiceCat = insertCat.run(
      'ceylon-spices-botanicals',
      'Ceylon Spices & Botanicals',
      'Hand-graded Sri Lankan true cinnamon quills, highland black pepper, green cardamom, and whole culinary botanicals packed for bulk export distribution.',
      '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      2
    );

    const apparelCat = insertCat.run(
      'export-apparel-textiles',
      'Export Apparel & Textiles',
      'Commercial knitwear, combed cotton basics, and resort linen shirting produced with Sri Lankan garment specialists for international wholesale programs.',
      '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      3
    );

    const packagingCat = insertCat.run(
      'sustainable-export-packaging',
      'Sustainable Export Packaging',
      'Export-grade corrugated master cartons, barrier kraft stand-up pouches, and molded fiber protective inserts designed for safe sea and air freight.',
      '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      4
    );

    const teaId = Number(teaCat.lastInsertRowid);
    const spiceId = Number(spiceCat.lastInsertRowid);
    const apparelId = Number(apparelCat.lastInsertRowid);
    const packagingId = Number(packagingCat.lastInsertRowid);

    insertProd.run(
      teaId,
      'single-estate-nuwara-eliya-pekoe-op1',
      'Single-Estate Nuwara Eliya Pekoe (OP1)',
      'LBB-TEA-101',
      '250 kg',
      'High-grown wiry orthodox black tea with brisk floral notes, available in bulk paper sacks or private-label metal export caddies.',
      'Harvested from high-elevation estates in Nuwara Eliya, this Orange Pekoe 1 (OP1) grade delivers a bright amber liquor with refined floral aromatics. Supplied fresh from weekly Colombo auction lots for tea blenders, specialty retailers, and hospitality distributors worldwide. Custom moisture-barrier bulk liners and retail caddy formats are available on request.',
      '/src/assets/images/cat_ceylon_tea_1796648521202.jpg',
      JSON.stringify(['/src/assets/images/prod_specialty_tea_reserve_1796648524586.jpg']),
      JSON.stringify([
        { label: 'Leaf Grade', value: 'OP1 (Orange Pekoe 1) Whole Leaf' },
        { label: 'Origin Elevation', value: 'High Grown — Nuwara Eliya, Sri Lanka' },
        { label: 'Bulk Packaging', value: '20 kg / 35 kg Foil-Lined Paper Sacks' },
        { label: 'Private Label Options', value: '100 g – 500 g Tins & Kraft Pouches' },
        { label: 'Typical Lead Time', value: '14–21 Days from Order Confirmation' },
        { label: 'Trade Terms', value: 'FOB Colombo / CIF Worldwide' },
      ]),
      1
    );

    insertProd.run(
      teaId,
      'ceylon-silver-tips-golden-flowery-reserve',
      'Ceylon Silver Tips & Golden Flowery Reserve',
      'LBB-TEA-108',
      '50 kg',
      'Hand-plucked specialty white silver tips and golden tippy black tea lots curated for luxury hospitality and gourmet tea houses.',
      'Carefully selected sun-dried Ceylon Silver Tips paired with tip-rich Golden Flowery Orange Pekoe lots. Ideal for boutique hospitality programs, luxury gifting collections, and specialty tea importers seeking distinctive single-origin Sri Lankan reserves with consistent lot traceability.',
      '/src/assets/images/prod_specialty_tea_reserve_1796648524586.jpg',
      JSON.stringify(['/src/assets/images/cat_ceylon_tea_1796648521202.jpg']),
      JSON.stringify([
        { label: 'Available Grades', value: 'Silver Tips White Tea / FBOPF Extra Special' },
        { label: 'Packing Format', value: '5 kg Nitrogen-Flushed Foil Pouches' },
        { label: 'Shelf Life', value: '24 Months (Cool, Dry Storage)' },
        { label: 'Sample Dispatch', value: 'Trade Samples Available on Request' },
        { label: 'Trade Terms', value: 'FOB Colombo / Air Freight Express' },
      ]),
      1
    );

    insertProd.run(
      spiceId,
      'alba-grade-ceylon-cinnamon-quills',
      'Alba Grade Ceylon Cinnamon Quills',
      'LBB-SPC-201',
      '100 kg',
      'Finest slim-diameter Sri Lankan Cinnamomum verum quills, hand-rolled and graded for international spice packers and specialty importers.',
      'Authentic Sri Lankan Alba grade true cinnamon quills measuring 6–7 mm in diameter, prized for their delicate sweet aroma, pale golden tan hue, and naturally low coumarin profile compared to cassia. Cut and bundled to buyer specifications in 42-inch full quills or retail-ready 3-inch to 6-inch lengths.',
      '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Botanical Species', value: 'Cinnamomum verum (True Ceylon Cinnamon)' },
        { label: 'Grade', value: 'Alba (6–7 mm Quill Diameter)' },
        { label: 'Moisture Content', value: 'Max 12% Export Standard' },
        { label: 'Export Packing', value: '10 kg / 25 kg Poly-Lined Corrugated Cartons' },
        { label: 'Custom Cuts', value: 'Full Quills, 8 cm, 10 cm, or Cut Sticks' },
        { label: 'Trade Terms', value: 'FOB Colombo / CIF' },
      ]),
      1
    );

    insertProd.run(
      spiceId,
      'whole-ceylon-black-pepper-green-cardamom-lots',
      'Whole Ceylon Black Pepper & Green Cardamom Lots',
      'LBB-SPC-204',
      '200 kg',
      'High-piperine Sri Lankan whole black peppercorns and aromatic highland green cardamom pods cleaned and graded for wholesale trade.',
      'Sourced from Matale and Kandy spice-growing districts, our whole Ceylon black pepper (550 g/L to 580 g/L bulk density) and vibrant green cardamom pods are machine-cleaned, sun-dried, and sorted for food processors, spice wholesalers, and ingredient distributors.',
      '/src/assets/images/cat_ceylon_spices_1796648518660.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Pepper Bulk Density', value: '550 g/L – 580 g/L (Whole Garbled)' },
        { label: 'Cardamom Sizing', value: '6 mm – 8 mm Bold Green Pods' },
        { label: 'Cleaning Process', value: 'Machine Cleaned & Color Sorted' },
        { label: 'Packaging', value: '25 kg Multi-Wall Kraft / PP Bags' },
        { label: 'Mixed Container Lots', value: 'Consolidated Spice Shipments Supported' },
      ]),
      1
    );

    insertProd.run(
      apparelId,
      'combed-organic-cotton-pique-polo-program',
      'Combed Organic Cotton Piqué Polo Program',
      'LBB-APP-301',
      '500 pcs / colourway',
      'Export-grade 220 GSM combed cotton piqué polos tailored for corporate uniform suppliers, retail private labels, and hospitality brands.',
      'Produced in Sri Lanka with crisp flat-knit collars, double-needle hems, and custom woven labeling options. Engineered for colorfastness and dimensional stability across repeat laundering, supporting international retail collections and corporate apparel buyers with flexible size ratios.',
      '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Fabric Weight', value: '200 – 240 GSM Combed Cotton Piqué' },
        { label: 'Size Range', value: 'XS to 3XL (Custom Tech Packs Supported)' },
        { label: 'Customization', value: 'Private Labels, Embroidery, Custom Pantone Dyeing' },
        { label: 'Sampling Time', value: '10–14 Days Pre-Production Sample' },
        { label: 'Bulk Production', value: '35–45 Days Post-Approval' },
      ]),
      1
    );

    insertProd.run(
      apparelId,
      'woven-resort-hospitality-linen-shirting',
      'Woven Resort & Hospitality Linen Shirting',
      'LBB-APP-305',
      '300 pcs',
      'Breathable pure linen and cotton-linen blend woven shirts designed for resort boutiques, hotel groups, and seasonal retail collections.',
      'Tailored in relaxed and structured cuts using enzyme-washed pure linen and linen-cotton blends suited to warm-climate hospitality and menswear/womenswear resort lines. Offered with natural corozo or shell-style buttons and custom swing-tag packaging.',
      '/src/assets/images/cat_export_apparel_1796648518554.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Fabric Composition', value: '100% Pure Linen or 55% Linen / 45% Cotton' },
        { label: 'Fabric Weight', value: '145 – 170 GSM Pre-Washed' },
        { label: 'Finish', value: 'Enzyme Soft-Wash for Low Shrinkage' },
        { label: 'Packaging', value: 'Individual Recycled Polybags or Tissue Fold' },
        { label: 'Trade Terms', value: 'FOB Colombo / Air & Sea Freight' },
      ]),
      0
    );

    insertProd.run(
      packagingId,
      'heavy-duty-5-ply-export-corrugated-master-cartons',
      'Heavy-Duty 5-Ply Export Corrugated Master Cartons',
      'LBB-PKG-401',
      '1,000 units',
      'High-compression double-wall kraft shipping cartons engineered for sea-freight stacking strength across tea, spice, and garment exports.',
      'Manufactured from virgin and high-strength recycled kraft liners to withstand humid ocean transit and multi-tier pallet stacking. Available in standard export footprints or custom die-cut dimensions with 1-to-4 color flexographic shipping mark printing.',
      '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Board Construction', value: '5-Ply Double Wall (BC Flute) High ECT' },
        { label: 'Printing', value: 'Up to 4-Color Flexographic Branding & Shipping Marks' },
        { label: 'Moisture Protection', value: 'Optional Water-Resistant Outer Liner' },
        { label: 'Delivery Format', value: 'Flat-Packed & Palletized for Efficient Storage' },
        { label: 'Lead Time', value: '10–15 Days After Artwork Approval' },
      ]),
      1
    );

    insertProd.run(
      packagingId,
      'barrier-kraft-stand-up-pouches-molded-fiber-trays',
      'Barrier Kraft Stand-Up Pouches & Molded Fiber Trays',
      'LBB-PKG-406',
      '2,500 units',
      'Food-grade laminated kraft stand-up pouches with resealable zippers alongside biodegradable molded pulp protective trays.',
      'A unified eco-conscious packaging line tailored for specialty food brands, tea and coffee exporters, and fragile consumer goods. Kraft pouches feature high-barrier inner liners to preserve aroma and shelf life, complemented by custom-formed recycled pulp trays.',
      '/src/assets/images/cat_export_packaging_1796648532769.jpg',
      JSON.stringify([]),
      JSON.stringify([
        { label: 'Pouch Capacities', value: '100 g, 250 g, 500 g, 1 kg Gusseted Stand-Up' },
        { label: 'Closure Options', value: 'Press-to-Close Zipper, Tear Notch, Degassing Valve' },
        { label: 'Pulp Tray Material', value: '100% Post-Consumer Molded Cellulose Fiber' },
        { label: 'Branding', value: 'Custom Gravure / Digital Print or Unbranded Blank Stock' },
      ]),
      0
    );

    db.prepare('INSERT INTO admin_settings (key, value) VALUES (?, ?)').run('seeded_demo_v1', 'true');
  });

  seedTx();
}

seedDemoCatalogueOnce();
