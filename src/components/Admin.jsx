import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { deleteProduct, getProducts } from '../api/wixApi';
import { clearProductsCache } from '../hooks/useProducts';
import './Admin.css';

const DEFAULT_PRODUCT_IMAGE = 'https://static.wixstatic.com/media/380c77e57b7640ecab007c4f46330367.jpg';

export default function Admin() {
  const { user }    = useContext(AuthContext);
  const navigate    = useNavigate();
  const [loading, setLoading]               = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage,   setErrorMessage]   = useState('');
  const [uploadedProducts, setUploadedProducts] = useState([]);

  const [formData, setFormData] = useState({
    name: '', description: '', price: '',
    featured: false, category: '', imageUrl: '',
  });

  useEffect(() => { loadUploadedProducts(); }, []);

  const loadUploadedProducts = async () => {
    const localProducts = JSON.parse(localStorage.getItem('adminProducts')) || [];
    try {
      const data = await getProducts();
      const apiItems = data.items || [];
      // Show API products + any locally-uploaded ones not yet in the API
      const apiIds = new Set(apiItems.map(p => p._id || p.id));
      const localOnly = localProducts.filter(p => !apiIds.has(p._id || p.id));
      setUploadedProducts([...apiItems, ...localOnly]);
    } catch {
      setUploadedProducts(localProducts);
    }
  };

  /* ── Access guards ── */
  if (!user) {
    return (
      <div className="admin-container">
        <div className="admin-card error-card">
          <h2>Access Denied</h2>
          <p>Please sign in to access the admin panel.</p>
          <button onClick={() => navigate('/signin')} className="btn-primary">
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const normalizedRole = String(user?.role || user?.usertype || '').trim().toLowerCase();
  const isPrivileged = normalizedRole === 'admin' || normalizedRole === 'seller';

  if (!isPrivileged) {
    return (
      <div className="admin-container">
        <div className="admin-card error-card">
          <h2>Admin & Seller Only</h2>
          <p>Your account does not have admin or seller permissions.</p>
          <button onClick={() => navigate('/profile')} className="btn-primary">
            Go to Profile
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = e => {
    const { name, type, checked, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'featured' ? value === 'true' : (type === 'checkbox' ? checked : value),
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!formData.name.trim())      { setErrorMessage('Product name is required'); return; }
    if (!formData.price || formData.price <= 0) { setErrorMessage('Valid price is required'); return; }
    if (!formData.category.trim())  { setErrorMessage('Category is required'); return; }

    setLoading(true);
    try {
      const payload = {
        name:        formData.name.trim(),
        description: formData.description.trim(),
        price:       parseFloat(formData.price),
        category:    formData.category.trim(),
        imageUrl:    formData.imageUrl.trim() || DEFAULT_PRODUCT_IMAGE,
        featured:    formData.featured,
      };

      const uploadResponse = await fetch(
        'https://gabyibyishaka.wixsite.com/my-site-1/_functions/createProduct',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const response = await uploadResponse.json();
      if (!uploadResponse.ok) {
        throw new Error(response.message || 'Failed to create product');
      }
      if (response.error) throw new Error(response.error);

      const existing = JSON.parse(localStorage.getItem('adminProducts')) || [];
      existing.push({
        id:          response.productId || Date.now(),
        ...payload,
        uploadedAt:  new Date().toLocaleString(),
      });
      localStorage.setItem('adminProducts', JSON.stringify(existing));

      clearProductsCache();
      setFormData({ name:'', description:'', price:'', featured:false, category:'', imageUrl:'' });
      setSuccessMessage(`Product "${formData.name.trim()}" added successfully!`);
      loadUploadedProducts();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add product. Please try again.');
    }

    setLoading(false);
    setTimeout(() => setSuccessMessage(''), 3500);
  };

  const handleDeleteProduct = async productId => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(productId);
      const updated = uploadedProducts.filter(p => p.id !== productId);
      localStorage.setItem('adminProducts', JSON.stringify(updated));
      loadUploadedProducts();
      setSuccessMessage('Product deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      const updated = uploadedProducts.filter(p => p.id !== productId);
      localStorage.setItem('adminProducts', JSON.stringify(updated));
      loadUploadedProducts();
      setSuccessMessage('Product removed');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-card">

        {/* ── Header ── */}
        <div className="admin-header">
          <p className="admin-eyebrow">{normalizedRole === 'seller' ? 'Seller Panel' : 'Admin Panel'}</p>
          <h1 className="admin-title">Product Upload</h1>
          <p className="admin-subtitle">{normalizedRole === 'seller' ? 'Manage your products' : 'Add new products to your store'}</p>
          <div className="admin-top-links">
            <Link to="/admin/messages" className="admin-top-link">View User Messages</Link>
          </div>
        </div>

        {/* ── Messages ── */}
        {successMessage && <div className="admin-success">{successMessage}</div>}
        {errorMessage   && <div className="admin-error">{errorMessage}</div>}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} className="admin-form">

          {/* Name + Price side by side */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Product Name *</label>
              <input
                id="name" type="text" name="name"
                placeholder='e.g. "Wireless Mouse"'
                value={formData.name} onChange={handleInputChange} required
              />
            </div>
            <div className="form-group">
              <label htmlFor="price">Price (FRw) *</label>
              <input
                id="price" type="number" name="price"
                placeholder="e.g. 25000"
                value={formData.price} onChange={handleInputChange}
                min="0" step="0.01" required
              />
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category" name="category"
              value={formData.category} onChange={handleInputChange} required
            >
              <option value="" disabled>Select a category</option>
              {['Footwear','Watches','Beauty','Accessories','Bags','Electronics','Lifestyle','Clothing'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Image URL */}
          <div className="form-group">
            <label htmlFor="imageUrl">Image URL</label>
            <input
              id="imageUrl" type="url" name="imageUrl"
              placeholder="https://example.com/product-image.jpg"
              value={formData.imageUrl} onChange={handleInputChange}
            />
            <small className="admin-helper-text">Leave empty to use the default product image.</small>
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description" name="description"
              placeholder='e.g. "Ergonomic wireless mouse with adjustable DPI"'
              value={formData.description} onChange={handleInputChange} rows="3"
            />
          </div>

        {/* Featured select control */}
<div className={`form-group featured-control ${formData.featured ? 'is-featured' : 'is-not-featured'}`}>
  <label htmlFor="featured">Featured</label>
  <select
    id="featured"
    name="featured"
    value={formData.featured ? 'yes' : 'no'}
    onChange={e => {
      setFormData(prev => ({ ...prev, featured: e.target.value === 'yes' }));
    }}
  >
    <option value="no">Not Featured</option>
    <option value="yes">✦ Featured — Show on Home page</option>
  </select>
</div>

          {/* Submit */}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Uploading…' : 'Upload Product'}
          </button>

        </form>

        {/* ── Uploaded Products ── */}
        {uploadedProducts.length > 0 && (
          <div className="admin-uploaded-section">
            <h3>Uploaded Products</h3>
            <p className="section-count">{uploadedProducts.length} product{uploadedProducts.length !== 1 ? 's' : ''} in store</p>
            <div className="uploaded-products-grid">
              {uploadedProducts.map(product => (
                <div key={product.id} className="uploaded-product-card">
                  {(product.imageUrl || product.image) && (
                    <div className="uploaded-product-image">
                      <img
                        src={product.imageUrl || product.image}
                        alt={product.name}
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                      {product.featured && (
                        <span className="featured-badge">Featured</span>
                      )}
                    </div>
                  )}
                  <div className="uploaded-product-info">
                    <h4>{product.name}</h4>
                    <p className="product-category">{product.category}</p>
                    <p className="product-price">
                      FRw {product.price.toLocaleString()}
                    </p>
                    <p className="product-uploaded">{product.uploadedAt}</p>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Info box ── */}
        <div className="admin-info">
          <h3>Information</h3>
          <ul>
            <li>Products are available in your store immediately after upload</li>
            <li>Prices should be in Rwandan Francs (FRw)</li>
            <li>You can paste an image URL, or leave it empty to use the default image</li>
            <li>Featured products appear on the Home page</li>
            <li>Delete products you no longer want to sell</li>
          </ul>
        </div>

      </div>
    </div>
  );
}