import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

function Navigation() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h1 className="logo">LogiEdge</h1>
      </div>

      <ul className="nav-menu">
        <li>
          <Link to="/" className={isActive('/') ? 'active' : ''}>
            <span className="icon">📊</span>
            <span>Dashboard</span>
          </Link>
        </li>
        <li>
          <Link to="/billing" className={isActive('/billing') ? 'active' : ''}>
            <span className="icon">💰</span>
            <span>Billing</span>
          </Link>
        </li>
        <li>
          <Link to="/masters" className={isActive('/masters') ? 'active' : ''}>
            <span className="icon">⚙️</span>
            <span>Masters</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navigation;