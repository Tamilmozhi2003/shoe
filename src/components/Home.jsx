import React, { useState } from 'react';
import '../assets/style/style.css';

import shoeCyanPink from '../assets/images/shoe_cyan_pink.png';
import shoeOrangeBlue from '../assets/images/shoe_orange_blue.png';
import shoeGreenPurple from '../assets/images/shoe_green_purple.png';
import shoeBlackRed from '../assets/images/shoe_black_red.png';
import shoeWhiteGold from '../assets/images/shoe_white_gold.png';

const shoeVariants = [
  { id: 1, name: 'Nike Air Zoom', image: shoeCyanPink,    color: 'Cyan / Pink',    accent: '#00bcd4', bg: 'linear-gradient(135deg,#e0f7fa,#f8bbd0)', cardBg: '#00e5ff33', sizes: [6,7,8,9,10,11], price: 3499 },
  { id: 2, name: 'Nike Air Zoom', image: shoeOrangeBlue,  color: 'Orange / Blue',  accent: '#ff6d00', bg: 'linear-gradient(135deg,#fff3e0,#e3f2fd)', cardBg: '#ff6d0033', sizes: [6,7,8,9,10,11], price: 4199 },
  { id: 3, name: 'Nike Air Zoom', image: shoeGreenPurple, color: 'Green / Purple', accent: '#4caf50', bg: 'linear-gradient(135deg,#f1f8e9,#ede7f6)', cardBg: '#76ff0333', sizes: [6,7,8,9,10,11], price: 3799 },
  { id: 4, name: 'Nike Air Zoom', image: shoeBlackRed,    color: 'Black / Red',    accent: '#ff1744', bg: 'linear-gradient(135deg,#212121,#b71c1c)', cardBg: '#ff174433', sizes: [6,7,8,9,10,11], price: 4599 },
  { id: 5, name: 'Nike Air Zoom', image: shoeWhiteGold,   color: 'White / Gold',   accent: '#f9a825', bg: 'linear-gradient(135deg,#fffde7,#f5f5f5)', cardBg: '#ffd60033', sizes: [6,7,8,9,10,11], price: 5299 },
];

const SIZE_SCALE = { 6: 0.68, 7: 0.80, 8: 0.92, 9: 1.04, 10: 1.16, 11: 1.28 };
// Price changes per size relative to base price
const SIZE_PRICE_OFFSET = { 6: -300, 7: -200, 8: -100, 9: 0, 10: 100, 11: 200 };
const fmt = (n) => '₹' + n.toLocaleString('en-IN');
const genOrderId = () => 'ORD-' + Math.random().toString(36).substring(2,8).toUpperCase();

