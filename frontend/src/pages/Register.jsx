import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import '../App.css'
import './Register.css'
import campusmartLogo from '../../campusmart-logo.png'

const securityQuestions = [
  'What was your childhood nickname?',
  'What was the name of your first school?',
  'Who was your favourite teacher?',
  'What is your favourite book?',
]

function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [userType, setUserType] = useState('student')
  const [password, setPassword] = useState('')
  const [securityQuestion, setSecurityQuestion] = useState('')
  const [securityAnswer, setSecurityAnswer] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  async function handleRegister(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const data = await apiFetch('/users/register/', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
          user_type: userType,
          security_question: securityQuestion,
          security_answer: securityAnswer.trim(),
        }),
      })

      setSuccess(data.message || 'Registration successful!')
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="register-page">
      <div className="register-layout">
        <section className="register-form-section" aria-label="Create a CampusMart account">
          <div className="register-card">
            <header className="register-card-top">
              <Link to="/" className="register-logo-link" aria-label="CampusMart home">
                <img
                  src={campusmartLogo}
                  alt="CampusMart"
                  className="register-card-logo-image"
                />
              </Link>
              <span className="register-card-label">CREATE YOUR ACCOUNT</span>
            </header>

            <h1 className="register-title">Join your campus marketplace</h1>
            <p className="register-subtitle">
              Set up your account to discover and share campus finds.
            </p>

            <form onSubmit={handleRegister} className="register-form">
              <div className="register-field">
                <label htmlFor="register-username">Username</label>
                <div className="register-input-wrap">
                  <input
                    id="register-username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Choose a username"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-email">Email address</label>
                <div className="register-input-wrap">
                  <input
                    id="register-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-user-type">Account type</label>
                <div className="register-input-wrap register-select-wrap">
                  <select
                    id="register-user-type"
                    value={userType}
                    onChange={(event) => setUserType(event.target.value)}
                    required
                  >
                    <option value="student">Student - Buy & Explore</option>
                    <option value="seller">Seller - Buy & Sell</option>
                  </select>
                </div>
                <small className="register-hint">
                  Sellers can also browse products and make purchases.
                </small>
              </div>

              <div className="register-field">
                <label htmlFor="register-password">Password</label>
                <div className="register-input-wrap">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a password"
                    minLength={6}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="register-eye-button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <small className="register-hint">Use at least 6 characters.</small>
              </div>

              <div className="register-field">
                <label htmlFor="register-security-question">Security question</label>
                <div className="register-input-wrap register-select-wrap">
                  <select
                    id="register-security-question"
                    value={securityQuestion}
                    onChange={(event) => setSecurityQuestion(event.target.value)}
                    required
                  >
                    <option value="">Choose a security question</option>
                    {securityQuestions.map((question) => (
                      <option key={question} value={question}>
                        {question}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="register-security-answer">Your answer</label>
                <div className="register-input-wrap">
                  <input
                    id="register-security-answer"
                    type="text"
                    value={securityAnswer}
                    onChange={(event) => setSecurityAnswer(event.target.value)}
                    placeholder="Enter your answer"
                    autoComplete="off"
                    minLength={2}
                    required
                  />
                </div>
                <small className="register-hint">
                  Keep this answer for account recovery.
                </small>
              </div>

              {error && (
                <p className="register-message register-error" role="alert">
                  {error}
                </p>
              )}
              {success && (
                <p className="register-message register-success" role="status">
                  {success}
                </p>
              )}

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading && <span className="register-spinner" aria-hidden="true" />}
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <p className="register-login-link">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Register
