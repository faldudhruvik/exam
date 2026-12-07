import React from 'react';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="auth-container">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', color: 'var(--primary)' }}>404</h1>
        <h2 style={{ marginBottom: '0.5rem' }}>Page Not Found</h2>
        <p className="task-desc" style={{ marginBottom: '1.25rem' }}>
          The campus route you requested does not exist.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
