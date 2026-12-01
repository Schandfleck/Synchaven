/** The web UI installed as an app (home screen, "Install app") instead of opened in a browser tab. */

/** iPhone/iPad (iPadOS reports itself as a Mac, but with a touch screen) */
export const isIos = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Opened from the home screen or as an installed app instead of in a browser tab */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

const preventDefault = (e: Event) => e.preventDefault()

/**
 * The installed app does not zoom, like a native app: pinching or double-tapping only left the
 * fixed-size layout enlarged and cut off. In a browser tab zooming stays possible (accessibility).
 * The class `standalone` sets `touch-action` in styles.css; the gesture events are WebKit's own
 * pinch events and cover iOS versions that still zoom despite `touch-action`.
 */
export function disableZoomWhenInstalled(): void {
  if (!isStandalone()) return
  document.documentElement.classList.add('standalone')
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, preventDefault, { passive: false })
  }
}
