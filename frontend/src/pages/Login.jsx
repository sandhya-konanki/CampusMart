import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch, saveToken } from '../api'
import '../App.css'
import './login.css'
import campusmartLogo from '../../campusmart-logo.png'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const location = useLocation()
  const [role, setRole] = useState(location.state?.role || 'buyer')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const returnTo = location.state?.from || '/'

  async function handleLogin(event) {
    event.preventDefault()
    setError('')

    const fieldErrors = {}
    if (!username.trim()) fieldErrors.username = 'Please enter your username.'
    if (!password) fieldErrors.password = 'Please enter your password.'
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    setLoading(true)
    try {
      const data = await apiFetch('/token/', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password, role }),
      })

      saveToken(data.access, data.refresh)
      navigate(
        returnTo.startsWith('/seller/') && role !== 'seller' ? '/' : returnTo,
        { replace: true }
      )
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function updateField(field, value) {
    if (field === 'username') setUsername(value)
    if (field === 'password') setPassword(value)
    setErrors((previous) => ({ ...previous, [field]: '' }))
    setError('')
  }

  return (
    <main className="campus-login-page">
      <section className="campus-login-card" aria-label="CampusMart sign in">
        <header className="login-card-top">
          <img className="campus-login-logo-image" src={campusmartLogo} alt="CampusMart" />
        </header>

        <form onSubmit={handleLogin} noValidate>
          <fieldset className="campus-login-roles">
            <legend>Continue as</legend>
            <button
              type="button"
              className={`campus-role-btn ${role === 'buyer' ? 'active' : ''}`}
              aria-pressed={role === 'buyer'}
              onClick={() => setRole('buyer')}
            >
              Student
            </button>
            <button
              type="button"
              className={`campus-role-btn ${role === 'seller' ? 'active' : ''}`}
              aria-pressed={role === 'seller'}
              onClick={() => setRole('seller')}
            >
              Seller
            </button>
          </fieldset>

          <div className="campus-login-field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(event) => updateField('username', event.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'login-username-error' : undefined}
            />
            {errors.username && (
              <p className="campus-field-error" id="login-username-error" role="alert">
                {errors.username}
              </p>
            )}
          </div>

          <div className="campus-login-field">
            <label htmlFor="login-password">Password</label>
            <div className="campus-password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => updateField('password', event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="campus-password-toggle"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <p className="campus-field-error" id="login-password-error" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <div className="campus-login-forgot">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>

          {error && <p className="campus-login-error" role="alert">{error}</p>}

          <button type="submit" className="campus-login-submit" disabled={loading}>
            {loading ? (
              <>
                <span className="campus-login-spinner" aria-hidden="true" />
                Signing in...
              </>
            ) : 'Sign in'}
          </button>
        </form>

        <p className="campus-login-register">
          New to CampusMart? <Link to="/register">Register now</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
