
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
    if (!isLoggedIn) return

    let active = true

    const loadUnreadCount = async () => {
      try {
        const data = await apiFetch('/notifications/')
        const notifications = data.results || data

        if (active && Array.isArray(notifications)) {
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

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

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

  const linkClass = (path) =>
    isActive(path) ? 'home-nav-active' : ''

  return (
    <header className={`home-navbar ${isSeller ? 'seller-navbar' : ''}`}>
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
          if (
            event.target instanceof Element &&
            event.target.closest('a')
          ) {
            setMobileMenuOpen(false)
          }
        }}
      >
        {isSeller ? (
          <>
            <Link to="/seller/dashboard" className={linkClass('/seller/dashboard')}>
              Dashboard
            </Link>

            <Link to="/seller/listings" className={linkClass('/seller/listings')}>
              My Listings
            </Link>

            <Link to="/seller/orders" className={linkClass('/seller/orders')}>
              Seller Orders
            </Link>

            <Link to="/listings" className={linkClass('/listings')}>
              Explore
            </Link>

            <Link to="/my-orders" className={linkClass('/my-orders')}>
              My Orders
            </Link>

            <details className="home-nav-more">
            <summary>
  More <span className="more-icon">•••</span>
</summary>
              <div className="home-nav-dropdown">
                <Link to="/offers">Today's Offers</Link>
                <Link to="/cart">Cart</Link>
                <Link to="/wishlist">Wishlist</Link>
                <Link to="/recently-viewed">Recently Viewed</Link>
                <Link to="/notifications">
                  Notifications
                  {unreadNotifications > 0
                    ? ` (${unreadNotifications})`
                    : ''}
                </Link>
                <Link to="/profile">Profile</Link>
                <Link to="/">Home</Link>
              </div>
            </details>
          </>
        ) : (
          <>
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/listings" className={linkClass('/listings')}>Explore</Link>

            {isLoggedIn && (
              <>
                <Link to="/offers" className={linkClass('/offers')}>Today's Offers</Link>
                <Link to="/my-orders" className={linkClass('/my-orders')}>My Orders</Link>
                <Link to="/cart" className={linkClass('/cart')}>Cart</Link>
                <Link to="/wishlist" className={linkClass('/wishlist')}>Wishlist</Link>
                <Link to="/recently-viewed" className={linkClass('/recently-viewed')}>Recent</Link>
                <Link to="/notifications" className={linkClass('/notifications')}>
                  Notifications{unreadNotifications > 0 ? ` (${unreadNotifications})` : ''}
                </Link>
                <Link to="/profile" className={linkClass('/profile')}>Profile</Link>
              </>
            )}
          </>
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
                Join Now →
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
        >
          {darkMode ? '☀️' : '🌙'}
        </button>

        <button
          className="home-mobile-menu-toggle"
          type="button"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="campus-mobile-nav"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? '×' : '☰'}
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
              Join Now →
            </Link>
          </>
        )}
      </div>
    </header>
  )
}

export default Navbar
