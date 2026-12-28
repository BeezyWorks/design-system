import React from 'react'
import {
  Platform,
  Text as NativeText,
  TextStyle,
  TextProps as NativeTextProps,
} from 'react-native'
import {
  ContentScript,
  TypeVariant,
  useTypeStyle,
  useContentTypeStyle,
} from '../../typography'
import {SemanticColor, fadeColor} from '../../colors'
import {useColorResolver, useContentText} from '../../theme'
import {useRtl} from '../../layout'
import {
  FontFamily,
  LatinTypeface,
  StamScript,
  Typeface,
  boldFontFamily,
  latinTypefaceFontFamily,
  stamFontFamily,
  typefaceFontFamily,
} from '../../typography'

export type TextAlign = 'auto' | 'left' | 'right' | 'center' | 'justify'

const HAS_LATIN = /[A-Za-z]/

/** How much of its color `faded` text keeps: the step from primary to secondary text. */
const FADED_ALPHA = 0.5

// react-native-web wants the CSS shorthand; native the separate props.
const photoShadow = (color: string) =>
  Platform.OS === 'web'
    ? {textShadow: `0px 1px 10px ${color}`}
    : {
        textShadowColor: color,
        textShadowOffset: {width: 0, height: 1},
        textShadowRadius: 10,
      }
// Left-to-right mark: sets the paragraph direction of a mixed label from its
// first strong character on every platform (`writingDirection` is iOS-only).
const LRM = '\u200E'

export interface TextProps extends Pick<
  NativeTextProps,
  | 'numberOfLines'
  | 'ellipsizeMode'
  | 'selectable'
  | 'testID'
  | 'accessibilityLabel'
  | 'allowFontScaling'
  | 'onPress'
> {
  children?: React.ReactNode
  /** Chrome type-ramp step. Default `body`. Ignored when `content` is set. */
  variant?: TypeVariant
  /** Renders with the user-configurable reading typeface/size/line
   * height/tracking instead of the chrome type ramp. `true` (or
   * `'hebrew'`) uses the Hebrew reading typeface; `'latin'` the Latin one,
   * for translations. */
  content?: boolean | ContentScript
  /** A step below the main reading size (commentary, glosses). Only
   * meaningful with `content`. */
  secondary?: boolean
  /** Overrides the variant's default color with a semantic token. */
  color?: SemanticColor
  /** Text laid directly over a photo: `TextOnPhoto` (unless `color` says
   * otherwise) with a soft dark halo so it stays legible over light parts
   * of the image. */
  onPhoto?: boolean
  align?: TextAlign
  bold?: boolean
  italic?: boolean
  /** Right-to-left text (Hebrew in an otherwise LTR layout): sets the
   * writing direction, and right-aligns unless `align` says otherwise.
   * Inside an `RtlScope` text right-aligns by default; a label containing
   * any Latin is an English sentence with Hebrew terms in it, so it's laid
   * out left-to-right — "מזרח Calculation" reads in order instead of
   * flipping to "Calculation מזרח". */
  rtl?: boolean
  /** Decorative font family override (e.g. the Hebrew display faces),
   * independent of the content/user-settings typeface. */
  typeface?: Typeface
  /** Latin face override — e.g. a font picker previewing each option. */
  latinTypeface?: LatinTypeface
  /** Renders in Noto Rashi Hebrew (ktav Rashi/semi-cursive script) instead
   * of whatever `typeface`/content font would otherwise apply. Used for
   * peirush text (Rashi, Targum, or a plain-pasuk repeat standing in for
   * commentary) when the user has ktav Rashi enabled — independent of
   * `typeface` since it's a script choice, not a Hebrew display face. */
  rashiScript?: boolean
  /** Sets the text in ktav STaM, as a sefer Torah is written. The faces have
   * only letters: strip nikud and te'amim first. */
  stam?: StamScript
  /** An exact size in px, for text fitted to a measure (a line of a sefer
   * Torah) rather than set at the user's reading size. */
  size?: number
  /** An exact line height in px, to go with `size`. */
  lineHeight?: number
  /** Underlines the text, in this color (default: the text color). */
  underline?: boolean | SemanticColor
  /** A wash behind the text — a tinted span among running text. */
  highlight?: SemanticColor
  /** Half its color: a word being held, or whose dictionary card is open.
   * No box or wash, so nothing clips the nikud, and colored text fades in its
   * own hue. (Opacity can't be set on a nested text span on native.) */
  faded?: boolean
  /** A small raised mark beside text (a footnote label). Lift is real on
   * the web; on native the mark is just smaller, as RN has no baseline
   * shift. */
  superscript?: boolean
}

