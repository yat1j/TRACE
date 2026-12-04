import { useCallback, useEffect, useState } from 'react'

const VALID_CONSOLE_PATHS = new Set([
  '/console',
  '/console/investigate',
  '/console/topology',
  '/console/evidence',
  '/console/remediation',
  '/console/evaluation',
])

function normalizePathname(rawPath) {
  if (!rawPath || rawPath === '/') return '/'
  const trimmed = rawPath.replace(/\/+$/, '') || '/'
  if (trimmed === '/' || VALID_CONSOLE_PATHS.has(trimmed)) {
    return trimmed
  }
  if (trimmed.startsWith('/console')) {
    return '/console'
  }
  return '/'
}

function readLocationState() {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' }
  }
  return {
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search || '',
    hash: window.location.hash || '',
  }
}

export default function useRouter() {
  const [location, setLocation] = useState(readLocationState)

  useEffect(() => {
    const handlePopState = () => {
      setLocation(readLocationState())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, { replace = false, scrollTop = true } = {}) => {
    if (typeof window === 'undefined') return
    const url = new URL(to, window.location.origin)
    const nextPathname = normalizePathname(url.pathname)
    const nextUrl = `${nextPathname}${url.search}${url.hash}`

    if (replace) {
      window.history.replaceState({}, '', nextUrl)
    } else {
      window.history.pushState({}, '', nextUrl)
    }

    setLocation({
      pathname: nextPathname,
      search: url.search,
      hash: url.hash,
    })

    if (url.hash) {
      const targetId = url.hash.slice(1)
      window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    } else if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [])

  const searchParams = new URLSearchParams(location.search)

  return {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
    searchParams,
    navigate,
  }
}
