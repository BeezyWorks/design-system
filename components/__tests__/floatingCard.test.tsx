/* eslint-disable no-restricted-syntax -- fadeColor's tests take color literals by design */
import React from 'react'
import {act} from 'react-test-renderer'
import {fadeColor} from '../../colors'
import {SheetHostContext} from '../BottomSheetModal/SheetHost'
import {FloatingCard} from '../FloatingCard'
import {Text} from '../Text'
import {renderWithTheme} from '../../testing/renderWithTheme'

describe('fadeColor', () => {
  it('fades hex, short hex, rgb and rgba', () => {
    expect(fadeColor('#336699', 0.5)).toBe('rgba(51, 102, 153, 0.5)')
    expect(fadeColor('#fff', 0.5)).toBe('rgba(255, 255, 255, 0.5)')
    expect(fadeColor('rgb(1, 2, 3)', 0.5)).toBe('rgba(1, 2, 3, 0.5)')
    expect(fadeColor('rgba(1, 2, 3, 0.8)', 0.5)).toBe('rgba(1, 2, 3, 0.4)')
    expect(fadeColor('red', 0.5)).toBe('red')
  })
})

describe('Text faded', () => {
  it('keeps half its color', () => {
    const plain = renderWithTheme(<Text>a</Text>, 'light').toJSON() as any
    const faded = renderWithTheme(<Text faded>a</Text>, 'light').toJSON() as any
    const colorOf = (n: any) =>
      Object.assign({}, ...[n.props.style].flat(9).filter(Boolean)).color
    expect(colorOf(faded)).toBe(fadeColor(colorOf(plain), 0.5))
  })
})

describe('FloatingCard', () => {
  it('closes through its sheet host, from the X', () => {
    const dismiss = jest.fn()
    const onClosed = jest.fn()
    const ui = (dismissed: boolean) => (
      <SheetHostContext.Provider value={{dismissed, dismiss, onClosed}}>
        <FloatingCard>
          <Text>card</Text>
        </FloatingCard>
      </SheetHostContext.Provider>
    )
    const r = renderWithTheme(ui(false), 'light')
    const closers = r.root.findAll(
      (n) =>
        n.props.accessibilityLabel === 'Close' &&
        typeof n.props.onPress === 'function',
    )
    act(() => closers[closers.length - 1].props.onPress())
    expect(dismiss).toHaveBeenCalled()
    renderWithTheme(ui(true), 'light')
    expect(onClosed).toHaveBeenCalled()
  })
})
