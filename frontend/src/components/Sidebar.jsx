import React from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="app-sidebar">
      <NavLink
        to="/dashboard"
        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
      >
        📊 Dashboard
      </NavLink>
      <NavLink
        to="/tasks"
        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
      >
        ✅ Tasks &amp; Events
      </NavLink>
    </aside>
  );
}

export default Sidebar;