export default function Home() {
  const [selectedShoe, setSelectedShoe] = useState(shoeVariants[0]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [animating,    setAnimating]    = useState(false);
  const [cartItems,    setCartItems]    = useState([]);
  const [toast,        setToast]        = useState(null);
  const [sizeError,    setSizeError]    = useState(false);
  const [cartOpen,     setCartOpen]     = useState(false);
  const [clickedSize,  setClickedSize]  = useState(null);
  const [orderPopup,   setOrderPopup]   = useState(null); // { orderId, amount }

  const totalQty   = cartItems.reduce((s, i) => s + i.qty, 0);
  const subtotal   = cartItems.reduce((s, i) => s + i.sizePrice * i.qty, 0);
  const shipping   = subtotal === 0 ? 0 : subtotal >= 5000 ? 0 : 99;
  const tax        = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + shipping + tax;

  // Live price based on selected size
  const displayPrice = selectedShoe.price + (selectedSize ? SIZE_PRICE_OFFSET[selectedSize] : 0);

  const handleSelectShoe = (shoe) => {
    if (shoe.id === selectedShoe.id) return;
    setAnimating(true);
    setTimeout(() => { setSelectedShoe(shoe); setSelectedSize(null); setSizeError(false); setAnimating(false); }, 300);
  };

  const handleSelectSize = (sz) => {
    setSelectedSize(sz); setSizeError(false);
    setClickedSize(sz); setTimeout(() => setClickedSize(null), 350);
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 2200);
  };

  const handleAddToCart = () => {
    if (!selectedSize) { setSizeError(true); showToast('⚠️ Select a size first!', 'error'); return; }
    const sizePrice = selectedShoe.price + SIZE_PRICE_OFFSET[selectedSize];
    setCartItems(prev => {
      const idx = prev.findIndex(i => i.shoe.id === selectedShoe.id && i.size === selectedSize);
      if (idx !== -1) { const u = [...prev]; u[idx] = { ...u[idx], qty: u[idx].qty + 1 }; return u; }
      return [...prev, { shoe: selectedShoe, size: selectedSize, qty: 1, sizePrice }];
    });
    showToast(`✓ Size ${selectedSize} — ${fmt(sizePrice)} added!`, 'success');
  };

  const handleQty = (shoeId, size, delta) =>
    setCartItems(prev => prev.map(i =>
      i.shoe.id === shoeId && i.size === size ? { ...i, qty: Math.max(1, i.qty + delta) } : i
    ));

  const handleRemove = (shoeId, size) =>
    setCartItems(prev => prev.filter(i => !(i.shoe.id === shoeId && i.size === size)));

  /* ── Proceed to Checkout → Order Placed popup directly ── */
  const handleProceed = () => {
    const id = genOrderId();
    const amt = grandTotal;
    setCartOpen(false);
    setCartItems([]);
    setOrderPopup({ orderId: id, amount: amt });
  };

  const handleCloseOrder = () => {
    setOrderPopup(null);
    setSelectedSize(null);
  };

  return (
    <div className="page-wrapper" style={{ background: selectedShoe.bg }}>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          {toast.msg}
        </div>
      )}

      {/* ─────────────────────────────────
          ORDER PLACED POPUP
      ───────────────────────────────── */}
      {orderPopup && (
        <>
          <div className="op-overlay" onClick={handleCloseOrder} />
          <div className="op-popup">
            <div className="op-icon">🎉</div>
            <h2 className="op-title">Order Placed!</h2>
            <p className="op-sub">Thank you! Your order is confirmed.</p>

            <div className="op-details">
              <div className="op-row">
                <span>Order ID</span>
                <strong>{orderPopup.orderId}</strong>
              </div>
              <div className="op-row">
                <span>Amount Paid</span>
                <strong className="op-amt">{fmt(orderPopup.amount)}</strong>
              </div>
              <div className="op-row">
                <span>Delivery</span>
                <strong>3–5 Business Days</strong>
              </div>
            </div>

            <button className="op-btn" onClick={handleCloseOrder}>
              🛍️ Continue Shopping
            </button>
          </div>
        </>
      )}

      {/* Cart Drawer */}
      <div className={`cart-drawer ${cartOpen ? 'cart-drawer-open' : ''}`}>
        <div className="cart-drawer-header">
          <span>🛒 My Cart ({totalQty})</span>
          <button className="cart-close-btn" onClick={() => setCartOpen(false)}>✕</button>
        </div>

        {cartItems.length === 0 ? (
          <p className="cart-empty">Your cart is empty</p>
        ) : (
          <>
            <div className="cart-item-list">
              {cartItems.map((item, idx) => (
                <div className="cart-item" key={idx}>
                  <img src={item.shoe.image} alt={item.shoe.color} className="cart-item-img" />
                  <div className="cart-item-info">
                    <span className="cart-item-name">{item.shoe.name}</span>
                    <span className="cart-item-meta">{item.shoe.color} · Size {item.size}</span>
                    <span className="cart-item-price" style={{ color: item.shoe.accent }}>{fmt(item.sizePrice)}</span>
                    <div className="qty-row">
                      <button className="qty-btn" onClick={() => handleQty(item.shoe.id, item.size, -1)}>−</button>
                      <span className="qty-val">{item.qty}</span>
                      <button className="qty-btn" onClick={() => handleQty(item.shoe.id, item.size, +1)}>+</button>
                      <span className="qty-total">{fmt(item.sizePrice * item.qty)}</span>
                    </div>
                  </div>
                  <button className="cart-remove-btn" onClick={() => handleRemove(item.shoe.id, item.size)}
                    style={{ color: item.shoe.accent }}>✕</button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary-row"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
              <div className="cart-summary-row">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'free-ship' : ''}>{shipping === 0 ? 'FREE' : fmt(shipping)}</span>
              </div>
              <div className="cart-summary-row"><span>GST (18%)</span><span>{fmt(tax)}</span></div>
              <div className="cart-summary-row cart-grand-total"><span>Total</span><strong>{fmt(grandTotal)}</strong></div>
              {subtotal < 5000 && (
                <p className="free-ship-hint">Add {fmt(5000 - subtotal)} more for FREE shipping!</p>
              )}
              <button className="proceed-btn" onClick={handleProceed}>
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </div>
      {cartOpen && <div className="cart-overlay" onClick={() => setCartOpen(false)} />}

      {/* Main Card */}
      <div className="card-container">
        <button className="cart-badge-btn" style={{ background: selectedShoe.accent }} onClick={() => setCartOpen(true)}>
          🛒
          {totalQty > 0 && <span className="cart-badge">{totalQty}</span>}
        </button>

        <div className="thumb-list">
          {shoeVariants.map((shoe) => (
            <button key={shoe.id}
              className={`thumb-btn ${selectedShoe.id === shoe.id ? 'thumb-active' : ''}`}
              style={{
                borderColor: selectedShoe.id === shoe.id ? shoe.accent : 'transparent',
                background: selectedShoe.id === shoe.id ? shoe.cardBg : 'rgba(255,255,255,0.55)'
              }}
              onClick={() => handleSelectShoe(shoe)} title={shoe.color}>
              <img src={shoe.image} alt={shoe.color} className="thumb-img" />
              <span className="thumb-dot" style={{ background: shoe.accent }} />
            </button>
          ))}
        </div>

        <div className="main-display">
          <h1 className="shoe-name">{selectedShoe.name}</h1>
          <p className="shoe-color-label">
            <span className="color-dot" style={{ background: selectedShoe.accent }} />
            {selectedShoe.color}
          </p>
          {/* Price updates live when size is selected */}
          <p className="shoe-price-tag" style={{ color: selectedShoe.accent }}>
            {fmt(displayPrice)}
          </p>

          <div className="shoe-3d-wrap">
            <div className={`shoe-3d-glow ${animating ? 'shoe-exit' : 'shoe-enter'}`} style={{ '--accent': selectedShoe.accent }}>
              <div className="shoe-scale-wrap" style={{ '--shoe-scale': selectedSize ? SIZE_SCALE[selectedSize] : 1 }}>
                <img src={selectedShoe.image} alt={selectedShoe.name} className="shoe-3d-img" />
              </div>
            </div>
          </div>

          <div className={`size-row ${sizeError ? 'size-row-error' : ''}`}>
            <span className="size-label">Size</span>
            {selectedShoe.sizes.map((sz) => (
              <button key={sz}
                className={`size-btn ${selectedSize === sz ? 'size-active' : ''} ${clickedSize === sz ? 'size-pop' : ''}`}
                style={selectedSize === sz ? { background: selectedShoe.accent, borderColor: selectedShoe.accent, color: '#fff' } : {}}
                onClick={() => handleSelectSize(sz)}>{sz}</button>
            ))}
          </div>
          {sizeError && <p className="size-error-msg">Please pick a size ↑</p>}

          <button className="cart-btn" style={{ background: selectedShoe.accent }} onClick={handleAddToCart}>
            🛒 Add To Cart
            {totalQty > 0 && <span className="btn-badge">{totalQty}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
