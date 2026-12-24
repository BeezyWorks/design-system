import {createLucideIcon} from 'lucide-react-native'

// Glyphs Lucide doesn't ship, drawn on its 24px grid with its 2px round
// stroke so they sit beside the stock icons unnoticed.

/** A tefillin shel rosh: the bayis, seen from the side with the shin, on its
 * titura. No retzuos: they leave from the back, and crowd a glyph this small. */
export const Tefillin = createLucideIcon('tefillin', [
  ['rect', {x: '5', y: '2', width: '14', height: '14', rx: '1', key: 'bayis'}],
  ['rect', {x: '2', y: '16', width: '20', height: '5', rx: '1', key: 'titura'}],
  [
    'path',
    {
      d: 'M8.5 5.5v2.8c0 2.45 1.4 4.2 3.5 4.2s3.5-1.75 3.5-4.2V5.5',
      key: 'shin',
    },
  ],
  ['path', {d: 'M12 5.5v7', key: 'shin-middle'}],
])

/** Lines of text running down by themselves: autoscroll. */
export const AutoScroll = createLucideIcon('auto-scroll', [
  ['path', {d: 'M4 4h16', key: 'line-a'}],
  ['path', {d: 'M4 9h16', key: 'line-b'}],
  ['path', {d: 'm7 13 5 4 5-4', key: 'chevron-a'}],
  ['path', {d: 'm7 18 5 4 5-4', key: 'chevron-b'}],
])

/** A shul: a gabled house with a Magen David filling its front. */
export const Shul = createLucideIcon('shul', [
  ['path', {d: 'M3 21V10l9-8 9 8v11z', key: 'house'}],
  ['path', {d: 'M12 9l4.76 8.25H7.24z', key: 'star-up'}],
  ['path', {d: 'M12 20l-4.76-8.25h9.52z', key: 'star-down'}],
])

/** Two wedding rings, linked: Even HaEzer (the laws of marriage). */
export const Rings = createLucideIcon('rings', [
  ['circle', {cx: '9', cy: '13', r: '5', key: 'ring-a'}],
  ['circle', {cx: '15', cy: '13', r: '5', key: 'ring-b'}],
])
