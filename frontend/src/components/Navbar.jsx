
import campusmartLogo from '../../campusmart-logo.png'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getToken, logoutUser } from '../api'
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

      <nav className="home-nav-links">
        <Link to="/" className={isActive('/') ? 'home-nav-active' : ''}>
          Home
        </Link>

        <Link to="/listings" className={isActive('/listings') ? 'home-nav-active' : ''}>
          Explore
        </Link>

        {isLoggedIn && (
          <>
            <Link to="/my-orders" className={isActive('/my-orders') ? 'home-nav-active' : ''}>
              My Orders
            </Link>

            <Link to="/cart" className={isActive('/cart') ? 'home-nav-active' : ''}>
              Cart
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
      </nav>

      <div className="home-nav-actions">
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
