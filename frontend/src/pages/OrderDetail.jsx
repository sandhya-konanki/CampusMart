
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './OrderDetail.css'

function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await apiFetch(`/orders/${id}/`)
        setOrder(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [id])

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
          <span className="orderdetail-state-icon">!</span>
          <h2>Unable to load order</h2>
          <p>{error || 'Order not found.'}</p>
          <Link to="/my-orders" className="orderdetail-primary-btn">
            Back to My Orders →
          </Link>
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
        <header className="orderdetail-header">
          <Link to="/my-orders" className="orderdetail-back-link">
            <span>←</span> Back to My Orders
          </Link>

          <div className="orderdetail-heading">
  <h1>
    Order <span>Details.</span>
  </h1>
</div>
        </header>

        <section className="orderdetail-card">
          <div className="orderdetail-card-top">
            <div className="orderdetail-id-group">
              <span className="orderdetail-box-icon">📦</span>
              <div>
                <span className="orderdetail-small-label">ORDER ID</span>
                <h2>#{order.id}</h2>
              </div>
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

          <div className="orderdetail-address">
            <span className="orderdetail-info-icon">🏠</span>
            <div>
              <span className="orderdetail-small-label">ADDRESS</span>
              <strong>{order.address || 'Not provided'}</strong>
            </div>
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
        </section>

        <footer className="orderdetail-footer">
          💚 Made for students, by the campus community.
        </footer>
      </div>
    </main>
  )
}

export default OrderDetail
