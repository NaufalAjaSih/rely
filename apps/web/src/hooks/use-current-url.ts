import { useLocation } from 'react-router'

export function useCurrentUrl() {
  const { pathname } = useLocation()

  const isCurrentUrl = (href: string, startsWith = false): boolean => {
    if (href.startsWith('http')) {
      return false
    }

    return startsWith ? pathname.startsWith(href) : pathname === href
  }

  return { currentUrl: pathname, isCurrentUrl }
}
