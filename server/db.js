const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Promisified database operations
// run: for INSERT, UPDATE, DELETE
// get: for fetching a single row
// all: for fetching multiple rows
// Each function returns a Promise
// Usage: await run(query, params), await get(query, params), await all(query, params)
// params is optional and defaults to an empty array
// Example: await run('INSERT INTO table_name (col1, col2) VALUES (?, ?)', [val1, val2])
// Example: const row = await get('SELECT * FROM table_name WHERE id = ?', [id])

function run(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function onRun(err) {
      if (err) {
        reject(err);
      } else {
        resolve(this);
      }
    });
  });
}

function get(query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function all(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

async function initDatabase() {
  await run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price INTEGER NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS product_stock (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      total_price INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      canceled_at TEXT,
      canceled_by TEXT,
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  // Seed initial data if products table is empty
  const row = await get('SELECT COUNT(*) AS count FROM products');

  // If no products exist, seed with initial data
  // 10 sample products with stock
  if (!row || row.count === 0) {
    const seedProducts = [
      { name: 'Produk A', price: 10000, stock: 100 },
      { name: 'Produk B', price: 15000, stock: 80 },
      { name: 'Produk C', price: 20000, stock: 60 },
      { name: 'Produk D', price: 25000, stock: 50 },
      { name: 'Produk E', price: 30000, stock: 40 },
      { name: 'Produk F', price: 35000, stock: 30 },
      { name: 'Produk G', price: 40000, stock: 20 },
      { name: 'Produk H', price: 45000, stock: 25 },
      { name: 'Produk I', price: 50000, stock: 15 },
      { name: 'Produk J', price: 55000, stock: 10 }
    ];

    for (const product of seedProducts) {
      const result = await run(
        'INSERT INTO products (name, price) VALUES (?, ?)',
        [product.name, product.price]
      );
      const productId = result.lastID;
      await run(
        'INSERT INTO product_stock (product_id, quantity) VALUES (?, ?)',
        [productId, product.stock]
      );
    }
  }
}

module.exports = {
  db,
  run,
  get,
  all,
  initDatabase
};

