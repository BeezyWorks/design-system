import React, {useEffect, useRef} from 'react'
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import {useSheetHost} from './SheetHost'
import {BottomSheetProps} from '../BottomSheet/bottomSheet.props'
import {SIDE_NAV_BREAKPOINT} from '../../layout'
import {SemanticColor} from '../../colors'
import {useColorResolver, ColorResolver} from '../../theme'
import {Icon} from '../Icon'
import {GlassIconButton} from '../GlassIconButton'
import {useHeaderFontFamily} from '../../typography'

const PANEL_WIDTH = 380

// Above the same breakpoint the app shell switches to a persistent side
// nav (SIDE_NAV_BREAKPOINT), a sheet sliding up over the middle of the
// screen reads oddly next to that docked chrome — so every modal that
// goes through BottomSheetModal (pickers, detail sheets, settings
// sheets) becomes a toggle-able panel
// docked to the right edge instead. Below it, a narrow web viewport is
// almost always a touch device in portrait, where a sheet rising from the
// bottom is the familiar mobile-web pattern — a right-edge panel there
// would have nowhere to dock but nearly the whole screen anyway. Same
// onClosed/dismiss/dismissed contract as the native version, and the same
// enter/exit slide, just driven by RN's Animated (web has no pan gesture
// to drive a spring off of, and no drag handle — dismiss is tap-X or
// tap-scrim, so the header carries an explicit close icon native omits).
export const BottomSheetModal = ({
  title,
  titleNode,
  headerLeft,
  headerRight,
  fullScreen,
  children,
}: BottomSheetProps) => {
  const {dismiss, dismissed, onClosed} = useSheetHost()
  // See the native `BottomSheetModal`'s identical comment: guards against
  // a stale close-animation callback clearing a sheet that was reopened
  // while the previous one was still animating out.
  const dismissedRef = useRef(dismissed)
  useEffect(() => {
    dismissedRef.current = dismissed
  }, [dismissed])
  const resolve = useColorResolver()
  const headerFontFamily = useHeaderFontFamily()
  const titleFont = headerFontFamily ? {fontFamily: headerFontFamily} : null
  const {width: windowWidth, height: windowHeight} = useWindowDimensions()
  const isWide = windowWidth >= SIDE_NAV_BREAKPOINT
  const isFull = !!fullScreen && !isWide
  const sheetMaxHeight = windowHeight * 0.85
  const panelWidth = Math.min(PANEL_WIDTH, windowWidth * 0.92)
  const styles = styleCreator(resolve, panelWidth, sheetMaxHeight)

  // 0 = offscreen (right for the panel, below for the sheet), 1 = settled.
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start()
    // Mount-only: this is the enter animation, dismiss below owns the exit.
  }, [])

  useEffect(() => {
    if (!dismissed) {
      // Reopen-while-closing race (see the native version's comment): a
      // new sheet shown before the previous close animation finished
      // would otherwise stay parked off-screen with nothing to bring it
      // back — also fires harmlessly on first mount.
      Animated.timing(progress, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }).start()
      return
    }
    Animated.timing(progress, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(({finished}) => {
      if (finished && dismissedRef.current) onClosed()
    })
  }, [dismissed, progress, onClosed])

  const translate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [isWide ? panelWidth : isFull ? windowHeight : sheetMaxHeight, 0],
  })

  return (
    <View style={[StyleSheet.absoluteFill, styles.base]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.scrim, {opacity: progress}]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
      </Animated.View>
      <Animated.View
        style={[
          isWide ? styles.panel : isFull ? styles.fullScreen : styles.sheet,
          {
            transform: [
              isWide ? {translateX: translate} : {translateY: translate},
            ],
          },
        ]}
      >
        <View style={styles.header}>
          {isFull ? (
            // Full-screen header: the close X is always present, on the
            // visual left (last in JSX, since `header` is `row-reverse`),
            // any `headerLeft` just inside it, the title centered and any
            // `headerRight` opposite.
            <>
              {headerRight ?? <View style={styles.closeSlot} />}
              <View
                style={[styles.titleCentered, styles.titleFullLayer]}
                pointerEvents="box-none"
              >
                {titleNode ?? (
                  <Text
                    style={[styles.title, styles.titleCenteredText, titleFont]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                )}
              </View>
              <View style={styles.fullStart}>
                <View style={styles.closeSlot}>
                  <GlassIconButton
                    inline
                    name="close"
                    accessibilityLabel="Close"
                    onPress={dismiss}
                  />
                </View>
                {headerLeft}
              </View>
            </>
          ) : headerLeft || headerRight ? (
            // `header`'s `flexDirection` is `row-reverse` (below) — visual
            // left-to-right order is the *reverse* of JSX order, so
            // headerRight has to come first in JSX to land on the visual
            // right, headerLeft last to land on the visual left.
            <>
              {headerRight}
              <View style={styles.titleCentered}>
                {titleNode ?? (
                  <Text
                    style={[styles.title, styles.titleCenteredText, titleFont]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                )}
              </View>
              {headerLeft}
            </>
          ) : (
            <>
              {titleNode ?? (
                <Text style={[styles.title, titleFont]} numberOfLines={1}>
                  {title}
                </Text>
              )}
              <Icon
                name="close"
                size={22}
                color={SemanticColor.TextPrimary}
                onPress={dismiss}
              />
            </>
          )}
        </View>
        <View style={styles.content}>{children}</View>
      </Animated.View>
    </View>
  )
}

const styleCreator = (
  resolve: ColorResolver,
  panelWidth: number,
  sheetMaxHeight: number,
) =>
  StyleSheet.create({
    base: {
      zIndex: 1000,
    },
    scrim: {
      backgroundColor: resolve(SemanticColor.OverlayScrim),
    },
    panel: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      width: panelWidth,
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: resolve(SemanticColor.BorderStrong),
      shadowColor: resolve(SemanticColor.OverlayShadow),
      shadowOffset: {width: -2, height: 0},
      shadowOpacity: 0.15,
      shadowRadius: 12,
    },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      maxHeight: sheetMaxHeight,
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: 'hidden',
      shadowColor: resolve(SemanticColor.OverlayShadow),
      shadowOffset: {width: 0, height: -2},
      shadowOpacity: 0.15,
      shadowRadius: 12,
    },
    fullScreen: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
    },
    fullStart: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    closeSlot: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    header: {
      flexDirection: 'row-reverse',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      height: 64,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: resolve(SemanticColor.BorderStrong),
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: resolve(SemanticColor.TextPrimary),
      flex: 1,
      textAlign: 'right',
      marginLeft: 12,
    },
    // Cancel/Save header variant: the title sits centered between the two
    // actions rather than right-aligned against a single close icon.
    titleCentered: {
      flex: 1,
      alignItems: 'center',
    },
    // Centered on the sheet, not in what the actions leave over.
    titleFullLayer: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'center',
      paddingHorizontal: 112,
    },
    titleCenteredText: {
      // Undoes `title`'s `flex: 1` (an `undefined` wouldn't on web), which
      // stretched the text down the bar and left it at the top.
      flexGrow: 0,
      flexBasis: 'auto',
      textAlign: 'center',
      marginLeft: 0,
    },
    content: {
      flex: 1,
    },
  })
