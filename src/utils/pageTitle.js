import { useEffect } from 'react'

export function usePageTitle(pageName) {
  useEffect(() => {
    document.title = `CarePoint | ${pageName}`
  }, [pageName])
}
