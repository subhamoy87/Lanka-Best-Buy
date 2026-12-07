import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { z } from 'zod';
import {
  authenticateAdmin,
  claimAdminPassword,
  getAdminAuthMode,
  requireAdmin,
} from './server/auth.ts';
import {
  db,
  generateUniqueSlug,
  mapCategoryRow,
  mapEnquiryRow,
  mapProductRow,
} from './server/db.ts';

const PORT = 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Simple in-memory rate limiter for public enquiry and admin login routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

// Validate image URLs: allow root-relative app paths or safe http(s) URLs only
function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function detectImageExtension(buffer: Buffer, mimeType: string): '.jpg' | '.png' | '.webp' | null {
  if (buffer.length < 12) return null;
  // JPEG magic bytes: FF D8 FF
  if (mimeType === 'image/jpeg' && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    mimeType === 'image/png' &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  // WEBP magic bytes: RIFF....WEBP
  if (
    mimeType === 'image/webp' &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
    files: 1,
  },
});

const categoryInputSchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(600),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(isSafeImageUrl, 'Image URL must be an uploaded image or valid http/https URL'),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

const specItemSchema = z.object({
  label: z.string().trim().min(1).max(100),
  value: z.string().trim().min(1).max(300),
});

const productInputSchema = z.object({
  categoryId: z.coerce.number().int().positive('Please select a valid category'),
  name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(160),
  sku: z.string().trim().max(80).optional().default(''),
  moq: z.string().trim().max(80).optional().default(''),
  shortDescription: z.string().trim().min(10, 'Short description must be at least 10 characters').max(400),
  description: z.string().trim().min(15, 'Detailed description must be at least 15 characters').max(4000),
  mainImage: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine(isSafeImageUrl, 'Main image must be an uploaded image or valid http/https URL'),
  additionalImages: z
    .array(z.string().trim().max(500).refine(isSafeImageUrl, 'Invalid image URL'))
    .max(8)
    .optional()
    .default([]),
  specifications: z.array(specItemSchema).max(20).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
});

