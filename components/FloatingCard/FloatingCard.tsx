import React, {useEffect, useState} from 'react'
import {Keyboard, Platform, Pressable, StyleSheet, View} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {SemanticColor} from '../../colors'
import {useHardwareBack} from '../../layout'
import {useShadow} from '../../shadows'
import {useColorResolver} from '../../theme'
import {useSheetHost} from '../BottomSheetModal/SheetHost'
import {Icon} from '../Icon'

/** How tall the on-screen keyboard is right now (0 when hidden, and on web,
 * where there is none to avoid). */
const useKeyboardHeight = () => {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    if (Platform.OS === 'web') return
    const ios = Platform.OS === 'ios'
    const show = Keyboard.addListener(
      ios ? 'keyboardWillChangeFrame' : 'keyboardDidShow',
      (e) => setHeight(e.endCoordinates.height),
    )
    const hide = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setHeight(0),
    )
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return height
}

/**
 * A card floating above the bottom edge, inset from the sides, over a scrim:
 * the word dictionary's card. Tapping the scrim or the small X closes it.
 * Draws no header of its own: the content is the card. Rises above the
 * keyboard when one is up. A sheet host like `BottomSheetModal`: it closes
 * through `useSheetHost()` (`dismiss`, then `onClosed`), with no animation.
 */
export const FloatingCard: React.FunctionComponent<React.PropsWithChildren> = ({
  children,
}) => {
  const insets = useSafeAreaInsets()
  const resolve = useColorResolver()
  const shadow = useShadow('card')
  const {dismissed, dismiss, onClosed} = useSheetHost()
  useHardwareBack(!dismissed, dismiss)
  const keyboard = useKeyboardHeight()

  // No close animation: once asked to close, it is gone.
  useEffect(() => {
    if (dismissed) onClosed()
  }, [dismissed, onClosed])

  return (
    <View style={styles.base}>
      <Pressable
        onPress={dismiss}
        accessibilityLabel="Close"
        style={[
          StyleSheet.absoluteFill,
          styles.scrim,
          {backgroundColor: resolve(SemanticColor.OverlayScrim)},
        ]}
      />
      <View
        style={[
          styles.card,
          shadow,
          {
            backgroundColor: resolve(SemanticColor.SurfaceCard),
            marginBottom:
              keyboard > 0 ? keyboard + 8 : Math.max(insets.bottom, 12) + 4,
          },
        ]}
      >
        {children}
        <Pressable
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={12}
          style={styles.close}
        >
          <Icon name="close" size={18} color={SemanticColor.TextSecondary} />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 44,
  },
  scrim: {opacity: 0.35},
  close: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
