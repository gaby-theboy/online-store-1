import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Profile.css';

export default function Profile() {
  const { user, isAuthenticated, loading, logOut } = useAuth();

  const fullName      = user?.name || '';
  const fullNameParts = fullName.trim().split(/\s+/);
  const firstName     = user?.firstName || fullNameParts[0] || 'User';
  const lastName      = user?.lastName  || fullNameParts.slice(1).join(' ') || 'Not Provided';
  const phone         = user?.phone || 'Not Provided';
  const initials      = `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase();
  const accountType   = (user?.usertype || user?.role || 'client').toLowerCase();
  const isPrivileged   = accountType === 'admin' || accountType === 'seller';
  const accountStatus = accountType === 'admin' ? 'Admin' : accountType === 'seller' ? 'Seller' : 'Client';

  /* ── Loading ── */
  if (loading) {
    return (
      <main className="profile-page">
        <section className="profile-card">
          <div className="profile-loading">
            <div className="loading-spinner" />
            <p className="loading-text">Loading profile…</p>
          </div>
        </section>
      </main>
    );
  }

  /* ── Not signed in ── */
  if (!isAuthenticated) {
    return (
      <main className="profile-page">
        <section className="profile-card">
          <p className="profile-eyebrow">Account</p>
          <h2>Welcome</h2>
          <p className="profile-subtitle">
            Sign in or create an account to manage your profile.
          </p>
          <div className="profile-actions">
            <Link to="/signin" className="profile-signin-btn">Sign In</Link>
            <Link to="/signup" className="profile-signup-btn">Sign Up</Link>
          </div>
        </section>
      </main>
    );
  }

  /* ── Authenticated ── */
  return (
    <main className="profile-page">
      <section className="profile-card">

        {/* Avatar */}
        <div className="profile-avatar">{initials}</div>

        <p className="profile-eyebrow">Your Account</p>
        <h2>My Profile</h2>

        {/* Info rows */}
        <div className="profile-box">
          {[
            ['Account Status', accountStatus],
            ['First Name', firstName],
            ['Last Name',  lastName],
            ['Email',      user?.email || 'No email available'],
            ['Telephone',  phone],
          ].map(([label, value]) => (
            <div className="profile-row" key={label}>
              <span className="profile-label">{label}</span>
              <span
                className={`profile-value ${label === 'Account Status' ? `profile-status-badge ${accountType}` : ''}`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {isPrivileged && (
          <>
            <Link to="/admin" className="profile-admin-btn">
              Open Upload Page
            </Link>
            <Link to="/admin/messages" className="profile-admin-btn alt">
              View User Messages
            </Link>
          </>
        )}

        {/* Log out */}
        <button type="button" className="profile-logout-btn" onClick={logOut}>
          Log Out
        </button>

      </section>
    </main>
  );
}