const enquiryInputSchema = z.object({
  enquiryType: z.enum(['product', 'general']).default('product'),
  productId: z.coerce.number().int().positive().nullable().optional().default(null),
  productName: z.string().trim().max(160).optional().default(''),
  productSku: z.string().trim().max(80).optional().default(''),
  companyName: z.string().trim().min(2, 'Company or customer name is required').max(160),
  contactPerson: z.string().trim().min(2, 'Contact person name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().min(6, 'Phone or WhatsApp number is required').max(60),
  country: z.string().trim().min(2, 'Country is required').max(100),
  quantity: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(10, 'Please include details about your enquiry (min 10 characters)').max(3000),
  // Honeypot spam trap field — must always be empty
  websiteUrl: z.string().max(200).optional().default(''),
});

const enquiryStatusSchema = z.object({
  status: z.enum(['New', 'In Progress', 'Responded', 'Closed']),
});

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `LBB-${year}-${suffix}`;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded images safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );

  // =========================================================================
  // PUBLIC CATALOGUE & ENQUIRY ROUTES
  // =========================================================================

  app.get('/api/categories', (_req, res) => {
    try {
      const rows = db
        .prepare(
          `
          SELECT c.*, COUNT(p.id) AS product_count
          FROM categories c
          LEFT JOIN products p ON p.category_id = c.id
          GROUP BY c.id
          ORDER BY c.sort_order ASC, c.name ASC
        `
        )
        .all() as Record<string, unknown>[];

      res.json(rows.map(mapCategoryRow));
    } catch (error) {
      console.error('Error listing categories:', error);
      res.status(500).json({ error: 'Unable to load product categories right now.' });
    }
  });

  app.get('/api/products', (req, res) => {
    try {
      const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const featured = req.query.featured === 'true';
      const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (categorySlug && categorySlug !== 'all') {
        conditions.push('c.slug = ?');
        params.push(categorySlug);
      }

      if (featured) {
        conditions.push('p.is_featured = 1');
      }

      if (q) {
        conditions.push('(p.name LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ? OR p.description LIKE ? OR c.name LIKE ?)');
        const likeTerm = `%${q}%`;
        params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      let orderBy = 'ORDER BY p.created_at DESC, p.id DESC';
      if (sort === 'name_asc') {
        orderBy = 'ORDER BY p.name ASC';
      } else if (sort === 'name_desc') {
        orderBy = 'ORDER BY p.name DESC';
      }

      const rows = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          ${whereClause}
          ${orderBy}
        `
        )
        .all(...params) as Record<string, unknown>[];

      res.json(rows.map(mapProductRow));
    } catch (error) {
      console.error('Error listing products:', error);
      res.status(500).json({ error: 'Unable to load products right now.' });
    }
  });

  app.get('/api/products/:slug', (req, res) => {
    try {
      const slug = req.params.slug.trim();
      const row = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          WHERE p.slug = ?
        `
        )
        .get(slug) as Record<string, unknown> | undefined;

      if (!row) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const product = mapProductRow(row);
      const relatedRows = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          WHERE p.category_id = ? AND p.id != ?
          ORDER BY p.is_featured DESC, p.created_at DESC
          LIMIT 3
        `
        )
        .all(product.categoryId, product.id) as Record<string, unknown>[];

      res.json({
        product,
        related: relatedRows.map(mapProductRow),
      });
    } catch (error) {
      console.error('Error fetching product detail:', error);
      res.status(500).json({ error: 'Unable to load product details.' });
    }
  });

  app.post('/api/enquiries', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enquiry:${ip}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const parsed = enquiryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const data = parsed.data;

    // Honeypot check: reject automated bot submissions without saving fake records
    if (data.websiteUrl.trim().length > 0) {
      res.status(400).json({ error: 'Invalid submission detected.' });
      return;
    }

    try {
      let resolvedProductId: number | null = data.productId ?? null;
      let resolvedProductName = data.productName;
      let resolvedProductSku = data.productSku;

      if (resolvedProductId !== null) {
        const prod = db
          .prepare('SELECT id, name, sku FROM products WHERE id = ?')
          .get(resolvedProductId) as { id: number; name: string; sku: string } | undefined;

        if (prod) {
          resolvedProductName = prod.name;
          resolvedProductSku = prod.sku;
        } else {
          resolvedProductId = null;
        }
      }

      if (data.enquiryType === 'product' && !resolvedProductName) {
        res.status(400).json({
          error: 'Product information is required for a product enquiry.',
          fieldErrors: { productName: 'Product name is required.' },
        });
        return;
      }

      const referenceCode = generateReferenceCode();
      const result = db
        .prepare(
          `
          INSERT INTO enquiries (
            reference_code, enquiry_type, product_id, product_name, product_sku,
            company_name, contact_person, email, phone, country, quantity, message, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
        `
        )
        .run(
          referenceCode,
          data.enquiryType,
          resolvedProductId,
          resolvedProductName,
          resolvedProductSku,
          data.companyName,
          data.contactPerson,
          data.email,
          data.phone,
          data.country,
          data.quantity,
          data.message
        );

      const saved = db
        .prepare('SELECT * FROM enquiries WHERE id = ?')
        .get(Number(result.lastInsertRowid)) as Record<string, unknown>;

      res.status(201).json({
        id: Number(saved.id),
        referenceCode: String(saved.reference_code),
        createdAt: String(saved.created_at),
      });
    } catch (error) {
      console.error('Error saving enquiry:', error);
      res.status(500).json({ error: 'We could not save your enquiry right now. Please try again.' });
    }
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ROUTES
  // =========================================================================

  app.get('/api/admin/auth/status', (_req, res) => {
    res.json({ mode: getAdminAuthMode() });
  });

  app.post('/api/admin/auth/claim', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-auth:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many authentication attempts. Please try again later.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const outcome = claimAdminPassword(password);
    if (!outcome.ok) {
      res.status(400).json({ error: outcome.error });
      return;
    }
    res.status(201).json({ token: outcome.token });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-auth:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const outcome = authenticateAdmin(password);
    if (!outcome.ok) {
      res.status(401).json({ error: outcome.error });
      return;
    }
    res.json({ token: outcome.token });
  });

  app.get('/api/admin/auth/me', requireAdmin, (_req, res) => {
    res.json({ authenticated: true, mode: getAdminAuthMode() });
  });

  // =========================================================================
  // PROTECTED ADMIN DASHBOARD ROUTES
  // =========================================================================

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    try {
      const productCount = (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number }).count;
      const featuredCount = (
        db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_featured = 1').get() as { count: number }
      ).count;
      const categoryCount = (db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number }).count;
      const enquiryCounts = db
        .prepare('SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status')
        .all() as { status: string; count: number }[];

      const statusBreakdown = {
        New: 0,
        'In Progress': 0,
        Responded: 0,
        Closed: 0,
      };
      let totalEnquiries = 0;
      for (const row of enquiryCounts) {
        totalEnquiries += row.count;
        if (row.status in statusBreakdown) {
          statusBreakdown[row.status as keyof typeof statusBreakdown] = row.count;
        }
      }

      res.json({
        productCount,
        featuredCount,
        categoryCount,
        totalEnquiries,
        statusBreakdown,
      });
    } catch (error) {
      console.error('Error loading admin overview:', error);
      res.status(500).json({ error: 'Unable to load dashboard summary.' });
    }
  });

  // --- Admin Image Upload ---
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        const message = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
          ? 'Image must be smaller than 5 MB.'
          : 'Invalid file upload.';
        res.status(400).json({ error: message });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'Please select an image file to upload.' });
        return;
      }

      const ext = detectImageExtension(req.file.buffer, req.file.mimetype);
      if (!ext) {
        res.status(400).json({ error: 'Only valid JPEG, PNG, and WebP images are supported.' });
        return;
      }

      const filename = `${crypto.randomUUID()}${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, filename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      try {
        fs.writeFileSync(targetPath, req.file.buffer);
        res.status(201).json({ url: `/uploads/${filename}` });
      } catch (writeErr) {
        console.error('Failed to store uploaded image:', writeErr);
        res.status(500).json({ error: 'Failed to store uploaded image.' });
      }
    });
  });

  // --- Admin Categories CRUD ---
  app.get('/api/admin/categories', requireAdmin, (_req, res) => {
    try {
      const rows = db
        .prepare(
          `
          SELECT c.*, COUNT(p.id) AS product_count
          FROM categories c
          LEFT JOIN products p ON p.category_id = c.id
          GROUP BY c.id
          ORDER BY c.sort_order ASC, c.name ASC
        `
        )
        .all() as Record<string, unknown>[];
      res.json(rows.map(mapCategoryRow));
    } catch (error) {
      console.error('Error listing admin categories:', error);
      res.status(500).json({ error: 'Unable to load categories.' });
    }
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }

    try {
      const { name, description, imageUrl, sortOrder } = parsed.data;
      const slug = generateUniqueSlug('categories', name);
      const info = db
        .prepare(
          `
          INSERT INTO categories (slug, name, description, image_url, sort_order)
          VALUES (?, ?, ?, ?, ?)
        `
        )
        .run(slug, name, description, imageUrl, sortOrder);

      const created = db
        .prepare('SELECT *, 0 AS product_count FROM categories WHERE id = ?')
        .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

      res.status(201).json(mapCategoryRow(created));
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ error: 'Failed to create category.' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }

    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }

    try {
      const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
      if (!existing) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }

      const { name, description, imageUrl, sortOrder } = parsed.data;
      const slug = generateUniqueSlug('categories', name, id);

      db.prepare(
        `
        UPDATE categories
        SET slug = ?, name = ?, description = ?, image_url = ?, sort_order = ?, updated_at = datetime('now')
        WHERE id = ?
      `
      ).run(slug, name, description, imageUrl, sortOrder, id);

      const updated = db
        .prepare(
          `
          SELECT c.*, COUNT(p.id) AS product_count
          FROM categories c
          LEFT JOIN products p ON p.category_id = c.id
          WHERE c.id = ?
          GROUP BY c.id
        `
        )
        .get(id) as Record<string, unknown>;

      res.json(mapCategoryRow(updated));
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({ error: 'Failed to update category.' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }

    try {
      const countRow = db
        .prepare('SELECT COUNT(*) AS count FROM products WHERE category_id = ?')
        .get(id) as { count: number };

      if (countRow.count > 0) {
        res.status(409).json({
          error: `This category still contains ${countRow.count} product(s). Reassign or delete those products before removing the category.`,
        });
        return;
      }

      const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ error: 'Failed to delete category.' });
    }
  });

  // --- Admin Products CRUD ---
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    try {
      const rows = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          ORDER BY p.created_at DESC, p.id DESC
        `
        )
        .all() as Record<string, unknown>[];
      res.json(rows.map(mapProductRow));
    } catch (error) {
      console.error('Error listing admin products:', error);
      res.status(500).json({ error: 'Unable to load products.' });
    }
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const parsed = productInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }

    try {
      const data = parsed.data;
      const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(data.categoryId);
      if (!cat) {
        res.status(400).json({ error: 'Selected category does not exist.' });
        return;
      }

      const slug = generateUniqueSlug('products', data.name);
      const info = db
        .prepare(
          `
          INSERT INTO products (
            category_id, slug, name, sku, moq, short_description, description,
            main_image, additional_images, specifications, is_featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
        )
        .run(
          data.categoryId,
          slug,
          data.name,
          data.sku,
          data.moq,
          data.shortDescription,
          data.description,
          data.mainImage,
          JSON.stringify(data.additionalImages),
          JSON.stringify(data.specifications),
          data.isFeatured ? 1 : 0
        );

      const created = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          WHERE p.id = ?
        `
        )
        .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

      res.status(201).json(mapProductRow(created));
    } catch (error) {
      console.error('Error creating product:', error);
      res.status(500).json({ error: 'Failed to create product.' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    const parsed = productInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }

    try {
      const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
      if (!existing) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }

      const data = parsed.data;
      const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(data.categoryId);
      if (!cat) {
        res.status(400).json({ error: 'Selected category does not exist.' });
        return;
      }

      const slug = generateUniqueSlug('products', data.name, id);
      db.prepare(
        `
        UPDATE products
        SET category_id = ?, slug = ?, name = ?, sku = ?, moq = ?,
            short_description = ?, description = ?, main_image = ?,
            additional_images = ?, specifications = ?, is_featured = ?,
            updated_at = datetime('now')
        WHERE id = ?
      `
      ).run(
        data.categoryId,
        slug,
        data.name,
        data.sku,
        data.moq,
        data.shortDescription,
        data.description,
        data.mainImage,
        JSON.stringify(data.additionalImages),
        JSON.stringify(data.specifications),
        data.isFeatured ? 1 : 0,
        id
      );

      const updated = db
        .prepare(
          `
          SELECT p.*, c.name AS category_name, c.slug AS category_slug
          FROM products p
          INNER JOIN categories c ON c.id = p.category_id
          WHERE p.id = ?
        `
        )
        .get(id) as Record<string, unknown>;

      res.json(mapProductRow(updated));
    } catch (error) {
      console.error('Error updating product:', error);
      res.status(500).json({ error: 'Failed to update product.' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }

    try {
      const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({ error: 'Failed to delete product.' });
    }
  });

  // --- Admin Enquiries Management ---
  app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

      const conditions: string[] = [];
      const params: unknown[] = [];

      if (status && status !== 'All') {
        conditions.push('status = ?');
        params.push(status);
      }

      if (q) {
        conditions.push(
          '(reference_code LIKE ? OR company_name LIKE ? OR contact_person LIKE ? OR email LIKE ? OR product_name LIKE ? OR product_sku LIKE ? OR country LIKE ?)'
        );
        const likeTerm = `%${q}%`;
        params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = db
        .prepare(`SELECT * FROM enquiries ${whereClause} ORDER BY created_at DESC, id DESC`)
        .all(...params) as Record<string, unknown>[];

      res.json(rows.map(mapEnquiryRow));
    } catch (error) {
      console.error('Error listing admin enquiries:', error);
      res.status(500).json({ error: 'Unable to load enquiries.' });
    }
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }

    const parsed = enquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }

    try {
      const result = db
        .prepare("UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?")
        .run(parsed.data.status, id);

      if (result.changes === 0) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }

      const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as Record<string, unknown>;
      res.json(mapEnquiryRow(updated));
    } catch (error) {
      console.error('Error updating enquiry status:', error);
      res.status(500).json({ error: 'Failed to update enquiry status.' });
    }
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }

    try {
      const result = db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('Error deleting enquiry:', error);
      res.status(500).json({ error: 'Failed to delete enquiry.' });
    }
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC HOSTING
  // =========================================================================

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        next();
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lanka Best Buy server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Lanka Best Buy server:', err);
  process.exit(1);
});
