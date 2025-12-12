const express = require('express');
const { all, get, run } = require('../db');

const router = express.Router();

// Admin Dashboard - View Products and Purchases
// GET /admin
// Renders the admin dashboard with product and purchase information.
// Handles errors gracefully and displays messages.
// POST /admin/purchases
// Handles new purchase creation with stock validation.
// POST /admin/purchases/:id/cancel
// Handles purchase cancellation and stock restoration.
// All database operations are performed using async/await for clarity.
// Transactions are used to ensure data integrity during purchase creation and cancellation.

router.get('/', async (req, res) => {
  try {
    const products = await all(
      `
      SELECT p.id, p.name, p.price, COALESCE(s.quantity, 0) AS stock
      FROM products p
      LEFT JOIN product_stock s ON s.product_id = p.id
      ORDER BY p.id
      `
    );

    const purchases = await all(
      `
      SELECT pu.id,
             pu.product_id,
             pu.quantity,
             pu.total_price,
             pu.status,
             pu.created_at,
             pu.canceled_at,
             p.name AS product_name
      FROM purchases pu
      JOIN products p ON p.id = pu.product_id
      ORDER BY pu.created_at DESC
      `
    );

    res.render('admin/index', {
      products,
      purchases,
      error: req.query.error || '',
      success: req.query.success || ''
    });
  } catch (err) {
    console.error('Failed to load admin page:', err);
    res.status(500).send('Terjadi kesalahan pada server.');
  }
});

router.post('/purchases', async (req, res) => {
  const productId = parseInt(req.body.product_id, 10);
  const quantity = parseInt(req.body.quantity, 10);

  if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity <= 0) {
    return res.redirect('/admin?error=Input+pembelian+tidak+valid');
  }

  try {
    const product = await get(
      `
      SELECT p.id, p.name, p.price, COALESCE(s.quantity, 0) AS stock
      FROM products p
      LEFT JOIN product_stock s ON s.product_id = p.id
      WHERE p.id = ?
      `,
      [productId]
    );

    if (!product) {
      return res.redirect('/admin?error=Produk+tidak+ditemukan');
    }

    if (product.stock < quantity) {
      return res.redirect('/admin?error=Stok+tidak+mencukupi');
    }

    const totalPrice = product.price * quantity;

    await run('BEGIN TRANSACTION');
    try {
      await run(
        `
        INSERT INTO purchases (product_id, quantity, total_price, status)
        VALUES (?, ?, ?, 'CONFIRMED')
        `,
        [productId, quantity, totalPrice]
      );

      await run(
        `
        UPDATE product_stock
        SET quantity = quantity - ?
        WHERE product_id = ?
        `,
        [quantity, productId]
      );

      await run('COMMIT');
      return res.redirect('/admin?success=Pembelian+berhasil+disimpan');
    } catch (err) {
      await run('ROLLBACK');
      console.error('Failed to save purchase:', err);
      return res.redirect('/admin?error=Gagal+menyimpan+pembelian');
    }
  } catch (err) {
    console.error('Error in purchase handler:', err);
    return res.redirect('/admin?error=Terjadi+kesalahan+server');
  }
});

router.post('/purchases/:id/cancel', async (req, res) => {
  const purchaseId = parseInt(req.params.id, 10);

  if (!Number.isInteger(purchaseId)) {
    return res.redirect('/admin?error=ID+pembelian+tidak+valid');
  }

  try {
    const purchase = await get(
      `
      SELECT id, product_id, quantity, status
      FROM purchases
      WHERE id = ?
      `,
      [purchaseId]
    );

    if (!purchase) {
      return res.redirect('/admin?error=Pembelian+tidak+ditemukan');
    }

    if (purchase.status !== 'CONFIRMED') {
      return res.redirect('/admin?error=Pembelian+ini+tidak+dapat+dibatalkan');
    }

    await run('BEGIN TRANSACTION');
    try {
      await run(
        `
        UPDATE purchases
        SET status = 'CANCELLED',
            canceled_at = datetime('now'),
            canceled_by = 'admin'
        WHERE id = ?
        `,
        [purchaseId]
      );

      await run(
        `
        UPDATE product_stock
        SET quantity = quantity + ?
        WHERE product_id = ?
        `,
        [purchase.quantity, purchase.product_id]
      );

      await run('COMMIT');
      return res.redirect('/admin?success=Pembelian+berhasil+dibatalkan');
    } catch (err) {
      await run('ROLLBACK');
      console.error('Failed to cancel purchase:', err);
      return res.redirect('/admin?error=Gagal+membatalkan+pembelian');
    }
  } catch (err) {
    console.error('Error in cancel handler:', err);
    return res.redirect('/admin?error=Terjadi+kesalahan+server');
  }
});

module.exports = router;

