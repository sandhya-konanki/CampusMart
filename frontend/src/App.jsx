
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import './App.css'
import CursorBubbles from './components/CursorBubbles'
import Navbar from './components/Navbar'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ListingDetail from './pages/ListingDetail'
import Listings from './pages/Listings'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderDetail from './pages/OrderDetail'
import MyOrders from './pages/MyOrders'
import SellerDashboard from './pages/SellerDashboard'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import MyListings from './pages/MyListings'
import SellerOrders from './pages/SellerOrders'
import Profile from './pages/Profile'
import Offers from './pages/Offers'
import Collections from './pages/Collections'
import Notifications from './pages/Notifications'

function AppRoutes() {
  const location = useLocation()

  const hideNavbar = [
    '/login',
    '/register',
    '/forgot-password',
    '/profile',
  ].includes(location.pathname) || location.pathname === '/seller/dashboard'

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/listings" element={<Listings />} />
        <Route path="/listing/:id" element={<ListingDetail />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/my-orders" element={<MyOrders />} />

        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route path="/seller/listings/new" element={<AddProduct />} />
        <Route path="/seller/listings/:id/edit" element={<EditProduct />} />
        <Route path="/seller/listings" element={<MyListings />} />
        <Route path="/seller/orders" element={<SellerOrders />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/wishlist" element={<Collections />} />
        <Route path="/recently-viewed" element={<Collections />} />
        <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </>
  )
}

function App() {
  useEffect(() => {
    document.documentElement.dataset.theme =
      localStorage.getItem('campusmart-theme') || 'light'
  }, [])

  return (
    <BrowserRouter>
      <div className="app-container">
        <CursorBubbles />
        <AppRoutes />
      </div>
    </BrowserRouter>
  )
}

export default App
