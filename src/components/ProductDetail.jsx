import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/useCart';
import { useProducts } from '../hooks/useProducts';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products } = useProducts();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const product = products.find((p) => String(p.id || p._id) === String(id));

  if (!product) {
    return (
      <main className="detail-root">
        <div className="detail-container">
          <div className="not-found">
            <h2>Product Not Found</h2>
            <p>Sorry, we couldn't find the product you're looking for.</p>
            <button className="back-btn" onClick={() => navigate('/products')}>
              Back to Products
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAdding(true);
    setTimeout(() => setAdding(false), 1400);
  };

  const handleQuantityChange = (value) => {
    if (value >= 1) {
      setQuantity(value);
    }
  };

  return (
    <main className="detail-root">
      <div className="detail-container">
        
        {/* Back Button */}
        <button className="back-btn" onClick={() => navigate('/products')}>
          ← Back to Products
        </button>

        {/* Product Detail Card */}
        <div className="detail-card">
          
          {/* Left: Image */}
          <div className="detail-image-section">
            <div className="detail-image-wrap">
              <img 
                src={product.imageUrl || product.image} 
                alt={product.name}
                className="detail-image"
              />
              {product.featured && (
                <span className="detail-badge">Featured</span>
              )}
            </div>
          </div>

          {/* Right: Details */}
          <div className="detail-info-section">
            
            <div className="detail-header">
              <h1 className="detail-title">{product.name}</h1>
              {product.category && (
                <p className="detail-category">{product.category}</p>
              )}
            </div>

            {/* Price */}
            <div className="detail-price-section">
              <div className="detail-price">
                <span className="currency">FRw</span>
                <span className="amount">{product.price.toLocaleString()}</span>
              </div>
              <div className="detail-availability">
                <span className="stock-badge">In Stock</span>
              </div>
            </div>

            {/* Description */}
            <div className="detail-description">
              <p>{product.description || `Premium quality ${product.category?.toLowerCase() || 'product'} designed for style and comfort.`}</p>
            </div>

            {/* Features */}
            <div className="detail-features">
              <h3>Key Features</h3>
              <ul>
                <li>High-quality materials</li>
                <li>Premium craftsmanship</li>
                <li>Eco-friendly packaging</li>
                <li>Satisfaction guaranteed</li>
              </ul>
            </div>

            {/* Quantity & Add to Bag */}
            <div className="detail-actions">
              <div className="quantity-section">
                <label>Quantity:</label>
                <div className="quantity-control">
                  <button 
                    className="qty-decrease"
                    onClick={() => handleQuantityChange(quantity - 1)}
                  >
                    −
                  </button>
                  <input 
                    type="number"
                    value={quantity}
                    onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                    className="qty-input"
                    min="1"
                  />
                  <button 
                    className="qty-increase"
                    onClick={() => handleQuantityChange(quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <button 
                className={`add-btn ${adding ? 'is-added' : ''}`}
                onClick={handleAddToCart}
              >
                {adding ? '✓ Added to Bag' : 'Add to Bag'}
              </button>
            </div>

            {/* Additional Info */}
            <div className="detail-footer">
              <p className="shipping-info">
                <span>🚚</span> Free shipping on orders over $150
              </p>
              <p className="return-info">
                <span>↩️</span> 30-day return policy
              </p>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
