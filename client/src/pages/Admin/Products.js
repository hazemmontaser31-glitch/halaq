import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaShoppingCart, FaPlus, FaEdit, FaTrash, FaBarcode, FaExclamationTriangle } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [currentProduct, setCurrentProduct] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: 0,
    min_stock_level: 5,
    barcode: '',
    category: 'شامبو',
    is_active: true
  });

  const categories = ['شامبو', 'تصفيف', 'حلاقة', 'عناية', 'صبغة', 'المشروبات'];

  useEffect(() => {
    fetchProducts();
  }, [filterLowStock]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = filterLowStock ? '?low_stock=true' : '';
      const response = await api.get(`/products${params}`);
      setProducts(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب المنتجات');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentProduct({
      id: null,
      name: '',
      description: '',
      price: '',
      cost_price: '',
      stock_quantity: 0,
      min_stock_level: 5,
      barcode: '',
      category: 'شامبو',
      is_active: true
    });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditMode(true);
    setCurrentProduct(product);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentProduct.name || !currentProduct.price) {
      toast.error('الاسم والسعر مطلوبان');
      return;
    }

    try {
      if (editMode) {
        await api.put(`/products/${currentProduct.id}`, currentProduct);
        toast.success('تم تحديث المنتج بنجاح');
      } else {
        await api.post('/products', currentProduct);
        toast.success('تم إضافة المنتج بنجاح');
      }
      
      setShowModal(false);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في حفظ البيانات');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      return;
    }

    try {
      await api.delete(`/products/${id}`);
      toast.success('تم حذف المنتج بنجاح');
      fetchProducts();
    } catch (error) {
      toast.error('خطأ في حذف المنتج');
    }
  };

  const lowStockProducts = products.filter(p => p.stock_quantity <= p.min_stock_level);

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaShoppingCart /> إدارة المنتجات
          </h1>
          <button className="btn btn-primary" onClick={openAddModal}>
            <FaPlus /> إضافة منتج جديد
          </button>
        </div>

        {/* تنبيه المنتجات المنخفضة */}
        {!filterLowStock && lowStockProducts.length > 0 && (
          <div className="alert alert-warning">
            <FaExclamationTriangle /> يوجد {lowStockProducts.length} منتج يحتاج إعادة تعبئة
            <button 
              className="btn btn-sm btn-warning"
              onClick={() => setFilterLowStock(true)}
              style={{ marginRight: '12px' }}
            >
              عرض المنتجات المنخفضة
            </button>
          </div>
        )}

        {/* الفلتر */}
        <div className="card mb-3">
          <div className="flex-between">
            <div>
              <label className="flex" style={{ alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={filterLowStock}
                  onChange={(e) => setFilterLowStock(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>عرض المنتجات المنخفضة في المخزون فقط</span>
              </label>
            </div>
          </div>
        </div>

        {/* جدول المنتجات */}
        <div className="card">
          {loading ? (
            <div className="flex-center p-3">
              <div className="spinner"></div>
            </div>
          ) : products.length === 0 ? (
            <p className="text-center text-gray p-3">لا توجد منتجات</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>الفئة</th>
                    <th>الباركود</th>
                    <th>سعر البيع</th>
                    <th>سعر التكلفة</th>
                    <th>المخزون</th>
                    <th>الحد الأدنى</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} className={product.stock_quantity <= product.min_stock_level ? 'low-stock-row' : ''}>
                      <td>
                        <div className="font-bold">{product.name}</div>
                        {product.description && (
                          <div className="text-sm text-gray">{product.description}</div>
                        )}
                      </td>
                      <td>{product.category}</td>
                      <td>
                        {product.barcode ? (
                          <span>
                            <FaBarcode /> {product.barcode}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="font-bold text-success">{product.price} ج.م</td>
                      <td>{product.cost_price || '-'} ج.م</td>
                      <td>
                        <span className={product.stock_quantity <= product.min_stock_level ? 'text-danger font-bold' : 'font-bold'}>
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td>{product.min_stock_level}</td>
                      <td>
                        {product.is_active ? (
                          <span className="badge badge-success">نشط</span>
                        ) : (
                          <span className="badge badge-danger">غير نشط</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => openEditModal(product)}
                          >
                            <FaEdit />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(product.id)}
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
                {editMode ? 'تعديل منتج' : 'إضافة منتج جديد'}
              </h3>
              <button className="btn btn-sm" onClick={() => setShowModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">اسم المنتج *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={currentProduct.name}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">الوصف</label>
                  <textarea
                    className="form-textarea"
                    value={currentProduct.description}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                    rows="2"
                  />
                </div>

                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">سعر البيع (ج.م) *</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentProduct.price}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, price: e.target.value })}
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
                      value={currentProduct.cost_price}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, cost_price: e.target.value })}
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
                      value={currentProduct.stock_quantity}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, stock_quantity: e.target.value })}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">الحد الأدنى للمخزون</label>
                    <input
                      type="number"
                      className="form-input"
                      value={currentProduct.min_stock_level}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, min_stock_level: e.target.value })}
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
                      value={currentProduct.barcode}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, barcode: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">الفئة</label>
                    <select
                      className="form-select"
                      value={currentProduct.category}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, category: e.target.value })}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">الحالة</label>
                  <select
                    className="form-select"
                    value={currentProduct.is_active}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, is_active: e.target.value === 'true' })}
                  >
                    <option value="true">نشط</option>
                    <option value="false">غير نشط</option>
                  </select>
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

export default Products;
