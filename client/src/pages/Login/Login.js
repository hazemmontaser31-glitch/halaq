import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FaCut, FaUser, FaLock, FaSignInAlt } from 'react-icons/fa';
import Footer from '../../components/Layout/Footer';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }

    setLoading(true);
    
    const result = await login(username, password);
    
    setLoading(false);

    if (result.success) {
      toast.success('تم تسجيل الدخول بنجاح');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  const quickLogin = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <FaCut className="login-logo" />
            <h1 className="login-title">الحلاق</h1>
            <p className="login-subtitle">نظام إدارة المحل</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">
                <FaUser /> اسم المستخدم
              </label>
              <input
                type="text"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل اسم المستخدم"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <FaLock /> كلمة المرور
              </label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-lg login-btn"
              disabled={loading}
            >
              {loading ? (
                <>جاري تسجيل الدخول...</>
              ) : (
                <>
                  <FaSignInAlt /> تسجيل الدخول
                </>
              )}
            </button>
          </form>

          <div className="quick-login">
            <p className="quick-login-title">تسجيل دخول سريع:</p>
            <div className="quick-login-buttons">
              <button
                onClick={() => quickLogin('admin', 'admin123')}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                مدير
              </button>
              <button
                onClick={() => quickLogin('cashier', 'cashier123')}
                className="btn btn-secondary btn-sm"
                disabled={loading}
              >
                كاشير
              </button>
            </div>
          </div>
        </div>


      </div>
      
      <Footer />
    </div>
  );
};

export default Login;
