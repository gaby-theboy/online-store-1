import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './SignIn.css';

export default function SignIn() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [formData, setFormData]     = useState({ email: '', password: '' });
  const [selectedRole, setSelectedRole] = useState('client');
  const [error, setError]           = useState('');
  const [isLoading, setIsLoading]   = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch(
        'https://gabyibyishaka.wixsite.com/my-site-1/_functions/signIn',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email:    formData.email,
            password: formData.password,
          })
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Login failed');

      const apiUser = data.user || {};
      const userTypeRaw = apiUser.usertype || apiUser.role || data.usertype || data.role || 'client';
      const userType = String(userTypeRaw).trim().toLowerCase();

      const isPrivileged = userType === 'admin' || userType === 'seller';

      if ((selectedRole === 'admin' || selectedRole === 'seller') && !isPrivileged) {
        throw new Error('This account is not allowed to sign in as ' + selectedRole + '.');
      }

      if (selectedRole === 'client' && isPrivileged) {
        throw new Error('This is a privileged account. Please choose Admin or Seller.');
      }

      const fullName = apiUser.name || data.name || '';
      const parts    = fullName.trim().split(/\s+/);
      const userData = {
        ...apiUser,
        id:        apiUser.id || data.userId || data.id || null,
        firstName: apiUser.firstName || parts[0] || 'User',
        lastName:  apiUser.lastName || parts.slice(1).join(' '),
        name:      fullName || parts[0],
        email:     apiUser.email || data.email || formData.email,
        phone:     apiUser.phone || data.phone || 'Not Provided',
        role:      userType,
        usertype:  userType,
      };
      setSession(userData, data.token || 'session-token');

      const isPrivilegedUser = userType === 'admin' || userType === 'seller';
      navigate(isPrivilegedUser ? '/admin' : '/profile');

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="signin-container">
      <div className="signin-card">

        <p className="signin-eyebrow">Welcome Back</p>
        <h2>Sign In</h2>
        <p className="signin-subtitle">
          Enter your details to access your account.
        </p>

        {error && <div className="signin-error">{error}</div>}

        <form onSubmit={handleSubmit} className="signin-form">

          {/* Role selector */}
          <div className="form-group">
            <label htmlFor="role">Sign In As</label>
            <select
              id="role"
              name="role"
              value={selectedRole}
              onChange={e => {
                setSelectedRole(e.target.value);
                setError('');
              }}
              required
            >
              <option value="client">Client</option>
              <option value="admin">Admin</option>
              <option value="seller">Seller</option>
            </select>
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email" id="email" name="email"
              value={formData.email} onChange={handleChange}
              placeholder="your@email.com" required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password" id="password" name="password"
              value={formData.password} onChange={handleChange}
              placeholder="••••••••" required
            />
          </div>

          <button type="submit" className="signin-btn" disabled={isLoading}>
            {isLoading ? 'Signing In…' : 'Sign In'}
          </button>

        </form>

        <p className="signin-footer">
          Don't have an account?{' '}
          <Link to="/signup">Sign up here</Link>
        </p>

      </div>
    </main>
  );
}