
import { Link, useNavigate } from 'react-router-dom'
import { getActiveRole, getToken } from '../api'
import '../App.css'
import './Home.css'

function Home() {
  const navigate = useNavigate()

  function handleSell() {
    const destination = '/seller/listings/new'

    if (getActiveRole() === 'seller') {
      navigate(destination)
      return
    }

    navigate('/login', {
      state: {
        role: 'seller',
        from: destination,
        sellerSignIn: Boolean(getToken()),
      },
    })
  }

  return (
    <main className="campus-home-page">
      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-content">
          <div className="home-eyebrow">
            <span className="home-eyebrow-star">✦</span>
            YOUR CAMPUS COMMUNITY
          </div>

          <h1>
            Your campus.
            <span>Your marketplace.</span>
          </h1>

          <p className="home-hero-description">
            Buy, sell and discover amazing deals within
            your college community. Give your unused
            items a new home and find everything you need,
            just a few clicks away.
          </p>

          <div className="home-hero-actions">
            <Link to="/listings" className="home-primary-btn">
              Explore Marketplace
              <span>→</span>
            </Link>

            <button
              className="home-secondary-btn"
              onClick={handleSell}
            >
              Start Selling
              <span>↗</span>
            </button>
          </div>

          <div className="home-trust-line">
            <span>✦</span>
            Made for students. Powered by community.
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="home-marketplace-preview">
            <div className="home-preview-heading">
              <span>MADE FOR CAMPUS LIFE</span>
              <h2>Find your next favourite.</h2>
              <p>Useful things, passed from one student to another.</p>
            </div>
            <Link to="/listings" className="home-preview-row">
              <span className="home-preview-number">01</span>
              <span><strong>Books & study</strong><small>Course essentials and more</small></span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link to="/listings" className="home-preview-row">
              <span className="home-preview-number">02</span>
              <span><strong>Tech & gadgets</strong><small>Find useful gear nearby</small></span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link to="/listings" className="home-preview-row">
              <span className="home-preview-number">03</span>
              <span><strong>Everyday campus</strong><small>Good finds, fair prices</small></span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link to="/listings" className="home-preview-browse">
              Browse the marketplace <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="home-benefits">
        <div className="home-section-heading">
          <span>THE CAMPUSMART EXPERIENCE</span>
          <h2>Everything starts with your campus.</h2>
          <p>
            A simple way to connect students through
            buying, selling and sharing.
          </p>
        </div>

        <div className="home-benefit-grid">
          <article className="home-benefit-card">
            <div className="home-benefit-icon">🏷️</div>
            <h3>Discover Great Deals</h3>
            <p>
              Explore affordable products and
              student-friendly deals around campus.
            </p>
            <Link to="/listings">Explore items →</Link>
          </article>

          <article className="home-benefit-card">
            <div className="home-benefit-icon">🛍️</div>
            <h3>Sell with Ease</h3>
            <p>
              Give your unused books, gadgets and
              essentials a second life.
            </p>
            <button onClick={handleSell}>Start selling →</button>
          </article>

          <article className="home-benefit-card">
            <div className="home-benefit-icon">🤝</div>
            <h3>Campus Community</h3>
            <p>
              Discover useful products and connect
              with people in your college community.
            </p>
            <Link to="/listings">Get started →</Link>
          </article>
        </div>
      </section>

      {/* SELLER CTA */}
      <section className="home-sell-section">
        <div className="home-sell-content">
          <span>✦ HAVE SOMETHING TO SELL?</span>
          <h2>
            Your unused items
            <br />
            could be someone else's treasure.
          </h2>
          <p>
            Start selling within your campus community
            and make every item count.
          </p>
          <button onClick={handleSell} className="home-sell-btn">
            Start Selling <span>→</span>
          </button>
        </div>

        <div className="home-sell-decoration">♻️</div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="home-footer-brand">
          🛒 CampusMart
        </Link>

        <p>Made for students. Powered by community.</p>

        <div className="home-footer-links">
          <Link to="/">Home</Link>
          <Link to="/listings">Explore</Link>
          <Link to="/login">Login</Link>
        </div>

        <span className="home-copyright">
          © {new Date().getFullYear()} CampusMart
        </span>
      </footer>
    </main>
  )
}

export default Home
