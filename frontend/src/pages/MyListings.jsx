
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './MyListings.css'

function MyListings() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function loadProducts() {
    try {
      setLoading(true)
      setError('')

      const data = await apiFetch('/seller/listings/')
      setProducts(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  async function handleDelete(productId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    try {
      await apiFetch(`/listings/${productId}/delete/`, {
        method: 'DELETE',
      })

      setProducts(current =>
        current.filter(product => product.id !== productId)
      )

      alert('Product deleted successfully!')
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) {
    return (
      <main className="my-listings-page">
        <div className="my-listings-loading">
          <div className="listings-spinner" />
          <h2>Loading your store...</h2>
          <p>Getting your products ready.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="my-listings-page">
      <div className="my-listings-container">

        <section className="my-listings-hero">
          <div>
            <span className="my-listings-eyebrow">
              ✦ YOUR CAMPUSMART STORE
            </span>

            <h1>
              My <span>Listings.</span>
            </h1>

            <p>
              Manage your products, update details and keep
              your campus store looking great.
            </p>

            <div className="my-listings-hero-stats">
              <div>
                <strong>{products.length}</strong>
                <span>Total Products</span>
              </div>
              <div>
                <strong>
                  {products.filter(
                    product => product.availability === 'Available'
                  ).length}
                </strong>
                <span>Available</span>
              </div>
            </div>
          </div>

          <div className="my-listings-hero-art">
            <span>🛍️</span>
            <small>YOUR STORE, YOUR SPACE</small>
          </div>
        </section>

        <section className="my-listings-content">
          <div className="my-listings-heading">
            <div>
              <span className="my-listings-kicker">
                SELLER MANAGEMENT
              </span>
              <h2>Your Products</h2>
              <p>All the products published by you.</p>
            </div>

            <button
              className="add-listing-btn"
              onClick={() => navigate('/seller/listings/new')}
            >
              <span>＋</span> Add New Product
            </button>
          </div>

          {error ? (
            <div className="my-listings-message error">
              <span>⚠️</span>
              <p>{error}</p>
              <button onClick={loadProducts}>Try Again</button>
            </div>
          ) : products.length === 0 ? (
            <div className="my-listings-empty">
              <span>📦</span>
              <h3>Your store is waiting!</h3>
              <p>
                You haven't listed any products yet.
                Add your first product and start selling.
              </p>
              <button
                onClick={() => navigate('/seller/listings/new')}
              >
                ＋ Add Your First Product
              </button>
            </div>
          ) : (
            <div className="my-listings-grid">
              {products.map(product => (
                <article className="my-listing-card" key={product.id}>
                  <div className="my-listing-image">
                    {(
                      product.imageUrl ||
                      product.image_url ||
                      product.image
                    ) ? (
                      <img
                        src={
                          product.imageUrl ||
                          product.image_url ||
                          product.image
                        }
                        alt={product.title}
                      />
                    ) : (
                      <div className="my-listing-image-placeholder">
                        📦
                      </div>
                    )}

                    <span className={`listing-availability ${
                      product.availability === 'Available'
                        ? 'available'
                        : 'unavailable'
                    }`}>
                      {product.availability || 'Unknown'}
                    </span>
                  </div>

                  <div className="my-listing-details">
                    <span className="my-listing-category">
                      {product.category}
                    </span>

                    <h3>{product.title}</h3>

                    <div className="my-listing-price">
                      ₹{product.price}
                    </div>

                    <div className="my-listing-meta">
                      <span>Condition</span>
                      <strong>{product.condition || 'Not specified'}</strong>
                    </div>

                    <div className="my-listing-actions">
                      <Link to={`/listing/${product.id}`}>
                        View Product
                      </Link>

                      <button
                        className="edit-listing-btn"
                        onClick={() =>
                          navigate(`/seller/listings/${product.id}/edit`)
                        }
                      >
                        ✏️ Edit
                      </button>

                      <button
                        className="delete-listing-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="my-listings-footer">
          <span>✦</span> CampusMart Seller Space
        </footer>

      </div>
    </main>
  )
}

export default MyListings
