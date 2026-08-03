import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { 
  FaSearch, FaPlus, FaTrash, FaPrint, FaUser, 
  FaShoppingCart, FaCut, FaTag, FaGift 
} from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './CashierPOS.css';

const CashierPOS = () => {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customer, setCustomer] = useState(null);
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [discount, setDiscount] = useState({ amount: 0, type: 'fixed' });
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [activeTab, setActiveTab] = useState('services'); // services, products, or beverages

  useEffect(() => {
    fetchServices();
    fetchProducts();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services?is_active=true');
      setServices(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب الخدمات');
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products?is_active=true');
      setProducts(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب المنتجات');
    }
  };

  const searchCustomer = async () => {
    if (!customerPhone.trim()) {
      toast.error('أدخل رقم الهاتف');
      return;
    }

    setSearchingCustomer(true);
    try {
      const response = await api.get(`/customers/phone/${customerPhone}`);
      setCustomer(response.data.data);
      toast.success(`تم العثور على العميل: ${response.data.data.name}`);
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('العميل غير موجود');
        setShowNewCustomerModal(true);
        setNewCustomer({ ...newCustomer, phone: customerPhone });
      } else {
        toast.error('خطأ في البحث عن العميل');
      }
    } finally {
      setSearchingCustomer(false);
    }
  };

  const createNewCustomer = async () => {
    if (!newCustomer.name || !newCustomer.phone) {
      toast.error('الاسم والهاتف مطلوبان');
      return;
    }

    try {
      const response = await api.post('/customers', newCustomer);
      setCustomer(response.data.data);
      setCustomerPhone(response.data.data.phone);
      setShowNewCustomerModal(false);
      setNewCustomer({ name: '', phone: '', email: '' });
      toast.success('تم إضافة العميل بنجاح');
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في إضافة العميل');
    }
  };

  const addService = (service) => {
    const exists = selectedServices.find(s => s.service_id === service.id);
    if (exists) {
      setSelectedServices(selectedServices.map(s => 
        s.service_id === service.id 
          ? { ...s, quantity: s.quantity + 1 }
          : s
      ));
    } else {
      setSelectedServices([...selectedServices, {
        service_id: service.id,
        service_name: service.name,
        quantity: 1,
        unit_price: service.price,
        barber_name: ''
      }]);
    }
    toast.success(`تم إضافة ${service.name}`);
  };

  const addProduct = (product) => {
    if (product.stock_quantity <= 0) {
      toast.error('المنتج غير متوفر في المخزون');
      return;
    }

    const exists = selectedProducts.find(p => p.product_id === product.id);
    if (exists) {
      if (exists.quantity >= product.stock_quantity) {
        toast.error('الكمية المتاحة في المخزون غير كافية');
        return;
      }
      setSelectedProducts(selectedProducts.map(p => 
        p.product_id === product.id 
          ? { ...p, quantity: p.quantity + 1 }
          : p
      ));
    } else {
      setSelectedProducts([...selectedProducts, {
        product_id: product.id,
        product_name: product.name,
        quantity: 1,
        unit_price: product.price
      }]);
    }
    toast.success(`تم إضافة ${product.name}`);
  };

  const removeService = (serviceId) => {
    setSelectedServices(selectedServices.filter(s => s.service_id !== serviceId));
  };

  const removeProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.product_id !== productId));
  };

  const updateServiceQuantity = (serviceId, quantity) => {
    if (quantity < 1) {
      removeService(serviceId);
      return;
    }
    setSelectedServices(selectedServices.map(s => 
      s.service_id === serviceId ? { ...s, quantity } : s
    ));
  };

  const updateProductQuantity = (productId, quantity) => {
    const product = products.find(p => p.id === productId);
    if (quantity > product.stock_quantity) {
      toast.error('الكمية أكبر من المتوفر في المخزون');
      return;
    }
    if (quantity < 1) {
      removeProduct(productId);
      return;
    }
    setSelectedProducts(selectedProducts.map(p => 
      p.product_id === productId ? { ...p, quantity } : p
    ));
  };

  const calculateSubtotal = () => {
    const servicesTotal = selectedServices.reduce((sum, s) => 
      sum + (s.unit_price * s.quantity), 0
    );
    const productsTotal = selectedProducts.reduce((sum, p) => 
      sum + (p.unit_price * p.quantity), 0
    );
    return servicesTotal + productsTotal;
  };

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    if (discount.type === 'percentage') {
      return (subtotal * discount.amount) / 100;
    }
    return discount.amount;
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount();
  };

  const getLoyaltyPointsToEarn = () => {
    return Math.floor(calculateTotal() / 10);
  };

  const createInvoice = async () => {
    if (selectedServices.length === 0 && selectedProducts.length === 0) {
      toast.error('يجب إضافة خدمة أو منتج واحد على الأقل');
      return;
    }

    setLoading(true);
    try {
      const invoiceData = {
        customer_id: customer?.id || null,
        services: selectedServices,
        products: selectedProducts,
        discount_amount: calculateDiscount(),
        discount_type: discount.amount > 0 ? discount.type : null,
        discount_value: discount.amount > 0 ? discount.amount : null,
        payment_method: paymentMethod,
        notes: notes,
        loyalty_points_used: 0
      };

      const response = await api.post('/invoices', invoiceData);
      
      toast.success('تم إنشاء الفاتورة بنجاح');
      
      // طباعة الفاتورة
      printInvoice(response.data.data);
      
      // إعادة تعيين النموذج
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خطأ في إنشاء الفاتورة');
    } finally {
      setLoading(false);
    }
  };

  const printInvoice = (invoice) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(generateInvoiceHTML(invoice));
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const generateInvoiceHTML = (invoice) => {
    const date = new Date(invoice.created_at).toLocaleString('ar-EG');
    
    return `
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
        <meta charset="utf-8">
        <title>فاتورة ${invoice.invoice_number}</title>
        <style>
          @media print {
            @page { 
              size: 80mm auto;
              margin: 0;
            }
            body { 
              margin: 0;
              padding: 5mm;
            }
          }
          body {
            font-family: 'Courier New', monospace;
            width: 72mm;
            margin: 0 auto;
            padding: 5mm;
            font-size: 11px;
          }
          .header {
            text-align: center;
            border-bottom: 2px dashed #000;
            padding-bottom: 10px;
            margin-bottom: 10px;
          }
          .shop-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .invoice-info {
            margin: 10px 0;
            font-size: 10px;
          }
          .items {
            margin: 10px 0;
          }
          .item {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            padding: 3px 0;
          }
          .item-details {
            flex: 1;
          }
          .totals {
            border-top: 2px dashed #000;
            padding-top: 10px;
            margin-top: 10px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            border-top: 2px dashed #000;
            padding-top: 10px;
            margin-top: 15px;
            font-size: 10px;
          }
          .thank-you {
            font-weight: bold;
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="shop-name">💈 الحلاق 💈</div>
        </div>
        
        <div class="invoice-info">
          <div>فاتورة رقم: ${invoice.invoice_number}</div>
          <div>التاريخ: ${date}</div>
          <div>الكاشير: ${user.full_name}</div>
          ${invoice.customer_name ? `<div>العميل: ${invoice.customer_name}</div>` : ''}
          ${invoice.customer_phone ? `<div>الهاتف: ${invoice.customer_phone}</div>` : ''}
        </div>
        
        <div class="items">
          ${invoice.services.map(s => `
            <div class="item">
              <div class="item-details">
                <div>${s.service_name}</div>
                <div style="font-size: 9px;">${s.quantity} × ${s.unit_price} ج.م</div>
              </div>
              <div>${s.total_price} ج.م</div>
            </div>
          `).join('')}
          
          ${invoice.products.map(p => `
            <div class="item">
              <div class="item-details">
                <div>${p.product_name}</div>
                <div style="font-size: 9px;">${p.quantity} × ${p.unit_price} ج.م</div>
              </div>
              <div>${p.total_price} ج.م</div>
            </div>
          `).join('')}
        </div>
        
        <div class="totals">
          <div class="total-row">
            <span>المجموع الفرعي:</span>
            <span>${invoice.subtotal} ج.م</span>
          </div>
          ${invoice.discount_amount > 0 ? `
            <div class="total-row" style="color: red;">
              <span>الخصم:</span>
              <span>-${invoice.discount_amount} ج.م</span>
            </div>
          ` : ''}
          <div class="total-row" style="font-size: 14px;">
            <span>الإجمالي:</span>
            <span>${invoice.total_amount} ج.م</span>
          </div>
          <div class="total-row" style="font-size: 11px;">
            <span>طريقة الدفع:</span>
            <span>${invoice.payment_method === 'cash' ? 'نقدي' : invoice.payment_method === 'card' ? 'بطاقة' : 'محفظة إلكترونية'}</span>
          </div>
          ${invoice.loyalty_points_earned > 0 ? `
            <div style="background: #f0f0f0; padding: 5px; margin-top: 10px; text-align: center;">
              <div>🎁 نقاط الولاء المكتسبة: ${invoice.loyalty_points_earned}</div>
              ${invoice.customer_loyalty_points ? `<div>رصيدك الحالي: ${invoice.customer_loyalty_points} نقطة</div>` : ''}
            </div>
          ` : ''}
        </div>
        
        <div class="footer">
          <div class="thank-you">شكراً لزيارتكم 🌟</div>
          <div>نتمنى رؤيتكم مجدداً</div>
        </div>
      </body>
      </html>
    `;
  };

  const resetForm = () => {
    setSelectedServices([]);
    setSelectedProducts([]);
    setCustomerPhone('');
    setCustomer(null);
    setDiscount({ amount: 0, type: 'fixed' });
    setPaymentMethod('cash');
    setNotes('');
  };

  return (
    <div className="cashier-page">
      <Navbar />
      
      <div className="cashier-container">
        <div className="cashier-content">
          {/* قسم اختيار الخدمات والمنتجات */}
          <div className="selection-section">
            <div className="card">
              {/* Tabs للتبديل بين الخدمات والمنتجات والمشروبات */}
              <div className="tabs-container">
                <button 
                  className={`tab-button ${activeTab === 'services' ? 'active' : ''}`}
                  onClick={() => setActiveTab('services')}
                >
                  <FaCut /> الخدمات
                </button>
                <button 
                  className={`tab-button ${activeTab === 'products' ? 'active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  <FaShoppingCart /> المنتجات
                </button>
                <button 
                  className={`tab-button ${activeTab === 'beverages' ? 'active' : ''}`}
                  onClick={() => setActiveTab('beverages')}
                >
                  <FaShoppingCart /> المشروبات
                </button>
              </div>

              {/* عرض الخدمات */}
              {activeTab === 'services' && (
                <div className="services-grid">
                  {services.map(service => (
                    <button
                      key={service.id}
                      className="service-card"
                      onClick={() => addService(service)}
                    >
                      <div className="service-name">{service.name}</div>
                      <div className="service-price">{service.price} ج.م</div>
                    </button>
                  ))}
                </div>
              )}

              {/* عرض المنتجات (غير المشروبات) */}
              {activeTab === 'products' && (
                <div className="products-grid">
                  {products.filter(p => p.category !== 'المشروبات').map(product => (
                    <button
                      key={product.id}
                      className={`product-card ${product.stock_quantity <= 0 ? 'out-of-stock' : ''}`}
                      onClick={() => addProduct(product)}
                      disabled={product.stock_quantity <= 0}
                    >
                      <div className="product-name">{product.name}</div>
                      <div className="product-price">{product.price} ج.م</div>
                      <div className="product-stock">
                        {product.stock_quantity > 0 
                          ? `متوفر: ${product.stock_quantity}` 
                          : 'غير متوفر'}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* عرض المشروبات */}
              {activeTab === 'beverages' && (
                <div className="products-grid">
                  {products.filter(p => p.category === 'المشروبات').map(product => (
                    <button
                      key={product.id}
                      className={`product-card ${product.stock_quantity <= 0 ? 'out-of-stock' : ''}`}
                      onClick={() => addProduct(product)}
                      disabled={product.stock_quantity <= 0}
                    >
                      <div className="product-name">{product.name}</div>
                      <div className="product-price">{product.price} ج.م</div>
                      <div className="product-stock">
                        {product.stock_quantity > 0 
                          ? `متوفر: ${product.stock_quantity}` 
                          : 'غير متوفر'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* قسم الفاتورة */}
          <div className="invoice-section">
            <div className="card">
              <h2 className="section-title">
                🧾 الفاتورة
              </h2>

              {/* بحث عن عميل */}
              <div className="customer-search">
                <div className="form-group">
                  <label className="form-label">
                    <FaUser /> رقم هاتف العميل (اختياري)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="form-input"
                      placeholder="01xxxxxxxxx"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && searchCustomer()}
                    />
                    <button 
                      className="btn btn-primary"
                      onClick={searchCustomer}
                      disabled={searchingCustomer}
                    >
                      <FaSearch />
                    </button>
                  </div>
                </div>

                {customer && (
                  <div className="customer-info">
                    <div><strong>الاسم:</strong> {customer.name}</div>
                    <div><strong>إجمالي الزيارات:</strong> {customer.total_visits}</div>
                  </div>
                )}
              </div>

              {/* العناصر المختارة */}
              <div className="selected-items">
                <h3 className="items-title">العناصر المختارة</h3>
                
                {selectedServices.length === 0 && selectedProducts.length === 0 ? (
                  <p className="text-gray text-center">لم يتم اختيار أي عناصر</p>
                ) : (
                  <>
                    {selectedServices.map(service => (
                      <div key={service.service_id} className="invoice-item">
                        <div className="item-details">
                          <div className="item-name">{service.service_name}</div>
                          <div className="item-controls">
                            <button
                              className="btn btn-sm"
                              onClick={() => updateServiceQuantity(service.service_id, service.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{service.quantity}</span>
                            <button
                              className="btn btn-sm"
                              onClick={() => updateServiceQuantity(service.service_id, service.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="item-price">
                          {service.unit_price * service.quantity} ج.م
                        </div>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => removeService(service.service_id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ))}

                    {selectedProducts.map(product => (
                      <div key={product.product_id} className="invoice-item">
                        <div className="item-details">
                          <div className="item-name">{product.product_name}</div>
                          <div className="item-controls">
                            <button
                              className="btn btn-sm"
                              onClick={() => updateProductQuantity(product.product_id, product.quantity - 1)}
                            >
                              -
                            </button>
                            <span>{product.quantity}</span>
                            <button
                              className="btn btn-sm"
                              onClick={() => updateProductQuantity(product.product_id, product.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="item-price">
                          {product.unit_price * product.quantity} ج.م
                        </div>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => removeProduct(product.product_id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* الخصم */}
              <div className="discount-section">
                <h3 className="items-title">
                  <FaTag /> الخصم
                </h3>
                <div className="grid grid-2 gap-2">
                  <div className="form-group">
                    <label className="form-label">النوع</label>
                    <select
                      className="form-select"
                      value={discount.type}
                      onChange={(e) => setDiscount({ ...discount, type: e.target.value })}
                    >
                      <option value="fixed">قيمة ثابتة</option>
                      <option value="percentage">نسبة مئوية</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">القيمة</label>
                    <input
                      type="number"
                      className="form-input"
                      value={discount.amount}
                      onChange={(e) => setDiscount({ ...discount, amount: parseFloat(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              {/* طريقة الدفع */}
              <div className="form-group">
                <label className="form-label">طريقة الدفع</label>
                <select
                  className="form-select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="cash">نقدي</option>
                  <option value="card">بطاقة</option>
                  <option value="mobile">محفظة إلكترونية</option>
                </select>
              </div>

              {/* ملاحظات */}
              <div className="form-group">
                <label className="form-label">ملاحظات</label>
                <textarea
                  className="form-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات إضافية..."
                  rows="2"
                />
              </div>

              {/* الإجمالي */}
              <div className="totals-section">
                <div className="total-row">
                  <span>المجموع الفرعي:</span>
                  <span>{calculateSubtotal().toFixed(2)} ج.م</span>
                </div>
                {calculateDiscount() > 0 && (
                  <div className="total-row text-danger">
                    <span>الخصم:</span>
                    <span>-{calculateDiscount().toFixed(2)} ج.م</span>
                  </div>
                )}
                <div className="total-row total-final">
                  <span>الإجمالي:</span>
                  <span>{calculateTotal().toFixed(2)} ج.م</span>
                </div>
              </div>

              {/* أزرار الإجراءات */}
              <div className="action-buttons">
                <button
                  className="btn btn-success btn-lg"
                  onClick={createInvoice}
                  disabled={loading || (selectedServices.length === 0 && selectedProducts.length === 0)}
                >
                  <FaPrint /> إنشاء وطباعة الفاتورة
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={resetForm}
                  disabled={loading}
                >
                  مسح الكل
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal إضافة عميل جديد */}
      {showNewCustomerModal && (
        <div className="modal-overlay" onClick={() => setShowNewCustomerModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">إضافة عميل جديد</h3>
              <button 
                className="btn btn-sm"
                onClick={() => setShowNewCustomerModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">الاسم *</label>
                <input
                  type="text"
                  className="form-input"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  placeholder="اسم العميل"
                />
              </div>
              <div className="form-group">
                <label className="form-label">رقم الهاتف *</label>
                <input
                  type="text"
                  className="form-input"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  placeholder="01xxxxxxxxx"
                />
              </div>
              <div className="form-group">
                <label className="form-label">البريد الإلكتروني (اختياري)</label>
                <input
                  type="email"
                  className="form-input"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={createNewCustomer}>
                <FaPlus /> إضافة
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowNewCustomerModal(false)}
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default CashierPOS;
