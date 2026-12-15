
import { useEffect } from 'react'
import './CursorBubbles.css'

function CursorBubbles() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return
    }

    let lastTime = 0

    const createBubble = (e) => {
      const now = Date.now()
      if (now - lastTime < 65) return
      lastTime = now

      const bubble = document.createElement('span')
      const isGreen = Math.random() > 0.5

      bubble.className = `cm-bubble ${isGreen ? 'green' : 'orange'}`

      const size = Math.random() * 12 + 7
      bubble.style.width = `${size}px`
      bubble.style.height = `${size}px`
      bubble.style.left = `${e.clientX}px`
      bubble.style.top = `${e.clientY}px`

      document.body.appendChild(bubble)

      bubble.addEventListener('animationend', () => bubble.remove())
    }

    window.addEventListener('pointermove', createBubble)

    return () => {
      window.removeEventListener('pointermove', createBubble)
      document.querySelectorAll('.cm-bubble').forEach(b => b.remove())
    }
  }, [])

  return null
}

export default CursorBubbles
