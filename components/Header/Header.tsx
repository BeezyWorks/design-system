import React from 'react'
import {Pressable, StyleSheet, View} from 'react-native'
import {LinearGradient} from 'expo-linear-gradient'
import {SemanticColor} from '../../colors'
import {useColorResolver, ColorResolver} from '../../theme'
import {layout} from '../../layout'
import {Icon, IconName} from '../Icon'
import {GlassBackButton} from '../GlassIconButton'
import {GlassSurface} from '../GlassSurface'
import {IconButton} from '../IconButton'
import {Text} from '../Text'

export interface HeaderAction {
  icon: IconName
  onPress: () => void
  /** Accessibility label, used by the phone layout's icon buttons. */
  label?: string
}

// The color at zero alpha, so the fade doesn't pass through gray on iOS.
const clear = (color: string) =>
  /^#[0-9a-f]{6}$/i.test(color) ? `${color}00` : 'transparent'

const HAS_LATIN = /[A-Za-z]/

export interface HeaderProps {
  title?: string
  subtitle?: string
  /** Arbitrary content for the middle of the bar — a pager pill, a
   * segmented control. Replaces the title and subtitle (and `onTitlePress`);
   * the back button and `actions` stay where they are and the content stays
   * centered on the bar, not on the space between them. */
  center?: React.ReactNode
  /** Makes the title area tappable (e.g. to open a section picker). In the
   * wide layout it also shows a chevron and the subtitle. */
  onTitlePress?: () => void
  /** True while the picker opened by `onTitlePress` is showing; flips the
   * chevron to point up. */
  titleOpen?: boolean
  /** Shows a back button. */
  onBack?: () => void
  /** The back button's accessibility label. */
  backLabel?: string
  /** Trailing icon buttons, in order. */
  actions?: HeaderAction[]
  /** No bar: just the back button and the actions, in glass, floating over
   * content that scrolls up beneath them and fades out at the very top. Lay
   * it over the scroller, which leaves `layout.headerHeight` at its top. */
  floating?: boolean
  /** `floating` only: whether the fade is drawn. Turn it off while the content
   * is at its top, so a title there isn't dimmed. Default `true`. */
  fade?: boolean
  /** Leads the phone layout's action pill, for a control that isn't a plain
   * icon button (the mizrach compass). */
  accessory?: React.ReactNode
  /** The roomier layout for wide windows (iPad, desktop): the title becomes
   * a button with a chevron, icons get padded hit areas. */
  wide?: boolean
  /** Vertical offset, for a collapse-on-scroll header. */
  translateY?: number
  /** Rendered inside the header after its content — e.g. popovers anchored
   * under it in the wide layout. */
  children?: React.ReactNode
}

// Wide-only icon button: padding/radius/pressed-tint for the wide layout. Narrow/native keeps using bare Pressable+Icon below, untouched, so
// phone visuals never pass through this at all.
const WideIconButton = ({
  name,
  onPress,
  color,
  size = 21,
  styles,
}: {
  name: IconName
  onPress: () => void
  color: SemanticColor
  size?: number
  styles: ReturnType<typeof styleCreator>
}) => (
  <Pressable
    onPress={onPress}
    style={({pressed}) => [
      styles.wideIconButton,
      pressed && styles.pressedTint,
    ]}
  >
    <Icon name={name} size={size} color={color} />
  </Pressable>
)

/** The screen header: a fixed-height bar with a centered title (and
 * optional subtitle), a back button and trailing icon actions. Composes raw
 * RN `View`/`Text`+`StyleSheet` internally (a fixed-height bar with an
 * animated `translateY` collapse and pixel typography have no equivalent
 * `Stack`/`Text` token) alongside `Icon`. Apps put their own behavior
 * (navigation, popovers, sheets) around it. */
