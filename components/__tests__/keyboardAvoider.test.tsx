import React from 'react'
import {act} from 'react-test-renderer'
import {Dimensions, Keyboard, StyleSheet, View} from 'react-native'
import {KeyboardAvoider} from '../KeyboardAvoider'
import {renderWithTheme} from '../../testing/renderWithTheme'

const SCREEN = 874
const KEYBOARD = 336
/** The sheet body: this tall, and this far down the window once settled. */
const BODY = 700
const TOP = 140

type Measure = (x: number, y: number, w: number, h: number) => void

describe('KeyboardAvoider in a sheet that is still sliding in', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('never pads past the keyboard, and measures again once settled', () => {
    jest
      .spyOn(Dimensions, 'get')
      .mockReturnValue({width: 402, height: SCREEN, scale: 3, fontScale: 1})
    const handlers: Record<string, (e: unknown) => void> = {}
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((
      name: string,
      handler: (e: unknown) => void,
    ) => {
      handlers[name] = handler
      return {remove: () => {}}
    }) as never)
    let y = TOP + SCREEN
    const renderer = renderWithTheme(
      <KeyboardAvoider>
        <View testID="body" />
      </KeyboardAvoider>,
    )
    const avoider = renderer.root
      .findByType(KeyboardAvoider)
      .findAllByType(View)[0]
    avoider.instance.measureInWindow = (cb: Measure) => cb(0, y, 402, BODY)
    const padding = () => StyleSheet.flatten(avoider.props.style).paddingBottom

    act(() =>
      handlers.keyboardWillChangeFrame({
        endCoordinates: {screenY: SCREEN - KEYBOARD, height: KEYBOARD},
      }),
    )
    // Unbounded, this would be 1176: more than the body, which then vanishes.
    expect(padding()).toBe(KEYBOARD)

    y = TOP
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    expect(padding()).toBe(TOP + BODY - (SCREEN - KEYBOARD))
  })
})
