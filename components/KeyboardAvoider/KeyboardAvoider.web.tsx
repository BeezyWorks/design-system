import React, {useEffect, useState} from 'react'
import {View, StyleSheet} from 'react-native'
import type {KeyboardAvoiderProps} from './KeyboardAvoider'

export type {KeyboardAvoiderProps}

/** How much of the layout viewport's bottom the on-screen keyboard covers:
 * mobile browsers shrink only the visual viewport for it, so fixed and
 * bottom-pinned content (a floating note editor) would sit under it. */
function useKeyboardInset(enabled: boolean) {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const viewport = typeof window === 'undefined' ? undefined : window.visualViewport
    if (!enabled || !viewport) return
    // A pinch-zoomed page also has a smaller visual viewport: not a keyboard.
    const update = () =>
      setInset(
        viewport.scale > 1.01
          ? 0
          : Math.max(
              0,
              Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
            ),
      )
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      setInset(0)
    }
  }, [enabled])
  return inset
}

/** Web: fills its parent like the native variant, and pads its bottom by
 * the part of the window the on-screen keyboard covers (`visualViewport`),
 * so a focused field near the bottom rides above it. Desktop browsers have
 * no such keyboard, and the padding stays 0. */
export const KeyboardAvoider: React.FunctionComponent<KeyboardAvoiderProps> = ({
  offset = 0,
  enabled = true,
  children,
}) => {
  const inset = useKeyboardInset(enabled)
  return (
    <View
      style={[styles.fill, inset > 0 && {paddingBottom: Math.max(0, inset - offset)}]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: {flex: 1},
})
