import React from 'react';

function Header({ user, darkMode, onToggleTheme, onLogout }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span>🎓</span>
        <span>Smart Campus Task &amp; Event Manager</span>
      </div>
      <div className="header-actions">
        {user && <span className="user-badge">Hi, {user.name}</span>}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleTheme}
          aria-label="Toggle Dark or Light Mode"
        >
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
        {user && (
          <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
            Logout
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
