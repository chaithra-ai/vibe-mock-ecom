const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());


const DB_PATH = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(DB_PATH, (err) => { 
  if (err) {
    console.error('DB connection error', err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    price REAL NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    FOREIGN KEY(productId) REFERENCES products(id)
  )`);
});

// ✅ 1. Get all products
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ✅ 2. Add item to cart
app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty) return res.status(400).json({ error: 'Missing fields' });

  db.run('INSERT INTO cart (productId, qty) VALUES (?, ?)', [productId, qty], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, productId, qty });
  });
});

// ✅ 3. Delete item from cart
app.delete('/api/cart/:id', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM cart WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes > 0 });
  });
});

// ✅ 4. Get cart + total
app.get('/api/cart', (req, res) => {
  const query = `
    SELECT c.id, p.name, p.price, c.qty, (p.price * c.qty) AS totalItem
    FROM cart c JOIN products p ON c.productId = p.id
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const total = rows.reduce((sum, r) => sum + r.totalItem, 0);
    res.json({ items: rows, total });
  });
});

// ✅ 5. Mock checkout
app.post('/api/checkout', (req, res) => {
  const { cartItems } = req.body;
  if (!Array.isArray(cartItems) || cartItems.length === 0)
    return res.status(400).json({ error: 'Cart is empty' });

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const receipt = {
    total,
    timestamp: new Date().toISOString(),
    message: 'Mock checkout successful'
  };
  res.json(receipt);
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
