
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'
import ThemeToggle from '../components/ThemeToggle'
import './ForgotPassword.css'

function ForgotPassword() {
  const [username, setUsername] = useState('')
  const [securityQuestion, setSecurityQuestion] = useState('')
  const [securityAnswer, setSecurityAnswer] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  async function handleGetQuestion(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const data = await apiFetch('/users/forgot-password/question/', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim() }),
      })

      setSecurityQuestion(data.security_question)
    } catch (err) {
      setSecurityQuestion('')
      setError(err.message || 'Could not retrieve your security question.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setLoading(true)

    try {
      const data = await apiFetch('/users/forgot-password/reset/', {
        method: 'POST',
        body: JSON.stringify({
          username: username.trim(),
          security_answer: securityAnswer,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      })

      setSuccess(
        data.message || 'Password reset successful. Please login again.'
      )

      setTimeout(() => navigate('/login'), 1800)
    } catch (err) {
      setError(err.message || 'Password reset failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="forgot-page">
      <ThemeToggle />
      <div className="forgot-background-orb forgot-orb-one" />
      <div className="forgot-background-orb forgot-orb-two" />

      <div className="forgot-card">
        <Link to="/" className="forgot-logo">
          <img src="/campusmart-logo.png" alt="CampusMart" />
        </Link>

        <p className="forgot-eyebrow">CAMPUSMART ACCOUNT RECOVERY</p>
        <h1>Forgot Password?</h1>
        <p className="forgot-description">
          Verify your security answer and create a new password for your account.
        </p>

        {!securityQuestion ? (
          <form onSubmit={handleGetQuestion}>
            <div className="forgot-field">
              <label htmlFor="forgot-username">Username</label>
              <input
                id="forgot-username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your registered username"
                autoComplete="username"
                required
              />
            </div>

            {error && <p className="forgot-message error">{error}</p>}

            <button className="forgot-submit" type="submit" disabled={loading}>
              {loading ? 'Checking...' : 'Continue →'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="forgot-field">
              <label>Security Question</label>
              <div className="forgot-question">
                {securityQuestion}
              </div>
            </div>

            <div className="forgot-field">
              <label htmlFor="security-answer">Your Answer</label>
              <input
                id="security-answer"
                type="text"
                value={securityAnswer}
                onChange={(event) => setSecurityAnswer(event.target.value)}
                placeholder="Enter your security answer"
                autoComplete="off"
                required
              />
            </div>

            <div className="forgot-field">
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter your new password"
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            <div className="forgot-field">
              <label htmlFor="confirm-password">Confirm New Password</label>
              <input
                id="confirm-password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            <label className="forgot-show-password">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              Show passwords
            </label>

            {error && <p className="forgot-message error">{error}</p>}
            {success && <p className="forgot-message success">{success}</p>}

            <button className="forgot-submit" type="submit" disabled={loading}>
              {loading ? 'Resetting password...' : 'Reset Password →'}
            </button>

            <button
              type="button"
              className="forgot-back-button"
              onClick={() => {
                setSecurityQuestion('')
                setSecurityAnswer('')
                setNewPassword('')
                setConfirmPassword('')
                setError('')
                setSuccess('')
              }}
            >
              Use a different username
            </button>
          </form>
        )}

        <p className="forgot-login-link">
          Remember your password? <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </main>
  )
}

export default ForgotPassword
