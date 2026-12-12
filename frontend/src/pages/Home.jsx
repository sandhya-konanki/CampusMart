
import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getActiveRole, getToken } from '../api'
import '../App.css'
import './Home.css'

function Home() {
  const navigate = useNavigate()

  const [particles, setParticles] = useState([])
  const lastPosition = useRef({ x: 0, y: 0 })

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const distance = Math.hypot(
      x - lastPosition.current.x,
      y - lastPosition.current.y
    )

    if (distance < 15) return

    lastPosition.current = { x, y }

    const particle = {
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      size: Math.random() * 6 + 4,
      peach: Math.random() > 0.5,
    }

    setParticles((previous) => [...previous.slice(-22), particle])
  }

  function removeParticle(id) {
    setParticles((previous) =>
      previous.filter((particle) => particle.id !== id)
    )
  }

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
    <main className="campus-home-page" onMouseMove={handleMouseMove}>
      {/* CURSOR PARTICLES */}
      <div className="home-cursor-particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={`home-cursor-particle ${
              particle.peach ? 'peach-particle' : ''
            }`}
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
            onAnimationEnd={() => removeParticle(particle.id)}
          />
        ))}
      </div>

      {/* FLOATING BACKGROUND ORBS */}
      <div className="home-orb home-orb-one" />
      <div className="home-orb home-orb-two" />
      <div className="home-orb home-orb-three" />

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
          <div className="home-visual-glass">
            <div className="home-visual-top">
              <span className="home-visual-dot" />
              CAMPUSMART COMMUNITY
            </div>

            <div className="home-visual-icon">🎓</div>

            <h2>One campus.</h2>
            <h2 className="home-visual-highlight">
              Endless possibilities.
            </h2>

            <p>
              Your college community is closer
              than you think.
            </p>

            <div className="home-visual-bottom">
              <span>BUY</span>
              <span>SELL</span>
              <span>CONNECT</span>
            </div>
          </div>

          <div className="home-floating-card home-floating-card-one">
            <span>📚</span>
            <div>
              <strong>Find great deals</strong>
              <small>Discover student essentials</small>
            </div>
          </div>

          <div className="home-floating-card home-floating-card-two">
            <span>✨</span>
            <div>
              <strong>Give items a new home</strong>
              <small>Sell within your campus</small>
            </div>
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
