import { Link } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { useProducts } from '../hooks/useProducts';
import ProductCard from './ProductCard';
import './Home.css';

export default function Home() {
  const { notification } = useCart();
  const { products } = useProducts();
  const featuredProducts = products.filter((p) => p.featured);

  return (
    <main className="home-root">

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

      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" />
        <p className="hero-eyebrow">New Collection — Spring 2026</p>
        <h2>Objects of <em>Enduring</em><br />Refinement</h2>
        <p className="hero-sub">
          Thoughtfully sourced from artisan workshops across Rwanda and East africa —
          each piece chosen for its quiet permanence.
        </p>
        <div className="hero-cta">
          <Link to="/products" className="btn-primary"><span>Explore Collection</span></Link>
          <Link to="/our-story" className="btn-ghost">Our Story</Link>
        </div>
        <div className="hero-stat-strip">
          {[['340+','Artisan Makers'],['18','Countries'],['12y','Curation']].map(([n,l]) => (
            <div className="hero-stat" key={l}>
              <span className="stat-num">{n}</span>
              <span className="stat-label">{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="featured">
        <div className="featured-header">
          <div>
            <p className="section-eyebrow">Curated Selection</p>
            <h2 className="section-title">New this season</h2>
          </div>
          <button className="section-link">View all objects →</button>
        </div>
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.name} product={product} />
          ))}
        </div>
      </section>

    </main>
  );
}