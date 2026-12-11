
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, logoutUser } from '../api'
import './Profile.css'

function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiFetch('/users/profile/')
        setProfile(data)
      } catch (err) {
        setError(err.message || 'Unable to load profile.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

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
