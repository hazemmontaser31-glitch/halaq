const pool = require('../config/database');

// تقرير المبيعات حسب الفترة
exports.getSalesReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as total_invoices,
        SUM(subtotal) as total_subtotal,
        SUM(discount_amount) as total_discounts,
        SUM(total_amount) as total_sales,
        SUM(CASE WHEN payment_method = 'cash' THEN total_amount ELSE 0 END) as cash_sales,
        SUM(CASE WHEN payment_method = 'card' THEN total_amount ELSE 0 END) as card_sales,
        SUM(CASE WHEN payment_method = 'mobile' THEN total_amount ELSE 0 END) as mobile_sales
      FROM invoices
      WHERE status = 'completed'
    `;

    const params = [];
    let paramCount = 1;

    if (start_date) {
      query += ` AND created_at >= $${paramCount}`;
      params.push(start_date);
      paramCount++;
    }

    if (end_date) {
      query += ` AND created_at <= $${paramCount}`;
      params.push(end_date);
      paramCount++;
    }

    query += ' GROUP BY DATE(created_at) ORDER BY date DESC';

    const result = await pool.query(query, params);

    // حساب الإجماليات
    const totals = result.rows.reduce((acc, row) => ({
      total_invoices: acc.total_invoices + parseInt(row.total_invoices),
      total_subtotal: acc.total_subtotal + parseFloat(row.total_subtotal),
      total_discounts: acc.total_discounts + parseFloat(row.total_discounts),
      total_sales: acc.total_sales + parseFloat(row.total_sales),
      cash_sales: acc.cash_sales + parseFloat(row.cash_sales),
      card_sales: acc.card_sales + parseFloat(row.card_sales),
      mobile_sales: acc.mobile_sales + parseFloat(row.mobile_sales)
    }), {
      total_invoices: 0,
      total_subtotal: 0,
      total_discounts: 0,
      total_sales: 0,
      cash_sales: 0,
      card_sales: 0,
      mobile_sales: 0
    });

    res.json({
      success: true,
      data: {
        daily_sales: result.rows,
        totals
      }
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب تقرير المبيعات'
    });
  }
};

// إحصائيات Dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // مبيعات اليوم
    const todaySales = await pool.query(
      `SELECT 
        COUNT(*) as count,
        COALESCE(SUM(total_amount), 0) as total
       FROM invoices 
       WHERE created_at >= $1 AND status = 'completed'`,
      [today]
    );

    // مبيعات الشهر
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthSales = await pool.query(
      `SELECT 
        COUNT(*) as count,
        COALESCE(SUM(total_amount), 0) as total
       FROM invoices 
       WHERE created_at >= $1 AND status = 'completed'`,
      [firstDayOfMonth]
    );

    // عدد العملاء
    const customersCount = await pool.query(
      'SELECT COUNT(*) as count FROM customers'
    );

    // المنتجات المنخفضة في المخزون
    const lowStockProducts = await pool.query(
      'SELECT COUNT(*) as count FROM products WHERE stock_quantity <= min_stock_level AND is_active = true'
    );

    // أعلى 5 خدمات مبيعاً
    const topServices = await pool.query(
      `SELECT 
        service_name,
        COUNT(*) as count,
        SUM(total_price) as revenue
       FROM invoice_services
       WHERE invoice_id IN (
         SELECT id FROM invoices 
         WHERE created_at >= $1 AND status = 'completed'
       )
       GROUP BY service_name
       ORDER BY revenue DESC
       LIMIT 5`,
      [firstDayOfMonth]
    );

    // أعلى 5 منتجات مبيعاً
    const topProducts = await pool.query(
      `SELECT 
        product_name,
        SUM(quantity) as quantity_sold,
        SUM(total_price) as revenue
       FROM invoice_products
       WHERE invoice_id IN (
         SELECT id FROM invoices 
         WHERE created_at >= $1 AND status = 'completed'
       )
       GROUP BY product_name
       ORDER BY revenue DESC
       LIMIT 5`,
      [firstDayOfMonth]
    );

    // آخر 10 فواتير
    const recentInvoices = await pool.query(
      `SELECT 
        i.id,
        i.invoice_number,
        i.total_amount,
        i.payment_method,
        i.created_at,
        c.name as customer_name,
        u.full_name as cashier_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN users u ON i.cashier_id = u.id
       WHERE i.status = 'completed'
       ORDER BY i.created_at DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      data: {
        today: {
          invoices: parseInt(todaySales.rows[0].count),
          sales: parseFloat(todaySales.rows[0].total)
        },
        month: {
          invoices: parseInt(monthSales.rows[0].count),
          sales: parseFloat(monthSales.rows[0].total)
        },
        customers: parseInt(customersCount.rows[0].count),
        low_stock_products: parseInt(lowStockProducts.rows[0].count),
        top_services: topServices.rows,
        top_products: topProducts.rows,
        recent_invoices: recentInvoices.rows
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب إحصائيات Dashboard'
    });
  }
};

