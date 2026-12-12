
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, logoutUser } from '../api'
import ThemeToggle from '../components/ThemeToggle'
import './Profile.css'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [studyYear, setStudyYear] = useState('')
  const [savingStudyYear, setSavingStudyYear] = useState(false)
  const [studyYearMessage, setStudyYearMessage] = useState('')
  const [studyYearError, setStudyYearError] = useState('')
  const [monthlyEmailEnabled, setMonthlyEmailEnabled] = useState(false)
  const [emailPreferenceError, setEmailPreferenceError] = useState('')
  const [emailPreferenceMessage, setEmailPreferenceMessage] = useState('')
  const [savingEmailPreference, setSavingEmailPreference] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiFetch('/users/profile/')
        setProfile(data)
        setStudyYear(data.study_year ? String(data.study_year) : '')
      } catch (err) {
        setError(err.message || 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    apiFetch('/notifications/email-preferences/')
      .then((preference) => setMonthlyEmailEnabled(preference.enabled))
      .catch((err) => setEmailPreferenceError(err.message))
  }, [])

  async function handleEmailPreferenceSubmit(event) {
    event.preventDefault()
    setSavingEmailPreference(true)
    setEmailPreferenceError('')
    setEmailPreferenceMessage('')

    try {
      const preference = await apiFetch('/notifications/email-preferences/', {
        method: 'PATCH',
        body: JSON.stringify({ enabled: monthlyEmailEnabled }),
      })
      setMonthlyEmailEnabled(preference.enabled)
      setEmailPreferenceMessage(
        preference.enabled
          ? 'You are subscribed to monthly CampusMart emails.'
          : 'Monthly CampusMart emails are turned off.'
      )
    } catch (err) {
      setEmailPreferenceError(err.message)
    } finally {
      setSavingEmailPreference(false)
    }
  }

  async function handleStudyYearSubmit(event) {
    event.preventDefault()
    setSavingStudyYear(true)
    setStudyYearMessage('')
    setStudyYearError('')

    try {
      const data = await apiFetch('/users/profile/', {
        method: 'PATCH',
        body: JSON.stringify({ study_year: Number(studyYear) }),
      })
      setProfile(current => ({ ...current, study_year: data.study_year }))
      setStudyYearMessage('Year of study saved.')
    } catch (err) {
      setStudyYearError(err.message || 'Unable to save your study year.')
    } finally {
      setSavingStudyYear(false)
    }
  }

  async function handleLogout() {
    try {
      await logoutUser()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      navigate('/login')
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <ThemeToggle />
        <div className="profile-loading">
          <div className="profile-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="profile-page">
        <div className="profile-error">
          <h2>Unable to load profile</h2>
          <p>{error}</p>
          <Link to="/login">Login again</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">

      <div className="profile-floating-items" aria-hidden="true">
        <span className="profile-float float-one">📚</span>
        <span className="profile-float float-two">🎧</span>
        <span className="profile-float float-three">💻</span>
        <span className="profile-float float-four">🎒</span>
        <span className="profile-float float-five">📱</span>
      </div>

      <main className="profile-container">

        <Link to="/" className="profile-back-link">
          ← Back to Marketplace
        </Link>

        <section className="profile-card">

          <div className="profile-header">
            <div className="profile-avatar">👤</div>

            <div>
              <span className="profile-role">STUDENT ACCOUNT</span>
              <h1>My Profile</h1>
              <p>Your CampusMart account details</p>
            </div>
          </div>

          <div className="profile-details">

            <div className="profile-detail-row">
              <div className="detail-icon">🆔</div>
              <div className="detail-content">
                <span>User ID</span>
                <strong>{profile.id}</strong>
              </div>
            </div>

            <div className="profile-detail-row">
              <div className="detail-icon">👤</div>
              <div className="detail-content">
                <span>Username</span>
                <strong>{profile.username}</strong>
              </div>
            </div>

            <div className="profile-detail-row">
              <div className="detail-icon">✉️</div>
              <div className="detail-content">
                <span>Email</span>
                <strong>{profile.email || 'Not provided'}</strong>
              </div>
            </div>

            <div className="profile-detail-row">
              <div className="detail-icon">📅</div>
              <div className="detail-content">
                <span>Joined</span>
                <strong>
                  {new Date(profile.date_joined).toLocaleDateString()}
                </strong>
              </div>
            </div>

          </div>

          <form
            className="profile-study-year-form"
            onSubmit={handleStudyYearSubmit}
          >
            <label htmlFor="profile-study-year">Year of Study</label>
            <select
              id="profile-study-year"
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
            <small>
              Senior Deals are available only to 3rd and 4th year students.
            </small>
            {studyYearError && (
              <p className="profile-study-year-message error" role="alert">
                {studyYearError}
              </p>
            )}
            {studyYearMessage && (
              <p className="profile-study-year-message" role="status">
                {studyYearMessage}
              </p>
            )}
            <button type="submit" disabled={savingStudyYear}>
              {savingStudyYear ? 'Saving...' : 'Save Year of Study'}
            </button>
          </form>

          <form
            className="profile-email-preference"
            onSubmit={handleEmailPreferenceSubmit}
          >
            <label>
              <input
                type="checkbox"
                checked={monthlyEmailEnabled}
                onChange={(event) => setMonthlyEmailEnabled(event.target.checked)}
              />
              Email me a monthly CampusMart update
            </label>
            <p>
              We’ll send a monthly digest of new campus listings to{' '}
              {profile.email || 'your account email'}.
            </p>
            {emailPreferenceError && (
              <p className="profile-study-year-message error" role="alert">
                {emailPreferenceError}
              </p>
            )}
            {emailPreferenceMessage && (
              <p className="profile-study-year-message" role="status">
                {emailPreferenceMessage}
              </p>
            )}
            <button type="submit" disabled={savingEmailPreference}>
              {savingEmailPreference ? 'Saving...' : 'Save email preference'}
            </button>
          </form>

          <div className="profile-shortcuts">
            <h2>Your CampusMart</h2>

            <div className="profile-action-grid">
              <Link to="/listings" className="profile-action">
                <span>🛍️</span>
                <strong>Explore Marketplace</strong>
                <small>Discover campus products</small>
                <b>→</b>
              </Link>

              <Link to="/cart" className="profile-action">
                <span>🛒</span>
                <strong>My Cart</strong>
                <small>View your cart items</small>
                <b>→</b>
              </Link>

              <Link to="/my-orders" className="profile-action">
                <span>📦</span>
                <strong>My Orders</strong>
                <small>Track your purchases</small>
                <b>→</b>
              </Link>
              <Link to="/offers" className="profile-action">
                <span>✨</span>
                <strong>Today's Offers</strong>
                <small>See featured campus listings</small>
                <b>→</b>
              </Link>
              <Link to="/wishlist" className="profile-action">
                <span>♡</span>
                <strong>Wishlist</strong>
                <small>Return to saved products</small>
                <b>→</b>
              </Link>
              <Link to="/recently-viewed" className="profile-action">
                <span>⌕</span>
                <strong>Recently Viewed</strong>
                <small>Continue browsing</small>
                <b>→</b>
              </Link>
              <Link to="/notifications" className="profile-action">
                <span>🔔</span>
                <strong>Notifications</strong>
                <small>View order updates</small>
                <b>→</b>
              </Link>
            </div>
          </div>

          <button className="profile-logout" onClick={handleLogout}>
            Logout
          </button>

        </section>

        <p className="profile-footer">
          Made for your campus community 💚
        </p>

      </main>
    </div>
  )
}

export default Profile
