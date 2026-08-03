import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login/Login';
import CashierPOS from './pages/Cashier/CashierPOS';
import Dashboard from './pages/Admin/Dashboard';
import Customers from './pages/Admin/Customers';
import Invoices from './pages/Admin/Invoices';
import Services from './pages/Admin/Services';
import Products from './pages/Admin/Products';
import Beverages from './pages/Admin/Beverages';
import SalesReport from './pages/Admin/SalesReport';
import ProductsProfit from './pages/Admin/ProductsProfit';
import Users from './pages/Admin/Users';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#333',
              color: '#fff',
              fontSize: '14px',
              padding: '12px 20px',
              borderRadius: '8px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes - Cashier & Admin */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <CashierPOS />
              </PrivateRoute>
            }
          />
          
          {/* Admin Only Routes */}
          <Route
            path="/admin"
            element={
              <PrivateRoute requireAdmin={true}>
                <Dashboard />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/customers"
            element={
              <PrivateRoute requireAdmin={true}>
                <Customers />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/invoices"
            element={
              <PrivateRoute requireAdmin={true}>
                <Invoices />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/services"
            element={
              <PrivateRoute requireAdmin={true}>
                <Services />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/products"
            element={
              <PrivateRoute requireAdmin={true}>
                <Products />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/beverages"
            element={
              <PrivateRoute requireAdmin={true}>
                <Beverages />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/sales-report"
            element={
              <PrivateRoute requireAdmin={true}>
                <SalesReport />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/products-profit"
            element={
              <PrivateRoute requireAdmin={true}>
                <ProductsProfit />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/admin/users"
            element={
              <PrivateRoute requireAdmin={true}>
                <Users />
              </PrivateRoute>
            }
          />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
