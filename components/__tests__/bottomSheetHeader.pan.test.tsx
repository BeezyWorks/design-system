import React from 'react'
import {Text as RNText} from 'react-native'
import {renderWithTheme} from '../../testing/renderWithTheme'
import {BottomSheetHeader} from '../BottomSheetHeader'

// The header's swipe-to-dismiss must not take a tap away from its own
// Cancel/Save buttons: some screens (a Galaxy S10e) report a pixel or two of
// movement during an ordinary tap, and claiming on any move swallowed it.
const shouldClaim = (dx: number, dy: number) => {
  const r = renderWithTheme(
    <BottomSheetHeader
      title="Header"
      left={<RNText>Cancel</RNText>}
      right={<RNText>Save</RNText>}
      onPan={() => {}}
      onPanRelease={() => {}}
    />,
    'light',
  )
  const wrapper = r.root.findAll(
    (n) => typeof n.props.onMoveShouldSetResponder === 'function',
  )[0]
  // PanResponder passes (event, gestureState); fake a move with this delta.
  const event = {
    nativeEvent: {
      touches: [{pageX: dx, pageY: dy}],
      changedTouches: [],
      identifier: 0,
      pageX: dx,
      pageY: dy,
      timestamp: 1,
    },
    touchHistory: {
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: 1,
      touchBank: [
        {
          touchActive: true,
          startPageX: 0,
          startPageY: 0,
          startTimeStamp: 0,
          currentPageX: dx,
          currentPageY: dy,
          currentTimeStamp: 1,
          previousPageX: 0,
          previousPageY: 0,
          previousTimeStamp: 0,
        },
      ],
    },
  }
  // The responder system runs the capture pass first; that is where
  // PanResponder works out dx/dy, which the bubble pass then reads.
  wrapper.props.onMoveShouldSetResponderCapture(event)
  return wrapper.props.onMoveShouldSetResponder(event)
}

describe('BottomSheetHeader pan', () => {
  it('leaves a jittery tap to the buttons', () => {
    expect(shouldClaim(1, 2)).toBe(false)
    expect(shouldClaim(-2, -1)).toBe(false)
  })

  it('leaves a sideways or upward move alone', () => {
    expect(shouldClaim(30, 10)).toBe(false)
    expect(shouldClaim(0, -30)).toBe(false)
  })

  it('takes a real downward drag', () => {
    expect(shouldClaim(2, 30)).toBe(true)
  })
})
