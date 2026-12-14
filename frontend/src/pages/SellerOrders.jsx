
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './SellerOrders.css'

const STATUS_OPTIONS = {
  placed: [
    { value: 'shipped', label: 'Mark as Shipped' },
    { value: 'cancelled', label: 'Cancel Item' },
  ],
  shipped: [
    { value: 'delivered', label: 'Mark as Delivered' },
  ],
  delivered: [],
  cancelled: [],
}

function SellerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [updatingItem, setUpdatingItem] = useState(null)

  async function loadOrders(isRefresh = false) {
    isRefresh ? setRefreshing(true) : setLoading(true)
    setError('')

    try {
      const data = await apiFetch('/seller/orders/')
      setOrders(Array.isArray(data) ? data : data?.results || [])
    } catch (err) {
      setError(err.message || 'Unable to load orders.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  async function updateStatus(orderId, itemId, newStatus) {
    setUpdatingItem(itemId)

    try {
      const updated = await apiFetch(
        `/seller/orders/${itemId}/status/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        }
      )

      setOrders(previous =>
        previous.map(order =>
          order.id === orderId
            ? { ...order, ...updated }
            : order
        )
      )
    } catch (err) {
      alert(err.message || 'Unable to update item status.')
    } finally {
      setUpdatingItem(null)
    }
  }

  const orderItems = useMemo(() => {
    return orders.flatMap(order =>
      (order.items || []).map(item => ({
        ...item,
        orderId: order.id,
        buyer: order.buyer,
        buyer_name: order.buyer_name,
        created_at: order.created_at,
        payment_method: order.payment_method,
        meetup_point: order.meetup_point,
        meetup_date: order.meetup_date,
        meetup_time: order.meetup_time,
        orderStatus: order.status,
        itemAmount: Number(item.price || 0) * Number(item.quantity || 1),
      }))
    )
  }, [orders])

  const counts = useMemo(() => ({
    total: orders.length,
    pending: orderItems.filter(item => item.status === 'placed').length,
    confirmed: orderItems.filter(item => item.status === 'shipped').length,
    completed: orderItems.filter(item => item.status === 'delivered').length,
    cancelled: orderItems.filter(item => item.status === 'cancelled').length,
  }), [orders, orderItems])

  const filteredItems = useMemo(() => {
    return [...orderItems]
      .filter(item => {
        const buyer = typeof item.buyer === 'object'
          ? item.buyer?.username || item.buyer?.name || ''
          : String(item.buyer || '')

        const query = search.toLowerCase()

        const matchesSearch =
          String(item.orderId).includes(query) ||
          buyer.toLowerCase().includes(query) ||
          (item.title || '').toLowerCase().includes(query)

        const matchesStatus =
          statusFilter === 'All' ||
          item.status === statusFilter

        return matchesSearch && matchesStatus
      })
      .sort((a, b) =>
        new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
  }, [orderItems, search, statusFilter])

  const totalAmount = orderItems.reduce(
    (sum, item) => sum + item.itemAmount,
    0
  )

  function formatAmount(amount) {
    return Number(amount || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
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

  function getBuyerName(item) {
    if (item.buyer_name) {
      return item.buyer_name
    }
  
    if (typeof item.buyer === 'object' && item.buyer) {
      return item.buyer.username || item.buyer.name || 'Customer'
    }
  
    return 'Customer'
  }

  function getStatusLabel(status) {
    const labels = {
      placed: 'Placed',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    }

    return labels[status] || 'Unknown'
  }

  function getStatusClass(status) {
    return status?.toLowerCase().replace(/\s+/g, '-') || 'placed'
  }

  if (loading) {
    return (
      <main className="seller-dashboard-page dashboard-loading">
        <div className="dashboard-spinner" />
        <h2>Loading customer orders...</h2>
        <p>Please wait while we prepare your order workspace.</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="seller-dashboard-page dashboard-loading">
        <span className="dashboard-error-icon">⚠️</span>
        <h2>Unable to load orders</h2>
        <p>{error}</p>
        <button
          className="dashboard-retry-button"
          onClick={() => loadOrders()}
        >
          Try Again
        </button>
      </main>
    )
  }

  return (
    <main className="seller-dashboard-page">
      <div className="dashboard-container">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-breadcrumb">
              CAMPUSMART / SELLER PANEL / ORDERS
            </span>
            <h1>Customer <span>Orders</span></h1>
            <p>Manage each product purchase independently.</p>
          </div>

          <div className="dashboard-header-badge">
            <span>🛍️</span>
            <div>
              <strong>Order Management</strong>
              <small>Track every product handover</small>
            </div>
          </div>
        </header>

        <section className="dashboard-hero">
          <div className="dashboard-hero-content">
            <span className="dashboard-hero-label">
              ✦ YOUR CAMPUS. YOUR CUSTOMERS.
            </span>
            <h2>
              Every order is a
              <br />
              new <span>opportunity!</span>
            </h2>
            <p>
              Manage each sold product separately. Update its progress
              from placed to shipped and delivered.
            </p>
            <button
              className="dashboard-hero-btn"
              onClick={() => loadOrders(true)}
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : 'Refresh Orders'}
              <span>↻</span>
            </button>
          </div>

          <div className="dashboard-campus-art">
            <div className="campus-art-circle" />
            <div className="campus-art-building">🏫</div>
            <div className="campus-art-item item-one">📦</div>
            <div className="campus-art-item item-two">🛍️</div>
            <div className="campus-art-item item-three">✨</div>
            <span className="campus-art-caption">CAMPUS MARKETPLACE</span>
          </div>
        </section>

        <section className="dashboard-overview-section">
          <div className="dashboard-section-title">
            <div>
              <span className="dashboard-section-label">ORDER OVERVIEW</span>
              <h2>Your Order Statistics</h2>
              <p>Product-level status across your customer orders.</p>
            </div>
            <span className="dashboard-data-label">
              <i /> LIVE STATISTICS
            </span>
          </div>

          <div className="dashboard-kpi-grid">
            {[
              {
                title: 'Total Orders',
                value: counts.total,
                icon: '📋',
                note: 'Orders containing your products',
                color: 'green',
              },
              {
                title: 'Placed',
                value: counts.pending,
                icon: '⏳',
                note: 'Waiting to be processed',
                color: 'orange',
              },
              {
                title: 'Shipped',
                value: counts.confirmed,
                icon: '🤝',
                note: 'Ready for handover',
                color: 'cream',
              },
              {
                title: 'Delivered',
                value: counts.completed,
                icon: '✅',
                note: 'Successfully handed over',
                color: 'dark',
              },
            ].map((item, index) => (
              <article
                className={`dashboard-kpi-card ${item.color}`}
                key={item.title}
                style={{ animationDelay: `${index * 0.12}s` }}
              >
                <div className="kpi-card-top">
                  <span className="kpi-icon">{item.icon}</span>
                  <span className="kpi-decoration">✦</span>
                </div>
                <h3>{item.value}</h3>
                <strong>{item.title}</strong>
                <p>{item.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-analytics-section">
          <div className="dashboard-section-title">
            <div>
              <span className="dashboard-section-label">ORDER INSIGHTS</span>
              <h2>Item Status Overview</h2>
              <p>Track the progress of each product independently.</p>
            </div>
          </div>

          <div className="dashboard-analytics-grid">
            <div className="dashboard-status-panel">
              <div className="status-panel-heading">
                <div>
                  <span>ITEM DISTRIBUTION</span>
                  <h3>Status Breakdown</h3>
                </div>
                <div className="status-total">
                  <strong>{orderItems.length}</strong>
                  <small>Total Items</small>
                </div>
              </div>

              <div className="status-distribution">
                {[
                  ['pending', counts.pending],
                  ['confirmed', counts.confirmed],
                  ['completed', counts.completed],
                  ['cancelled', counts.cancelled],
                ].map(([status, count]) => (
                  <div
                    key={status}
                    className={`status-segment ${status}`}
                    style={{
                      width: orderItems.length
                        ? `${count / orderItems.length * 100}%`
                        : '0%',
                    }}
                    title={`${status}: ${count}`}
                  />
                ))}
              </div>

              <div className="status-breakdown">
                {[
                  ['Placed', counts.pending, 'pending', 'Waiting to be processed', 'placed'],
                  ['Shipped', counts.confirmed, 'confirmed', 'Ready for handover', 'shipped'],
                  ['Delivered', counts.completed, 'completed', 'Successfully handed over', 'delivered'],
                  ['Cancelled', counts.cancelled, 'cancelled', 'Cancelled items', 'cancelled'],
                ].map(([label, count, color, description, value]) => (
                  <button
                    type="button"
                    className="status-breakdown-item status-breakdown-link"
                    key={label}
                    onClick={() => setStatusFilter(value)}
                  >
                    <div className="status-breakdown-left">
                      <span className={`status-dot ${color}`} />
                      <div>
                        <strong>{label}</strong>
                        <small>{description}</small>
                      </div>
                    </div>
                    <span className="status-number">{count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="dashboard-order-highlight">
              <span className="order-highlight-icon">💰</span>
              <span className="dashboard-section-label">YOUR PRODUCT VALUE</span>
              <h3>{formatAmount(totalAmount)}</h3>
              <p>
                Combined value of your products in customer orders.
                Update each product as it moves towards handover.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('placed')
                  document
                    .getElementById('seller-order-management')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Review Placed Items →
              </button>
            </div>
          </div>
        </section>

        <section
          className="dashboard-recent-section"
          id="seller-order-management"
        >
          <div className="dashboard-section-title">
            <div>
              <span className="dashboard-section-label">SELLER WORKSPACE</span>
              <h2>Manage Sold Products</h2>
              <p>Each row represents one product in a customer order.</p>
            </div>
            <button
              className="dashboard-refresh-button"
              onClick={() => loadOrders(true)}
              disabled={refreshing}
            >
              <span className={refreshing ? 'refresh-spinning' : ''}>↻</span>
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          <div className="dashboard-status-panel">
            <div
              className="dashboard-heading-actions"
              style={{ marginBottom: 20 }}
            >
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search order ID, customer or product..."
                aria-label="Search orders"
                style={{
                  flex: 1,
                  minWidth: 200,
                  padding: '12px 15px',
                  border: '1px solid #e5d9cb',
                  borderRadius: 10,
                  font: 'inherit',
                }}
              />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                aria-label="Filter by item status"
                style={{
                  padding: '12px 15px',
                  border: '1px solid #e5d9cb',
                  borderRadius: 10,
                  color: '#173b32',
                  font: 'inherit',
                }}
              >
                <option value="All">All Statuses</option>
                <option value="placed">Placed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="recent-orders-table-wrap">
              {filteredItems.length === 0 ? (
                <div className="recent-orders-empty">
                  <span>🛍️</span>
                  <h3>No matching products</h3>
                  <p>Try changing your search or status filter.</p>
                </div>
              ) : (
                <table className="recent-orders-table">
                  <thead>
                    <tr>
                      <th>ORDER</th>
                      <th>PRODUCT</th>
                      <th>CUSTOMER</th>
                      <th>DATE</th>
                      <th>MEETUP</th>
                      <th>ITEM VALUE</th>
                      <th>ITEM STATUS</th>
                      <th>UPDATE STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredItems.map(item => {
                      const options = STATUS_OPTIONS[item.status] || []

                      return (
                        <tr key={item.id}>
                          <td>
                            <strong className="recent-order-id">
                              #{item.orderId}
                            </strong>
                          </td>

                          <td>
                            <div className="recent-product-names">
                              <strong>{item.title || 'Product'}</strong>
                              <small> × {item.quantity || 1}</small>
                            </div>
                          </td>

                          <td>{getBuyerName(item)}</td>

                          <td>{formatDate(item.created_at)}</td>

                          <td>
                            <strong>{item.meetup_point || '—'}</strong>
                            <small>
                              {item.meetup_date
                                ? `${formatDate(item.meetup_date)}${item.meetup_time ? `, ${item.meetup_time.slice(0, 5)}` : ''}`
                                : 'Schedule not specified'}
                            </small>
                          </td>

                          <td>
                            <strong className="recent-order-amount">
                              {formatAmount(item.itemAmount)}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`recent-order-status ${getStatusClass(item.status)}`}
                            >
                              {getStatusLabel(item.status)}
                            </span>
                          </td>

                          <td>
                            {options.length === 0 ? (
                              <span>—</span>
                            ) : (
                              <select
                                value=""
                                disabled={updatingItem === item.id}
                                onChange={e => {
                                  if (e.target.value) {
                                    updateStatus(
                                      item.orderId,
                                      item.id,
                                      e.target.value
                                    )
                                  }
                                }}
                                aria-label={`Update product ${item.title} in order ${item.orderId}`}
                              >
                                <option value="">
                                  {updatingItem === item.id
                                    ? 'Updating...'
                                    : 'Change status'}
                                </option>

                                {options.map(option => (
                                  <option
                                    value={option.value}
                                    key={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <p
              style={{
                color: '#839087',
                fontSize: 11,
                marginTop: 16,
              }}
            >
              Showing {filteredItems.length} of {orderItems.length} products
              across {orders.length} orders
            </p>
          </div>
        </section>

        <section className="dashboard-actions-section">
          <div className="dashboard-section-title">
            <div>
              <span className="dashboard-section-label">QUICK ACCESS</span>
              <h2>Manage Your Store</h2>
            </div>
          </div>

          <div className="dashboard-action-grid">
            <Link
              to="/seller/dashboard"
              className="dashboard-action-card"
            >
              <span className="dashboard-action-icon">📊</span>
              <div>
                <strong>Seller Dashboard</strong>
                <small>View your store analytics.</small>
              </div>
              <b>→</b>
            </Link>

            <Link
              to="/seller/listings"
              className="dashboard-action-card"
            >
              <span className="dashboard-action-icon">📦</span>
              <div>
                <strong>My Listings</strong>
                <small>View and manage your products.</small>
              </div>
              <b>→</b>
            </Link>

            <Link
              to="/seller/listings/new"
              className="dashboard-action-card"
            >
              <span className="dashboard-action-icon">＋</span>
              <div>
                <strong>Add New Product</strong>
                <small>Publish another campus product.</small>
              </div>
              <b>→</b>
            </Link>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>✦</span>
          <strong>CampusMart</strong>
          <small>Seller Workspace · Your campus marketplace</small>
        </footer>
      </div>
    </main>
  )
}

export default SellerOrders
