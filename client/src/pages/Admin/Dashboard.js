import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { 
  FaMoneyBillWave, FaUsers, FaFileInvoice, FaExclamationTriangle,
  FaCut, FaShoppingCart, FaChartLine, FaCalendarAlt, FaUsersCog
} from 'react-icons/fa';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './Dashboard.css';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('today');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await api.get('/reports/dashboard');
      setStats(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب الإحصائيات');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <Navbar />
        <div className="flex-center" style={{ minHeight: '60vh' }}>
          <div className="spinner"></div>
        </div>
        <Footer />
      </div>
    );
  }

  const topServicesData = stats?.top_services?.map(s => ({
    name: s.service_name,
    revenue: parseFloat(s.revenue),
    count: parseInt(s.count)
  })) || [];

  const topProductsData = stats?.top_products?.map(p => ({
    name: p.product_name,
    revenue: parseFloat(p.revenue),
    quantity: parseInt(p.quantity_sold)
  })) || [];

  return (
    <div className="dashboard-page">
      <Navbar />
      
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">لوحة التحكم</h1>
          <p className="dashboard-subtitle">نظرة شاملة على أداء المحل</p>
        </div>

        {/* بطاقات الإحصائيات الرئيسية */}
        <div className="stats-grid">
          <div className="stat-card stat-primary">
            <div className="stat-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <div className="stat-label">مبيعات اليوم</div>
              <div className="stat-value">{stats?.today?.sales?.toFixed(2) || 0} ج.م</div>
              <div className="stat-info">{stats?.today?.invoices || 0} فاتورة</div>
            </div>
          </div>

          <div className="stat-card stat-success">
            <div className="stat-icon">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <div className="stat-label">مبيعات الشهر</div>
              <div className="stat-value">{stats?.month?.sales?.toFixed(2) || 0} ج.م</div>
              <div className="stat-info">{stats?.month?.invoices || 0} فاتورة</div>
            </div>
          </div>

          <div className="stat-card stat-info">
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-content">
              <div className="stat-label">إجمالي العملاء</div>
              <div className="stat-value">{stats?.customers || 0}</div>
              <div className="stat-info">عميل مسجل</div>
            </div>
          </div>

          <div className="stat-card stat-warning">
            <div className="stat-icon">
              <FaExclamationTriangle />
            </div>
            <div className="stat-content">
              <div className="stat-label">منتجات منخفضة</div>
              <div className="stat-value">{stats?.low_stock_products || 0}</div>
              <div className="stat-info">تحتاج إعادة تعبئة</div>
            </div>
          </div>
        </div>

        {/* الرسوم البيانية */}
        <div className="charts-grid">
          {/* أعلى المنتجات */}
          <div className="card chart-card">
            <h3 className="chart-title">
              <FaShoppingCart /> أعلى 5 منتجات مبيعاً
            </h3>
            {topProductsData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topProductsData}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {topProductsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-gray">لا توجد بيانات</p>
            )}
          </div>
        </div>

        {/* آخر الفواتير */}
        <div className="card">
          <div className="card-header">
            <h3 className="chart-title">
              <FaFileInvoice /> آخر الفواتير
            </h3>
            <Link to="/admin/invoices" className="btn btn-primary btn-sm">
              عرض الكل
            </Link>
          </div>
          
          {stats?.recent_invoices?.length > 0 ? (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>رقم الفاتورة</th>
                    <th>العميل</th>
                    <th>الكاشير</th>
                    <th>المبلغ</th>
                    <th>طريقة الدفع</th>
                    <th>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_invoices.map(invoice => (
                    <tr key={invoice.id}>
                      <td className="font-bold">{invoice.invoice_number}</td>
                      <td>{invoice.customer_name || 'زبون عادي'}</td>
                      <td>{invoice.cashier_name}</td>
                      <td className="font-bold text-success">{parseFloat(invoice.total_amount).toFixed(2)} ج.م</td>
                      <td>
                        <span className="badge badge-info">
                          {invoice.payment_method === 'cash' ? 'نقدي' : 
                           invoice.payment_method === 'card' ? 'بطاقة' : 'محفظة'}
                        </span>
                      </td>
                      <td>{new Date(invoice.created_at).toLocaleString('ar-EG')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-gray p-3">لا توجد فواتير</p>
          )}
        </div>

        {/* روابط سريعة */}
        <div className="quick-links">
          <h3 className="section-title">روابط سريعة</h3>
          <div className="links-grid">
            <Link to="/admin/customers" className="quick-link-card">
              <FaUsers className="link-icon" />
              <span>إدارة العملاء</span>
            </Link>
            <Link to="/admin/services" className="quick-link-card">
              <FaCut className="link-icon" />
              <span>إدارة الخدمات</span>
            </Link>
            <Link to="/admin/products" className="quick-link-card">
              <FaShoppingCart className="link-icon" />
              <span>إدارة المنتجات</span>
            </Link>
            <Link to="/admin/beverages" className="quick-link-card">
              <FaShoppingCart className="link-icon" />
              <span>إدارة المشروبات</span>
            </Link>
            <Link to="/admin/invoices" className="quick-link-card">
              <FaFileInvoice className="link-icon" />
              <span>جميع الفواتير</span>
            </Link>
            <Link to="/admin/sales-report" className="quick-link-card">
              <FaCalendarAlt className="link-icon" />
              <span>تقرير المبيعات</span>
            </Link>
            <Link to="/admin/products-profit" className="quick-link-card">
              <FaChartLine className="link-icon" />
              <span>الأرباح</span>
            </Link>
            <Link to="/admin/users" className="quick-link-card">
              <FaUsersCog className="link-icon" />
              <span>إدارة المستخدمين</span>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Dashboard;
