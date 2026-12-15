
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiFetch } from '../api'
import ClosePageButton from '../components/ClosePageButton'
import '../App.css'
import './OrderDetail.css'

function OrderDetail() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    let active = true
    let hasLoaded = false

    async function loadOrder() {
      try {
        const data = await apiFetch(`/orders/${id}/`)
        if (active) {
          setOrder(data)
          setError('')
          hasLoaded = true
        }
      } catch (err) {
        if (active && !hasLoaded) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrder()
    const intervalId = window.setInterval(loadOrder, 30000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [id])

  async function handleCancelOrder() {
    setCancelling(true)
    setCancelError('')

    try {
      const updatedOrder = await apiFetch(`/orders/${id}/cancel/`, {
        method: 'POST',
      })
      setOrder(updatedOrder)
    } catch (err) {
      setCancelError(err.message)
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <main className="orderdetail-page">
        <div className="orderdetail-overlay" />
        <div className="orderdetail-loading">
          <span className="orderdetail-loader" />
          <h2>Loading order details...</h2>
          <p>Getting your order information ready.</p>
        </div>
      </main>
    )
  }

  if (error || !order) {
    return (
      <main className="orderdetail-page">
        <div className="orderdetail-overlay" />
        <div className="orderdetail-state-card">
          <ClosePageButton to="/my-orders" />
          <span className="orderdetail-state-icon">!</span>
          <h2>Unable to load order</h2>
          <p>{error || 'Order not found.'}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="orderdetail-page">
      <div className="orderdetail-overlay" />

      <div className="orderdetail-floating-items" aria-hidden="true">
        <span className="orderdetail-float float-book">📚</span>
        <span className="orderdetail-float float-laptop">💻</span>
        <span className="orderdetail-float float-headphone">🎧</span>
        <span className="orderdetail-float float-bag">🎒</span>
        <span className="orderdetail-float float-camera">📷</span>
        <span className="orderdetail-float float-cycle">🚲</span>
      </div>

      <div className="orderdetail-container">
        <ClosePageButton to="/my-orders" />
        <header className="orderdetail-header">
          <div className="orderdetail-heading">
  <h1>
    Order <span>Details.</span>
  </h1>
</div>
        </header>

        <section className="orderdetail-card">
          {location.state?.justPlaced && order.status !== 'Cancelled' && (
            <div className="order-confirmation" role="status">
              <span className="order-confirmation-icon" aria-hidden="true">✓</span>
              <div>
                <h2>Order placed successfully!</h2>
                <p>Your order is waiting for seller confirmation.</p>
              </div>
            </div>
          )}

          <div className="orderdetail-card-top">
            <div className="orderdetail-id-group">
              <span className="orderdetail-box-icon">📦</span>
              <div>
                <span className="orderdetail-small-label">ORDER ID</span>
                <h2>#{order.id}</h2>
              </div>
            </div>

            <div className="order-tracking" aria-label="Order tracking">
              <h3>Order tracking</h3>
              <ol>
                {['Pending', 'Confirmed', 'Completed'].map((status) => {
                  const current = ['Pending', 'Confirmed', 'Completed'].indexOf(
                    order.status
                  )
                  const step = ['Pending', 'Confirmed', 'Completed'].indexOf(status)

                  return (
                    <li
                      key={status}
                      className={step <= current ? 'tracking-complete' : ''}
                    >
                      <span />
                      {status}
                    </li>
                  )
                })}
              </ol>
            </div>

            <span
              className={`orderdetail-status status-${order.status?.toLowerCase()}`}
            >
              <span className="orderdetail-status-dot" />
              {order.status}
            </span>
          </div>

          <div className="orderdetail-info-grid">
            <div className="orderdetail-info-item">
              <span className="orderdetail-info-icon">💳</span>
              <div>
                <span className="orderdetail-small-label">PAYMENT</span>
                <strong>{order.payment_method}</strong>
              </div>
            </div>

            <div className="orderdetail-info-item">
              <span className="orderdetail-info-icon">📍</span>
              <div>
                <span className="orderdetail-small-label">MEETUP POINT</span>
                <strong>{order.meetup_point}</strong>
              </div>
            </div>

            <div className="orderdetail-info-item">
              <span className="orderdetail-info-icon">📅</span>
              <div>
                <span className="orderdetail-small-label">MEETUP DATE</span>
                <strong>
                  {order.meetup_date
                    ? new Date(`${order.meetup_date}T00:00:00`).toLocaleDateString()
                    : 'Not specified'}
                </strong>
              </div>
            </div>

            <div className="orderdetail-info-item">
              <span className="orderdetail-info-icon">🕒</span>
              <div>
                <span className="orderdetail-small-label">MEETUP TIME</span>
                <strong>
                  {order.meetup_time
                    ? new Date(`1970-01-01T${order.meetup_time}`).toLocaleTimeString(
                      [],
                      { hour: 'numeric', minute: '2-digit' }
                    )
                    : 'Not specified'}
                </strong>
              </div>
            </div>
          </div>

          <div className="orderdetail-products">
            <div className="orderdetail-section-heading">
              <h3>Products</h3>
              <span>{order.items?.length || 0} items</span>
            </div>

            {order.items?.map((item) => (
              <div className="orderdetail-product-row" key={item.id}>
                <span className="orderdetail-product-icon">🛒</span>
                <span className="orderdetail-product-name">
                  {item.title}
                </span>
                <span className="orderdetail-product-quantity">
                  × {item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="orderdetail-card-bottom">
            <div className="orderdetail-total">
              <span>TOTAL AMOUNT</span>
              <strong>₹{order.total_amount}</strong>
            </div>

            <Link to="/listings" className="orderdetail-shopping-btn">
              Continue Shopping →
            </Link>
          </div>

          {order.status === 'Cancelled' && (
            <p className="order-cancelled-message" role="status">
              This order has been cancelled.
            </p>
          )}
          {cancelError && (
            <p className="order-cancel-error" role="alert">{cancelError}</p>
          )}
          {order.status === 'Pending' && (
            <button
              type="button"
              className="order-cancel-button"
              onClick={handleCancelOrder}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel order'}
            </button>
          )}
        </section>

        <footer className="orderdetail-footer">
          💚 Made for students, by the campus community.
        </footer>
      </div>
    </main>
  )
}

export default OrderDetail
