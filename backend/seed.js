const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(__dirname, 'db.sqlite'));

const items = [
  { id:1, name:'Vibe T-Shirt', price:299.00 },
  { id:2, name:'Vibe Hoodie', price:899.00 },
  { id:3, name:'Vibe Cap', price:199.00 },
  { id:4, name:'Vibe Mug', price:149.00 },
  { id:5, name:'Vibe Sticker Pack', price:79.00 }
];

db.serialize(() => {
  const stmt = db.prepare("INSERT OR REPLACE INTO products(id,name,price) VALUES (?,?,?)");
  items.forEach(i => stmt.run(i.id, i.name, i.price));
  stmt.finalize();
  console.log('Seed done');
  db.close();
});
