import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';
import ProfileDialog from "./ProfileDialog";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Force logout even if API fails
      navigate('/login');
    }
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">💰</span>
          <span className="logo-text">BillSplit</span>
        </Link>
        
        {user ? (
          <div className="navbar-menu">
            <Link to="/" className={`nav-link ${isActive('/')}`}>
              <span className="nav-icon">🏠</span>
              Dashboard
            </Link>
            <Link to="/groups" className={`nav-link ${isActive('/groups')}`}>
              <span className="nav-icon">👥</span>
              Groups
            </Link>
            <Link to="/create-group" className={`nav-link ${isActive('/create-group')}`}>
              <span className="nav-icon">➕</span>
              New Group
            </Link>
            
            <div
              className="navbar-user"
              style={{ cursor: "pointer" }}
              onClick={() => setProfileOpen(true)}
              title="Show profile"
            >
              <span className="user-avatar">{user.fullName?.charAt(0) || 'U'}</span>
              <span className="user-name">{user.fullName}</span>
            </div>
            
            <button onClick={handleLogout} className="nav-btn-logout">
              Logout
            </button>
          </div>
        ) : (
          <div className="navbar-menu">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </div>
        )}
      </div>
      {profileOpen && (
        <ProfileDialog user={user} onClose={() => setProfileOpen(false)} />
      )}
    </nav>
  );
}

export default Navbar;
