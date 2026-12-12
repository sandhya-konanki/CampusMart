
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './Cart.css'

function Cart() {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  async function loadCart() {
    try {
      setLoading(true)
      setError('')

      const data = await apiFetch('/cart/')
      setCartItems(data.items || [])
      setMessage(
        data.restricted_items_removed
          ? `${data.restricted_items_removed} Senior Deal item(s) were removed because they are available only to 3rd and 4th year students.`
          : ''
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCart()
  }, [])

  async function updateQuantity(item, newQuantity) {
    if (newQuantity < 1) return

    try {
      setMessage('')

      await apiFetch(`/cart/items/${item.id}/update/`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: newQuantity }),
      })

      await loadCart()
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function removeItem(itemId) {
    try {
      setMessage('')

      await apiFetch(`/cart/items/${itemId}/delete/`, {
        method: 'DELETE',
      })

      setCartItems((currentItems) =>
        currentItems.filter((item) => item.id !== itemId)
      )

      setMessage('Item removed from cart.')
    } catch (err) {
      setMessage(err.message)
    }
  }

  const totalAmount = cartItems.reduce(
    (total, item) =>
      total + Number(item.listing_price) * item.quantity,
    0
  )

  if (loading) {
    return (
      <div className="cart-page">
        <div className="cart-floating-items" aria-hidden="true">
          <span>📚</span>
          <span>💻</span>
          <span>🎧</span>
          <span>🎒</span>
        </div>
        <div className="cart-loading">
          <div className="cart-loader"></div>
          <h2>Loading your cart...</h2>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="cart-page">
        <div className="cart-floating-items" aria-hidden="true">
          <span>📚</span>
          <span>💻</span>
          <span>🎧</span>
        </div>
        <div className="cart-glass-card cart-error">
          <h2>Unable to load cart</h2>
          <p>{error}</p>
          <button className="cart-primary-btn" onClick={loadCart}>
            Try Again
          </button>
          <Link to="/listings">← Back to marketplace</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="cart-background-overlay"></div>

      <div className="cart-floating-items" aria-hidden="true">
        <span className="float-item float-book">📚</span>
        <span className="float-item float-laptop">💻</span>
        <span className="float-item float-headphone">🎧</span>
        <span className="float-item float-bag">🛍️</span>
        <span className="float-item float-backpack">🎒</span>
        <span className="float-item float-calculator">🧮</span>
      </div>

      <main className="cart-main">
        <div className="cart-glass-card">

          <Link to="/listings" className="cart-back-link">
            <span>←</span> Back to marketplace
          </Link>

          <div className="cart-heading">
            <div className="cart-heading-icon">🛒</div>
            <div>
              <p className="cart-eyebrow">YOUR CAMPUS SHOPPING</p>
              <h1>Your Shopping Cart</h1>
              <p className="cart-subtitle">
                Everything you love, in one place.
              </p>
            </div>
          </div>

          {message && (
            <div className="cart-message">
              <span>✓</span> {message}
            </div>
          )}

          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <div className="empty-cart-icon">🛍️</div>
              <h3>Your cart is waiting!</h3>
              <p>
                Your next campus favourite is just around the corner.
              </p>
              <Link to="/listings" className="cart-primary-btn">
                Explore Products →
              </Link>
            </div>
          ) : (
            <>
              <div className="cart-items-list">
                {cartItems.map((item) => (
                  <div className="cart-product-row" key={item.id}>
                    <div className="cart-product-icon">📦</div>

                    <div className="cart-product-info">
                      <h3>{item.listing_title}</h3>
                      <p className="cart-product-price">
                        ₹{Number(item.listing_price).toFixed(2)}
                      </p>

                      <div className="cart-quantity-control">
                        <button
                          onClick={() =>
                            updateQuantity(item, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(item, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-product-total">
                      <strong>
                        ₹
                        {(
                          Number(item.listing_price) * item.quantity
                        ).toFixed(2)}
                      </strong>

                      <button
                        className="cart-remove-btn"
                        onClick={() => removeItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="cart-summary-line">
                  <span>Items in your cart</span>
                  <strong>{cartItems.length}</strong>
                </div>

                <div className="cart-summary-total">
                  <span>Total Amount</span>
                  <strong>₹{totalAmount.toFixed(2)}</strong>
                </div>

                <button
                  className="cart-primary-btn cart-checkout-btn"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout <span>→</span>
                </button>

                <Link
                  to="/listings"
                  className="cart-continue-link"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </>
          )}

          <div className="cart-footer-note">
            <span>💚</span>
            Made for students, by the campus community.
          </div>
        </div>
      </main>
    </div>
  )
}

export default Cart
