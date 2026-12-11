

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import '../App.css'
import './Listings.css'

const categories = [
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
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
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

  async function loadProducts() {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: String(page),
        page_size: '6',
      })

      if (search.trim()) params.append('search', search.trim())
      if (category) params.append('category', category)
      if (hostel) params.append('hostel', hostel)
      if (rating) params.append('rating', rating)
      if (ordering) params.append('ordering', ordering)

      if (seniorDeals) {
        params.append('isseniordeal', 'true')
      }

      const data = await apiFetch(`/listings/?${params.toString()}`)

      setProducts(data.results || [])
      setTotalPages(
        Math.ceil((data.count || 0) / (seniorDeals ? 6 : 5))
      )
      setTotalCount(data.count || 0)
    } catch (err) {
      setError(err.message)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [page, category, hostel, rating, ordering, seniorDeals])

  function handleSearch(event) {
    event.preventDefault()
    setPage(1)
    loadProductsForSearch()
  }

  async function loadProductsForSearch() {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: '1',
        page_size: '6',
      })

      if (search.trim()) params.append('search', search.trim())
      if (category) params.append('category', category)
      if (hostel) params.append('hostel', hostel)
      if (rating) params.append('rating', rating)
      if (ordering) params.append('ordering', ordering)
      if (seniorDeals) params.append('isseniordeal', 'true')

      const data = await apiFetch(`/listings/?${params.toString()}`)

      setProducts(data.results || [])
      setTotalPages(data.total_pages || 1)
      setTotalCount(data.count || 0)
      setPage(1)
    } catch (err) {
      setError(err.message)
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  function clearFilters() {
    setSearch('')
    setCategory('')
    setHostel('')
    setRating('')
    setOrdering('')
    setSeniorDeals(false)
    setPage(1)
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

      {isLoggedIn && (
        <section className="senior-deals-strip">
          <div>
            <span>⭐ EXCLUSIVE CAMPUS OFFERS</span>
            <h2>Senior-Only Deals</h2>
            <p>Discover special deals available to logged-in users.</p>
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
