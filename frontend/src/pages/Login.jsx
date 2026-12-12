
import campusmartLogo from '../../campusmart-logo.png'
import { useState, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch, saveToken } from '../api'
import ThemeToggle from '../components/ThemeToggle'
import '../App.css'
import './login.css'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const location = useLocation()
  const [role, setRole] = useState(location.state?.role || 'buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [particles, setParticles] = useState([])

  const lastPosition = useRef({ x: 0, y: 0 })
  const navigate = useNavigate()
  const returnTo = location.state?.from || '/'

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

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiFetch('/token/', {
        method: 'POST',
        body: JSON.stringify({ username, password, role }),
      })

      saveToken(data.access, data.refresh)
      navigate(
        returnTo.startsWith('/seller/') && role !== 'seller' ? '/' : returnTo,
        { replace: true }
      )
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="campus-login-page" onMouseMove={handleMouseMove}>
      <ThemeToggle />
      <div className="cursor-particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={`cursor-particle ${particle.peach ? 'peach-particle' : ''}`}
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

      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <div className="login-orb login-orb-three" />

      <div className="campus-login-layout">
        <section className="campus-login-intro">
          <Link to="/" className="campus-login-brand">
            <span className="campus-login-logo">
              <img src={campusmartLogo} alt="CampusMart" />
            </span>
          </Link>

          <div className="campus-intro-content">
            <p className="campus-intro-eyebrow">
              ✦ YOUR CAMPUS COMMUNITY
            </p>

            <h1>
              Connect with
              <span> CampusMart.</span>
            </h1>

            <h2>Your campus. Your marketplace.</h2>

            <p className="campus-intro-description">
              Buy, sell and discover amazing deals within
              your college community. Everything you need,
              just a few clicks away.
            </p>

            <div className="campus-feature-list">
              <div className="campus-feature">
                <span className="campus-feature-icon">🏷️</span>
                <span>Great Deals</span>
              </div>

              <div className="campus-feature">
                <span className="campus-feature-icon">👥</span>
                <span>Campus Community</span>
              </div>

              <div className="campus-feature">
                <span className="campus-feature-icon">🛡️</span>
                <span>Safe & Trusted</span>
              </div>
            </div>
          </div>

          <div className="campus-join-card">
            <span className="campus-join-icon">🚀</span>
            <div>
              <p>Don't have an account?</p>
              <Link to="/register">
                Join CampusMart <span>→</span>
              </Link>
            </div>
          </div>

          <p className="campus-intro-footer">
            Made for students. Powered by community.
          </p>
        </section>

        <section className="campus-login-card">
          <div className="login-card-top">
            <div className="login-card-logo">
              <img src={campusmartLogo} alt="CampusMart" />
            </div>
            <p className="login-card-brand-name">CampusMart</p>
            <p className="login-card-tag">CAMPUSMART ACCOUNT</p>
          </div>

          <div className="campus-login-heading">
            <p className="campus-login-eyebrow">
              {role === 'seller' ? 'SELLER ACCESS' : 'WELCOME BACK!'}
            </p>
            <h2>{role === 'seller' ? 'Sign in to start selling.' : 'Good to see you.'}</h2>
            <p>
              {location.state?.sellerSignIn
                ? 'You are signed in as a buyer. Enter your seller account details to continue.'
                : role === 'seller'
                  ? 'Choose Seller below and sign in to manage your campus store.'
                  : 'Login to continue your campus journey.'}
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <label className="campus-login-label">Continue as</label>

            <div className="campus-login-roles">
              <button
                type="button"
                className={`campus-role-btn ${role === 'buyer' ? 'active' : ''}`}
                onClick={() => setRole('buyer')}
              >
                <span>👥</span>
                <span>Student</span>
              </button>

              <button
                type="button"
                className={`campus-role-btn ${role === 'seller' ? 'active' : ''}`}
                onClick={() => setRole('seller')}
              >
                <span>🏪</span>
                <span>Seller</span>
              </button>
            </div>

            <div className="campus-login-field">
              <label htmlFor="login-username">Username</label>
              <div className="campus-input-wrapper">
                <span className="campus-input-icon">👤</span>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="campus-login-field">
              <label htmlFor="login-password">Password</label>
              <div className="campus-input-wrapper">
                <span className="campus-input-icon">🔒</span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="campus-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="login-forgot-row">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            {error && (
              <p className="campus-login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="campus-login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Login  →'}
            </button>
          </form>

          <div className="campus-login-divider">
            <span />
            <p>OR</p>
            <span />
          </div>

          <p className="campus-login-register">
            New to CampusMart?{' '}
            <Link to="/register">Register Now</Link>
          </p>

          <p className="campus-login-secure">
            ✦ Your campus marketplace starts here
          </p>
        </section>
      </div>
    </main>
  )
}

export default Login
