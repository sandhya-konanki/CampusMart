import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import ClosePageButton from '../components/ClosePageButton'
import './AccountPages.css'

function Collections() {
  const location = useLocation()
  const navigate = useNavigate()
  const isWishlist = location.pathname === '/wishlist'
  const endpoint = isWishlist ? '/listings/wishlist/' : '/listings/recently-viewed/'
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login', {
        replace: true,
        state: { from: location.pathname },
      })
      return
    }

    apiFetch(endpoint)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [endpoint, location.pathname, navigate])

  return (
    <main className="account-page">
      <ClosePageButton />
      <header className="account-page-header">
        <span>YOUR CAMPUSMART ACCOUNT</span>
        <h1>{isWishlist ? 'Your Wishlist' : 'Recently Viewed'}</h1>
        <p>
          {isWishlist
            ? 'Keep the campus finds you want to come back to.'
            : 'Pick up where you left off with your latest discoveries.'}
        </p>
      </header>
      {loading ? (
        <p className="account-page-state">Loading your items...</p>
      ) : error ? (
        <p className="account-page-error" role="alert">{error}</p>
      ) : products.length === 0 ? (
        <section className="account-empty">
          <span>{isWishlist ? '♡' : '⌕'}</span>
          <h2>{isWishlist ? 'Your wishlist is empty' : 'Nothing viewed yet'}</h2>
          <p>Explore the marketplace and save items you like.</p>
          <Link to="/listings">Explore items →</Link>
        </section>
      ) : (
        <div className="account-product-grid">
          {products.map((product) => (
            <article className="account-product-card" key={product.id}>
              {product.imageUrl
                ? <img src={product.imageUrl} alt={product.title} />
                : <div className="account-product-placeholder">🛍️</div>}
              <span className="account-offer-label">{product.category}</span>
              <h2>{product.title}</h2>
              <strong>₹{product.price}</strong>
              <Link to={`/listing/${product.id}`}>View item →</Link>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default Collections
