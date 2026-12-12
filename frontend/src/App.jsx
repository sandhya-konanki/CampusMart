
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import './App.css'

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
  const [particles, setParticles] = useState([])
  const lastPosition = useRef({ x: 0, y: 0 })

  useEffect(() => {
    document.documentElement.dataset.theme =
      localStorage.getItem('campusmart-theme') || 'light'
  }, [])

  function handleMouseMove(event) {
    const x = event.clientX
    const y = event.clientY

    const distance = Math.hypot(
      x - lastPosition.current.x,
      y - lastPosition.current.y
    )

    if (distance < 15) return

    lastPosition.current = { x, y }

    const particle = {
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      size: Math.random() * 6 + 4,
      peach: Math.random() > 0.5,
    }

    setParticles((previous) => [...previous.slice(-22), particle])
  }

  function removeParticle(id) {
    setParticles((previous) =>
      previous.filter((particle) => particle.id !== id)
    )
  }

  return (
    <BrowserRouter>
      <div className="app-container" onMouseMove={handleMouseMove}>
        <div className="global-cursor-particles">
          {particles.map((particle) => (
            <span
              key={particle.id}
              className={`cursor-particle ${particle.peach ? 'peach-particle' : ''}`}
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
              }}
              onAnimationEnd={() => removeParticle(particle.id)}
            />
          ))}
        </div>

        <AppRoutes />
      </div>
    </BrowserRouter>
  )
}

export default App
