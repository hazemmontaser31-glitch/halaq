import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaCut, FaPlus, FaEdit, FaTrash, FaClock, FaTag } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentService, setCurrentService] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    duration_minutes: '',
    category: 'حلاقة',
    is_active: true
  });

  const categories = ['حلاقة', 'صبغة', 'عناية', 'تجميل'];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/services');
      setServices(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب الخدمات');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentService({
      id: null,
      name: '',
      description: '',
      price: '',
      duration_minutes: '',
      category: 'حلاقة',
      is_active: true
    });
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditMode(true);
    setCurrentService(service);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentService.name || !currentService.price) {
      toast.error('الاسم والسعر مطلوبان');
      return;
    }

    try {
      if (editMode) {
        await api.put(`/services/${currentService.id}`, currentService);
        toast.success('تم تحديث الخدمة بنجاح');
      } else {
        await api.post('/services', currentService);
        toast.success('تم إضافة الخدمة بنجاح');
      }
      
      setShowModal(false);
      fetchServices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في حفظ البيانات');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
      return;
    }

    try {
      await api.delete(`/services/${id}`);
      toast.success('تم حذف الخدمة بنجاح');
      fetchServices();
    } catch (error) {
      toast.error('خطأ في حذف الخدمة');
    }
  };

  const groupedServices = services.reduce((acc, service) => {
    const category = service.category || 'أخرى';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(service);
    return acc;
  }, {});

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaCut /> إدارة الخدمات
          </h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FaPlus /> إضافة خدمة جديدة
          </button>
        </div>

        {loading ? (
          <div className="flex-center" style={{ minHeight: '400px' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {Object.keys(groupedServices).map(category => (
              <div key={category} className="card mb-3">
                <h2 className="category-title">
                  <FaTag /> {category}
                </h2>
                <div className="services-table">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>اسم الخدمة</th>
                        <th>الوصف</th>
                        <th>السعر</th>
                        <th>الحالة</th>
                        <th>الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedServices[category].map(service => (
                        <tr key={service.id}>
                          <td className="font-bold">{service.name}</td>
                          <td>{service.description || '-'}</td>
                          <td className="font-bold text-success">{service.price} ج.م</td>
                          <td>
                            {service.is_active ? (
                              <span className="badge badge-success">نشط</span>
                            ) : (
                              <span className="badge badge-danger">غير نشط</span>
                            )}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => openEditModal(service)}
                              >
                                <FaEdit />
                              </button>
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(service.id)}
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
              </div>
            ))}

            {services.length === 0 && (
              <div className="card">
                <p className="text-center text-gray p-3">لا توجد خدمات</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal إضافة/تعديل */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editMode ? 'تعديل خدمة' : 'إضافة خدمة جديدة'}
              </h3>
              <button className="btn btn-sm" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">اسم الخدمة *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentService.name}
                    onChange={(e) => setCurrentService({ ...currentService, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">الوصف</label>
                  <textarea
                    className="form-textarea"
                    value={currentService.description}
                    onChange={(e) => setCurrentService({ ...currentService, description: e.target.value })}
                    rows="2"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">السعر (ج.م) *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={currentService.price}
                    onChange={(e) => setCurrentService({ ...currentService, price: e.target.value })}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">الفئة</label>
                    <select
                      className="form-select"
                      value={currentService.category}
                      onChange={(e) => setCurrentService({ ...currentService, category: e.target.value })}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">الحالة</label>
                    <select
                      className="form-select"
                      value={currentService.is_active}
                      onChange={(e) => setCurrentService({ ...currentService, is_active: e.target.value === 'true' })}
                    >
                      <option value="true">نشط</option>
                      <option value="false">غير نشط</option>
                    </select>
                  </div>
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

export default Services;
