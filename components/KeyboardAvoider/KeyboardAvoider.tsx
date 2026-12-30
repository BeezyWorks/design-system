import React, {useEffect, useRef, useState} from 'react'
import {
  Dimensions,
  Keyboard,
  KeyboardEvent,
  LayoutAnimation,
  Platform,
  StyleSheet,
  View,
} from 'react-native'

export interface KeyboardAvoiderProps {
  /** Extra distance between the top of the keyboard and the bottom of the
   * avoider, in points — for chrome that sits below it (a tab bar). */
  offset?: number
  /** Turn avoidance off without unmounting the children. */
  enabled?: boolean
  children: React.ReactNode
}

/** Long enough for a sheet that slides in with its field focused to settle. */
const SETTLE_MS = 400

/** Lifts its content above the software keyboard so a focused field isn't
 * covered: bottom padding of however much of the avoider the keyboard
 * covers. Fills its parent, so put it around the screen/sheet body that
 * holds the fields. On web it pads by what the on-screen keyboard covers of
 * the window (`visualViewport`), as mobile browsers don't resize for it.
 *
 * The overlap is measured in window coordinates, so it is right wherever the
 * avoider sits — under a sheet's header and safe-area inset too. (RN's
 * `KeyboardAvoidingView` measures its frame relative to its parent and so
 * under-lifts anything not at the top of the screen.) A sheet still sliding
 * in measures below the window, so the overlap is capped at the screen's
 * bottom and measured again once it has settled. Padding is used on both
 * platforms: the app is edge-to-edge on Android, so the window no longer
 * resizes for the keyboard. */
export const KeyboardAvoider: React.FunctionComponent<KeyboardAvoiderProps> = ({
  offset = 0,
  enabled = true,
  children,
}) => {
  const ref = useRef<View>(null)
  const [padding, setPadding] = useState(0)

  useEffect(() => {
    if (!enabled) {
      setPadding(0)
      return
    }
    const apply = (next: number, e?: KeyboardEvent) => {
      setPadding((current) => {
        if (current === next) return current
        if (Platform.OS === 'ios' && e?.duration) {
          LayoutAnimation.configureNext({
            duration: e.duration > 10 ? e.duration : 10,
            update: {
              duration: e.duration > 10 ? e.duration : 10,
              type: LayoutAnimation.Types[e.easing] ?? 'keyboard',
            },
          })
        }
        return next
      })
    }
    let settle: ReturnType<typeof setTimeout> | undefined
    const measure = (e: KeyboardEvent) => {
      const keyboardTop = e.endCoordinates.screenY - offset
      const most = Dimensions.get('screen').height - keyboardTop
      // Padding is inside the view, so its frame stays put as it changes.
      ref.current?.measureInWindow((_x, y, _w, height) =>
        apply(Math.min(Math.max(y + height - keyboardTop, 0), most), e),
      )
    }
    const onChange = (e: KeyboardEvent) => {
      clearTimeout(settle)
      measure(e)
      settle = setTimeout(() => measure(e), SETTLE_MS)
    }
    const onHide = (e?: KeyboardEvent) => {
      clearTimeout(settle)
      apply(0, e)
    }
    const subs =
      Platform.OS === 'ios'
        ? [
            Keyboard.addListener('keyboardWillChangeFrame', onChange),
            Keyboard.addListener('keyboardWillHide', onHide),
          ]
        : [
            Keyboard.addListener('keyboardDidShow', onChange),
            Keyboard.addListener('keyboardDidHide', onHide),
          ]
    return () => {
      clearTimeout(settle)
      subs.forEach((s) => s.remove())
    }
  }, [enabled, offset])

  return (
    <View ref={ref} style={[styles.fill, {paddingBottom: padding}]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: {flex: 1},
})
