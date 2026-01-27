'use client'

import { useState, useEffect } from 'react'

/**
 * Window size dimensions.
 */
interface WindowSize {
  width: number | undefined
  height: number | undefined
}

/**
 * Hook for tracking window size.
 *
 * Returns current window dimensions and updates on resize events.
 *
 * @returns Current window width and height
 */
export function useWindowSize(): WindowSize {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: undefined,
    height: undefined,
  })

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return windowSize
}
