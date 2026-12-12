import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import './AccountPages.css'

function Offers() {
  const navigate = useNavigate()
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login', {
        replace: true,
        state: { from: '/offers' },
      })
      return
    }

    apiFetch('/listings/offers/')
      .then(setOffers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [navigate])

  return (
    <main className="account-page">
      <header className="account-page-header">
        <span>EXCLUSIVE TO CAMPUSMART MEMBERS</span>
        <h1>Today's Special Offers</h1>
        <p>Fresh offers shared by sellers in your campus community.</p>
      </header>
      {loading ? (
        <p className="account-page-state">Loading today's offers...</p>
      ) : error ? (
        <p className="account-page-error" role="alert">{error}</p>
      ) : offers.length === 0 ? (
        <section className="account-empty">
          <span>✨</span>
          <h2>No special offers today</h2>
          <p>Check back soon for offers from campus sellers.</p>
          <Link to="/listings">Explore all items →</Link>
        </section>
      ) : (
        <div className="account-product-grid">
          {offers.map((offer) => (
            <article className="account-product-card" key={offer.id}>
              {offer.imageUrl
                ? <img src={offer.imageUrl} alt={offer.title} />
                : <div className="account-product-placeholder">✨</div>}
              <span className="account-offer-label">SPECIAL OFFER</span>
              <h2>{offer.title}</h2>
              <p>{offer.category} · {offer.condition}</p>
              <strong>₹{offer.price}</strong>
              <Link to={`/listing/${offer.id}`}>View offer →</Link>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default Offers
