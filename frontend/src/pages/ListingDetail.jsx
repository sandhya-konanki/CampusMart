
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import '../App.css'
import './ListingDetail.css'

function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [currentUserId] = useState(() => {
    const token = getToken()
    if (!token) return null
    try {
      const payload = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
      )
      return payload.user_id
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [addedToCart, setAddedToCart] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    const token = getToken()

    async function fetchProduct() {
      try {
        const data = await apiFetch(`/listings/${id}/`)
        setProduct(data)
        if (token) {
          try {
            await apiFetch('/listings/recently-viewed/', {
              method: 'POST',
              body: JSON.stringify({ listing_id: data.id }),
            })
            const favorites = await apiFetch('/listings/wishlist/')
            setIsFavorite(favorites.some((item) => item.id === data.id))
          } catch (activityError) {
            console.error('Unable to update product activity:', activityError)
          }
        }
      } catch (err) {
        setError(err.message || 'Unable to load product.')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  async function handleAddToCart() {
    if (!getToken()) {
      navigate('/login')
      return
    }

    try {
      await apiFetch('/cart/add/', {
        method: 'POST',
        body: JSON.stringify({
          listing_id: product.id,
          quantity: 1,
        }),
      })

      setMessage('Product added to your cart successfully!')
      setAddedToCart(true)
    } catch (err) {
      setMessage(err.message)
      setAddedToCart(false)
    }
  }

  async function handleToggleFavorite() {
    if (!getToken()) {
      navigate('/login', {
        state: { from: `/listing/${id}` },
      })
      return
    }

    try {
      const result = await apiFetch('/listings/wishlist/', {
        method: 'POST',
        body: JSON.stringify({ listing_id: product.id }),
      })
      setIsFavorite(result.favorited)
    } catch (err) {
      setMessage(err.message)
      setAddedToCart(false)
    }
  }

  async function handleDelete() {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    try {
      await apiFetch(`/listings/${id}/delete/`, {
        method: 'DELETE',
      })

      alert('Product deleted successfully!')
      navigate('/seller/listings')
    } catch (err) {
      alert(err.message)
    }
  }

  const floatingProducts = (
    <div className="detail-floating-products" aria-hidden="true">
      <div className="detail-float-card float-book">
        <span>📚</span>
        <small>Books</small>
      </div>
      <div className="detail-float-card float-laptop">
        <span>💻</span>
        <small>Gadgets</small>
      </div>
      <div className="detail-float-card float-headphone">
        <span>🎧</span>
        <small>Audio</small>
      </div>
      <div className="detail-float-card float-calculator">
        <span>🧮</span>
        <small>Essentials</small>
      </div>
      <div className="detail-float-card float-bag">
        <span>🎒</span>
        <small>Campus life</small>
      </div>
      <div className="detail-float-card float-phone">
        <span>📱</span>
        <small>Electronics</small>
      </div>
    </div>
  )

  if (loading) {
    return (
      <main className="listing-detail-page">
        {floatingProducts}
        <div className="detail-loading">
          <span className="detail-spinner"></span>
          <p>Finding your campus product...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="listing-detail-page">
        {floatingProducts}
        <div className="detail-error-card">
          <span>⚠️</span>
          <h2>Product unavailable</h2>
          <p>{error}</p>
          <Link to="/listings" className="detail-back-button">
            ← Back to marketplace
          </Link>
        </div>
      </main>
    )
  }

  if (!product) {
    return (
      <main className="listing-detail-page">
        {floatingProducts}
        <div className="detail-error-card">
          <span>🔍</span>
          <h2>Product not found</h2>
          <Link to="/listings" className="detail-back-button">
            Explore products
          </Link>
        </div>
      </main>
    )
  }

  const isOwner =
    currentUserId !== null &&
    Number(product.seller) === Number(currentUserId)

  return (
    <main className="listing-detail-page">
      {floatingProducts}

      <div className="detail-page-container">
        <Link to="/listings" className="detail-back-link">
          <span>←</span> Back to marketplace
        </Link>

        <div className="detail-main-card">
          <div className="detail-product-visual">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                className="detail-product-image"
              />
            ) : (
              <div className="detail-image-placeholder">
                <span>🛍️</span>
                <p>Campus finds, made easy</p>
              </div>
            )}

            <span className="detail-image-label">
              ✦ CAMPUSMART FIND
            </span>
          </div>

          <div className="detail-product-content">
            <span className="detail-eyebrow">
              ✦ YOUR CAMPUS MARKETPLACE
            </span>

            <div className="detail-title-row">
              <h1>{product.title}</h1>
              <button
                type="button"
                className="detail-favorite-button"
                onClick={handleToggleFavorite}
                aria-pressed={isFavorite}
              >
                {isFavorite ? '♥ Saved' : '♡ Add to wishlist'}
              </button>
              {product.isSeniorDeal && (
                <span className="detail-senior-badge">
                  ⭐ Senior Deal
                </span>
              )}
            </div>

            <div className="detail-price">
              <span>₹</span>
              {Number(product.price).toLocaleString('en-IN')}
            </div>

            <p className="detail-price-note">
              {product.negotiable
                ? 'Price is open for negotiation'
                : 'Fixed price'}
            </p>

            <div className="detail-info-grid">
              <div className="detail-info-item">
                <span>📂</span>
                <div>
                  <small>Category</small>
                  <strong>{product.category}</strong>
                </div>
              </div>

              <div className="detail-info-item">
                <span>✨</span>
                <div>
                  <small>Condition</small>
                  <strong>{product.condition}</strong>
                </div>
              </div>

              <div className="detail-info-item">
                <span>📍</span>
                <div>
                  <small>Hostel</small>
                  <strong>{product.hostel}</strong>
                </div>
              </div>

              <div className="detail-info-item">
                <span>📦</span>
                <div>
                  <small>Availability</small>
                  <strong className="detail-availability">
                    {product.availability}
                  </strong>
                </div>
              </div>
            </div>

            {isOwner ? (
              <div className="detail-owner-actions">
                <div className="detail-owner-note">
                  <span>🛍️</span>
                  <div>
                    <strong>This is your product!</strong>
                    <small>Manage your campus listing here.</small>
                  </div>
                </div>

                <button
                  className="detail-edit-button"
                  onClick={() =>
                    navigate(`/seller/listings/${product.id}/edit`)
                  }
                >
                  ✏️ Edit Product
                </button>

                <button
                  className="detail-delete-button"
                  onClick={handleDelete}
                >
                  🗑️ Delete Product
                </button>
              </div>
            ) : (
              <div className="detail-buyer-actions">
                <button
                  className="detail-add-cart-button"
                  onClick={handleAddToCart}
                  disabled={product.availability !== 'Available'}
                >
                  {product.availability === 'Available'
                    ? '🛒 Add to Cart'
                    : 'Currently Unavailable'}
                </button>

                <p className="detail-community-note">
                  ♡ Every purchase supports your campus community.
                </p>
              </div>
            )}

            {message && (
              <div
                className={`detail-message ${
                  addedToCart ? 'detail-success' : 'detail-failure'
                }`}
              >
                {message}
              </div>
            )}

            {addedToCart && (
              <div className="detail-cart-actions">
                <Link to="/cart" className="detail-go-cart">
                  Go to Cart →
                </Link>

                <Link to="/listings" className="detail-continue">
                  Continue Shopping
                </Link>
              </div>
            )}
          </div>
        </div>

        <footer className="detail-footer">
          <span>✦</span>
          Made for students. Powered by community.
        </footer>
      </div>
    </main>
  )
}

export default ListingDetail
