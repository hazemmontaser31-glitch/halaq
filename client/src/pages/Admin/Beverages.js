import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaShoppingCart, FaPlus, FaEdit, FaTrash, FaBarcode, FaExclamationTriangle, FaCoffee } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const Beverages = () => {
  const [beverages, setBeverages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [currentBeverage, setCurrentBeverage] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: 0,
    min_stock_level: 5,
    barcode: '',
    category: 'المشروبات',
    is_active: true
  });

  useEffect(() => {
    fetchBeverages();
  }, [filterLowStock]);

  const fetchBeverages = async () => {
    setLoading(true);
    try {
      const params = filterLowStock ? '?low_stock=true' : '';
      const response = await api.get(`/products${params}`);
      // فلترة المشروبات فقط
      const beveragesOnly = response.data.data.filter(p => p.category === 'المشروبات');
      setBeverages(beveragesOnly);
    } catch (error) {
      toast.error('خطأ في جلب المشروبات');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentBeverage({
      id: null,
      name: '',
      description: '',
      price: '',
      cost_price: '',
      stock_quantity: 0,
      min_stock_level: 5,
      barcode: '',
      category: 'المشروبات',
      is_active: true
    });
    setShowModal(true);
  };

  const openEditModal = (beverage) => {
    setEditMode(true);
    setCurrentBeverage(beverage);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentBeverage.name || !currentBeverage.price) {
      toast.error('الاسم والسعر مطلوبان');
      return;
    }

    // التأكد من أن الفئة "المشروبات"
    const beverageData = { ...currentBeverage, category: 'المشروبات' };

    try {
      if (editMode) {
        await api.put(`/products/${currentBeverage.id}`, beverageData);
        toast.success('تم تحديث المشروب بنجاح');
      } else {
        await api.post('/products', beverageData);
        toast.success('تم إضافة المشروب بنجاح');
      }
      
      setShowModal(false);
      fetchBeverages();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في حفظ البيانات');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المشروب؟')) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      toast.success('تم حذف المشروب بنجاح');
      fetchBeverages();
    } catch (error) {
      toast.error('خطأ في حذف المشروب');
    }
  };

  const lowStockBeverages = beverages.filter(b => b.stock_quantity <= b.min_stock_level);

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaCoffee /> إدارة المشروبات
          </h1>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`btn ${filterLowStock ? 'btn-warning' : 'btn-secondary'}`}
              onClick={() => setFilterLowStock(!filterLowStock)}
            >
              <FaExclamationTriangle /> منخفضة ({lowStockBeverages.length})
            </button>
            <button className="btn btn-primary" onClick={openAddModal}>
              <FaPlus /> إضافة مشروب جديد
            </button>
          </div>
        </div>

        {/* بطاقات الإحصائيات */}
        <div className="stats-grid-3">
          <div className="stat-card stat-primary">
            <div className="stat-label">إجمالي المشروبات</div>
            <div className="stat-value">{beverages.length}</div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-label">متوفرة</div>
            <div className="stat-value">{beverages.filter(b => b.stock_quantity > b.min_stock_level).length}</div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-label">منخفضة</div>
            <div className="stat-value">{lowStockBeverages.length}</div>
          </div>
        </div>

        {/* جدول المشروبات */}
        <div className="card">
          {loading ? (
            <div className="flex-center p-3">
              <div className="spinner"></div>
            </div>
          ) : beverages.length === 0 ? (
            <p className="text-center text-gray p-3">
              {filterLowStock ? 'لا توجد مشروبات منخفضة' : 'لا توجد مشروبات'}
            </p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>اسم المشروب</th>
                    <th>الوصف</th>
                    <th>السعر</th>
                    <th>سعر التكلفة</th>
                    <th>المخزون</th>
                    <th>الباركود</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {beverages.map(beverage => (
                    <tr key={beverage.id}>
                      <td className="font-bold">{beverage.name}</td>
                      <td>{beverage.description || '-'}</td>
                      <td className="font-bold text-success">{beverage.price} ج.م</td>
                      <td>{beverage.cost_price} ج.م</td>
                      <td>
                        <span className={`badge ${
                          beverage.stock_quantity <= 0 
                            ? 'badge-danger' 
                            : beverage.stock_quantity <= beverage.min_stock_level 
                            ? 'badge-warning' 
                            : 'badge-success'
                        }`}>
                          {beverage.stock_quantity}
                        </span>
                        {beverage.stock_quantity <= beverage.min_stock_level && beverage.stock_quantity > 0 && (
                          <span className="text-warning" style={{ marginRight: '8px' }}>
                            <FaExclamationTriangle />
                          </span>
                        )}
                      </td>
                      <td>
                        {beverage.barcode ? (
                          <span>
                            <FaBarcode className="text-primary" /> {beverage.barcode}
                          </span>
                        ) : '-'}
                      </td>
                      <td>
                        {beverage.is_active ? (
                          <span className="badge badge-success">نشط</span>
                        ) : (
                          <span className="badge badge-danger">غير نشط</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditModal(beverage)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(beverage.id)}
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
                {editMode ? 'تعديل مشروب' : 'إضافة مشروب جديد'}
              </h3>
              <button className="btn btn-sm" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">اسم المشروب *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="مثال: شاي، قهوة، عصير برتقال..."
                    value={currentBeverage.name}
                    onChange={(e) => setCurrentBeverage({ ...currentBeverage, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">الوصف</label>
                  <textarea
                    className="form-textarea"
                    placeholder="وصف المشروب..."
                    value={currentBeverage.description}
                    onChange={(e) => setCurrentBeverage({ ...currentBeverage, description: e.target.value })}
                    rows="2"
                  />
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">سعر البيع (ج.م) *</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentBeverage.price}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, price: e.target.value })}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">سعر التكلفة (ج.م)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentBeverage.cost_price}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, cost_price: e.target.value })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">الكمية في المخزون</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentBeverage.stock_quantity}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, stock_quantity: e.target.value })}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">الحد الأدنى</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentBeverage.min_stock_level}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, min_stock_level: e.target.value })}
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">الباركود</label>
                    <input
                      type="text"
                      className="form-input"
                      value={currentBeverage.barcode}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, barcode: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">الحالة</label>
                    <select
                      className="form-select"
                      value={currentBeverage.is_active}
                      onChange={(e) => setCurrentBeverage({ ...currentBeverage, is_active: e.target.value === 'true' })}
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

export default Beverages;
