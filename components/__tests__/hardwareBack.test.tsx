import React from 'react'
import {BackHandler, Platform, Text as RNText} from 'react-native'
import {act, ReactTestRenderer} from 'react-test-renderer'
import {testBrand} from '../../colors/sampleBrands'
import {renderWithTheme} from '../../testing/renderWithTheme'
import {DesignSystemProvider} from '../../theme'
import {AlertCard} from '../AlertCard'
import {AnchoredPopover} from '../AnchoredPopover'
import {BottomSheetModal, SheetHost, SheetHostContext} from '../BottomSheetModal'
import {FloatingCard} from '../FloatingCard'
import {SectionsPopover} from '../SectionsPopover'
import {useHardwareBack} from '../../layout'

// Android's Back closes the overlay on top, not the screen behind it.

type Handler = Parameters<typeof BackHandler.addEventListener>[1]
const handlers: Handler[] = []
const os = Platform.OS

/** What Android does: the newest handler first, until one returns true. */
const pressBack = () => {
  let handled = false
  const event = {} as Parameters<Handler>[0]
  act(() => {
    handled = [...handlers].reverse().some((h) => h(event) === true)
  })
  return handled
}

/** Re-renders under the same provider, so nothing remounts. */
const update = (r: ReactTestRenderer, ui: React.ReactElement) =>
  act(() =>
    r.update(
      <DesignSystemProvider mode="light" brand={testBrand}>
        {ui}
      </DesignSystemProvider>,
    ),
  )

beforeEach(() => {
  // The sheet's spring would otherwise keep ticking after the test.
  jest.useFakeTimers()
  handlers.length = 0
  Platform.OS = 'android'
  jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      handlers.push(handler)
      return {
        remove: () => {
          handlers.splice(handlers.indexOf(handler), 1)
        },
      }
    })
})

afterEach(() => {
  Platform.OS = os
  jest.restoreAllMocks()
  jest.useRealTimers()
})

const Overlay = ({active, onBack}: {active: boolean; onBack: () => void}) => {
  useHardwareBack(active, onBack)
  return null
}

const host = (over: Partial<SheetHost>): SheetHost => ({
  dismissed: false,
  dismiss: jest.fn(),
  onClosed: jest.fn(),
  ...over,
})

describe('useHardwareBack', () => {
  it('leaves Back to the navigator while inactive', () => {
    const onBack = jest.fn()
    renderWithTheme(<Overlay active={false} onBack={onBack} />)
    expect(pressBack()).toBe(false)
    expect(onBack).not.toHaveBeenCalled()
  })

  it('asks the overlay opened last first, whichever rendered last', () => {
    const under = jest.fn()
    const over = jest.fn()
    const tree = (top: boolean, n: number) => (
      <>
        <Overlay active onBack={() => under(n)} />
        <Overlay active={top} onBack={over} />
      </>
    )
    const r = renderWithTheme(tree(true, 1))
    update(r, tree(true, 2))
    pressBack()
    expect(over).toHaveBeenCalledTimes(1)
    expect(under).not.toHaveBeenCalled()
    update(r, tree(false, 3))
    pressBack()
    expect(under).toHaveBeenCalledWith(3)
  })

  it('does nothing on iOS', () => {
    Platform.OS = 'ios'
    renderWithTheme(<Overlay active onBack={jest.fn()} />)
    expect(handlers).toHaveLength(0)
  })
})

describe('overlays close on Back', () => {
  it('BottomSheetModal, until it has been asked to close', () => {
    const open = host({})
    const tree = (value: SheetHost) => (
      <SheetHostContext.Provider value={value}>
        <BottomSheetModal title="Sheet">
          <RNText>body</RNText>
        </BottomSheetModal>
      </SheetHostContext.Provider>
    )
    const r = renderWithTheme(tree(open))
    expect(pressBack()).toBe(true)
    expect(open.dismiss).toHaveBeenCalledTimes(1)
    update(r, tree(host({dismissed: true})))
    expect(pressBack()).toBe(false)
  })

  it('FloatingCard', () => {
    const open = host({})
    renderWithTheme(
      <SheetHostContext.Provider value={open}>
        <FloatingCard>
          <RNText>body</RNText>
        </FloatingCard>
      </SheetHostContext.Provider>,
    )
    expect(pressBack()).toBe(true)
    expect(open.dismiss).toHaveBeenCalledTimes(1)
  })

  it('AlertCard and the popovers', () => {
    const alert = jest.fn()
    renderWithTheme(
      <AlertCard onDismissBackground={alert}>
        <RNText>body</RNText>
      </AlertCard>,
    )
    pressBack()
    expect(alert).toHaveBeenCalledTimes(1)

    const anchored = jest.fn()
    renderWithTheme(
      <AnchoredPopover visible onDismiss={anchored} align="end">
        <RNText>body</RNText>
      </AnchoredPopover>,
    )
    pressBack()
    expect(anchored).toHaveBeenCalledTimes(1)

    const sections = jest.fn()
    renderWithTheme(
      <SectionsPopover
        visible
        onDismiss={sections}
        sections={[{key: 'a', label: 'א'}]}
        onSelectSection={jest.fn()}
      />,
    )
    pressBack()
    expect(sections).toHaveBeenCalledTimes(1)
  })

  it('a hidden popover leaves Back alone', () => {
    renderWithTheme(
      <AnchoredPopover visible={false} onDismiss={jest.fn()} align="end">
        <RNText>body</RNText>
      </AnchoredPopover>,
    )
    expect(pressBack()).toBe(false)
  })
})
