import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaCalendarAlt, FaSearch, FaFileExport, FaChartBar, FaShoppingCart, FaCut, FaCoffee } from 'react-icons/fa';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const ProductsProfit = () => {
  const [profitData, setProfitData] = useState({
    services: [],
    products: [],
    beverages: []
  });
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchProfitReport();
  }, []);

  const fetchProfitReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(dateRange);
      
      // جلب بيانات المنتجات والمشروبات
      const productsResponse = await api.get(`/reports/products-profit?${params.toString()}`);
      const allProducts = productsResponse.data.data || [];
      
      // فصل المنتجات عن المشروبات
      const products = allProducts.filter(p => p.category !== 'المشروبات' && p.quantity_sold > 0);
      const beverages = allProducts.filter(p => p.category === 'المشروبات' && p.quantity_sold > 0);
      
      // جلب بيانات الخدمات من الفواتير
      let services = [];
      try {
        // محاولة جلب الفواتير
        const invoicesResponse = await api.get(`/invoices`);
        const allInvoices = invoicesResponse.data.data || [];
        
        // فلترة الفواتير حسب التاريخ
        const filteredInvoices = allInvoices.filter(inv => {
          const invDate = new Date(inv.created_at);
          const startDate = new Date(dateRange.start_date);
          const endDate = new Date(dateRange.end_date);
          endDate.setHours(23, 59, 59, 999);
          return invDate >= startDate && invDate <= endDate;
        });
        
        // حساب مجموع الخدمات لكل نوع
        const servicesMap = {};
        
        for (const invoice of filteredInvoices) {
          if (invoice.services && Array.isArray(invoice.services)) {
            for (const service of invoice.services) {
              if (!servicesMap[service.service_name]) {
                servicesMap[service.service_name] = {
                  name: service.service_name,
                  count: 0,
                  revenue: 0
                };
              }
              servicesMap[service.service_name].count += parseInt(service.quantity) || 0;
              servicesMap[service.service_name].revenue += parseFloat(service.total_price) || 0;
            }
          }
        }
        
        services = Object.values(servicesMap);
      } catch (err) {
        console.error('Error fetching invoices:', err);
      }
      
      console.log('Profit Data:', { services, products, beverages });
      
      setProfitData({
        services,
        products,
        beverages
      });
    } catch (error) {
      toast.error('خطأ في جلب تقرير الأرباح');
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProfitReport();
  };

  const exportToCSV = () => {
    const headers = ['النوع', 'الاسم', 'الكمية/العدد', 'الإيرادات', 'التكلفة', 'الربح'];
    const rows = [];
    
    // الخدمات
    profitData.services.forEach(item => {
      rows.push([
        'خدمة',
        item.name,
        item.count,
        item.revenue.toFixed(2),
        '0.00',
        item.revenue.toFixed(2)
      ]);
    });
    
    // المنتجات
    profitData.products.forEach(item => {
      rows.push([
        'منتج',
        item.name,
        item.quantity_sold || 0,
        parseFloat(item.revenue || 0).toFixed(2),
        parseFloat(item.total_cost || 0).toFixed(2),
        parseFloat(item.profit || 0).toFixed(2)
      ]);
    });
    
    // المشروبات
    profitData.beverages.forEach(item => {
      rows.push([
        'مشروب',
        item.name,
        item.quantity_sold || 0,
        parseFloat(item.revenue || 0).toFixed(2),
        parseFloat(item.total_cost || 0).toFixed(2),
        parseFloat(item.profit || 0).toFixed(2)
      ]);
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_الأرباح_${dateRange.start_date}_${dateRange.end_date}.csv`;
    link.click();
    
    toast.success('تم تصدير التقرير بنجاح');
  };

  // حساب الإجماليات
  const servicesTotal = profitData.services.reduce((acc, item) => ({
    count: acc.count + (item.count || 0),
    revenue: acc.revenue + (item.revenue || 0)
  }), { count: 0, revenue: 0 });

  const productsTotal = profitData.products.reduce((acc, item) => ({
    quantity: acc.quantity + (parseInt(item.quantity_sold) || 0),
    revenue: acc.revenue + (parseFloat(item.revenue) || 0),
    cost: acc.cost + (parseFloat(item.total_cost) || 0),
    profit: acc.profit + (parseFloat(item.profit) || 0)
  }), { quantity: 0, revenue: 0, cost: 0, profit: 0 });

  const beveragesTotal = profitData.beverages.reduce((acc, item) => ({
    quantity: acc.quantity + (parseInt(item.quantity_sold) || 0),
    revenue: acc.revenue + (parseFloat(item.revenue) || 0),
    cost: acc.cost + (parseFloat(item.total_cost) || 0),
    profit: acc.profit + (parseFloat(item.profit) || 0)
  }), { quantity: 0, revenue: 0, cost: 0, profit: 0 });

  const grandTotal = {
    revenue: servicesTotal.revenue + productsTotal.revenue + beveragesTotal.revenue,
    cost: productsTotal.cost + beveragesTotal.cost,
    profit: servicesTotal.revenue + productsTotal.profit + beveragesTotal.profit
  };

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaChartBar /> تقرير الأرباح
          </h1>
          {(profitData.services.length > 0 || profitData.products.length > 0 || profitData.beverages.length > 0) && (
            <button className="btn btn-success" onClick={exportToCSV}>
              <FaFileExport /> تصدير Excel
            </button>
          )}
        </div>

        {/* فلتر التواريخ */}
        <div className="card mb-3">
          <form onSubmit={handleSearch}>
            <div className="filters-grid">
              <div className="form-group">
                <label className="form-label">
                  <FaCalendarAlt /> من تاريخ
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={dateRange.start_date}
                  onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FaCalendarAlt /> إلى تاريخ
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={dateRange.end_date}
                  onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                  <FaSearch /> {loading ? 'جاري البحث...' : 'بحث'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="flex-center" style={{ minHeight: '400px' }}>
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {/* بطاقات الملخص الإجمالي */}
            <div className="stats-summary">
              <div className="summary-card success">
                <div className="summary-label">إجمالي الإيرادات</div>
                <div className="summary-value">{grandTotal.revenue.toFixed(2)} ج.م</div>
              </div>

              <div className="summary-card danger">
                <div className="summary-label">إجمالي التكلفة</div>
                <div className="summary-value">{grandTotal.cost.toFixed(2)} ج.م</div>
              </div>

              <div className="summary-card warning">
                <div className="summary-label">صافي الربح</div>
                <div className="summary-value">{grandTotal.profit.toFixed(2)} ج.م</div>
              </div>

              <div className="summary-card primary">
                <div className="summary-label">نسبة الربح</div>
                <div className="summary-value">
                  {grandTotal.revenue > 0 ? ((grandTotal.profit / grandTotal.revenue) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </div>


            {/* جدول الخدمات */}
            {profitData.services.length > 0 && (
              <div className="card mb-3">
                <h3 className="chart-title">
                  <FaCut /> أرباح الخدمات
                </h3>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>اسم الخدمة</th>
                        <th>عدد المرات</th>
                        <th>الإيرادات (ربح كامل)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitData.services.map((item, idx) => (
                        <tr key={idx}>
                          <td className="font-bold">{item.name}</td>
                          <td>{item.count}</td>
                          <td className="font-bold text-success">{item.revenue.toFixed(2)} ج.م</td>
                        </tr>
                      ))}
                      <tr style={{ background: 'var(--light-gray)', fontWeight: 'bold' }}>
                        <td>الإجمالي</td>
                        <td>{servicesTotal.count}</td>
                        <td className="text-success">{servicesTotal.revenue.toFixed(2)} ج.م</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* جدول المنتجات */}
            {profitData.products.length > 0 && (
              <div className="card mb-3">
                <h3 className="chart-title">
                  <FaShoppingCart /> أرباح المنتجات
                </h3>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>المنتج</th>
                        <th>الفئة</th>
                        <th>الكمية المباعة</th>
                        <th>الإيرادات</th>
                        <th>التكلفة</th>
                        <th>الربح</th>
                        <th>نسبة الربح %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitData.products.map((item, idx) => {
                        const profitMargin = item.revenue > 0 
                          ? ((parseFloat(item.profit || 0) / parseFloat(item.revenue)) * 100).toFixed(1)
                          : 0;
                        
                        return (
                          <tr key={idx}>
                            <td className="font-bold">{item.name}</td>
                            <td>
                              <span className="badge badge-info">{item.category}</span>
                            </td>
                            <td>{item.quantity_sold || 0}</td>
                            <td className="text-primary">{parseFloat(item.revenue || 0).toFixed(2)} ج.م</td>
                            <td className="text-danger">{parseFloat(item.total_cost || 0).toFixed(2)} ج.م</td>
                            <td className="font-bold text-success">{parseFloat(item.profit || 0).toFixed(2)} ج.م</td>
                            <td>
                              <span className={`badge ${profitMargin >= 30 ? 'badge-success' : profitMargin >= 15 ? 'badge-warning' : 'badge-danger'}`}>
                                {profitMargin}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      <tr style={{ background: 'var(--light-gray)', fontWeight: 'bold' }}>
                        <td colSpan="2">الإجمالي</td>
                        <td>{productsTotal.quantity}</td>
                        <td className="text-primary">{productsTotal.revenue.toFixed(2)} ج.م</td>
                        <td className="text-danger">{productsTotal.cost.toFixed(2)} ج.م</td>
                        <td className="text-success">{productsTotal.profit.toFixed(2)} ج.م</td>
                        <td>
                          <span className="badge badge-primary">
                            {productsTotal.revenue > 0 ? ((productsTotal.profit / productsTotal.revenue) * 100).toFixed(1) : 0}%
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* جدول المشروبات */}
            {profitData.beverages.length > 0 && (
              <div className="card mb-3">
                <h3 className="chart-title">
                  <FaCoffee /> أرباح المشروبات
                </h3>
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>المشروب</th>
                        <th>الكمية المباعة</th>
                        <th>الإيرادات</th>
                        <th>التكلفة</th>
                        <th>الربح</th>
                        <th>نسبة الربح %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profitData.beverages.map((item, idx) => {
                        const profitMargin = item.revenue > 0 
                          ? ((parseFloat(item.profit || 0) / parseFloat(item.revenue)) * 100).toFixed(1)
                          : 0;
                        
                        return (
                          <tr key={idx}>
                            <td className="font-bold">{item.name}</td>
                            <td>{item.quantity_sold || 0}</td>
                            <td className="text-primary">{parseFloat(item.revenue || 0).toFixed(2)} ج.م</td>
                            <td className="text-danger">{parseFloat(item.total_cost || 0).toFixed(2)} ج.م</td>
                            <td className="font-bold text-success">{parseFloat(item.profit || 0).toFixed(2)} ج.م</td>
                            <td>
                              <span className={`badge ${profitMargin >= 30 ? 'badge-success' : profitMargin >= 15 ? 'badge-warning' : 'badge-danger'}`}>
                                {profitMargin}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      <tr style={{ background: 'var(--light-gray)', fontWeight: 'bold' }}>
                        <td>الإجمالي</td>
                        <td>{beveragesTotal.quantity}</td>
                        <td className="text-primary">{beveragesTotal.revenue.toFixed(2)} ج.م</td>
                        <td className="text-danger">{beveragesTotal.cost.toFixed(2)} ج.م</td>
                        <td className="text-success">{beveragesTotal.profit.toFixed(2)} ج.م</td>
                        <td>
                          <span className="badge badge-primary">
                            {beveragesTotal.revenue > 0 ? ((beveragesTotal.profit / beveragesTotal.revenue) * 100).toFixed(1) : 0}%
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* الإجمالي النهائي */}
            {(profitData.services.length > 0 || profitData.products.length > 0 || profitData.beverages.length > 0) && (
              <div className="card profit-summary-table">
                <h3 className="chart-title" style={{ color: 'white' }}>
                  الإجمالي النهائي
                </h3>
                <div className="table-container">
                  <table className="table profit-summary-table">
                    <thead>
                      <tr>
                        <th>البند</th>
                        <th>الإيرادات</th>
                        <th>التكلفة</th>
                        <th>الربح</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="font-bold">الخدمات</td>
                        <td>{servicesTotal.revenue.toFixed(2)} ج.م</td>
                        <td>0.00 ج.م</td>
                        <td className="font-bold">{servicesTotal.revenue.toFixed(2)} ج.م</td>
                      </tr>
                      <tr>
                        <td className="font-bold">المنتجات</td>
                        <td>{productsTotal.revenue.toFixed(2)} ج.م</td>
                        <td>{productsTotal.cost.toFixed(2)} ج.م</td>
                        <td className="font-bold">{productsTotal.profit.toFixed(2)} ج.م</td>
                      </tr>
                      <tr>
                        <td className="font-bold">المشروبات</td>
                        <td>{beveragesTotal.revenue.toFixed(2)} ج.م</td>
                        <td>{beveragesTotal.cost.toFixed(2)} ج.م</td>
                        <td className="font-bold">{beveragesTotal.profit.toFixed(2)} ج.م</td>
                      </tr>
                      <tr>
                        <td className="font-bold" style={{ fontSize: '16px' }}>الإجمالي الكلي</td>
                        <td className="font-bold" style={{ fontSize: '16px' }}>{grandTotal.revenue.toFixed(2)} ج.م</td>
                        <td className="font-bold" style={{ fontSize: '16px' }}>{grandTotal.cost.toFixed(2)} ج.م</td>
                        <td className="font-bold" style={{ fontSize: '18px' }}>
                          {grandTotal.profit.toFixed(2)} ج.م
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {profitData.services.length === 0 && profitData.products.length === 0 && profitData.beverages.length === 0 && (
              <div className="card">
                <p className="text-center text-gray p-3">لا توجد بيانات للأرباح في هذه الفترة</p>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ProductsProfit;
