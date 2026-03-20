import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './SignUp.css';

export default function SignUp() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', phone: '',
    email: '', password: '', confirmPassword: '', usertype: 'client'
  });
  const [error, setError]         = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter your first and last name'); return;
    }
    if (!formData.phone.trim()) {
      setError('Please enter your telephone number'); return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters'); return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match'); return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        'https://gabyibyishaka.wixsite.com/my-site-1/_functions/createUser',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName:    formData.firstName,
            lastName:     formData.lastName,
            name:         `${formData.firstName} ${formData.lastName}`.trim(),
            email:        formData.email,
            role:         formData.usertype,
            usertype:     formData.usertype,
            address:      'Not Provided',
            phone:        formData.phone,
            password:     formData.password
          })
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to create account');

      const userData = data.user || {
        id:        data.userId || data.id || null,
        firstName: data.firstName || formData.firstName,
        lastName:  data.lastName  || formData.lastName,
        name:      data.name      || `${formData.firstName} ${formData.lastName}`.trim(),
        email:     data.email     || formData.email,
        phone:     data.phone     || formData.phone,
        role:      data.role      || formData.usertype,
        usertype:  data.usertype  || data.role || formData.usertype,
      };
      setSession(userData, data.token || 'session-token');
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="signup-container">
      <div className="signup-card">

        <p className="signup-eyebrow">Join Us</p>
        <h2>Create Account</h2>
        <p className="signup-subtitle">
          Start shopping today. It only takes a minute.
        </p>

        {error && <div className="signup-error">{error}</div>}

        <form onSubmit={handleSubmit} className="signup-form">

          {/* First + Last side by side */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                type="text" id="firstName" name="firstName"
                value={formData.firstName} onChange={handleChange}
                placeholder="M........" required
              />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                type="text" id="lastName" name="lastName"
                value={formData.lastName} onChange={handleChange}
                placeholder="E......." required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phone">Telephone Number</label>
            <input
              type="tel" id="phone" name="phone"
              value={formData.phone} onChange={handleChange}
              placeholder="+250 7xx xxx xxx" required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email" id="email" name="email"
              value={formData.email} onChange={handleChange}
              placeholder="you@example.com" required
            />
          </div>

          <div className="form-group">
            <label htmlFor="usertype">User Type</label>
            <select
              id="usertype" name="usertype"
              value={formData.usertype} onChange={handleChange}
              required
            >
              <option value="client">Client</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password" id="password" name="password"
              value={formData.password} onChange={handleChange}
              placeholder="••••••••" required
            />
            <small>At least 6 characters</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password" id="confirmPassword" name="confirmPassword"
              value={formData.confirmPassword} onChange={handleChange}
              placeholder="••••••••" required
            />
          </div>

          <button type="submit" className="signup-btn" disabled={isLoading}>
            {isLoading ? 'Creating Account…' : 'Sign Up'}
          </button>

        </form>

        <p className="signup-footer">
          Already have an account?{' '}
          <Link to="/signin">Sign in here</Link>
        </p>

      </div>
    </main>
  );
}