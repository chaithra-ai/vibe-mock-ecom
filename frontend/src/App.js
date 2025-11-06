import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));

    fetchCart();
  }, []);

  const fetchCart = () => {
    fetch('http://localhost:5000/api/cart')
      .then(res => res.json())
      .then(data => {
        setCart(data.items);
        setTotal(data.total);
      })
      .catch(err => console.error(err));
  };

  const addToCart = (productId) => {
    fetch('http://localhost:5000/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, qty: 1 })
    })
      .then(() => fetchCart())
      .catch(err => console.error(err));
  };

  const removeFromCart = (id) => {
    fetch(`http://localhost:5000/api/cart/${id}`, { method: 'DELETE' })
      .then(() => fetchCart())
      .catch(err => console.error(err));
  };

  const handleCheckout = () => {
    const cartItems = cart.map(item => ({ price: item.price, qty: item.qty }));
    fetch('http://localhost:5000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartItems })
    })
      .then(res => res.json())
      .then(data => {
        setReceipt(data);
        setCart([]);
        setTotal(0);
        setName('');
        setEmail('');
      })
      .catch(err => console.error(err));
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Vibe Commerce - Products</h1>
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        {products.map(p => (
          <div key={p.id} className="product-card">
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
            <button onClick={() => addToCart(p.id)}>Add to Cart</button>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: '40px' }}>Cart</h2>
      {cart.length === 0 && <p>Cart is empty</p>}
      {cart.map(item => (
        <div key={item.id} className="cart-item">
          <p>{item.name} x {item.qty} = ₹{item.totalItem}</p>
          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}
      {cart.length > 0 && <h3>Total: ₹{total}</h3>}

      {cart.length > 0 && (
        <div className="checkout-form">
          <h3>Checkout</h3>
          <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <button onClick={handleCheckout}>Submit</button>
        </div>
      )}

      {receipt && (
        <div className="receipt">
          <h3>Receipt</h3>
          <p>Total: ₹{receipt.total}</p>
          <p>Time: {new Date(receipt.timestamp).toLocaleString()}</p>
          <p>{receipt.message}</p>
        </div>
      )}
    </div>
  );
}

export default App;
