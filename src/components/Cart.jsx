import { useCart } from '../context/useCart';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import './Cart.css';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const navigate = useNavigate();

  // Debug the cart
  useEffect(() => {
    console.log('Cart component - current cart:', cart);
    console.log('localStorage cart:', localStorage.getItem('cart'));
  }, [cart]);

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal === 0 ? 0 : subtotal > 150 ? 0 : 12;
  const total    = subtotal + shipping;
  const totalQty = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <main className="cart-root">
      <div className="cart-section">

        {/* ── HEADER ── */}
        <div className="cart-header">
          <p className="cart-eyebrow">Your Selection</p>
          <h2 className="cart-title">Shopping Bag</h2>
          {cart.length > 0 && (
            <p className="cart-subtitle">{totalQty} {totalQty === 1 ? 'item' : 'items'} in your bag</p>
          )}
        </div>

        {/* ── EMPTY STATE ── */}
        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon-wrap">
              <svg viewBox="0 0 64 64" fill="none" className="empty-icon">
                <path
                  d="M8 8h4l8 32h28l6-20H20"
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.5"
                />
                <circle cx="28" cy="52" r="3" fill="#10b981" opacity="0.5" />
                <circle cx="44" cy="52" r="3" fill="#10b981" opacity="0.5" />
              </svg>
            </div>
            <h3 className="empty-title">Your bag is empty</h3>
            <p className="empty-sub">Looks like you haven't added anything yet.</p>
            <button className="continue-btn" onClick={() => navigate('/products')}>
              Browse Products
            </button>
          </div>

        ) : (
          <>
            {/* ── CART ITEMS ── */}
            <div className="cart-container">
              {cart.map((item, index) => (
                <div
                  className="cart-item"
                  key={item.name}
                  style={{ animationDelay: `${index * 0.07}s` }}
                >

                  {/* Thumbnail */}
                  <div className="item-thumb">
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={e => {
                        e.target.style.display = 'none';
                        e.target.parentNode.classList.add('thumb-fallback');
                      }}
                    />
                  </div>

                  {/* Details */}
                  <div className="item-details">
                    <h3 className="item-name">{item.name}</h3>
                    <p className="item-unit-price">FRw {item.price.toLocaleString()} each</p>
                  </div>

                  {/* Qty stepper */}
                  <div className="quantity-controls">
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.name, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="qty-num">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => updateQuantity(item.name, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  {/* Line total */}
                  <div className="item-line-total">
                    FRw {(item.price * item.quantity).toLocaleString()}
                  </div>

                  {/* Remove */}
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.name)}
                    aria-label="Remove item"
                  >
                    ×
                  </button>

                </div>
              ))}
            </div>

            {/* ── ORDER SUMMARY ── */}
            <div className="cart-summary">
              <div className="cart-summary-inner">

                <p className="summary-heading">Order Summary</p>

                <div className="cart-summary-row">
                  <span>Subtotal ({totalQty} {totalQty === 1 ? 'item' : 'items'})</span>
                  <span>FRw {subtotal.toLocaleString()}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'free-shipping' : ''}>
                    {shipping === 0 ? '✓ Free' : `FRw ${shipping.toLocaleString()}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <div className="shipping-note">
                    Add FRw {(195000 - subtotal).toLocaleString()} more for free shipping
                  </div>
                )}

                <div className="cart-summary-total">
                  <span className="label">Total</span>
                  <span className="amount">
                    <sup>FRw</sup>{total.toLocaleString()}
                  </span>
                </div>

                <button className="cart-checkout-btn">
                  <span>Proceed to Checkout</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      stroke="#fff"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <p className="cart-secure-note">Secure &amp; encrypted checkout</p>

              </div>
            </div>

            {/* ── ACTIONS ── */}
            <div className="cart-actions">
              <button className="continue-shopping" onClick={() => navigate('/products')}>
                ← Continue Shopping
              </button>
              <button className="clear-btn" onClick={clearCart}>
                Clear Bag
              </button>
            </div>

          </>
        )}

      </div>
    </main>
  );
}