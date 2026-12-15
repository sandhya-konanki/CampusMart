
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import ClosePageButton from '../components/ClosePageButton'
import '../App.css'
import './Checkout.css'

function Checkout() {
  const navigate = useNavigate()

  const [cartItems, setCartItems] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [meetupPoint, setMeetupPoint] = useState('')
  const [meetupDate, setMeetupDate] = useState('')
  const [meetupTime, setMeetupTime] = useState('')
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [error, setError] = useState('')

  const date = new Date()
  const minMeetupDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')

  useEffect(() => {
    async function loadCart() {
      try {
        const data = await apiFetch('/cart/')
        setCartItems(data.items || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadCart()
  }, [])

  const totalAmount = cartItems.reduce(
    (total, item) =>
      total + Number(item.listing_price) * item.quantity,
    0
  )

  async function handlePlaceOrder(event) {
    event.preventDefault()
    setError('')

    if (!cartItems.length) {
      setError('Your cart is empty.')
      return
    }

    setPlacingOrder(true)

    try {
      const order = await apiFetch('/orders/checkout/', {
        method: 'POST',
        body: JSON.stringify({
          payment_method: paymentMethod,
          meetup_point: meetupPoint,
          meetup_date: meetupDate,
          meetup_time: meetupTime,
        }),
      })

      navigate(`/orders/${order.id}`, {
        state: { order, justPlaced: true },
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setPlacingOrder(false)
    }
  }

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="checkout-loading">
          <div className="checkout-loader"></div>
          <h2>Preparing your checkout...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <div className="checkout-background-overlay"></div>

      <div className="checkout-floating-items" aria-hidden="true">
        <span className="checkout-float float-book">📚</span>
        <span className="checkout-float float-laptop">💻</span>
        <span className="checkout-float float-headphone">🎧</span>
        <span className="checkout-float float-bag">🛍️</span>
        <span className="checkout-float float-backpack">🎒</span>
        <span className="checkout-float float-calculator">🧮</span>
      </div>

      <main className="checkout-main">
        <div className="checkout-glass-card">
          <ClosePageButton to="/cart" />

          <div className="checkout-heading">
            <div className="checkout-heading-icon">🛒</div>
            <div>
              <p className="checkout-eyebrow">ALMOST YOURS!</p>
              <h1>Checkout</h1>
              <p>One last step to complete your campus purchase.</p>
            </div>
          </div>

          <div className="checkout-content">
            <section className="checkout-summary">
              <div className="checkout-section-heading">
                <span>📦</span>
                <h2>Order Summary</h2>
              </div>

              {cartItems.length === 0 ? (
                <div className="checkout-empty">
                  <span>🛍️</span>
                  <h3>Your cart is empty</h3>
                  <p>Add products before proceeding to checkout.</p>
                  <Link to="/listings">Explore Products →</Link>
                </div>
              ) : (
                <>
                  <div className="checkout-products">
                    {cartItems.map((item) => (
                      <div className="checkout-product" key={item.id}>
                        <div className="checkout-product-icon">🎁</div>

                        <div className="checkout-product-details">
                          <h3>{item.listing_title}</h3>
                          <p>Quantity: {item.quantity}</p>
                        </div>

                        <strong>
                          ₹
                          {(
                            Number(item.listing_price) * item.quantity
                          ).toFixed(2)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="checkout-total">
                    <span>Total Amount</span>
                    <strong>₹{totalAmount.toFixed(2)}</strong>
                  </div>
                </>
              )}
            </section>

            <section className="checkout-form-section">
              <div className="checkout-section-heading">
                <span>💳</span>
                <h2>Payment & Meetup Details</h2>
              </div>

              <form onSubmit={handlePlaceOrder}>
                <div className="checkout-field">
                  <label htmlFor="paymentMethod">Payment Method</label>

                  <div className="checkout-payment-options">
                    <button
                      type="button"
                      className={`payment-option ${
                        paymentMethod === 'Cash' ? 'active' : ''
                      }`}
                      onClick={() => setPaymentMethod('Cash')}
                    >
                      <span>💵</span>
                      <span>Cash</span>
                      {paymentMethod === 'Cash' && <span className="payment-check">✓</span>}
                    </button>

                    <button
                      type="button"
                      className={`payment-option ${
                        paymentMethod === 'UPI' ? 'active' : ''
                      }`}
                      onClick={() => setPaymentMethod('UPI')}
                    >
                      <span>📱</span>
                      <span>UPI</span>
                      {paymentMethod === 'UPI' && <span className="payment-check">✓</span>}
                    </button>
                  </div>
                </div>

                <div className="checkout-field">
                  <label htmlFor="meetupPoint">
                    Meetup Point <span>*</span>
                  </label>

                  <input
                    id="meetupPoint"
                    type="text"
                    maxLength={200}
                    value={meetupPoint}
                    onChange={(event) => setMeetupPoint(event.target.value)}
                    placeholder="Example: College Library"
                    required
                  />

                  <small>Choose a convenient place to meet the seller.</small>
                </div>

                <div className="checkout-field">
                  <label htmlFor="meetupDate">
                    Meetup Date <span>*</span>
                  </label>

                  <input
                    id="meetupDate"
                    type="date"
                    min={minMeetupDate}
                    value={meetupDate}
                    onChange={(event) => setMeetupDate(event.target.value)}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="meetupTime">
                    Meetup Time <span>*</span>
                  </label>

                  <input
                    id="meetupTime"
                    type="time"
                    value={meetupTime}
                    onChange={(event) => setMeetupTime(event.target.value)}
                    required
                  />
                </div>

                {error && (
                  <div className="checkout-error">
                    ⚠️ {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="checkout-place-order"
                  disabled={placingOrder || !cartItems.length}
                >
                  {placingOrder ? (
                    <>Placing Your Order...</>
                  ) : (
                    <>Place Order <span>→</span></>
                  )}
                </button>

                <p className="checkout-secure-note">
                  🔒 Your order details are securely submitted.
                </p>
              </form>
            </section>
          </div>

          <div className="checkout-footer">
            💚 Supporting your campus community, one purchase at a time.
          </div>
        </div>
      </main>
    </div>
  )
}

export default Checkout
