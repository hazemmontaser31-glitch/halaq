import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'cashier'
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error('فشل في جلب المستخدمين');

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('فشل في جلب المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const url = editingUser 
        ? `${API_URL}/users/${editingUser.id}`
        : `${API_URL}/users`;
      
      const method = editingUser ? 'PUT' : 'POST';

      // Don't send password if editing and password is empty
      const payload = { ...formData };
      if (editingUser && !payload.password) {
        delete payload.password;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل في حفظ المستخدم');
      }

      setSuccessMessage(editingUser ? 'تم تحديث المستخدم بنجاح' : 'تم إضافة المستخدم بنجاح');
      setShowModal(false);
      resetForm();
      fetchUsers();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setError(error.message);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      role: user.role
    });
    setShowModal(true);
    setError('');
  };

  const handleDelete = async (userId, username) => {
    if (username === 'admin') {
      setError('لا يمكن حذف المستخدم الرئيسي');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!window.confirm(`هل أنت متأكد من حذف المستخدم "${username}"؟`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل في حذف المستخدم');
      }

      setSuccessMessage('تم حذف المستخدم بنجاح');
      fetchUsers();

      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(''), 3000);
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      role: 'cashier'
    });
    setEditingUser(null);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const getRoleName = (role) => {
    return role === 'admin' ? 'مدير' : 'كاشير';
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'role-badge admin' : 'role-badge cashier';
  };

  if (loading) {
    return (
      <div className="admin-page">
        <Navbar />
        <div className="loading">جاري التحميل...</div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-container">
        <div className="page-header">
          <h1>إدارة المستخدمين</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            إضافة مستخدم جديد
          </button>
        </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>اسم المستخدم</th>
              <th>الصلاحية</th>
              <th>تاريخ الإنشاء</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-data">لا توجد مستخدمين</td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={user.id}>
                  <td>{index + 1}</td>
                  <td>{user.username}</td>
                  <td>
                    <span className={getRoleBadgeClass(user.role)}>
                      {getRoleName(user.role)}
                    </span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString('ar-EG')}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn btn-sm btn-edit"
                        onClick={() => handleEdit(user)}
                      >
                        تعديل
                      </button>
                      <button 
                        className="btn btn-sm btn-delete"
                        onClick={() => handleDelete(user.id, user.username)}
                        disabled={user.username === 'admin'}
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}</h2>
              <button className="close-button" onClick={handleCloseModal}>&times;</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">اسم المستخدم *</label>
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  placeholder="أدخل اسم المستخدم"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  كلمة المرور {editingUser ? '(اتركها فارغة للإبقاء على كلمة المرور الحالية)' : '*'}
                </label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!editingUser}
                  placeholder="أدخل كلمة المرور"
                  minLength="6"
                />
                {!editingUser && (
                  <small className="form-hint">يجب أن تكون 6 أحرف على الأقل</small>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">الصلاحية *</label>
                <select
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  <option value="cashier">كاشير</option>
                  <option value="admin">مدير</option>
                </select>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'تحديث' : 'إضافة'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
      <Footer />
    </div>
  );
}

export default Users;
