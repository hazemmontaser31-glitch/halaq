import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaFileInvoice, FaSearch, FaEye, FaPrint, FaBan } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    status: ''
  });
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      if (filters.status) params.append('status', filters.status);
      
      const response = await api.get(`/invoices?${params.toString()}`);
      setInvoices(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب الفواتير');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInvoices();
  };

  const viewInvoiceDetails = async (invoiceId) => {
    try {
      const response = await api.get(`/invoices/${invoiceId}`);
      setSelectedInvoice(response.data.data);
      setShowDetailsModal(true);
    } catch (error) {
      toast.error('خطأ في جلب تفاصيل الفاتورة');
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
            @page { size: 80mm auto; margin: 0; }
            body { margin: 0; padding: 5mm; }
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
          .invoice-info { margin: 10px 0; font-size: 10px; }
          .items { margin: 10px 0; }
          .item {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            padding: 3px 0;
          }
          .item-details { flex: 1; }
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
        </style>
      </head>
      <body>
        <div class="header">
          <div class="shop-name">💈 الحلاق 💈</div>
          <div>محل حلاقة رجالي</div>
          <div>شارع الجلاء - القاهرة</div>
          <div>📞 01234567890</div>
        </div>
        
        <div class="invoice-info">
          <div>فاتورة رقم: ${invoice.invoice_number}</div>
          <div>التاريخ: ${date}</div>
          <div>الكاشير: ${invoice.cashier_name}</div>
          ${invoice.customer_name ? `<div>العميل: ${invoice.customer_name}</div>` : ''}
        </div>
        
        <div class="items">
          ${invoice.services?.map(s => `
            <div class="item">
              <div class="item-details">
                <div>${s.service_name}</div>
                <div style="font-size: 9px;">${s.quantity} × ${s.unit_price} ج.م</div>
              </div>
              <div>${s.total_price} ج.م</div>
            </div>
          `).join('') || ''}
          
          ${invoice.products?.map(p => `
            <div class="item">
              <div class="item-details">
                <div>${p.product_name}</div>
                <div style="font-size: 9px;">${p.quantity} × ${p.unit_price} ج.م</div>
              </div>
              <div>${p.total_price} ج.م</div>
            </div>
          `).join('') || ''}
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
        </div>
        
        <div class="footer">
          <div style="font-weight: bold; margin: 10px 0;">شكراً لزيارتكم 🌟</div>
          <div>نتمنى رؤيتكم مجدداً</div>
          <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #ccc;">
            تم التصميم بواسطة<br>
            Instagram: @zo__tech
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const cancelInvoice = async (invoiceId) => {
    if (!window.confirm('هل أنت متأكد من إلغاء هذه الفاتورة؟')) {
      return;
    }

    const reason = prompt('سبب الإلغاء:');
    if (!reason) return;

    try {
      await api.post(`/invoices/${invoiceId}/cancel`, { reason });
      toast.success('تم إلغاء الفاتورة بنجاح');
      fetchInvoices();
      setShowDetailsModal(false);
    } catch (error) {
      toast.error('خطأ في إلغاء الفاتورة');
    }
  };

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaFileInvoice /> جميع الفواتير
          </h1>
        </div>

        {/* Filters */}
        <div className="card mb-3">
          <form onSubmit={handleSearch}>
            <div className="filters-grid">
              <div className="form-group">
                <label className="form-label">من تاريخ</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.start_date}
                  onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">إلى تاريخ</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.end_date}
                  onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">الحالة</label>
                <select
                  className="form-select"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">الكل</option>
                  <option value="completed">مكتملة</option>
                  <option value="cancelled">ملغاة</option>
                </select>
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <FaSearch /> بحث
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* جدول الفواتير */}
        <div className="card">
          {loading ? (
            <div className="flex-center p-3">
              <div className="spinner"></div>
            </div>
          ) : invoices.length === 0 ? (
            <p className="text-center text-gray p-3">لا توجد فواتير</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>رقم الفاتورة</th>
                    <th>العميل</th>
                    <th>الكاشير</th>
                    <th>المبلغ</th>
                    <th>طريقة الدفع</th>
                    <th>الحالة</th>
                    <th>التاريخ</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(invoice => (
                    <tr key={invoice.id}>
                      <td className="font-bold">{invoice.invoice_number}</td>
                      <td>{invoice.customer_name || 'زبون عادي'}</td>
                      <td>{invoice.cashier_name}</td>
                      <td className="font-bold text-success">
                        {parseFloat(invoice.total_amount).toFixed(2)} ج.م
                      </td>
                      <td>
                        <span className="badge badge-info">
                          {invoice.payment_method === 'cash' ? 'نقدي' : 
                           invoice.payment_method === 'card' ? 'بطاقة' : 'محفظة'}
                        </span>
                      </td>
                      <td>
                        {invoice.status === 'completed' ? (
                          <span className="badge badge-success">مكتملة</span>
                        ) : invoice.status === 'cancelled' ? (
                          <span className="badge badge-danger">ملغاة</span>
                        ) : (
                          <span className="badge badge-warning">{invoice.status}</span>
                        )}
                      </td>
                      <td>{new Date(invoice.created_at).toLocaleString('ar-EG', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => viewInvoiceDetails(invoice.id)}
                            title="عرض التفاصيل"
                          >
                            <FaEye />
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

      {/* Modal تفاصيل الفاتورة */}
      {showDetailsModal && selectedInvoice && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">تفاصيل الفاتورة {selectedInvoice.invoice_number}</h3>
              <button className="btn btn-sm" onClick={() => setShowDetailsModal(false)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="invoice-details">
                <div className="details-section">
                  <h4>معلومات عامة</h4>
                  <div className="details-grid">
                    <div><strong>رقم الفاتورة:</strong> {selectedInvoice.invoice_number}</div>
                    <div><strong>التاريخ:</strong> {new Date(selectedInvoice.created_at).toLocaleString('ar-EG')}</div>
                    <div><strong>الكاشير:</strong> {selectedInvoice.cashier_name}</div>
                    <div><strong>العميل:</strong> {selectedInvoice.customer_name || 'زبون عادي'}</div>
                    <div><strong>طريقة الدفع:</strong> {
                      selectedInvoice.payment_method === 'cash' ? 'نقدي' : 
                      selectedInvoice.payment_method === 'card' ? 'بطاقة' : 'محفظة إلكترونية'
                    }</div>
                    <div>
                      <strong>الحالة:</strong> {
                        selectedInvoice.status === 'completed' ? 
                          <span className="badge badge-success">مكتملة</span> : 
                          <span className="badge badge-danger">ملغاة</span>
                      }
                    </div>
                  </div>
                </div>

                {selectedInvoice.services?.length > 0 && (
                  <div className="details-section">
                    <h4>الخدمات</h4>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>الخدمة</th>
                          <th>الكمية</th>
                          <th>السعر</th>
                          <th>الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.services.map((service, idx) => (
                          <tr key={idx}>
                            <td>{service.service_name}</td>
                            <td>{service.quantity}</td>
                            <td>{service.unit_price} ج.م</td>
                            <td className="font-bold">{service.total_price} ج.م</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {selectedInvoice.products?.length > 0 && (
                  <div className="details-section">
                    <h4>المنتجات</h4>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>المنتج</th>
                          <th>الكمية</th>
                          <th>السعر</th>
                          <th>الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.products.map((product, idx) => (
                          <tr key={idx}>
                            <td>{product.product_name}</td>
                            <td>{product.quantity}</td>
                            <td>{product.unit_price} ج.م</td>
                            <td className="font-bold">{product.total_price} ج.م</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="details-section">
                  <h4>الإجمالي</h4>
                  <div className="totals-summary">
                    <div className="total-row">
                      <span>المجموع الفرعي:</span>
                      <span>{selectedInvoice.subtotal} ج.م</span>
                    </div>
                    {selectedInvoice.discount_amount > 0 && (
                      <div className="total-row text-danger">
                        <span>الخصم:</span>
                        <span>-{selectedInvoice.discount_amount} ج.م</span>
                      </div>
                    )}
                    <div className="total-row total-final">
                      <span>الإجمالي النهائي:</span>
                      <span>{selectedInvoice.total_amount} ج.م</span>
                    </div>
                  </div>
                </div>

                {selectedInvoice.notes && (
                  <div className="details-section">
                    <h4>ملاحظات</h4>
                    <p>{selectedInvoice.notes}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => printInvoice(selectedInvoice)}
              >
                <FaPrint /> طباعة
              </button>
              {selectedInvoice.status === 'completed' && (
                <button 
                  className="btn btn-danger"
                  onClick={() => cancelInvoice(selectedInvoice.id)}
                >
                  <FaBan /> إلغاء الفاتورة
                </button>
              )}
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDetailsModal(false)}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Invoices;
