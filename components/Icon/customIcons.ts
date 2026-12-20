import {createLucideIcon} from 'lucide-react-native'

// Glyphs Lucide doesn't ship, drawn on its 24px grid with its 2px round
// stroke so they sit beside the stock icons unnoticed.

/** A tefillin shel rosh from the side: the shin on the bayis, the head loop
 * running back from the titura to the knot, the retzua hanging from it. */
export const Tefillin = createLucideIcon('tefillin', [
  ['rect', {x: '2', y: '2', width: '11', height: '11', rx: '1', key: 'bayis'}],
  ['path', {d: 'M5 5v2.5a2.5 2.5 0 0 0 5 0V5', key: 'shin'}],
  ['path', {d: 'M7.5 5v5', key: 'shin-middle'}],
  [
    'path',
    {
      d: 'M1.5 13H15c4 0 6 1.5 6 3.5 0 2.5-4 4-9 4s-9-2.5-9-7.5',
      key: 'titura-and-loop',
    },
  ],
  ['path', {d: 'M21 16.5v6', key: 'retzua'}],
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
