import { useEffect, useState } from 'react';
import { useCart } from '../context/useCart';
import { useProducts } from '../hooks/useProducts';
import ProductCard from './ProductCard';
import './Products.css';

function shuffleProducts(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

export default function Products() {
  const { notification } = useCart();
  const { products } = useProducts();
  const [activeCategory, setActiveCategory] = useState('All');
  const [mixedProducts, setMixedProducts] = useState([]);

  useEffect(() => {
    setMixedProducts(shuffleProducts(products));
  }, [products]);

  const CATEGORIES = ['All', ...new Set(mixedProducts.map(p => p.category).filter(Boolean))];
  
  const filtered = activeCategory === 'All'
    ? mixedProducts
    : mixedProducts.filter(p => p.category === activeCategory);

  return (
    <main className="products-root">

      {notification && (
        <div className="notification">
          <div className="notification-icon">✓</div>
          <div className="notification-body">
            <div className="notification-title">Added to Bag</div>
            <div className="notification-msg">{notification}</div>
          </div>
          <div className="notification-bar" />
        </div>
      )}

      <div className="products-header">
        <p className="products-eyebrow">The Collection</p>
        <h2 className="products-title">All Products</h2>
        <p className="products-sub">Every piece chosen for its craft, material, and quiet permanence.</p>
      </div>

      <section className="products-section">
        <div className="filter-bar">
          <div className="filter-left">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="filter-count">
            {filtered.length} {filtered.length === 1 ? 'object' : 'objects'}
          </div>
        </div>
        <div className="product-grid">
          {filtered.map((product) => (
            <ProductCard key={product.id || product._id || product.name} product={product} />
          ))}
        </div>
      </section>

    </main>
  );
}