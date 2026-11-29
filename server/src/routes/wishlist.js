import { Router } from 'express';
import { z } from 'zod';
import { query, one } from '../db/pool.js';
import { requireUser } from '../middleware/auth.js';
import { validateBody } from '../middleware/common.js';
import { notFound } from '../lib/errors.js';
import { hydrateProducts, PUBLIC_WHERE } from '../services/catalog.js';

export const wishlistRouter = Router();

const productBody = z.object({ product_id: z.number().int().positive() });

async function getWishlist(userId) {
  const rows = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
      WHERE w.user_id = ? AND ${PUBLIC_WHERE}
      ORDER BY w.created_at DESC, w.id DESC`,
    [userId],
  );
  return { items: await hydrateProducts(rows), total: rows.length };
}

wishlistRouter.use(requireUser);

// GET /api/wishlist — only the signed-in customer's saved products.
wishlistRouter.get('/', async (req, res) => {
  res.json(await getWishlist(req.user.id));
});

// POST /api/wishlist/items — idempotently save a published product.
wishlistRouter.post('/items', validateBody(productBody), async (req, res) => {
  const product = await one(
    `SELECT p.id FROM products p JOIN categories c ON c.id = p.category_id
      WHERE p.id = ? AND ${PUBLIC_WHERE}`,
    [req.body.product_id],
  );
  if (!product) throw notFound('This product is not available to save.');
  await query(
    'INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)',
    [req.user.id, product.id],
  );
  res.status(200).json({ ok: true });
});

// DELETE /api/wishlist/items/:productId — remove only from the current user's list.
wishlistRouter.delete('/items/:productId', async (req, res) => {
  const productId = z.coerce.number().int().positive().parse(req.params.productId);
  await query('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  res.json({ ok: true });
});
