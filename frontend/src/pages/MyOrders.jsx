
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './MyOrders.css'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await apiFetch('/orders/my-orders/')
        setOrders(data.results || data)
      } catch (err) {
        setError(err.message || 'Unable to load your orders.')
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [])

  const floatingProducts = (
    <div className="myorders-floating-products" aria-hidden="true">
      <span className="myorders-float-item item-one">📚</span>
      <span className="myorders-float-item item-two">🎧</span>
      <span className="myorders-float-item item-three">💻</span>
      <span className="myorders-float-item item-four">📱</span>
      <span className="myorders-float-item item-five">🖱️</span>
      <span className="myorders-float-item item-six">🎒</span>
    </div>
  )

  if (loading) {
    return (
      <main className="myorders-page">
        {floatingProducts}
        <div className="myorders-loading">
          <span className="myorders-loader"></span>
          <p>Loading your orders...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="myorders-page">
        {floatingProducts}
        <div className="myorders-error">
          <span>⚠️</span>
          <h2>Unable to load orders</h2>
          <p>{error}</p>
          <Link to="/listings" className="myorders-action-btn">
            Back to marketplace
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="myorders-page">
      {floatingProducts}

      <div className="myorders-container">
        <header className="myorders-header">
          <Link to="/listings" className="myorders-back-link">
            <span>←</span> Back to marketplace
          </Link>

          <div className="myorders-hero">
            <div className="myorders-heading">
              <span className="myorders-eyebrow">
                ✦ YOUR CAMPUSMART ACTIVITY
              </span>

              <h1>
                My <span>Orders.</span>
              </h1>

              <p>
                Keep track of your purchases and stay updated on your orders.
                Every order connects our campus community.
              </p>

              <div className="myorders-count">
                <span className="myorders-count-icon">📦</span>
                <div>
                  <strong>{orders.length}</strong>
                  <span>{orders.length === 1 ? 'Order' : 'Orders'}</span>
                </div>
              </div>
            </div>

            <div className="myorders-hero-visual">
              <img
                src="https://ik.imagekit.io/zuxeumnng/campusmart/Asserts/Buy.png?updatedAt=1757882682300"
                alt="Students exchanging items on campus"
              />

              <div className="myorders-photo-tag">
                <span className="myorders-photo-dot"></span>
                Made for campus connections
              </div>
            </div>
          </div>
        </header>

        <section className="myorders-list-section">
          <div className="myorders-section-heading">
            <div>
              <span className="myorders-section-eyebrow">
                YOUR PURCHASE HISTORY
              </span>
              <h2>Recent Orders</h2>
            </div>

            <span className="myorders-total-label">
              {orders.length} total
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="myorders-empty">
              <div className="myorders-empty-icon">🛍️</div>
              <h2>No orders yet</h2>
              <p>
                Your campus finds will appear here once you place an order.
              </p>
              <Link to="/listings" className="myorders-action-btn">
                Explore marketplace
              </Link>
            </div>
          ) : (
            <div className="myorders-list">
              {orders.map((order) => (
                <article className="myorders-card" key={order.id}>
                  <div className="myorders-card-top">
                    <div>
                      <span className="myorders-order-label">ORDER ID</span>
                      <h3>#{order.id}</h3>
                    </div>

                    <span
                      className={`myorders-status ${String(
                        order.status || ''
                      ).toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="myorders-card-divider"></div>

                  <div className="myorders-card-info">
                    <div>
                      <span>Payment method</span>
                      <strong>
                        {order.payment_method || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Meetup point</span>
                      <strong>
                        {order.meetup_point || 'Not specified'}
                      </strong>
                    </div>

                    <div>
                      <span>Total amount</span>
                      <strong className="myorders-price">
                        ₹{Number(
                          order.total_amount ?? order.total ?? 0
                        ).toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  {Array.isArray(order.items) && order.items.length > 0 && (
                    <div className="myorders-items">
                      <span className="myorders-items-heading">
                        ORDER ITEMS
                      </span>

                      {order.items.map((item, index) => (
                        <div
                          className="myorders-item-row"
                          key={item.id || index}
                        >
                          <span>📦</span>
                          <div>
                            <strong>
                              {item.listing_title || item.title || 'Product'}
                            </strong>
                            <small>Quantity: {item.quantity || 1}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="myorders-card-footer">
                    <span>CampusMart purchase</span>
                    <Link
                      to={`/orders/${order.id}`}
                      className="myorders-details-link"
                    >
                      View details <span>→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="myorders-footer">
          <span>✦</span>
          Every purchase supports your campus community.
        </footer>
      </div>
    </main>
  )
}

export default MyOrders
