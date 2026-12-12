
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './EditProduct.css'

function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])

  const [formData, setFormData] = useState({
    title: '',
    category: 'Books',
    price: '',
    condition: 'Good',
    hostel: '',
    negotiable: false,
    imageUrl: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProduct() {
      try {
        const product = await apiFetch(`/listings/${id}/`)

        setFormData({
          title: product.title || '',
          category: product.category || 'Books',
          price: product.price || '',
          condition: product.condition || 'Good',
          hostel: product.hostel || '',
          negotiable: product.negotiable || false,
          imageUrl: product.imageUrl || '',
          isSpecialOffer: product.isSpecialOffer || false,
        })
        const categoryData = await apiFetch('/listings/categories/')
        setCategories(categoryData.map((item) => item.name))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  function handleChange(event) {
    const { name, value, type, checked } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      await apiFetch(`/listings/${id}/update/`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
        }),
      })

      alert('Product updated successfully!')
      navigate(`/listing/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="edit-product-page">
        <div className="edit-loading-card">
          <div className="edit-spinner"></div>
          <h2>Loading your product...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="edit-product-page">
      <div className="edit-product-container">

        <Link className="edit-back-link" to={`/listing/${id}`}>
          <span>←</span> Back to Product
        </Link>

        <div className="edit-product-layout">

          <div className="edit-product-intro">
            <span className="edit-eyebrow">CAMPUSMART SELLER STUDIO</span>
            <h1>Edit Your <span>Product.</span></h1>
            <p>
              Make changes to your listing and keep your campus marketplace
              up to date.
            </p>

            <div className="edit-info-card">
              <span className="edit-info-icon">✦</span>
              <div>
                <strong>Your product, your control.</strong>
                <p>Update the details buyers see on CampusMart.</p>
              </div>
            </div>
          </div>

          <div className="edit-form-card">
            <div className="edit-form-heading">
              <div>
                <span>PRODUCT MANAGEMENT</span>
                <h2>Update Listing</h2>
              </div>
              <div className="edit-heading-icon">✎</div>
            </div>

            <form onSubmit={handleSubmit} className="edit-product-form">

              <div className="edit-field">
                <label htmlFor="edit-title">Product Title</label>
                <input
                  id="edit-title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="edit-form-row">
                <div className="edit-field">
                  <label htmlFor="edit-category">Category</label>
                  <select
                    id="edit-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="edit-field">
                  <label htmlFor="edit-price">Price (₹)</label>
                  <input
                    id="edit-price"
                    type="number"
                    name="price"
                    min="1"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    required
                  />
                </div>
              </div>

              <div className="edit-form-row">
                <div className="edit-field">
                  <label htmlFor="edit-condition">Condition</label>
                  <select
                    id="edit-condition"
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                  >
                    <option>Like New</option>
                    <option>Good</option>
                    <option>Fair</option>
                  </select>
                </div>

                <div className="edit-field">
                  <label htmlFor="edit-hostel">Hostel / Location</label>
                  <input
                    id="edit-hostel"
                    name="hostel"
                    value={formData.hostel}
                    onChange={handleChange}
                    placeholder="Enter location"
                    required
                  />
                </div>
              </div>

              <div className="edit-field">
                <label htmlFor="edit-image">Image URL</label>
                <input
                  id="edit-image"
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="Paste product image URL"
                />
              </div>

              {formData.imageUrl && (
                <div className="edit-image-preview">
                  <span>IMAGE PREVIEW</span>
                  <img
                    src={formData.imageUrl}
                    alt="Product preview"
                    onError={event => {
                      event.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              )}

              <label className="edit-negotiable">
                <input
                  type="checkbox"
                  name="negotiable"
                  checked={formData.negotiable}
                  onChange={handleChange}
                />
                <span className="edit-custom-checkbox"></span>
                <span>
                  <strong>Price is negotiable</strong>
                  <small>Allow buyers to discuss the price.</small>
                </span>
              </label>

              <label className="edit-negotiable">
                <input
                  type="checkbox"
                  name="isSpecialOffer"
                  checked={formData.isSpecialOffer}
                  onChange={handleChange}
                />
                <span className="edit-custom-checkbox"></span>
                <span>
                  <strong>Feature as today's special offer</strong>
                  <small>Show this item on the members-only offers page.</small>
                </span>
              </label>

              {error && (
                <div className="edit-error-message">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="edit-save-button"
                disabled={saving}
              >
                {saving ? 'Saving Changes...' : 'Save Changes →'}
              </button>

              <Link
                to={`/listing/${id}`}
                className="edit-cancel-link"
              >
                Cancel and go back
              </Link>

            </form>
          </div>
        </div>

        <div className="edit-page-footer">
          CAMPUSMART <span>•</span> YOUR CAMPUS. YOUR MARKETPLACE.
        </div>
      </div>
    </div>
  )
}

export default EditProduct
