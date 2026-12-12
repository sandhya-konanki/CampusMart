

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import '../App.css'
import './Listings.css'

const defaultCategories = [
  'Books',
  'Electronics',
  'Hostel Essentials',
  'Cycles',
  'Sports',
]

const hostels = [
  'Boys Hostel',
  'Girls Hostel',
]

function Listings() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState(defaultCategories)
  const [favoriteIds, setFavoriteIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [category, setCategory] = useState('')
  const [hostel, setHostel] = useState('')
  const [rating, setRating] = useState('')
  const [ordering, setOrdering] = useState('')
  const [seniorDeals, setSeniorDeals] = useState(false)

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
 const [cursor, setCursor] = useState({ x: -500, y: -500 })
  const isLoggedIn = Boolean(getToken())
  const [isSeniorStudent, setIsSeniorStudent] = useState(false)
  const [eligibilityError, setEligibilityError] = useState('')

  useEffect(() => {
    apiFetch('/listings/categories/')
      .then((data) => setCategories(data.map((item) => item.name)))
      .catch((err) => setError(err.message))

    if (isLoggedIn) {
      apiFetch('/listings/wishlist/')
        .then((items) => setFavoriteIds(new Set(items.map((item) => item.id))))
        .catch((err) => setError(err.message))
    }
  }, [isLoggedIn])

  useEffect(() => {
    let active = true

    async function loadProducts() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          page_size: '6',
        })

        if (submittedSearch) params.append('search', submittedSearch)
        if (category) params.append('category', category)
        if (hostel) params.append('hostel', hostel)
        if (rating) params.append('rating', rating)
        if (ordering) params.append('ordering', ordering)
        if (seniorDeals) params.append('isseniordeal', 'true')

        const data = await apiFetch(`/listings/?${params.toString()}`)
        if (!active) return
        setProducts(data.results || [])
        setTotalPages(Math.ceil((data.count || 0) / 6))
        setTotalCount(data.count || 0)
      } catch (err) {
        if (!active) return
        setError(err.message)
        setProducts([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProducts()
    return () => {
      active = false
    }
  }, [page, category, hostel, rating, ordering, seniorDeals, submittedSearch])

  useEffect(() => {
    if (!isLoggedIn) return

    let active = true

    apiFetch('/users/profile/')
      .then(profile => {
        if (active) {
          setIsSeniorStudent([3, 4].includes(Number(profile.study_year)))
        }
      })
      .catch(err => {
        if (active) setEligibilityError(err.message)
      })

    return () => {
      active = false
    }
  }, [isLoggedIn])

  function handleSearch(event) {
    event.preventDefault()
    setLoading(true)
    setPage(1)
    setSubmittedSearch(search.trim())
  }

  function clearFilters() {
    setSearch('')
    setSubmittedSearch('')
    setCategory('')
    setHostel('')
    setRating('')
    setOrdering('')
    setSeniorDeals(false)
    setPage(1)
    setLoading(true)
  }

  async function toggleFavorite(event, productId) {
    event.preventDefault()
    if (!isLoggedIn) {
      navigate('/login', {
        state: { from: '/listings' },
      })
      return
    }
    try {
      const result = await apiFetch('/listings/wishlist/', {
        method: 'POST',
        body: JSON.stringify({ listing_id: productId }),
      })
      setFavoriteIds((current) => {
        const next = new Set(current)
        if (result.favorited) next.add(productId)
        else next.delete(productId)
        return next
      })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main
    className="listings-page"
    onMouseMove={(event) =>
      setCursor({ x: event.clientX, y: event.clientY })
    }
  >
    <div
      className="listings-cursor-glow"
      style={{
        left: `${cursor.x}px`,
        top: `${cursor.y}px`,
      }}
    />
      <header className="listings-header">
        <Link to="/" className="listings-back-link">
          ← CampusMart
        </Link>

        <p className="listings-eyebrow">YOUR CAMPUS MARKETPLACE</p>
        <h1>Explore <span>CampusMart.</span></h1>
        <p>Discover products shared by your campus community.</p>
      </header>

      {eligibilityError && (
        <p className="listings-error" role="alert">
          Could not verify Senior Deal access: {eligibilityError}
        </p>
      )}

      {isSeniorStudent && (
        <section className="senior-deals-strip">
          <div>
            <span>⭐ EXCLUSIVE CAMPUS OFFERS</span>
            <h2>Senior-Only Deals</h2>
            <p>Available only to 3rd and 4th year students.</p>
          </div>

          <label className="senior-deals-toggle">
            <input
              type="checkbox"
              checked={seniorDeals}
              onChange={(event) => {
                setSeniorDeals(event.target.checked)
                setPage(1)
              }}
            />
            <span>Show Deals</span>
          </label>
        </section>
      )}

      <section className="listings-filters">
        <form className="listings-search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search products or hostels..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="filter-controls">
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={hostel}
            onChange={(event) => {
              setHostel(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Hostels</option>
            {hostels.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            value={rating}
            onChange={(event) => {
              setRating(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All Ratings</option>
            <option value="3">3+ Stars</option>
            <option value="4">4+ Stars</option>
            <option value="5">5 Stars</option>
          </select>

          <select
            value={ordering}
            onChange={(event) => {
              setOrdering(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Default Order</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </section>

      <section className="listings-results">
        <div className="listings-results-heading">
          <h2>Campus Products</h2>
          <p>{totalCount} products found</p>
        </div>

        {loading ? (
          <p className="listings-status">Loading products...</p>
        ) : error ? (
          <p className="listings-error">{error}</p>
        ) : products.length === 0 ? (
          <div className="listings-empty">
            <span>🔍</span>
            <h3>No products found</h3>
            <p>Try changing your search or filters.</p>
            <button onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="listings-grid">
            {products.map((product) => (
              <article className="listing-product-card" key={product.id}>
                <button
                  type="button"
                  className="listing-favorite-button"
                  aria-label={favoriteIds.has(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={favoriteIds.has(product.id)}
                  onClick={(event) => toggleFavorite(event, product.id)}
                >
                  {favoriteIds.has(product.id) ? '♥' : '♡'}
                </button>
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="listing-product-image"
                  />
                ) : (
                  <div className="listing-product-placeholder">🛍️</div>
                )}

                <div className="listing-product-content">
                  {product.isSeniorDeal && (
                    <span className="senior-deal-badge">⭐ Senior Deal</span>
                  )}

                  <p className="listing-product-category">
                    {product.category}
                  </p>

                  <h3>{product.title}</h3>
                  <h2>₹{product.price}</h2>

                  <p>{product.hostel}</p>
                  <p>Condition: {product.condition}</p>

                  <div className="listing-product-meta">
                    <span>⭐ {product.rating || 0}</span>
                    <span>{product.availability}</span>
                  </div>

                  <Link
                    to={`/listing/${product.id}`}
                    className="listing-view-button"
                  >
                    View Details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="listings-pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              ← Previous
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default Listings
