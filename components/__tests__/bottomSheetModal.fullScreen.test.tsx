import React from 'react'
import {Text as RNText} from 'react-native'
import {act} from 'react-test-renderer'
import {renderWithTheme} from '../../testing/renderWithTheme'
import {
  BottomSheetModal,
  SheetHost,
  SheetHostContext,
} from '../BottomSheetModal'

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

const sheet = (host: SheetHost) => (
  <SheetHostContext.Provider value={host}>
    <BottomSheetModal fullScreen title="Full">
      <RNText>Body</RNText>
    </BottomSheetModal>
  </SheetHostContext.Provider>
)

const run = () => act(() => void jest.advanceTimersByTime(1000))

it('reports closed only once asked to close', () => {
  const onClosed = jest.fn()
  const host = {dismissed: false, dismiss: () => {}, onClosed}
  renderWithTheme(sheet(host), 'light')
  run()
  expect(onClosed).not.toHaveBeenCalled()

  renderWithTheme(sheet({...host, dismissed: true}), 'light')
  run()
  expect(onClosed).toHaveBeenCalled()
})
