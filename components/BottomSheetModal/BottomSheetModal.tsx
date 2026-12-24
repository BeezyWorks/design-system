import React, {useRef, useEffect, useState} from 'react'
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useSpring, animated} from '@react-spring/native'
import {useSheetHost} from './SheetHost'
import {BottomSheetProps} from '../BottomSheet/bottomSheet.props'
import {AnimatedScrim} from '../Scrim'
import {BottomSheet} from '../BottomSheet'
import {GlassIconButton} from '../GlassIconButton'
import {SemanticColor} from '../../colors'
import {useHardwareBack} from '../../layout'
import {useColorResolver} from '../../theme'
import {useHeaderFontFamily} from '../../typography'

const AnimatedBottomSheet = animated(BottomSheet)

// The full-screen surface runs on React Native's `Animated` with the native
// driver, not react-spring: react-spring writes each frame from JS, and on a
// low-end Android phone (Galaxy A16) the sheet stopped partway up, or never
// appeared, and stayed there.
//
// No pan-to-dismiss here: a full-screen surface has no drag handle, and the
// explicit X is the way out.
const FullScreenSheet = ({
  title,
  titleNode,
  headerLeft,
  headerRight,
  children,
}: BottomSheetProps) => {
  const insets = useSafeAreaInsets()
  const resolve = useColorResolver()
  const titleFontFamily = useHeaderFontFamily()
  const {height: screenHeight} = useWindowDimensions()
  const {onClosed, dismissed, dismiss} = useSheetHost()
  useHardwareBack(!dismissed, dismiss)

  const [translateY] = useState(() => new Animated.Value(screenHeight))

  useEffect(() => {
    const animation = Animated.timing(translateY, {
      toValue: dismissed ? screenHeight : 0,
      duration: dismissed ? 200 : 280,
      easing: dismissed ? Easing.in(Easing.cubic) : Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    // A sheet shown again mid-close stops this one first, so it ends
    // unfinished and doesn't clear the new sheet.
    animation.start(({finished}) => {
      if (finished && dismissed) onClosed()
    })
    return () => animation.stop()
  }, [dismissed, translateY, screenHeight, onClosed])

  return (
    <View style={styles.base}>
      <Animated.View
        style={[
          styles.full,
          {
            backgroundColor: resolve(SemanticColor.SurfaceBackground),
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            transform: [{translateY}],
          },
        ]}
      >
        <View style={styles.fullHeader}>
          {/* Centered on the screen, not in what the sides leave over, so
              a header with one action and one with two look the same. */}
          <View style={styles.fullTitleLayer} pointerEvents="box-none">
            {titleNode ?? (
              <Text
                numberOfLines={1}
                style={[
                  styles.fullTitle,
                  {
                    color: resolve(SemanticColor.TextPrimary),
                    ...(titleFontFamily && {fontFamily: titleFontFamily}),
                  },
                ]}
              >
                {title}
              </Text>
            )}
          </View>
          <View style={styles.fullSide}>
            <GlassIconButton
              inline
              name="close"
              accessibilityLabel="Close"
              onPress={dismiss}
            />
          </View>
          {headerLeft}
          <View style={styles.fullSpacer} />
          <View style={[styles.fullSide, styles.fullSideEnd]}>
            {headerRight}
          </View>
        </View>
        <View style={styles.fullContent}>{children}</View>
      </Animated.View>
    </View>
  )
}

export const BottomSheetModal = (props: BottomSheetProps) =>
  props.fullScreen ? (
    <FullScreenSheet {...props} />
  ) : (
    <PartialSheet {...props} />
  )

const PartialSheet = ({
  title,
  titleNode,
  headerLeft,
  headerRight,
  children,
}: BottomSheetProps) => {
  const {height: screenHeight} = useWindowDimensions()
  const contentHeight = useRef(0)
  const {onClosed, dismissed, dismiss} = useSheetHost()
  useHardwareBack(!dismissed, dismiss)
  // `dismissed` as read at the moment the close animation actually
  // *finishes* — not as captured in the effect's closure below. Without
  // this, a `showModal()` call for a brand-new sheet that lands while a
  // previous sheet's close animation is still resolving gets clobbered:
  // the stale `onResolve` still fires and clears the config that was just
  // set for the *new* sheet, since it unconditionally calls `onClosed()`
  // with no argument. Guarding on the current (not closed-over) value
  // means a reopen that happens mid-close leaves the newer config alone.
  const dismissedRef = useRef(dismissed)
  useEffect(() => {
    dismissedRef.current = dismissed
  }, [dismissed])

  const [animation, api] = useSpring(() => ({
    from: {translateY: screenHeight},
    to: {translateY: 0},
  }))

  useEffect(() => {
    if (dismissed) {
      api.start({
        to: {translateY: screenHeight},
        onResolve: () => {
          if (dismissedRef.current) onClosed()
        },
      })
    } else {
      // Covers the same reopen-while-closing race from the other side:
      // if a new sheet gets shown while the old one's close animation is
      // still mid-flight, that animation still runs to completion and
      // leaves `translateY` parked off-screen — nothing else would ever
      // animate it back open for the new content. Also fires harmlessly
      // on first mount, where it's already headed here regardless.
      api.start({to: {translateY: 0}})
    }
  }, [dismissed, api, screenHeight, onClosed])

  const onPan = (dy: number) => {
    api.start({immediate: true, translateY: Math.max(dy, 0)})
  }

  const onPanRelease = () => {
    const lastHeight = animation.translateY.get()
    const dif = contentHeight.current - lastHeight
    const shouldClose = dif <= contentHeight.current * 0.66
    const snapTo = shouldClose ? screenHeight : 0
    api.start({translateY: snapTo})
    if (shouldClose) dismiss()
  }

  const onLayoutHeight = (layoutHeight: number) => {
    contentHeight.current = layoutHeight
  }

  return (
    <View style={styles.base}>
      <AnimatedScrim onPress={dismiss} reverse={dismissed} />
      <AnimatedBottomSheet
        onLayoutHeight={onLayoutHeight}
        header={{
          title,
          titleNode,
          left: headerLeft,
          right: headerRight,
          onPan,
          onPanRelease,
        }}
        translateY={animation.translateY}
      >
        {children}
      </AnimatedBottomSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
  full: {
    ...StyleSheet.absoluteFill,
  },
  fullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 8,
  },
  fullSide: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullSideEnd: {
    width: undefined,
    minWidth: 44,
  },
  fullSpacer: {
    flex: 1,
  },
  fullTitleLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    // Keeps a long plain title clear of the buttons either side.
    paddingHorizontal: 104,
  },
  fullTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  fullContent: {
    flex: 1,
  },
})
