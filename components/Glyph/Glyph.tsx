import React from 'react'
import Svg, {Path} from 'react-native-svg'
import {SemanticColor} from '../../colors'
import {useResolvedColor} from '../../theme'

export interface GlyphProps {
  /** Path data on a 100-unit square, filled even-odd. */
  path: string
  size?: number
  color?: SemanticColor
}

/** A solid symbol an app brings itself (its logo's marks), where `Icon` is
 * the shared outline set. Decorative: label what it sits in. */
export const Glyph: React.FunctionComponent<GlyphProps> = ({
  path,
  size = 24,
  color = SemanticColor.TextPrimary,
}) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Path d={path} fill={useResolvedColor(color)} fillRule="evenodd" />
  </Svg>
)
