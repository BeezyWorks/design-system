import React from 'react'
import {act} from 'react-test-renderer'
import {OverflowMenu} from '../OverflowMenu'
import {pressables, renderWithTheme, themes} from '../../testing/renderWithTheme'

describe.each(themes)('OverflowMenu (%s theme)', (theme) => {
  it('opens from its button and runs the chosen item', () => {
    const share = jest.fn()
    const appearance = jest.fn()
    const r = renderWithTheme(
      <OverflowMenu
        items={[
          {key: 'appearance', label: 'Appearance', icon: 'text-size', onPress: appearance},
          {key: 'share', label: 'Share', icon: 'share', destructive: true, onPress: share},
        ]}
      />,
      theme,
    )
    expect(r.toJSON()).toMatchSnapshot('closed')
    // The test renderer's View never reports where it is; place the button
    // at the top right of a phone.
    const anchor = r.root.find((n) => n.props.collapsable === false && typeof n.type !== 'string')
    anchor.instance.measureInWindow = (
      callback: (x: number, y: number, w: number, h: number) => void,
    ) => callback(330, 40, 44, 44)
    act(() => pressables(r)[0].props.onPress())
    expect(r.toJSON()).toMatchSnapshot('open')
    const items = pressables(r).filter((p) => p.props.accessibilityRole === 'menuitem')
    expect(items).toHaveLength(2)
    act(() => items[1].props.onPress())
    expect(share).toHaveBeenCalledTimes(1)
    expect(appearance).not.toHaveBeenCalled()
  })
})