// تقرير الحلاقين
exports.getBarbersReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let query = `
      SELECT 
        b.id,
        b.name,
        b.phone,
        b.commission_percentage,
        COUNT(DISTINCT is_tbl.invoice_id) as total_services,
        SUM(is_tbl.total_price) as total_revenue,
        SUM(is_tbl.total_price * b.commission_percentage / 100) as total_commission
      FROM barbers b
      LEFT JOIN invoice_services is_tbl ON b.name = is_tbl.barber_name
      LEFT JOIN invoices i ON is_tbl.invoice_id = i.id
      WHERE b.is_active = true AND (i.status = 'completed' OR i.status IS NULL)
    `;

    const params = [];
    let paramCount = 1;

    if (start_date) {
      query += ` AND i.created_at >= $${paramCount}`;
      params.push(start_date);
      paramCount++;
    }

    if (end_date) {
      query += ` AND i.created_at <= $${paramCount}`;
      params.push(end_date);
      paramCount++;
    }

    query += ' GROUP BY b.id, b.name, b.phone, b.commission_percentage ORDER BY total_revenue DESC';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get barbers report error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب تقرير الحلاقين'
    });
  }
};

// تقرير أرباح المنتجات
exports.getProductsProfitReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    let query = `
      SELECT 
        p.id,
        p.name,
        p.category,
        p.cost_price,
        p.price,
        SUM(ip.quantity) as quantity_sold,
        SUM(ip.total_price) as revenue,
        SUM(ip.quantity * p.cost_price) as total_cost,
        SUM(ip.total_price - (ip.quantity * p.cost_price)) as profit,
        p.stock_quantity as current_stock
      FROM products p
      LEFT JOIN invoice_products ip ON p.id = ip.product_id
      LEFT JOIN invoices i ON ip.invoice_id = i.id
      WHERE (i.status = 'completed' OR i.status IS NULL)
    `;

    const params = [];
    let paramCount = 1;

    if (start_date) {
      query += ` AND i.created_at >= $${paramCount}`;
      params.push(start_date);
      paramCount++;
    }

    if (end_date) {
      query += ` AND i.created_at <= $${paramCount}`;
      params.push(end_date);
      paramCount++;
    }

    query += ' GROUP BY p.id, p.name, p.category, p.cost_price, p.price, p.stock_quantity ORDER BY profit DESC';

    const result = await pool.query(query, params);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get products profit report error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب تقرير أرباح المنتجات'
    });
  }
};

// تقرير العملاء الأكثر زيارة
exports.getTopCustomersReport = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const result = await pool.query(
      `SELECT 
        c.id,
        c.name,
        c.phone,
        c.loyalty_points,
        c.total_visits,
        c.total_spent,
        c.created_at
       FROM customers c
       ORDER BY c.total_spent DESC
       LIMIT $1`,
      [limit]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get top customers report error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب تقرير أفضل العملاء'
    });
  }
};
