import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'

import Home from './pages/public/Home.jsx'
import Products from './pages/public/Products.jsx'
import ProductDetail from './pages/public/ProductDetail.jsx'
import Login from './pages/public/Login.jsx'
import Register from './pages/public/Register.jsx'
import PendingApproval from './pages/public/PendingApproval.jsx'

import Cart from './pages/buyer/Cart.jsx'
import Checkout from './pages/buyer/Checkout.jsx'
import Orders from './pages/buyer/Orders.jsx'
import OrderDetail from './pages/buyer/OrderDetail.jsx'

import ShopDashboard from './pages/shop/ShopDashboard.jsx'
import ShopProducts from './pages/shop/ShopProducts.jsx'
import ProductForm from './pages/shop/ProductForm.jsx'
import ShopOrders from './pages/shop/ShopOrders.jsx'

import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminApprovals from './pages/admin/AdminApprovals.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import AdminShops from './pages/admin/AdminShops.jsx'
import AdminProducts from './pages/admin/AdminProducts.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* soft decorative blobs */}
      <div className="bg-blob h-96 w-96 bg-violet-300" style={{ top: '-8rem', left: '-8rem' }} />
      <div className="bg-blob h-96 w-96 bg-sky-300" style={{ top: '30%', right: '-10rem' }} />
      <div className="bg-blob h-80 w-80 bg-rose-300" style={{ bottom: '-6rem', left: '20%' }} />

      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pending-approval" element={<PendingApproval />} />

          <Route element={<ProtectedRoute roles={['BUYER']} />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={['SHOP_OWNER']} />}>
            <Route path="/shop" element={<ShopDashboard />} />
            <Route path="/shop/products" element={<ShopProducts />} />
            <Route path="/shop/products/new" element={<ProductForm />} />
            <Route path="/shop/products/:id/edit" element={<ProductForm />} />
            <Route path="/shop/orders" element={<ShopOrders />} />
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/approvals" element={<AdminApprovals />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/shops" element={<AdminShops />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
