import { useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigationType } from 'react-router-dom'

const storageKey = 'gemora:scrollPositions'
function loadPositions() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || '[]')
    return new Map(
      Array.isArray(stored)
        ? stored
            .filter(
              (entry) =>
                Array.isArray(entry) &&
                typeof entry[0] === 'string' &&
                Number.isFinite(entry[1]?.y) &&
                entry[1].y >= 0
            )
            .slice(-50)
        : []
    )
  } catch {
    return new Map()
  }
}

export default function useBrowsingMemory(location) {
  const navigationType = useNavigationType()
  const positions = useRef(null)
  if (!positions.current) positions.current = loadPositions()
  const active = useRef(location)
  const firstVisit = useRef(true)

  useEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    let timer
    const persist = () => {
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify([...positions.current.entries()].slice(-50))
        )
      } catch {
        /* Browsing still works without session storage. */
      }
    }
    const remember = () => {
      positions.current.delete(active.current.key)
      positions.current.set(active.current.key, {
        y: window.scrollY,
        pathname: active.current.pathname,
        search: active.current.search,
      })
      while (positions.current.size > 50)
        positions.current.delete(positions.current.keys().next().value)
      clearTimeout(timer)
      timer = setTimeout(persist, 150)
    }
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('pagehide', persist)
    return () => {
      clearTimeout(timer)
      persist()
      history.scrollRestoration = previous
      window.removeEventListener('scroll', remember)
      window.removeEventListener('pagehide', persist)
    }
  }, [])

  useLayoutEffect(() => {
    const previous = active.current
    const pathChanged = previous.pathname !== location.pathname
    const saved = positions.current.get(location.key)
    const matchingSaved =
      saved?.pathname === location.pathname && saved?.search === location.search
    const currentY = positions.current.get(previous.key)?.y ?? window.scrollY
    const target =
      navigationType === 'POP'
        ? matchingSaved
          ? saved.y
          : 0
        : pathChanged || location.state?.scrollToTop
          ? 0
          : currentY
    const shouldFocus =
      !firstVisit.current && pathChanged && navigationType !== 'POP'
    firstVisit.current = false
    active.current = location
    const frame = requestAnimationFrame(() => {
      let anchor
      try {
        anchor = location.hash
          ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
          : null
      } catch {
        anchor = null
      }
      if (anchor) anchor.scrollIntoView({ behavior: 'instant', block: 'start' })
      else window.scrollTo({ top: target, behavior: 'instant' })
      if (shouldFocus && !document.querySelector('dialog[open]'))
        document.getElementById('main-content')?.focus({ preventScroll: true })
      positions.current.set(location.key, {
        y: window.scrollY,
        pathname: location.pathname,
        search: location.search,
      })
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify([...positions.current.entries()].slice(-50))
        )
      } catch {
        /* Session persistence is optional. */
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [
    location.key,
    location.pathname,
    location.search,
    location.hash,
    navigationType,
  ])
}
