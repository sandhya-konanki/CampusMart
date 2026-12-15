
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, hasAuthSession, logoutUser } from '../api'
import '../App.css'
import './SellerDashboard.css'

function SellerDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('campusmart-theme') === 'dark'
  )
  const navigate = useNavigate()

  function toggleTheme() {
    const nextTheme = darkMode ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    localStorage.setItem('campusmart-theme', nextTheme)
    setDarkMode(nextTheme === 'dark')
  }

  async function handleLogout() {
    try {
      await logoutUser()
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to log out.')
    }
  }

  async function loadDashboard(isRefresh = false) {
    if (!hasAuthSession()) {
      navigate('/login', {
        replace: true,
        state: { role: 'seller', from: '/seller/dashboard' },
      })
      return
    }

    isRefresh ? setRefreshing(true) : setLoading(true)
    setError('')

    try {
      const [dashboardData, orderData] = await Promise.all([
        apiFetch('/seller/dashboard/'),
        apiFetch('/seller/orders/'),
      ])

      setDashboard(dashboardData)
      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData?.results || []
      )
    } catch (err) {
      if (!hasAuthSession()) {
        navigate('/login', {
          replace: true,
          state: { role: 'seller', from: '/seller/dashboard' },
        })
      } else {
        setError(err.message || 'Unable to load dashboard.')
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const totalListings = dashboard?.total_listings ?? 0
  const availableListings = dashboard?.available_listings ?? 0
  const soldListings = dashboard?.sold_listings ?? 0
  const totalOrders = dashboard?.total_orders ?? orders.length

  const counts = useMemo(() => ({
    pending: orders.filter(o => o.status?.toLowerCase() === 'pending').length,
    confirmed: orders.filter(o => o.status?.toLowerCase() === 'confirmed').length,
    completed: orders.filter(o => o.status?.toLowerCase() === 'completed').length,
    cancelled: orders.filter(o => o.status?.toLowerCase() === 'cancelled').length,
  }), [orders])

  const completedRevenue = useMemo(() => {
    return orders
      .filter(o => o.status?.toLowerCase() === 'completed')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0)
  }, [orders])

  const recentOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    ).slice(0, 5)
  }, [orders])

  const filteredOrders = useMemo(() => {
    return recentOrders.filter(order => {
      const query = search.toLowerCase()
      const products = (order.items || [])
        .map(item => item.title || item.listing_title || '')
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        String(order.id).includes(query) ||
        products.includes(query) ||
        String(order.buyer_name || order.buyer?.username || '')
          .toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'All' ||
        order.status?.toLowerCase() === statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [recentOrders, search, statusFilter])

  const activity = useMemo(() => {
    const days = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const key = date.toDateString()
      const count = orders.filter(order => {
        return order.created_at &&
          new Date(order.created_at).toDateString() === key
      }).length

      days.push({
        label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        count,
      })
    }

    return days
  }, [orders])

  const maxActivity = Math.max(...activity.map(day => day.count), 1)

  const stats = [
    {
      label: 'Total Listings',
      value: totalListings,
      icon: '📦',
      note: 'Products in your store',
      color: 'green',
    },
    {
      label: 'Available Listings',
      value: availableListings,
      icon: '🛍️',
      note: 'Ready for campus students',
      color: 'orange',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      icon: '📋',
      note: 'Orders received',
      color: 'cream',
    },
    {
      label: 'Completed Revenue',
      value: formatAmount(completedRevenue),
      icon: '₹',
      note: 'From completed orders',
      color: 'dark',
    },
  ]

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    })
  }

  function formatDate(date) {
    if (!date) return '—'
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return '—'

    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  function getProductNames(order) {
    if (!order.items?.length) return 'Product details unavailable'

    return order.items
      .map(item => `${item.title || item.listing_title || 'Product'} × ${item.quantity || 1}`)
      .join(', ')
  }

  function getStatusClass(status) {
    return status?.toLowerCase().replace(/\s+/g, '-') || 'pending'
  }

  if (loading) {
    return (
      <main className="seller-dashboard-page dashboard-state">
        <div className="dashboard-spinner" />
        <h2>Preparing your dashboard...</h2>
        <p>Loading your store activity.</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="seller-dashboard-page dashboard-state">
        <span className="dashboard-error-icon">⚠️</span>
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button className="dashboard-retry-button" onClick={() => loadDashboard()}>
          Try Again
        </button>
      </main>
    )
  }

  return (
    <main className="seller-dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">C</span>
          <span>Campus<strong>Mart</strong></span>
        </Link>

        <span className="dashboard-nav-label">WORKSPACE</span>
        <nav className="dashboard-nav">
          <Link className="active" to="/seller/dashboard"><span>▦</span> Overview</Link>
          <Link to="/seller/listings"><span>▣</span> My Listings</Link>
          <Link to="/seller/listings/new"><span>＋</span> Add Product</Link>
          <Link to="/seller/orders"><span>🛍</span> Seller Orders</Link>
        </nav>

        <span className="dashboard-nav-label">MARKETPLACE</span>
        <nav className="dashboard-nav">
          <Link to="/listings"><span>⌕</span> Explore</Link>
          <Link to="/my-orders"><span>☷</span> My Orders</Link>
          <Link to="/cart"><span>🛒</span> Cart</Link>
          <Link to="/profile"><span>♙</span> Profile</Link>
        </nav>

        <div className="dashboard-sidebar-bottom">
          <span className="sidebar-campus-icon">🏫</span>
          <strong>Your campus. Your marketplace.</strong>
          <small>Built for student communities.</small>
          <Link to="/" aria-label="Go to home">⌂ Home</Link>
          <button type="button" onClick={handleLogout}>Log out</button>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-eyebrow">CAMPUSMART / SELLER PANEL</span>
            <h1>Seller <span>Dashboard</span></h1>
            <p>Track your store performance and recent activity.</p>
          </div>

          <div className="dashboard-header-actions">
            <button
              className="home-nav-theme"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button
              className="dashboard-refresh-button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <span className={refreshing ? 'refresh-spinning' : ''}>↻</span>
              {refreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div>
            <span>✦ YOUR CAMPUS. YOUR STORE.</span>
            <h2>Welcome back to your<br />Campus<span>Mart</span> workspace!</h2>
            <p>Your store overview, customer orders and performance — all in one place.</p>
            <Link to="/seller/listings/new">＋ Add New Product</Link>
          </div>
          <div className="dashboard-welcome-art">
  <span className="campus-main-icon">🏫</span>

  <span className="campus-float-item float-book">📚</span>
  <span className="campus-float-item float-cap">🎓</span>
  <span className="campus-float-item float-bag">🛍️</span>
  <span className="campus-float-item float-star">✦</span>
  <span className="campus-float-item float-box">📦</span>
  <span className="campus-float-item float-sparkle">✧</span>
</div>
          <div className="dashboard-welcome-decoration">✦</div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span>STORE PERFORMANCE</span>
              <h2>Your Store at a Glance</h2>
            </div>
            <small><i /> LIVE STORE DATA</small>
          </div>

          <div className="dashboard-stats-grid">
            {stats.map((stat, index) => (
              <article className={`dashboard-stat-card ${stat.color}`} key={stat.label}>
                <div className="dashboard-stat-top">
                  <span className="dashboard-stat-icon">{stat.icon}</span>
                  <span className="dashboard-stat-spark">✦</span>
                </div>
                <h3>{stat.value}</h3>
                <strong>{stat.label}</strong>
                <p>{stat.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span>ORDER INSIGHTS</span>
              <h2>Sales & Order Analytics</h2>
            </div>
          </div>

          <div className="dashboard-analytics-grid">
            <article className="dashboard-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <small>ORDER DISTRIBUTION</small>
                  <h3>Order Status</h3>
                </div>
                <strong>{orders.length}<small> total</small></strong>
              </div>

              <div
                className="dashboard-donut"
                style={{
                  background: `conic-gradient(
                    #e58a55 0% ${orders.length ? counts.pending / orders.length * 100 : 0}%,
                    #34785c ${orders.length ? counts.pending / orders.length * 100 : 0}% ${orders.length ? (counts.pending + counts.confirmed) / orders.length * 100 : 0}%,
                    #a8bca8 ${orders.length ? (counts.pending + counts.confirmed) / orders.length * 100 : 0}% ${orders.length ? (counts.pending + counts.confirmed + counts.completed) / orders.length * 100 : 0}%,
                    #c85c52 ${orders.length ? (counts.pending + counts.confirmed + counts.completed) / orders.length * 100 : 0}% 100%
                  )`,
                }}
              >
                <div>
                  <strong>{orders.length}</strong>
                  <span>Total Orders</span>
                </div>
              </div>

              <div className="dashboard-legend">
                <div><i className="pending-dot" /><span>Pending</span><strong>{counts.pending}</strong></div>
                <div><i className="confirmed-dot" /><span>Confirmed</span><strong>{counts.confirmed}</strong></div>
                <div><i className="completed-dot" /><span>Completed</span><strong>{counts.completed}</strong></div>
                <div><i className="cancelled-dot" /><span>Cancelled</span><strong>{counts.cancelled}</strong></div>
              </div>
            </article>

            <article className="dashboard-panel activity-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <small>LAST 7 DAYS</small>
                  <h3>Order Activity</h3>
                </div>
                <span className="activity-badge">7 DAYS</span>
              </div>

              <div className="dashboard-activity-chart">
                {activity.map(day => (
                  <div className="activity-column" key={day.label}>
                    <strong>{day.count}</strong>
                    <div className="activity-bar-track">
                      <div
                        className="activity-bar"
                        style={{ height: `${Math.max((day.count / maxActivity) * 100, day.count ? 8 : 3)}%` }}
                      />
                    </div>
                    <small>{day.label}</small>
                  </div>
                ))}
              </div>
              <p className="activity-caption">Daily orders placed by campus students.</p>
            </article>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading recent-heading">
            <div>
              <span>LATEST STORE ACTIVITY</span>
              <h2>Recent Orders</h2>
              <p>Your latest five customer orders.</p>
            </div>
            <Link to="/seller/orders" className="dashboard-view-all">View All Orders →</Link>
          </div>

          <div className="dashboard-orders-panel">
            <div className="dashboard-orders-toolbar">
              <input
                type="search"
                placeholder="Search recent orders..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option>All</option>
                <option>Pending</option>
                <option>Confirmed</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="dashboard-empty">
                <span>🛍️</span>
                <h3>No matching orders</h3>
                <p>Recent customer purchases will appear here.</p>
              </div>
            ) : (
              <div className="dashboard-table-scroll">
                <table className="dashboard-orders-table">
                  <thead>
                    <tr>
                      <th>ORDER</th>
                      <th>PRODUCTS</th>
                      <th>DATE</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td><strong className="dashboard-order-id">#{order.id}</strong></td>
                        <td className="dashboard-product-cell">{getProductNames(order)}</td>
                        <td>{formatDate(order.created_at)}</td>
                        <td><strong className="dashboard-amount">{formatAmount(order.total_amount)}</strong></td>
                        <td>
                          <span className={`dashboard-status ${getStatusClass(order.status)}`}>
                            {order.status || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <footer className="dashboard-footer">
          <strong>CampusMart</strong>
          <span>Seller Workspace · Your campus marketplace</span>
        </footer>
      </section>
    </main>
  )
}

export default SellerDashboard