export const Text: React.FunctionComponent<TextProps> = ({
  children,
  variant = 'body',
  content,
  secondary,
  color,
  onPhoto,
  align,
  bold,
  italic,
  rtl,
  typeface,
  latinTypeface,
  rashiScript,
  stam,
  size,
  lineHeight,
  underline,
  highlight,
  superscript,
  faded,
  ...textProps
}) => {
  const script: ContentScript = content === 'latin' ? 'latin' : 'hebrew'
  const chromeStyle = useTypeStyle(variant)
  const contentStyle = useContentTypeStyle(script, secondary)
  const {latinTypeface: selectedLatin} = useContentText()
  const resolve = useColorResolver()
  const scopedRtl = useRtl()

  // Only plain-string labels: content text and nested runs keep the
  // platform's own bidi handling.
  const latinLabel =
    scopedRtl &&
    !rtl &&
    !content &&
    typeof children === 'string' &&
    HAS_LATIN.test(children)

  const base = content ? contentStyle : chromeStyle
  const fullColor = color
    ? resolve(color)
    : onPhoto
      ? resolve(SemanticColor.TextOnPhoto)
      : base.color
  const resolvedColor =
    faded && typeof fullColor === 'string'
      ? fadeColor(fullColor, FADED_ALPHA)
      : fullColor

  // Latin faces ship real bold/italic cuts — switch family rather than
  // asking the platform to synthesize them (which custom fonts on iOS
  // silently ignore).
  const latin =
    latinTypeface ?? (content === 'latin' ? selectedLatin : undefined)
  const latinFamily = latin
    ? latinTypefaceFontFamily[latin][
        bold ? 'bold' : italic ? 'italic' : 'regular'
      ]
    : undefined

  // A family with a real bold cut switches to it; asking Android for
  // `fontWeight: bold` on a custom family falls back to the system font.
  const boldFace =
    bold && !latin
      ? boldFontFamily(
          (typeface
            ? typefaceFontFamily[typeface]
            : base.fontFamily) as FontFamily,
        )
      : undefined

  // An explicit face carries its own weight. Android can't find a bold
  // weight of a single-cut custom family and drops to the system font; iOS
  // layers a synthetic bold over a Bold face, smearing some Hebrew letters
  // heavier than others. So a bold variant (e.g. `titleLarge` in
  // `FontSwatch`) must not leak through on either.
  const plainWeight = {fontWeight: 'normal' as const}

  return (
    <NativeText
      {...textProps}
      style={[
        base,
        {
          color: resolvedColor,
          // A token that names its own face (e.g. `pageHeader` on Frank Ruhl
          // Libre Bold) already carries its weight; Android drops to the
          // system font, and iOS double-bolds, when a custom family is also
          // given a weight.
          ...(base.fontFamily ? plainWeight : null),
          ...(scopedRtl && {textAlign: 'right'}),
          ...(latinLabel && {writingDirection: 'ltr'}),
          ...(rtl && {writingDirection: 'rtl', textAlign: 'right'}),
          ...(italic && {fontStyle: 'italic'}),
          ...(underline && {
            textDecorationLine: 'underline',
            ...(typeof underline === 'string' && {
              textDecorationColor: resolve(underline),
            }),
          }),
          ...(highlight && {backgroundColor: resolve(highlight)}),
          ...(superscript && {
            fontSize: Math.round((base.fontSize ?? 16) * 0.6),
            // react-native-web passes this CSS value through; RN's own type
            // only knows the vertical-align values native supports.
            ...(Platform.OS === 'web'
              ? ({
                  verticalAlign: 'super',
                  lineHeight: 0,
                } as unknown as TextStyle)
              : null),
          }),
          ...(onPhoto && photoShadow(resolve(SemanticColor.OverlayPhotoScrim))),
        },
        align ? {textAlign: align} : null,
        bold ? (boldFace ? {fontFamily: boldFace} : {fontWeight: '700'}) : null,
        typeface || latinFamily
          ? {
              fontFamily:
                boldFace ??
                (typeface ? typefaceFontFamily[typeface] : latinFamily),
              ...plainWeight,
            }
          : null,
        rashiScript
          ? {
              fontFamily: bold
                ? FontFamily.NotoRashiHebrewBold
                : FontFamily.NotoRashiHebrew,
              ...plainWeight,
            }
          : null,
        ...(stam ? [{fontFamily: stamFontFamily[stam], ...plainWeight}] : []),
        ...(size ? [{fontSize: size, lineHeight}] : []),
      ]}
    >
      {latinLabel ? LRM + children : children}
    </NativeText>
  )
}
