import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getContactMessages, markContactAsRead } from '../api/wixApi';
import './AdminMessages.css';

function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleString('en-RW', {
    day:    '2-digit',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

export default function AdminMessages() {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages]                   = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [errorMessage, setErrorMessage]           = useState('');
  const [markingIds, setMarkingIds]               = useState([]);
  const [markedIds,  setMarkedIds]                = useState([]);

  const accountType = (user?.usertype || user?.role || 'client').toLowerCase();
  const isAdmin     = isAuthenticated && (accountType === 'admin' || accountType === 'seller');

  useEffect(() => {
    if (!isAdmin) { setIsLoadingMessages(false); return; }
    const load = async () => {
      setIsLoadingMessages(true);
      setErrorMessage('');
      try {
        const res = await getContactMessages(200);
        setMessages(Array.isArray(res?.items) ? res.items : []);
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load messages.');
      } finally {
        setIsLoadingMessages(false);
      }
    };
    load();
  }, [isAdmin]);

  const summary = useMemo(() => ({
    total: messages.length,
    open:  messages.filter(m => (m?.status || '').toLowerCase() === 'new').length,
  }), [messages]);

  const handleMarkAsRead = async (messageId) => {
    if (!messageId) return;
    setErrorMessage('');
    setMarkingIds(prev => [...prev, messageId]);
    try {
      await markContactAsRead(messageId);
      setMessages(prev => prev.map(m =>
        (m?._id || m?.id) === messageId
          ? { ...m, status: 'read', updatedAt: new Date().toISOString() }
          : m
      ));
      setMarkedIds(prev => [...prev, messageId]);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to mark as read.');
    } finally {
      setMarkingIds(prev => prev.filter(id => id !== messageId));
    }
  };

  /* ── Shared blocked screen ── */
  const BlockedScreen = ({ title, message, btnLabel, btnAction }) => (
    <main className="admin-messages-page">
      <section className="admin-messages-card admin-messages-blocked">
        <h2>{title}</h2>
        <p>{message}</p>
        <button type="button" className="admin-messages-btn" onClick={btnAction}>
          {btnLabel}
        </button>
      </section>
    </main>
  );

  if (loading) return (
    <main className="admin-messages-page">
      <section className="admin-messages-card admin-messages-blocked">
        <div className="admin-messages-loading">
          <div className="admin-messages-spinner" />
          <p className="admin-messages-spinner-text">Loading account…</p>
        </div>
      </section>
    </main>
  );

  if (!isAuthenticated) return (
    <BlockedScreen
      title="Access Denied"
      message="Please sign in to view contact messages."
      btnLabel="Go to Sign In"
      btnAction={() => navigate('/signin')}
    />
  );

  if (!isAdmin) return (
    <BlockedScreen
      title="Admin & Seller Only"
      message="Your account does not have permission to view messages."
      btnLabel="Go to Profile"
      btnAction={() => navigate('/profile')}
    />
  );

  /* ── Main admin view ── */
  return (
    <main className="admin-messages-page">
      <section className="admin-messages-card">

        {/* ── Header ── */}
        <header className="admin-messages-header">
          <h1>{accountType === 'seller' ? 'Seller Inbox' : 'Contact Messages'}</h1>

          {/* Stats */}
          <div className="admin-messages-stats">
            <div>
              <span>Total Messages</span>
              <strong>{summary.total}</strong>
            </div>
            <div>
              <span>New / Unread</span>
              <strong>{summary.open}</strong>
            </div>
            <div>
              <span>Read</span>
              <strong>{summary.total - summary.open}</strong>
            </div>
          </div>

          {/* Nav */}
          <div className="admin-messages-links">
            <Link to="/admin"   className="admin-messages-link">↑ Product Upload</Link>
            <Link to="/profile" className="admin-messages-link alt">← Back to Profile</Link>
          </div>
        </header>

        {/* Error */}
        {errorMessage && (
          <div className="admin-messages-error">{errorMessage}</div>
        )}

        {/* Loading */}
        {isLoadingMessages ? (
          <div className="admin-messages-loading">
            <div className="admin-messages-spinner" />
            <p className="admin-messages-spinner-text">Loading messages…</p>
          </div>

        /* Empty */
        ) : messages.length === 0 ? (
          <p className="admin-messages-note">No contact messages yet.</p>

        /* List */
        ) : (
          <div className="admin-messages-list">
            {messages.map(message => {
              const id     = message?._id || message?.id || Math.random();
              const status = (message?.status || 'new').toLowerCase();
              const isNew     = status === 'new';
              const isMarking = markingIds.includes(id);
              const isMarked  = markedIds.includes(id);

              return (
                <article
                  key={id}
                  className={`admin-message-item${isNew ? ' is-new' : ''}`}
                >

                  {/* ── Top row ── */}
                  <div className="admin-message-top">
                    <h3>
                      {message?.firstName || 'Unknown'}{' '}
                      {message?.lastName  || ''}
                    </h3>
                    <div className="admin-message-top-right">
                      <span className={`admin-message-status ${status}`}>
                        {status === 'new' ? '● New' : '✓ Read'}
                      </span>
                      {isNew && (
                        <button
                          type="button"
                          className="admin-mark-read-btn"
                          onClick={() => handleMarkAsRead(id)}
                          disabled={isMarking}
                          aria-label="Mark message as read"
                        >
                          {isMarking ? (
                            <>
                              <span
                                style={{
                                  display: 'inline-block',
                                  width: 10,
                                  height: 10,
                                  border: '1.5px solid rgba(16,185,129,0.3)',
                                  borderTopColor: 'var(--green)',
                                  borderRadius: '50%',
                                  animation: 'msgSpin 0.7s linear infinite',
                                }}
                              />
                              Marking…
                            </>
                          ) : isMarked ? (
                            '✓ Marked as Read'
                          ) : (
                            '✓ Mark as Read'
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ── Meta grid ── */}
                  <div className="admin-message-grid">
                    <p>
                      <strong>Email</strong>
                      <span className="grid-value">{message?.email || 'Not provided'}</span>
                    </p>
                    <p>
                      <strong>Phone</strong>
                      <span className="grid-value">{message?.phone || 'Not provided'}</span>
                    </p>
                    <p>
                      <strong>Source</strong>
                      <span className="grid-value">{message?.source || 'Website'}</span>
                    </p>
                    <p>
                      <strong>Received</strong>
                      <span className="grid-value">{formatDate(message?.createdAt)}</span>
                    </p>
                    <p>
                      <strong>Last Updated</strong>
                      <span className="grid-value">{formatDate(message?.updatedAt)}</span>
                    </p>
                    {message?.attachment && (
                      <p>
                        <strong>Attachment</strong>
                        <span className="grid-value">{message.attachment}</span>
                      </p>
                    )}
                  </div>

                  {/* ── Message body ── */}
                  <div className="admin-message-body">
                    <p className="admin-message-body-label">Message Content</p>
                    <div className="admin-message-body-text">
                      {message?.message || 'No message text provided.'}
                    </div>
                  </div>

                </article>
              );
            })}
          </div>
        )}

      </section>
    </main>
  );
}