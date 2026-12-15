import { Link } from 'react-router-dom'

function ClosePageButton({ to = '/' }) {
  const label = to === '/' ? 'Close and return home' : 'Close this page'

  return (
    <Link
      to={to}
      className="page-close-button"
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">×</span>
    </Link>
  )
}

export default ClosePageButton
