import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaSearch, FaPlus, FaEdit, FaTrash, FaUser, FaPhone, FaEnvelope, FaGift } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState({
    id: null,
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/customers?search=${searchTerm}`);
      setCustomers(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب العملاء');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCustomers();
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentCustomer({
      id: null,
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: ''
    });
    setShowModal(true);
  };

  const openEditModal = (customer) => {
    setEditMode(true);
    setCurrentCustomer(customer);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentCustomer.name || !currentCustomer.phone) {
      toast.error('الاسم والهاتف مطلوبان');
      return;
    }

    try {
      if (editMode) {
        await api.put(`/customers/${currentCustomer.id}`, currentCustomer);
        toast.success('تم تحديث العميل بنجاح');
      } else {
        await api.post('/customers', currentCustomer);
        toast.success('تم إضافة العميل بنجاح');
      }
      
      setShowModal(false);
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في حفظ البيانات');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا العميل؟')) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      toast.success('تم حذف العميل بنجاح');
      fetchCustomers();
    } catch (error) {
      toast.error('خطأ في حذف العميل');
    }
  };

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaUser /> إدارة العملاء
          </h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FaPlus /> إضافة عميل جديد
          </button>
        </div>

        {/* بحث */}
        <div className="card mb-3">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="ابحث بالاسم أو رقم الهاتف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              بحث
            </button>
          </form>
        </div>

        {/* جدول العملاء */}
        <div className="card">
          {loading ? (
            <div className="flex-center p-3">
              <div className="spinner"></div>
            </div>
          ) : customers.length === 0 ? (
            <p className="text-center text-gray p-3">لا يوجد عملاء</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>الهاتف</th>
                    <th>البريد</th>
                    <th>الزيارات</th>
                    <th>إجمالي الإنفاق</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(customer => (
                    <tr key={customer.id}>
                      <td className="font-bold">{customer.name}</td>
                      <td>
                        <FaPhone className="text-primary" /> {customer.phone}
                      </td>
                      <td>{customer.email || '-'}</td>
                      <td>{customer.total_visits}</td>
                      <td className="font-bold text-success">
                        {parseFloat(customer.total_spent || 0).toFixed(2)} ج.م
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditModal(customer)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(customer.id)}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal إضافة/تعديل */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editMode ? 'تعديل عميل' : 'إضافة عميل جديد'}
              </h3>
              <button className="btn btn-sm" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">
                    <FaUser /> الاسم *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentCustomer.name}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <FaPhone /> رقم الهاتف *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentCustomer.phone}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, phone: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <FaEnvelope /> البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    value={currentCustomer.email}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">العنوان</label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentCustomer.address}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, address: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">ملاحظات</label>
                  <textarea
                    className="form-textarea"
                    value={currentCustomer.notes}
                    onChange={(e) => setCurrentCustomer({ ...currentCustomer, notes: e.target.value })}
                    rows="3"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="submit" className="btn btn-primary">
                  {editMode ? 'تحديث' : 'إضافة'}
                </button>
                <button 
                  type="button"
                  className="btn btn-secondary" 
                  onClick={() => setShowModal(false)}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Customers;
