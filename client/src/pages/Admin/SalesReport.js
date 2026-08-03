import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaCalendarAlt, FaSearch, FaFileExport, FaChartBar } from 'react-icons/fa';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Navbar from '../../components/Layout/Navbar';
import Footer from '../../components/Layout/Footer';
import './AdminPages.css';

const SalesReport = () => {
  const [salesData, setSalesData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchSalesReport();
  }, []);

  const fetchSalesReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(dateRange);
      const response = await api.get(`/reports/sales?${params.toString()}`);
      setSalesData(response.data.data);
    } catch (error) {
      toast.error('خطأ في جلب التقرير');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSalesReport();
  };

  const exportToCSV = () => {
    if (!salesData || !salesData.daily_sales) return;

    const headers = ['التاريخ', 'عدد الفواتير', 'المبيعات الإجمالية', 'الخصومات', 'صافي المبيعات'];
    const rows = salesData.daily_sales.map(day => [
      new Date(day.date).toLocaleDateString('ar-EG'),
      day.total_invoices,
      day.total_subtotal,
      day.total_discounts,
      day.total_sales
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_المبيعات_${dateRange.start_date}_${dateRange.end_date}.csv`;
    link.click();
    
    toast.success('تم تصدير التقرير بنجاح');
  };

  const chartData = salesData?.daily_sales?.map(day => ({
    date: new Date(day.date).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' }),
    المبيعات: parseFloat(day.total_sales),
    الخصومات: parseFloat(day.total_discounts),
    الفواتير: parseInt(day.total_invoices)
  })) || [];

  return (
    <div className="admin-page">
      <Navbar />
      
      <div className="admin-container">
        <div className="page-header">
          <h1 className="page-title">
            <FaChartBar /> تقرير المبيعات التفصيلي
          </h1>
          {salesData && (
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
        ) : salesData ? (
          <>
            {/* بطاقات الملخص */}
            <div className="stats-summary">
              <div className="summary-card primary">
                <div className="summary-label">إجمالي الفواتير</div>
                <div className="summary-value">{salesData.totals.total_invoices}</div>
              </div>

              <div className="summary-card success">
                <div className="summary-label">إجمالي المبيعات</div>
                <div className="summary-value">{parseFloat(salesData.totals.total_sales).toFixed(2)} ج.م</div>
              </div>

              <div className="summary-card danger">
                <div className="summary-label">إجمالي الخصومات</div>
                <div className="summary-value">{parseFloat(salesData.totals.total_discounts).toFixed(2)} ج.م</div>
              </div>

              <div className="summary-card warning">
                <div className="summary-label">المبيعات النقدية</div>
                <div className="summary-value">{parseFloat(salesData.totals.cash_sales).toFixed(2)} ج.م</div>
              </div>
            </div>

            {/* الرسم البياني */}
            <div className="card mb-3">
              <h3 className="chart-title">
                <FaChartBar /> مبيعات الفترة
              </h3>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="left" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="المبيعات" stroke="#10b981" strokeWidth={2} name="المبيعات (ج.م)" />
                    <Line yAxisId="right" type="monotone" dataKey="الفواتير" stroke="#2563eb" strokeWidth={2} name="عدد الفواتير" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-gray">لا توجد بيانات للعرض</p>
              )}
            </div>

            {/* جدول المبيعات اليومية */}
            <div className="card">
              <h3 className="chart-title">المبيعات اليومية</h3>
              {salesData.daily_sales.length > 0 ? (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>التاريخ</th>
                        <th>عدد الفواتير</th>
                        <th>المبلغ الإجمالي</th>
                        <th>الخصومات</th>
                        <th>صافي المبيعات</th>
                        <th>نقدي</th>
                        <th>بطاقة</th>
                        <th>محفظة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salesData.daily_sales.map((day, idx) => (
                        <tr key={idx}>
                          <td className="font-bold">
                            {new Date(day.date).toLocaleDateString('ar-EG', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                          <td>{day.total_invoices}</td>
                          <td>{parseFloat(day.total_subtotal).toFixed(2)} ج.م</td>
                          <td className="text-danger">{parseFloat(day.total_discounts).toFixed(2)} ج.م</td>
                          <td className="font-bold text-success">{parseFloat(day.total_sales).toFixed(2)} ج.م</td>
                          <td>{parseFloat(day.cash_sales).toFixed(2)} ج.م</td>
                          <td>{parseFloat(day.card_sales).toFixed(2)} ج.م</td>
                          <td>{parseFloat(day.mobile_sales).toFixed(2)} ج.م</td>
                        </tr>
                      ))}
                      <tr style={{ background: 'var(--light-gray)', fontWeight: 'bold' }}>
                        <td>الإجمالي</td>
                        <td>{salesData.totals.total_invoices}</td>
                        <td>{parseFloat(salesData.totals.total_subtotal).toFixed(2)} ج.م</td>
                        <td className="text-danger">{parseFloat(salesData.totals.total_discounts).toFixed(2)} ج.م</td>
                        <td className="text-success">{parseFloat(salesData.totals.total_sales).toFixed(2)} ج.م</td>
                        <td>{parseFloat(salesData.totals.cash_sales).toFixed(2)} ج.م</td>
                        <td>{parseFloat(salesData.totals.card_sales).toFixed(2)} ج.م</td>
                        <td>{parseFloat(salesData.totals.mobile_sales).toFixed(2)} ج.م</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-gray p-3">لا توجد مبيعات في هذه الفترة</p>
              )}
            </div>
          </>
        ) : (
          <div className="card">
            <p className="text-center text-gray p-3">اختر الفترة واضغط بحث لعرض التقرير</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SalesReport;
