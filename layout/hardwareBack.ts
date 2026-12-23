import {useEffect, useRef} from 'react'
import {BackHandler, Platform} from 'react-native'

/**
 * Android's Back button (or gesture) runs `onBack` while `active`, instead
 * of reaching the navigator. For anything drawn over the screen that isn't a
 * route or a React Native `Modal` — a sheet, popover or card: without this,
 * Back pops the screen hidden behind it and leaves the overlay up. The last
 * one to become active is asked first, so stacked overlays close from the
 * top. A no-op on iOS and web.
 */
export const useHardwareBack = (active: boolean, onBack: () => void) => {
  // Read through a ref, so a new callback each render doesn't resubscribe
  // and jump ahead of an overlay opened later.
  const latest = useRef(onBack)
  useEffect(() => {
    latest.current = onBack
  }, [onBack])

  useEffect(() => {
    if (Platform.OS !== 'android' || !active) return
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        latest.current()
        return true
      },
    )
    return () => subscription.remove()
  }, [active])
}
