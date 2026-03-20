import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/useCart';
import './Navigation.css';

export default function Navigation() {
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();
  const { pathname } = useLocation();

  const links = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/contact', label: 'Contact' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <header className="nav-header">
      <Link to="/" className="nav-logo">
        NALL<span className="nav-logo-dot">O</span>N
      </Link>
      <nav className="nav-links">
        <ul>
          {links.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className={`nav-link ${pathname === to ? 'active' : ''}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="nav-right">
        <Link to="/cart" className="nav-cart">
          <span className="nav-cart-label">Bag</span>
          {totalItems > 0 && <span className="nav-cart-badge">{totalItems}</span>}
        </Link>
      </div>
    </header>
  );
}