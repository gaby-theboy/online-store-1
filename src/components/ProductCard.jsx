import { useState } from 'react';
import { useCart } from '../context/useCart';
import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdding(true);
    setTimeout(() => setAdding(false), 1400);
  };

  return (
    <div className="card">

      {/* ── IMAGE ── */}
      <div className="card-img-wrap">
        <img src={product.imageUrl || product.image} alt={product.name} />

        {product.tag && (
          <span className={`card-tag ${product.tag === 'Sale' ? 'tag-sale' : 'tag-new'}`}>
            {product.tag}
          </span>
        )}
      </div>

      {/* ── INFO ── */}
      <div className="card-body">
        <h3 className="card-name">{product.name}</h3>
        <p className="card-price">FRw {product.price.toLocaleString()}</p>

        {/* ── BUTTONS ── */}
        <div className="card-actions">
          <button
            className={`card-btn btn-add ${adding ? 'is-added' : ''}`}
            onClick={handleAdd}
          >
            {adding ? '✓  Added' : 'Add to Bag'}
          </button>

          <button
            className="card-btn btn-view"
            onClick={() => navigate(`/products/${product.id || product._id}`)}
          >
            View Details
          </button>
        </div>
      </div>

    </div>
  );
}