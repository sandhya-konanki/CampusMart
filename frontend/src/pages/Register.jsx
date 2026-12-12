
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import ThemeToggle from '../components/ThemeToggle'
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
  const [studyYear, setStudyYear] = useState('')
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

    if (userType === 'student' && !studyYear) {
      setError('Please select your year of study.')
      return
    }

    setLoading(true)

    try {
      const data = await apiFetch('/users/register/', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
          user_type: userType,
          study_year: userType === 'student' ? Number(studyYear) : null,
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
      <ThemeToggle />
      <div className="register-background-overlay" />

      <div className="register-layout">
        {/* LEFT BRANDING SECTION */}
        <section className="register-intro">
          <Link to="/" className="register-brand">
            <img
              src={campusmartLogo}
              alt="CampusMart"
              className="register-brand-image"
            />
          </Link>

          <div className="register-intro-content">
            <span className="register-eyebrow">
              YOUR CAMPUS. YOUR MARKETPLACE.
            </span>

            <h1>
              Be part of your
              <br />
              <span>campus story.</span>
            </h1>

            <p className="register-description">
              Discover great deals, connect with students,
              and give your unused items a new home.
              Your campus marketplace starts here.
            </p>

            <div className="register-highlights">
              <div className="register-highlight">
                <span className="highlight-icon">✦</span>
                <div>
                  <strong>Great Deals</strong>
                  <p>Find amazing products at student-friendly prices.</p>
                </div>
              </div>

              <div className="register-highlight">
                <span className="highlight-icon">⌂</span>
                <div>
                  <strong>Campus Community</strong>
                  <p>Buy and sell with people from your campus.</p>
                </div>
              </div>

              <div className="register-highlight">
                <span className="highlight-icon">♡</span>
                <div>
                  <strong>Simple & Convenient</strong>
                  <p>Make campus shopping easier and smarter.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="register-footer">
            Made for students. Built for campus life.
          </p>
        </section>

        {/* RIGHT REGISTRATION CARD */}
        <section className="register-form-section">
          <div className="register-card">
            <div className="register-card-top">
              <img
                src={campusmartLogo}
                alt="CampusMart"
                className="register-card-logo-image"
              />
              <span className="register-card-label">
                JOIN THE COMMUNITY
              </span>
            </div>

            <h2>Create your account</h2>
            <p className="register-subtitle">
              Your campus marketplace is just one step away.
            </p>

            <form onSubmit={handleRegister} className="register-form">
              <div className="register-field">
                <label htmlFor="register-username">Username</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">♙</span>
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
                  <span className="register-input-icon">✉</span>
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

              {/* ACCOUNT TYPE */}
              <div className="register-field">
                <label htmlFor="register-user-type">Account Type</label>
                <div className="register-input-wrap register-select-wrap">
                  <span className="register-input-icon">👤</span>
                  <select
                    id="register-user-type"
                    value={userType}
                    onChange={(event) => {
                      setUserType(event.target.value)
                      setStudyYear('')
                    }}
                    required
                  >
                    <option value="student">Student - Buy & Explore</option>
                    <option value="seller">Seller - Buy & Sell</option>
                  </select>
                </div>
                <small className="register-hint">
                  Sellers can also browse products, add to cart and purchase.
                </small>
              </div>

              {/* YEAR OF STUDY - STUDENTS ONLY */}
              {userType === 'student' && (
                <div className="register-field">
                  <label htmlFor="register-study-year">Year of Study</label>
                  <div className="register-input-wrap register-select-wrap">
                    <span className="register-input-icon">🎓</span>
                    <select
                      id="register-study-year"
                      value={studyYear}
                      onChange={(event) => setStudyYear(event.target.value)}
                      required
                    >
                      <option value="">Choose your year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                  <small className="register-hint">
                    Senior Deals are for 3rd and 4th year students.
                  </small>
                </div>
              )}

              <div className="register-field">
                <label htmlFor="register-password">Password</label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">♙</span>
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
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '◉' : '⊘'}
                  </button>
                </div>
                <small className="register-hint">
                  Use at least 6 characters.
                </small>
              </div>

              <div className="register-field">
                <label htmlFor="register-security-question">
                  Security Question
                </label>
                <div className="register-input-wrap register-select-wrap">
                  <span className="register-input-icon">🛡️</span>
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
                <label htmlFor="register-security-answer">
                  Your Answer
                </label>
                <div className="register-input-wrap">
                  <span className="register-input-icon">🔐</span>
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
                  Remember this answer for account recovery.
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
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="register-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </div>

            <div className="register-card-bottom">
              <span>✦</span> A better marketplace for campus life
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Register