export const Header = ({
  title,
  subtitle,
  center,
  onTitlePress,
  titleOpen = false,
  onBack,
  backLabel = 'Back',
  actions = [],
  floating = false,
  fade = true,
  accessory,
  wide = false,
  translateY = 0,
  children,
}: HeaderProps) => {
  const resolve = useColorResolver()
  const styles = styleCreator(resolve)
  const background = resolve(SemanticColor.SurfaceBackground)

  return (
    <View
      style={[
        styles.base,
        wide && styles.baseWide,
        ...(floating ? [styles.floating] : []),
        {transform: [{translateY}]},
      ]}
      pointerEvents={floating ? 'box-none' : undefined}
    >
      {floating && fade ? (
        <LinearGradient
          pointerEvents="none"
          colors={[background, clear(background)]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {floating && !title && !center ? null : center ? (
        <View style={styles.titleBox} pointerEvents="box-none">
          <View style={styles.centerSlot} pointerEvents="box-none">
            {center}
          </View>
        </View>
      ) : wide ? (
        <View style={styles.titleBox} pointerEvents="box-none">
          <Pressable
            onPress={onTitlePress}
            disabled={!onTitlePress}
            style={({pressed}) => [
              styles.titleButtonWide,
              pressed && styles.pressedTint,
            ]}
          >
            <Text variant="headerTitleWide" align="center">
              {title ?? ''}
            </Text>
            {!!onTitlePress && subtitle && (
              <Text variant="detail" align="center">
                {subtitle ?? ''}
              </Text>
            )}
            {!!onTitlePress && (
              <View style={styles.titleChevron}>
                <Icon
                  name={titleOpen ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={SemanticColor.TextPrimary}
                />
              </View>
            )}
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={onTitlePress}
          disabled={!onTitlePress}
          accessibilityRole={onTitlePress ? 'button' : undefined}
          style={({pressed}) => [styles.titleBox, pressed && styles.pressed]}
        >
          <View>
            <Text variant="headerTitle" align="center">
              {title ?? ''}
            </Text>
            {!!onTitlePress && (
              // The chevron trails the subtitle in its own reading
              // direction: left of a Hebrew section name, right of a Latin
              // one — the cue that the title opens a section picker. It is
              // absolutely positioned beside the subtitle so only the text
              // is centered; an in-flow caret would shove it off-center.
              <View style={styles.subtitleRow}>
                {subtitle ? (
                  <View>
                    <Text variant="headerSubtitle" align="center">
                      {subtitle}
                    </Text>
                    <View
                      style={[
                        styles.chevronBeside,
                        HAS_LATIN.test(subtitle)
                          ? styles.chevronAfter
                          : styles.chevronBefore,
                      ]}
                    >
                      <Icon
                        name={titleOpen ? 'chevron-up' : 'chevron-down'}
                        size={14}
                        color={SemanticColor.TextAccent}
                      />
                    </View>
                  </View>
                ) : (
                  <Icon
                    name={titleOpen ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={SemanticColor.TextAccent}
                  />
                )}
              </View>
            )}
          </View>
        </Pressable>
      )}
      {onBack && (
        // The same glass back button as the app's native nav bars.
        <View style={!wide && styles.backSlot}>
          <GlassBackButton
            inline
            onPress={onBack}
            accessibilityLabel={backLabel}
          />
        </View>
      )}
      {wide && !floating ? (
        <View style={[styles.buttonBox, styles.buttonBoxWide]}>
          {actions.map(({icon, onPress}, index) => (
            <WideIconButton
              key={`${icon}-${index}`}
              name={icon}
              onPress={onPress}
              color={SemanticColor.TextPrimary}
              styles={styles}
            />
          ))}
        </View>
      ) : (
        (actions.length > 0 || !!accessory) && (
          // Glass, like the back button opposite.
          <View style={!wide && styles.actionsSlot}>
            <GlassSurface
              direction="row"
              align="center"
              radius="full"
              height={40}
            >
              {accessory}
              {actions.map(({icon, onPress, label}, index) => (
                <IconButton
                  key={`${icon}-${index}`}
                  name={icon}
                  size={20}
                  padding="sm"
                  color={SemanticColor.TextAccent}
                  onPress={onPress}
                  accessibilityLabel={label ?? icon}
                />
              ))}
            </GlassSurface>
          </View>
        )
      )}
      {children}
    </View>
  )
}

const styleCreator = (resolve: ColorResolver) =>
  StyleSheet.create({
    base: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      alignSelf: 'stretch',
      // Matches the screen's own background on every platform.
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
      height: layout.headerHeight,
      borderBottomWidth: 1,
      borderBottomColor: resolve(SemanticColor.BorderStrong),
      elevation: 6,
      // A z-index set only on the popovers nested inside this View doesn't
      // help them paint over the reading pane/rail — those are siblings of
      // *this* View, not of the popovers, and z-index only resolves within
      // the nearest ancestor that itself establishes a stacking context.
      // This is that context: without it, the later sibling (content)
      // wins the default same-z-index tiebreak (document order) and paints
      // over the header's popovers regardless of their own z-index.
      zIndex: 100,
    },
    // The wide layout is the same bar with roomier padding and a hairline.
    baseWide: {
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
      paddingHorizontal: 20,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: resolve(SemanticColor.BorderStrong),
    },
    floating: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: 'transparent',
      borderBottomWidth: 0,
      elevation: 0,
    },
    titleBox: {
      ...StyleSheet.absoluteFill,
      alignSelf: 'stretch',
      flex: 1,
      alignItems: 'center',
      textAlign: 'center',
      textAlignVertical: 'center',
      justifyContent: 'center',
    },
    // Leaves the back button and actions their edges free.
    centerSlot: {
      maxWidth: '72%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleButtonWide: {
      alignItems: 'center',
      paddingVertical: 6,
      paddingHorizontal: 16,
      borderRadius: 10,
      gap: 2,
    },
    pressedTint: {
      backgroundColor: resolve(SemanticColor.SurfaceCard),
    },
    titleChevron: {
      marginTop: 2,
    },
    subtitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    chevronBeside: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      justifyContent: 'center',
    },
    // Logical edges, so the caret flips with the layout direction.
    chevronAfter: {start: '100%', marginStart: 4},
    chevronBefore: {end: '100%', marginEnd: 4},
    pressed: {
      opacity: 0.6,
    },
    buttonBox: {
      flexDirection: 'row',
    },
    buttonBoxWide: {
      gap: 6,
    },
    // Mirrors the back button's margin on the other edge.
    actionsSlot: {
      marginHorizontal: 8,
    },
    wideIconButton: {
      padding: 9,
      borderRadius: 9,
    },
    // Keeps the 56px slot the bare back icon had, so titles don't shift.
    backSlot: {
      marginHorizontal: 8,
    },
  })
