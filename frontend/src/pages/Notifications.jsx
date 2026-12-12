import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getToken } from '../api'
import './AccountPages.css'

function Notifications() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) {
      navigate('/login', {
        replace: true,
        state: { from: '/notifications' },
      })
      return
    }

    let active = true
    async function loadNotifications() {
      try {
        const data = await apiFetch('/notifications/')
        if (active) {
          setItems(data.results || data)
          setError('')
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadNotifications()
    const intervalId = window.setInterval(loadNotifications, 30000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [navigate])

  async function markAsRead(item) {
    if (!item.is_read) {
      try {
        const updated = await apiFetch(`/notifications/${item.id}/read/`, {
          method: 'PATCH',
          body: JSON.stringify({}),
        })
        setItems((current) =>
          current.map((notification) =>
            notification.id === updated.id ? updated : notification
          )
        )
      } catch (err) {
        setError(err.message)
        return
      }
    }
    if (item.link) navigate(item.link)
  }

  return (
    <main className="account-page">
      <header className="account-page-header">
        <span>STAY IN THE LOOP</span>
        <h1>Notifications</h1>
        <p>Order updates and important CampusMart news, refreshed automatically.</p>
      </header>
      {loading ? (
        <p className="account-page-state">Loading notifications...</p>
      ) : error ? (
        <p className="account-page-error" role="alert">{error}</p>
      ) : items.length === 0 ? (
        <section className="account-empty">
          <span>🔔</span>
          <h2>You're all caught up</h2>
          <p>Order and marketplace updates will appear here.</p>
        </section>
      ) : (
        <section className="notification-list">
          {items.map((item) => (
            <button
              className={`notification-item ${item.is_read ? '' : 'unread'}`}
              key={item.id}
              onClick={() => markAsRead(item)}
            >
              <span className="notification-dot" />
              <span>
                <strong>{item.title}</strong>
                <small>{item.message}</small>
                <time dateTime={item.created_at}>
                  {new Date(item.created_at).toLocaleString()}
                </time>
              </span>
              {item.link && <span aria-hidden="true">→</span>}
            </button>
          ))}
          <Link className="account-back-link" to="/profile">
            Manage monthly email updates
          </Link>
        </section>
      )}
    </main>
  )
}

export default Notifications
