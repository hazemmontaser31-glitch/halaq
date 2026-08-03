import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUserCircle, FaSignOutAlt, FaHome, FaChartBar, FaCut } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <FaCut className="navbar-logo" />
          <span className="navbar-title">الحلاق</span>
        </div>

        <div className="navbar-menu">
          <Link to="/" className="navbar-link">
            <FaHome /> الرئيسية
          </Link>
          
          {isAdmin() && (
            <Link to="/admin" className="navbar-link">
              <FaChartBar /> لوحة التحكم
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <div className="user-info">
            <FaUserCircle className="user-icon" />
            <div className="user-details">
              <span className="user-name">{user?.full_name}</span>
              <span className="user-role">
                {user?.role === 'admin' ? 'مدير' : 'كاشير'}
              </span>
            </div>
          </div>
          
          <button onClick={handleLogout} className="logout-btn">
            <FaSignOutAlt /> تسجيل الخروج
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
