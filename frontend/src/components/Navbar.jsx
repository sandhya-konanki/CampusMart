
import campusmartLogo from '../../campusmart-logo.png'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch, getToken, logoutUser } from '../api'
import './Navbar.css'

function getActiveRole() {
  const token = getToken()
  if (!token) return 'visitor'

  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
    )
    return payload.active_role === 'seller' ? 'seller' : 'buyer'
  } catch {
    return 'buyer'
  }
}

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  const role = getActiveRole()
  const isLoggedIn = role !== 'visitor'
  const isSeller = role === 'seller'
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('campusmart-theme') === 'dark'
  )
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!isLoggedIn) {
      return
    }

    let active = true
    const loadUnreadCount = async () => {
      try {
        const data = await apiFetch('/notifications/')
        const notifications = data.results || data
        if (active) {
          setUnreadNotifications(
            notifications.filter((notification) => !notification.is_read).length
          )
        }
      } catch (error) {
        console.error('Unable to load notification count:', error)
      }
    }

    loadUnreadCount()
    const intervalId = window.setInterval(loadUnreadCount, 30000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [isLoggedIn])

  function toggleTheme() {
    const nextTheme = darkMode ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    localStorage.setItem('campusmart-theme', nextTheme)
    setDarkMode(nextTheme === 'dark')
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    if (path === '/listings') {
      return location.pathname === '/listings' ||
        location.pathname.startsWith('/listing/')
    }
    if (path === '/my-orders') {
      return location.pathname === '/my-orders' ||
        location.pathname.startsWith('/orders/')
    }
    if (path === '/cart') {
      return location.pathname === '/cart' ||
        location.pathname === '/checkout'
    }
    return location.pathname === path
  }

  async function handleLogout() {
    try {
      await logoutUser()
      navigate('/')
      window.location.reload()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <header className="home-navbar">
      <Link to="/" className="home-brand">
        <img
          src={campusmartLogo}
          alt="CampusMart"
          className="navbar-logo"
        />
      </Link>

      <nav
        id="campus-mobile-nav"
        className={`home-nav-links${mobileMenuOpen ? ' mobile-open' : ''}`}
        aria-label="Main navigation"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('a, button')) {
            setMobileMenuOpen(false)
          }
        }}
      >
        <Link to="/" className={isActive('/') ? 'home-nav-active' : ''}>
          Home
        </Link>

        <Link to="/listings" className={isActive('/listings') ? 'home-nav-active' : ''}>
          Explore
        </Link>

        {isLoggedIn && (
          <>
            <Link to="/offers" className={isActive('/offers') ? 'home-nav-active' : ''}>
              Today's Offers
            </Link>

            <Link to="/my-orders" className={isActive('/my-orders') ? 'home-nav-active' : ''}>
              My Orders
            </Link>

            <Link to="/cart" className={isActive('/cart') ? 'home-nav-active' : ''}>
              Cart
            </Link>

            <Link to="/wishlist" className={isActive('/wishlist') ? 'home-nav-active' : ''}>
              Wishlist
            </Link>

            <Link to="/recently-viewed" className={isActive('/recently-viewed') ? 'home-nav-active' : ''}>
              Recent
            </Link>

            <Link to="/notifications" className={isActive('/notifications') ? 'home-nav-active' : ''}>
              Notifications{unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}
            </Link>
          </>
        )}

        {isSeller && (
          <>
            <Link to="/seller/dashboard" className={isActive('/seller/dashboard') ? 'home-nav-active' : ''}>
              Seller Dashboard
            </Link>

            <Link to="/seller/listings" className={isActive('/seller/listings') ? 'home-nav-active' : ''}>
              My Listings
            </Link>

            <Link to="/seller/orders" className={isActive('/seller/orders') ? 'home-nav-active' : ''}>
              Seller Orders
            </Link>
          </>
        )}

        {isLoggedIn && (
          <Link to="/profile" className={isActive('/profile') ? 'home-nav-active' : ''}>
            Profile
          </Link>
        )}

        <div className="home-mobile-menu-actions">
          {isLoggedIn ? (
            <>
              {isSeller && (
                <Link to="/seller/listings/new" className="home-nav-sell">
                  + Sell Item
                </Link>
              )}
              <button className="home-nav-login" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="home-nav-login">Login</Link>
              <Link to="/register" className="home-nav-register">
                Join Now <span>→</span>
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="home-nav-actions">
        <button
          className="home-nav-theme"
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
          title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
        <button
          className="home-mobile-menu-toggle"
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="campus-mobile-nav"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{mobileMenuOpen ? '×' : '☰'}</span>
        </button>
        {isLoggedIn ? (
          <>
            {isSeller && (
              <button
                className="home-nav-sell"
                onClick={() => navigate('/seller/listings/new')}
              >
                + Sell Item
              </button>
            )}

            <button className="home-nav-login" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="home-nav-login">Login</Link>
            <Link to="/register" className="home-nav-register">
              Join Now <span>→</span>
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

export default Navbar
