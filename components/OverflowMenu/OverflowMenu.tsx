import React, {useRef, useState} from 'react'
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native'
import {SemanticColor} from '../../colors'
import {useColorResolver, ColorResolver} from '../../theme'
import {useShadow} from '../../shadows'
import {Icon, IconName} from '../Icon'
import {IconButton} from '../IconButton'
import {Text} from '../Text'

export interface OverflowMenuItem {
  key: string
  label: string
  /** Drawn at the row's trailing edge, as in a system pull-down menu. */
  icon?: IconName
  onPress: () => void
  /** Red, for a destructive action (remove, delete). */
  destructive?: boolean
}

export interface OverflowMenuProps {
  items: OverflowMenuItem[]
  /** The button's label for screen readers. Default `More`. */
  accessibilityLabel?: string
  /** The button's glyph. Default `more-vertical`. */
  icon?: IconName
  /** Default `TextAccent`, matching the actions in a glass `Header`. */
  color?: SemanticColor
  /** Icon size. Default 20, the size of `Header`'s actions. */
  size?: number
}

const MENU_WIDTH = 230
const EDGE = 8

/**
 * A "⋯" button that drops a small menu from itself: the glass-header way
 * to keep secondary actions (share, appearance) off a crowded bar. Put it
 * last in a header's action group. The menu is anchored to the button, not
 * the screen, so it works in any header (a full-screen sheet's included);
 * tapping outside or choosing an item closes it, and the item runs after.
 */
export const OverflowMenu: React.FunctionComponent<OverflowMenuProps> = ({
  items,
  accessibilityLabel = 'More',
  icon = 'more-vertical',
  color = SemanticColor.TextAccent,
  size = 20,
}) => {
  const resolve = useColorResolver()
  const cardShadow = useShadow('card')
  const styles = styleCreator(resolve, cardShadow)
  const {width: windowWidth} = useWindowDimensions()
  const anchor = useRef<View>(null)
  const [frame, setFrame] = useState<{x: number; y: number; w: number; h: number}>()

  const open = () => {
    const node = anchor.current
    if (node?.measureInWindow) {
      node.measureInWindow((x, y, w, h) => setFrame({x, y, w, h}))
    } else {
      setFrame({x: 0, y: 0, w: 0, h: 0})
    }
  }
  const close = () => setFrame(undefined)

  // Right edge under the button's, kept on screen.
  const left = frame
    ? Math.max(
        EDGE,
        Math.min(frame.x + frame.w - MENU_WIDTH, windowWidth - MENU_WIDTH - EDGE),
      )
    : 0

  return (
    <View ref={anchor} collapsable={false}>
      <IconButton
        name={icon}
        size={size}
        padding="sm"
        color={color}
        accessibilityLabel={accessibilityLabel}
        onPress={open}
      />
      <Modal
        visible={!!frame}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="Close menu"
        />
        {frame && (
          <View
            accessibilityRole="menu"
            style={[styles.card, {top: frame.y + frame.h + 6, left}]}
          >
            {items.map((item, index) => {
              const tint = item.destructive
                ? SemanticColor.TextDanger
                : SemanticColor.TextPrimary
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="menuitem"
                  onPress={() => {
                    close()
                    item.onPress()
                  }}
                  style={({pressed}) => [
                    styles.row,
                    index < items.length - 1 && styles.divider,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.label}>
                    <Text variant="item" color={tint}>
                      {item.label}
                    </Text>
                  </View>
                  {item.icon && <Icon name={item.icon} size={18} color={tint} />}
                </Pressable>
              )
            })}
          </View>
        )}
      </Modal>
    </View>
  )
}

const styleCreator = (resolve: ColorResolver, cardShadow: ViewStyle) =>
  StyleSheet.create({
    card: {
      position: 'absolute',
      width: MENU_WIDTH,
      backgroundColor: resolve(SemanticColor.SurfaceBackground),
      borderRadius: 14,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: resolve(SemanticColor.BorderStrong),
      ...cardShadow,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
    },
    divider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: resolve(SemanticColor.BorderDefault),
    },
    pressed: {
      backgroundColor: resolve(SemanticColor.SurfaceSelected),
    },
    label: {flex: 1},
  })
