
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './AddProduct.css'

function AddProduct() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    category: 'Books',
    price: '',
    condition: 'Good',
    hostel: '',
    negotiable: false,
    imageUrl: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const product = await apiFetch('/listings/create/', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
        }),
      })

      alert('🎉 Product published successfully!')
      navigate(`/listing/${product.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="add-product-page">
      <div className="add-product-container">

        <Link to="/listings" className="add-product-back">
          <span>←</span> Back to Marketplace
        </Link>

        <div className="add-product-heading">
          <span className="add-product-eyebrow">
            ✦ CAMPUSMART SELLER CENTER
          </span>

          <h1>
            Sell Your <span>Product</span>
            <span className="heading-tag"> 🏷️</span>
          </h1>

          <p>
            Give your unused items a new home on campus!
            Someone might be looking for exactly what you have.
          </p>
        </div>

        <div className="add-product-layout">

          {/* FORM CARD */}
          <section className="add-product-card">

            <div className="add-product-card-heading">
              <div>
                <span className="form-step-label">LET'S GET STARTED</span>
                <h2>Product Details</h2>
                <p>Fill in the details to list your product.</p>
              </div>

              <div className="add-product-heading-icon">📦</div>
            </div>

            <form onSubmit={handleSubmit} className="add-product-form">

              <div className="form-field">
                <label htmlFor="product-title">Product Title</label>

                <input
                  id="product-title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Example: Python Programming Book"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="product-category">Category</label>

                  <select
                    id="product-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Hostel Essentials">Hostel Essentials</option>
                    <option value="Cycles">Cycles</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="product-condition">Product Condition</label>

                  <select
                    id="product-condition"
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                  >
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="product-price">Price (₹)</label>

                  <div className="price-input-wrap">
                    <span>₹</span>

                    <input
                      id="product-price"
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="Enter product price"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="product-hostel">Hostel / Location</label>

                  <input
                    id="product-hostel"
                    name="hostel"
                    value={formData.hostel}
                    onChange={handleChange}
                    placeholder="Example: Block A"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="product-image">Product Image URL</label>

                <input
                  id="product-image"
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="Paste an image URL (optional)"
                />

                <small className="form-helper">
                  Add an image URL to help buyers see your product.
                </small>
              </div>

              {formData.imageUrl && (
                <div className="add-product-image-preview">
                  <img
                    src={formData.imageUrl}
                    alt="Product preview"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = 'block'
                    }}
                  />
                  <span>PRODUCT PREVIEW</span>
                </div>
              )}

              <label className="negotiable-option">
                <input
                  type="checkbox"
                  name="negotiable"
                  checked={formData.negotiable}
                  onChange={handleChange}
                />

                <span className="custom-check"></span>

                <span className="negotiable-text">
                  <strong>Price is negotiable</strong>
                  <small>Buyers can discuss the price with you.</small>
                </span>

                <span className="negotiable-icon">🤝</span>
              </label>

              {error && (
                <div className="add-product-error">
                  <span>⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                className="publish-product-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="publish-spinner"></span>
                    Publishing...
                  </>
                ) : (
                  <>
                    <span>＋</span>
                    Publish Product
                    <b>→</b>
                  </>
                )}
              </button>

              <p className="publish-note">
                ✦ Your product will be visible in the campus marketplace.
              </p>

            </form>
          </section>

          {/* SIDE INFORMATION */}
          <aside className="add-product-sidebar">

            <div className="seller-tip-card">
              <span className="seller-tip-icon">💡</span>

              <span className="seller-tip-label">SELLER TIP</span>

              <h3>Make your product stand out!</h3>

              <p>
                Clear product titles, honest condition details and
                a good image can help students make their decision.
              </p>

              <div className="seller-tip-decoration">✦</div>
            </div>

            <div className="listing-checklist-card">
              <h3>Before you publish</h3>

              <div className="checklist-item">
                <span>✓</span>
                <p>Choose a clear product title.</p>
              </div>

              <div className="checklist-item">
                <span>✓</span>
                <p>Set a reasonable price.</p>
              </div>

              <div className="checklist-item">
                <span>✓</span>
                <p>Select the correct condition.</p>
              </div>

              <div className="checklist-item">
                <span>✓</span>
                <p>Provide your hostel or location.</p>
              </div>
            </div>

            <div className="campus-market-note">
              <span>🏫</span>
              <div>
                <strong>Made for campus life</strong>
                <p>Buy, sell and share within your campus community.</p>
              </div>
            </div>

          </aside>
        </div>

        <footer className="add-product-footer">
          <span>✦</span>
          <strong>CampusMart</strong>
          <small>Your campus. Your marketplace.</small>
        </footer>

      </div>
    </main>
  )
}

export default AddProduct
