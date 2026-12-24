import React, {useState} from 'react'
import Svg, {Path} from 'react-native-svg'
import {SemanticColor} from '../../colors'
import {useRtl} from '../../layout'
import {useColorResolver} from '../../theme'
import {Glyph} from '../Glyph'
import {Stack} from '../Stack'
import {Text} from '../Text'
import {Touchable} from '../Touchable'
import {hexHeight, hexagon, hexagonFill, toPath} from './hexGeometry'

export interface HexTab {
  key: string
  label: string
  /** The tab's symbol (see `Glyph`). */
  glyph: string
  /** 0–1: the share of the cell that's filled, from the bottom up. */
  progress?: number
  accessibilityLabel?: string
}

export interface HexTabsProps {
  tabs: HexTab[]
  /** Key of the tab you're on. */
  active?: string
  onSelect: (key: string) => void
}

const MAX_CELL = 72
const WALL = 2
const ACTIVE_WALL = 3
// Clear enough to read the level, quiet enough to read the symbol over it.
const FILL_OPACITY = 0.28

/** A row of joined hexagonal cells, like a strip of honeycomb: each a tab
 * with a symbol and a short label, filling up with its progress. Right to
 * left in an `RtlScope`. Sizes itself to the width it's given, up to a
 * comfortable cell. */
export const HexTabs: React.FunctionComponent<HexTabsProps> = ({
  tabs,
  active,
  onSelect,
}) => {
  const rtl = useRtl()
  const resolve = useColorResolver()
  const [available, setAvailable] = useState(0)

  // Walls are centered on the cells' edges, so half of one hangs outside.
  const inset = ACTIVE_WALL / 2
  const cell = Math.max(
    0,
    Math.min(MAX_CELL, (available - inset * 2) / tabs.length),
  )
  const width = cell * tabs.length + inset * 2
  const height = hexHeight(cell) + inset * 2
  const left = (index: number) =>
    inset + cell * (rtl ? tabs.length - 1 - index : index)
  const activeIndex = tabs.findIndex((tab) => tab.key === active)

  return (
    <Stack
      width="100%"
      align="center"
      onLayout={(e) => setAvailable(e.nativeEvent.layout.width)}
    >
      {cell > 0 ? (
        <Stack width={width} height={height}>
          <Svg width={width} height={height}>
            {tabs.map((tab, i) => {
              const on = i === activeIndex
              return (
                <React.Fragment key={tab.key}>
                  <Path
                    d={toPath(hexagon(left(i), inset, cell))}
                    fill={resolve(
                      on
                        ? SemanticColor.AccentPrimaryDeep
                        : SemanticColor.SurfaceCard,
                    )}
                  />
                  <Path
                    d={toPath(
                      hexagonFill(left(i), inset, cell, tab.progress ?? 0),
                    )}
                    fill={resolve(
                      on
                        ? SemanticColor.TextOnAccent
                        : SemanticColor.AccentPrimary,
                    )}
                    fillOpacity={FILL_OPACITY}
                  />
                </React.Fragment>
              )
            })}
            {tabs.map((tab, i) => (
              <Path
                key={tab.key}
                d={toPath(hexagon(left(i), inset, cell))}
                fill="none"
                stroke={resolve(SemanticColor.BorderDefault)}
                strokeWidth={WALL}
                strokeLinejoin="round"
              />
            ))}
            {/* Last, so it's drawn over the walls it shares. */}
            {activeIndex >= 0 ? (
              <Path
                d={toPath(hexagon(left(activeIndex), inset, cell))}
                fill="none"
                stroke={resolve(SemanticColor.AccentPrimary)}
                strokeWidth={ACTIVE_WALL}
                strokeLinejoin="round"
              />
            ) : null}
          </Svg>
          <Stack
            position="absolute"
            left="none"
            right="none"
            top="none"
            bottom="none"
            direction={rtl ? 'rowReverse' : 'row'}
            padding={inset}
          >
            {tabs.map((tab, i) => {
              const on = i === activeIndex
              return (
                <Stack key={tab.key} grow width={0}>
                  <Touchable
                    accessibilityRole="button"
                    accessibilityLabel={tab.accessibilityLabel ?? tab.label}
                    accessibilityState={{selected: on}}
                    onPress={() => onSelect(tab.key)}
                  >
                    <Stack
                      height={height - inset * 2}
                      align="center"
                      justify="center"
                      gap={2}
                    >
                      <Glyph
                        path={tab.glyph}
                        size={Math.round(cell * 0.42)}
                        color={
                          on
                            ? SemanticColor.TextOnAccent
                            : SemanticColor.TextAccent
                        }
                      />
                      <Text
                        variant="caption"
                        align="center"
                        numberOfLines={1}
                        color={
                          on
                            ? SemanticColor.TextOnAccent
                            : SemanticColor.TextSecondary
                        }
                      >
                        {tab.label}
                      </Text>
                    </Stack>
                  </Touchable>
                </Stack>
              )
            })}
          </Stack>
        </Stack>
      ) : null}
    </Stack>
  )
}
